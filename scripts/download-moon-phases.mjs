import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const metadataUrl =
  "https://svs.gsfc.nasa.gov/vis/a000000/a005500/a005587/mooninfo_2026.json";
const framesUrl =
  "https://svs.gsfc.nasa.gov/vis/a000000/a005500/a005587/frames/730x730_1x1_30p";
const outputDirectory = path.join(process.cwd(), "public", "moon", "phases");

const response = await fetch(metadataUrl);
if (!response.ok) {
  throw new Error(`Moon metadata download failed: ${response.status}`);
}

const metadata = await response.json();

// Frame 1142 starts immediately after the February 2026 new moon. Keeping a
// single waxing cycle prevents jumps in libration, scale, and orientation.
const cycleStartIndex = 1141;
const cycleCandidates = metadata.slice(cycleStartIndex, cycleStartIndex + 400);
const brightestOffset = cycleCandidates.reduce(
  (bestIndex, entry, index, entries) =>
    entry.phase > entries[bestIndex].phase ? index : bestIndex,
  0,
);
const waxingCycle = cycleCandidates.slice(0, brightestOffset + 1);

const selections = Array.from({ length: 101 }, (_, progress) => {
  const selected = waxingCycle.reduce((closest, entry, offset) => {
    const distance = Math.abs(entry.phase - progress);
    return distance < closest.distance
      ? { entry, offset, distance }
      : closest;
  }, { entry: waxingCycle[0], offset: 0, distance: Infinity });

  return {
    progress,
    sourceFrame: cycleStartIndex + selected.offset + 1,
    sourceTime: selected.entry.time,
    illumination: selected.entry.phase,
  };
});

await fs.mkdir(outputDirectory, { recursive: true });

const concurrency = 8;
for (let start = 0; start < selections.length; start += concurrency) {
  await Promise.all(
    selections.slice(start, start + concurrency).map(async (selection) => {
      const sourceName = `moon.${String(selection.sourceFrame).padStart(4, "0")}.jpg`;
      const imageResponse = await fetch(`${framesUrl}/${sourceName}`);
      if (!imageResponse.ok) {
        throw new Error(`${sourceName} download failed: ${imageResponse.status}`);
      }

      const image = Buffer.from(await imageResponse.arrayBuffer());
      const outputName = `${String(selection.progress).padStart(3, "0")}.webp`;
      await sharp(image)
        // NASA's square frame has ~26 px of black padding around the lunar
        // disc. Crop it before resizing so it does not read as a black ring.
        .extract({ left: 26, top: 26, width: 678, height: 678 })
        .resize(730, 730)
        .webp({ quality: 84, smartSubsample: true })
        .toFile(path.join(outputDirectory, outputName));
    }),
  );
  console.log(`Downloaded ${Math.min(start + concurrency, selections.length)}/101`);
}

await fs.writeFile(
  path.join(outputDirectory, "manifest.json"),
  `${JSON.stringify(
    {
      source: "NASA Scientific Visualization Studio",
      sourcePage: "https://svs.gsfc.nasa.gov/5587/",
      sourceMetadata: metadataUrl,
      generatedAt: new Date().toISOString(),
      frames: selections,
    },
    null,
    2,
  )}\n`,
);

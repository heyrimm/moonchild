# Recovery moon phase frames

These 101 local WebP frames are derived from NASA Scientific Visualization
Studio's **Moon Phase and Libration, 2026** visualization, which uses Lunar
Reconnaissance Orbiter terrain data.

- Source: https://svs.gsfc.nasa.gov/5587/
- Orientation: celestial north up
- Source size: 730 x 730
- Mapping: `000.webp` is new moon and `100.webp` is full moon
- Runtime meaning: recovery progress, not the current astronomical phase

Run `node scripts/download-moon-phases.mjs` to regenerate the frames and
`manifest.json`.

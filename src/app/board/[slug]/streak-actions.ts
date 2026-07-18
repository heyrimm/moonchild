"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

export async function logResist() {
  const { supabase } = await requireUser();
  await supabase.rpc("log_contact_resist");
  revalidatePath("/board/contact_urge");
}

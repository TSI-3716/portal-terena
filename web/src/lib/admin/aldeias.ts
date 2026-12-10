import { requireUser } from "@/lib/auth";

/** Opções atuais de aldeias para os formulários administrativos. */
export async function listAldeiasAdmin() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("aldeia")
    .select("id_aldeia, nome")
    .order("nome");

  if (error) throw new Error(error.message);
  return data ?? [];
}

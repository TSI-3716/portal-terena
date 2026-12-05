import { z } from "zod";
import { requireUser } from "@/lib/auth";
import type { ArtesanatoInput } from "@/lib/schemas";
import { cachePublico } from "@/lib/cache-publico";
import { createPublicClient } from "@/lib/supabase";

export const ARTESANATO_IMAGE_FOLDER = "artesanato";

/**
 * No banco atual id_artesanato é integer (identity). Uma migration antiga
 * criava uuid, então os dois formatos são aceitos, como em notícias.
 */
export function isArtesanatoId(id: string) {
  return /^[1-9]\d*$/.test(id) || z.uuid().safeParse(id).success;
}

export type Artesanato = Omit<ArtesanatoInput, "fonte"> & {
  id_artesanato: number | string;
  imagem: string | null;
  fonte: string | null;
};

const listColumns =
  "id_artesanato, nome, categoria, imagem, fonte";

export const listArtesanatosPublicos = cachePublico("artesanatos", async () => {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("artesanato")
    .select(listColumns)
    .order("nome", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Omit<Artesanato, "descricao">[];
});

export const getArtesanatoPublico = cachePublico("artesanato-publico", async (id: string) => {
  if (!isArtesanatoId(id)) return null;

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("artesanato")
    .select("*")
    .eq("id_artesanato", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as Artesanato | null;
});

export async function listArtesanatosAdmin() {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("artesanato")
    .select(listColumns)
    .order("nome", { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Omit<Artesanato, "descricao">[];
}

export async function getArtesanatoAdmin(id: string) {
  if (!isArtesanatoId(id)) return null;

  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("artesanato")
    .select("*")
    .eq("id_artesanato", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as Artesanato | null;
}

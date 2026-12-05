import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { lerUsuarioDaSessao } from "@/lib/sessao";
import { createClient } from "@/lib/supabase";

const MARGEM_RENOVACAO_SEGUNDOS = 60;

/**
 * A sessão já foi aceita pelo cookie. O Auth só é consultado quando o access
 * token está perto de vencer, para renová-lo. O banco continua recusando um
 * token inválido.
 */
export const requireUser = cache(async function requireUser() {
  const supabase = await createClient();
  const jar = await cookies();
  const sessao = lerUsuarioDaSessao(jar.getAll());
  if (!sessao) redirect("/login");

  const agora = Math.floor(Date.now() / 1000);
  if (sessao.exp < agora + MARGEM_RENOVACAO_SEGUNDOS) {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) redirect("/login");
    return { supabase, user: { id: data.user.id } };
  }

  return { supabase, user: { id: sessao.id } };
});

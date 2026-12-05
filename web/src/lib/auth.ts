import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase";

/** Uma consulta ao Auth por requisição, mesmo que várias funções peçam o usuário. */
export const requireUser = cache(async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  return { supabase, user: data.user };
});

import { cookies } from "next/headers";
import { AccountButton } from "@/components/account-button";

/** Cookie de sessão do Supabase, sem chamar a rede. */
function temSessao(names: string[]) {
  return names.some((name) => /(?:^|-)auth-token(?:\.\d+)?$/.test(name));
}

export async function AccountLink({ menu = false }: { menu?: boolean }) {
  const jar = await cookies();
  const logado = temSessao(jar.getAll().map((cookie) => cookie.name));

  return (
    <AccountButton
      href={logado ? "/admin" : "/login"}
      label={logado ? "Administração" : "Entrar"}
      menu={menu}
    />
  );
}

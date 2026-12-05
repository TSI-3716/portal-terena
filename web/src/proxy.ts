import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { temCookieDeSessao } from "@/lib/sessao";

/** Rotas que exigem login. Compara por segmento: "/conta" não pega "/contato". */
const PROTECTED_ROUTES = ["/conta", "/admin"];

/** Rotas em que a sessão importa. O Auth na rede só roda em /login. */
const AUTH_ROUTES = [...PROTECTED_ROUTES, "/login"];

function matchesRoute(path: string, route: string) {
  return path === route || path.startsWith(`${route}/`);
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!AUTH_ROUTES.some((route) => matchesRoute(path, route))) {
    return NextResponse.next({ request });
  }

  const logadoPeloCookie = temCookieDeSessao(request.cookies.getAll());

  if (!logadoPeloCookie && PROTECTED_ROUTES.some((route) => matchesRoute(path, route))) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Quem já tem sessão entra no painel sem esperar o Auth. O token segue
  // sendo conferido pelo banco. A confirmação na rede fica só para /login.
  if (logadoPeloCookie && PROTECTED_ROUTES.some((route) => matchesRoute(path, route))) {
    return NextResponse.next({ request });
  }

  if (!logadoPeloCookie) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  if (data?.claims) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const root = path.dirname(fileURLToPath(import.meta.url));

function supabaseStorage() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) return null;

  try {
    const parsed = new URL(url);
    // http só no Supabase local (supabase start); produção usa https.
    const protocol = parsed.protocol === "http:" ? ("http" as const) : ("https" as const);
    return { hostname: parsed.hostname, port: parsed.port, protocol };
  } catch {
    return null;
  }
}

const storage = supabaseStorage();

const nextConfig: NextConfig = {
  // O app fica em web/. Sem isto, um lockfile na pasta de cima vira a raiz.
  turbopack: { root },
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
  images: {
    // Supabase local roda em 127.0.0.1, que o otimizador bloqueia por padrão.
    dangerouslyAllowLocalIP: storage?.hostname === "127.0.0.1" || storage?.hostname === "localhost",
    remotePatterns: storage
      ? [
          {
            protocol: storage.protocol,
            hostname: storage.hostname,
            port: storage.port,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
};

export default nextConfig;

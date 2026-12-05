type Cookie = { name: string; value: string };

const COOKIE_SESSAO = /(?:^|-)auth-token(?:\.\d+)?$/;

export function temCookieDeSessao(cookies: Cookie[]) {
  return cookies.some((cookie) => COOKIE_SESSAO.test(cookie.name));
}

/** Lê o id e a validade do access token gravados no cookie, sem chamar o Auth. */
export function lerUsuarioDaSessao(cookies: Cookie[]) {
  const bruto = juntarCookie(cookies);
  if (!bruto) return null;

  const texto = bruto.startsWith("base64-")
    ? textoDeBase64Url(bruto.slice("base64-".length))
    : bruto;
  if (!texto) return null;

  try {
    const json = JSON.parse(texto) as {
      access_token?: string;
      expires_at?: number;
      user?: { id?: string };
    };
    if (json.user?.id && typeof json.expires_at === "number") {
      return { id: json.user.id, exp: json.expires_at };
    }
    if (json.access_token) return lerJwt(json.access_token);
  } catch {
    return lerJwt(texto);
  }

  return null;
}

function juntarCookie(cookies: Cookie[]) {
  const partes = cookies.filter((cookie) => COOKIE_SESSAO.test(cookie.name));
  const inteiro = partes.find((cookie) => !/\.\d+$/.test(cookie.name));
  if (inteiro?.value) return inteiro.value;

  const primeiro = partes.find((cookie) => cookie.name.endsWith(".0"));
  if (!primeiro) return null;
  const base = primeiro.name.slice(0, -2);
  const pedacos: string[] = [];
  for (let i = 0; ; i += 1) {
    const pedaco = partes.find((cookie) => cookie.name === `${base}.${i}`);
    if (!pedaco) break;
    pedacos.push(pedaco.value);
  }
  return pedacos.length > 0 ? pedacos.join("") : null;
}

function lerJwt(token: string) {
  const payload = token.split(".")[1];
  if (!payload) return null;
  const texto = textoDeBase64Url(payload);
  if (!texto) return null;
  try {
    const json = JSON.parse(texto) as { sub?: string; exp?: number };
    if (!json.sub || typeof json.exp !== "number") return null;
    return { id: json.sub, exp: json.exp };
  } catch {
    return null;
  }
}

function textoDeBase64Url(valor: string) {
  try {
    const base64 = valor.replace(/-/g, "+").replace(/_/g, "/");
    const preenchido = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const binario = atob(preenchido);
    const bytes = Uint8Array.from(binario, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

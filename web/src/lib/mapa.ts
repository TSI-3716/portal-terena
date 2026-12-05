/** Centro do estado e a caixa que cobre Mato Grosso do Sul, com folga na divisa. */
export const CENTRO_MS: [number, number] = [-20.6, -54.6];
export const ZOOM_MS = 6;
/** Perto o bastante para reconhecer o lugar da aldeia. */
export const ZOOM_PONTO = 13;

export const CAIXA_MS = {
  sul: -24.3,
  norte: -16.9,
  oeste: -58.7,
  leste: -50.5,
} as const;

export type PontoMapa = {
  id: number;
  nome: string;
  localizacao: string | null;
  imagem: string | null;
  latitude: number;
  longitude: number;
  href: string;
};

export type CoordenadaLida =
  | { estado: "vazia" }
  | { estado: "invalida" }
  | { estado: "ok"; valor: number };

/** Aceita ponto ou vírgula. Vazio é válido; texto incompleto não. */
export function lerCoordenada(texto: string): CoordenadaLida {
  const normalizado = texto.trim().replace(",", ".");
  if (!normalizado) return { estado: "vazia" };
  if (!/^-?\d+(\.\d+)?$/.test(normalizado)) return { estado: "invalida" };
  const valor = Number(normalizado);
  if (!Number.isFinite(valor)) return { estado: "invalida" };
  return { estado: "ok", valor: Math.round(valor * 1e6) / 1e6 };
}

export function dentroDeMs(latitude: number, longitude: number) {
  return (
    latitude >= CAIXA_MS.sul &&
    latitude <= CAIXA_MS.norte &&
    longitude >= CAIXA_MS.oeste &&
    longitude <= CAIXA_MS.leste
  );
}

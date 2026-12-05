import { revalidateTag, unstable_cache } from "next/cache";

/** Leituras do site público. O admin limpa esta tag ao salvar. */
export const TAG_CONTEUDO_PUBLICO = "conteudo-publico";

export function cachePublico<F extends (...args: never[]) => Promise<unknown>>(key: string, fn: F): F {
  return unstable_cache(fn as never, [key], {
    revalidate: 60,
    tags: [TAG_CONTEUDO_PUBLICO],
  }) as F;
}

export function revalidateConteudoPublico() {
  revalidateTag(TAG_CONTEUDO_PUBLICO, "max");
}

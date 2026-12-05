-- Audiodescrição da notícia: caminho do arquivo no bucket "assets".
-- Nula quando a notícia não tem áudio. Idempotente; não apaga dados.

alter table public.noticia
  add column if not exists audio character varying;

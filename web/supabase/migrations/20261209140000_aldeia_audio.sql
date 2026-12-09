-- Audiodescrição da aldeia: caminho do arquivo no bucket "assets".
-- Nula quando a aldeia não tem áudio. Idempotente; não apaga dados.

alter table public.aldeia
  add column if not exists audio character varying;

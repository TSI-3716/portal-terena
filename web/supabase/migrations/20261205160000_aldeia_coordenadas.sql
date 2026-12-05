-- Ponto da aldeia no mapa (latitude e longitude).
--
-- Não apaga dados. Pode ser executada mais de uma vez.
-- A caixa é a mesma de src/lib/mapa.ts (CAIXA_MS): Mato Grosso do Sul, com folga na divisa.
-- As duas coordenadas entram juntas, ou nenhuma.

alter table public.aldeia add column if not exists latitude double precision;
alter table public.aldeia add column if not exists longitude double precision;

alter table public.aldeia drop constraint if exists aldeia_coordenadas_par;
alter table public.aldeia
  add constraint aldeia_coordenadas_par check (
    (latitude is null and longitude is null)
    or (latitude is not null and longitude is not null)
  );

alter table public.aldeia drop constraint if exists aldeia_coordenadas_ms;
alter table public.aldeia
  add constraint aldeia_coordenadas_ms check (
    latitude is null
    or (
      latitude between -24.3 and -16.9
      and longitude between -58.7 and -50.5
    )
  );

"use client";

import dynamic from "next/dynamic";
import type { PontoMapa } from "@/lib/mapa";

const Mapa = dynamic(() => import("./village-map").then((mod) => mod.MapaMs), {
  ssr: false,
  loading: () => (
    <div className="h-[320px] animate-pulse rounded-xl border bg-muted" aria-hidden />
  ),
});

export function VillageMap({ pontos }: { pontos: PontoMapa[] }) {
  return (
    <div className="grid gap-2">
      <Mapa pontos={pontos} rotulo="Mapa das aldeias em Mato Grosso do Sul" />
      {pontos.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhuma aldeia marcada no mapa ainda.</p>
      ) : null}
    </div>
  );
}

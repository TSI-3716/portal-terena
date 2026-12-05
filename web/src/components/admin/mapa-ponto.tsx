"use client";

import dynamic from "next/dynamic";
import { lerCoordenada } from "@/lib/mapa";

const Mapa = dynamic(() => import("@/components/village-map").then((mod) => mod.MapaMs), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl border bg-muted" />,
});

export function MapaPonto({
  latitude,
  longitude,
  onChange,
}: {
  latitude: string;
  longitude: string;
  onChange: (latitude: string, longitude: string) => void;
}) {
  const lat = lerCoordenada(latitude);
  const lng = lerCoordenada(longitude);
  const marcador =
    lat.estado === "ok" && lng.estado === "ok"
      ? { latitude: lat.valor, longitude: lng.valor }
      : null;

  return (
    <Mapa
      altura="h-64"
      rotulo="Mapa de Mato Grosso do Sul. Clique para marcar a aldeia."
      marcador={marcador}
      onPick={(latPick, lngPick) => onChange(latPick.toFixed(6), lngPick.toFixed(6))}
    />
  );
}

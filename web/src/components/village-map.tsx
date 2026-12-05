"use client";

import type { LeafletEvent } from "leaflet";
import { ArrowUpRight } from "lucide-react";
import L from "leaflet";
import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { MediaPlaceholder } from "@/components/media-placeholder";
import { CAIXA_MS, CENTRO_MS, ZOOM_MS, ZOOM_PONTO, type PontoMapa } from "@/lib/mapa";
import { cn } from "@/lib/utils";

const PIN = `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="48" viewBox="0 0 36 48" aria-hidden="true">
  <path d="M18 46C18 46 32 28.5 32 17.5C32 9.5 25.7 3 18 3C10.3 3 4 9.5 4 17.5C4 28.5 18 46 18 46Z" fill="#063d2b" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M18 12.2 12.2 16.8V23.2h3.2v-3.8h5.2v3.8h3.2v-6.4L18 12.2z" fill="#fff"/>
</svg>`;

const limites: [[number, number], [number, number]] = [
  [CAIXA_MS.sul, CAIXA_MS.oeste],
  [CAIXA_MS.norte, CAIXA_MS.leste],
];

function encaixarPopup(popup: L.Popup) {
  const map = popup.getPane()?.closest(".leaflet-container");
  const el = popup.getElement();
  const leaflet = (popup as L.Popup & { _map?: L.Map })._map;
  if (!el || !leaflet || !(map instanceof HTMLElement)) return;
  const mapa = map.getBoundingClientRect();
  const caixa = el.getBoundingClientRect();
  const margem = 16;
  const margemEsquerda = 48;
  let x = 0;
  let y = 0;
  if (caixa.top < mapa.top + margem) y = caixa.top - (mapa.top + margem);
  else if (caixa.bottom > mapa.bottom - margem) y = caixa.bottom - (mapa.bottom - margem);
  if (caixa.left < mapa.left + margemEsquerda) x = caixa.left - (mapa.left + margemEsquerda);
  else if (caixa.right > mapa.right - margem) x = caixa.right - (mapa.right - margem);
  if (x || y) leaflet.panBy([x, y], { animate: true });
}

function PopupAldeia({ ponto }: { ponto: PontoMapa }) {
  const popup = useRef<L.Popup | null>(null);

  function ajustar() {
    const atual = popup.current;
    if (atual) encaixarPopup(atual);
  }

  return (
    <Popup
      minWidth={220}
      maxWidth={240}
      autoPanPadding={[24, 24]}
      eventHandlers={{
        add(event) {
          if (event.target instanceof L.Popup) {
            popup.current = event.target;
            requestAnimationFrame(ajustar);
          }
        },
      }}
    >
      <article className="w-[220px] overflow-hidden">
        {ponto.imagem ? (
          // O Leaflet move o nó do popup; next/image não acompanha.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ponto.imagem}
            alt=""
            className="h-28 w-full object-cover"
            onLoad={ajustar}
          />
        ) : (
          <MediaPlaceholder className="h-20" />
        )}
        <div className="flex items-center gap-2 px-3 py-2">
          <div className="min-w-0">
            <span className="block truncate text-sm font-semibold leading-tight text-primary">
              {ponto.nome}
            </span>
            {ponto.localizacao ? (
              <span className="block truncate text-xs leading-tight text-muted-foreground">
                {ponto.localizacao}
              </span>
            ) : null}
          </div>
          <Link
            href={ponto.href}
            aria-label={`Ver ${ponto.nome}`}
            className="ml-auto grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-primary"
          >
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </article>
    </Popup>
  );
}

function Clique({ onPick }: { onPick: (latitude: number, longitude: number) => void }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

/** Com ponto, aproxima. Sem ponto, mostra Mato Grosso do Sul. */
function Enquadramento({
  marcador,
  pontos,
  interativo,
}: {
  marcador: { latitude: number; longitude: number } | null;
  pontos: { latitude: number; longitude: number }[];
  interativo: boolean;
}) {
  const map = useMap();
  const chave = interativo
    ? marcador
      ? `${marcador.latitude.toFixed(5)},${marcador.longitude.toFixed(5)}`
      : ""
    : pontos.map((ponto) => `${ponto.latitude.toFixed(5)},${ponto.longitude.toFixed(5)}`).join("|");
  const primeira = useRef(true);

  useEffect(() => {
    const inicio = primeira.current;
    primeira.current = false;

    if (interativo) {
      if (!marcador) {
        if (!inicio) map.setView(CENTRO_MS, ZOOM_MS);
        return;
      }
      if (inicio) return;
      const zoom = map.getZoom() > ZOOM_MS ? map.getZoom() : ZOOM_PONTO;
      map.flyTo([marcador.latitude, marcador.longitude], zoom, { duration: 0.45 });
      return;
    }

    if (pontos.length === 0) {
      map.setView(CENTRO_MS, ZOOM_MS);
      return;
    }
    if (pontos.length === 1) {
      map.setView([pontos[0].latitude, pontos[0].longitude], ZOOM_PONTO);
      return;
    }
    map.fitBounds(
      L.latLngBounds(pontos.map((ponto) => [ponto.latitude, ponto.longitude])),
      { padding: [32, 32], maxZoom: ZOOM_PONTO },
    );
    // A chave já resume marcador e pontos; o array muda de identidade a cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave, map]);

  return null;
}

export function MapaMs({
  pontos = [],
  marcador = null,
  onPick,
  className,
  altura = "h-[320px]",
  rotulo,
}: {
  pontos?: PontoMapa[];
  marcador?: { latitude: number; longitude: number } | null;
  onPick?: (latitude: number, longitude: number) => void;
  className?: string;
  altura?: string;
  rotulo: string;
}) {
  const foco = marcador ?? (pontos.length === 1 ? pontos[0] : null);

  const pin = useMemo(
    () =>
      L.divIcon({
        className: "border-0 bg-transparent",
        html: `<span style="display:block;filter:drop-shadow(0 2px 3px rgba(23,35,30,.35))">${PIN}</span>`,
        iconSize: [36, 48],
        iconAnchor: [18, 46],
        popupAnchor: [0, -42],
      }),
    [],
  );

  return (
    <div
      role="region"
      aria-label={rotulo}
      className={cn("relative z-0 isolate overflow-hidden rounded-xl border", className)}
    >
      <MapContainer
        center={foco ? [foco.latitude, foco.longitude] : CENTRO_MS}
        zoom={foco ? ZOOM_PONTO : ZOOM_MS}
        minZoom={5}
        maxZoom={16}
        maxBounds={limites}
        maxBoundsViscosity={1}
        scrollWheelZoom={false}
        className={cn(altura, "z-0 w-full", onPick && "cursor-crosshair")}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Enquadramento marcador={marcador} pontos={pontos} interativo={Boolean(onPick)} />
        {onPick ? <Clique onPick={onPick} /> : null}
        {marcador ? (
          <Marker
            position={[marcador.latitude, marcador.longitude]}
            icon={pin}
            draggable={Boolean(onPick)}
            eventHandlers={
              onPick
                ? {
                    dragend(event: LeafletEvent) {
                      const alvo = event.target;
                      if (alvo instanceof L.Marker) {
                        const pos = alvo.getLatLng();
                        onPick(pos.lat, pos.lng);
                      }
                    },
                  }
                : undefined
            }
          />
        ) : null}
        {pontos.map((ponto) => (
          <Marker key={ponto.id} position={[ponto.latitude, ponto.longitude]} icon={pin}>
            <PopupAldeia ponto={ponto} />
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

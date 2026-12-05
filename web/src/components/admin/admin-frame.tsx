"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { AdminLoading } from "@/components/admin/admin-loading";
import { AdminNav } from "@/components/admin/admin-nav";

type Navegacao = { destino: string; origem: string };

export function AdminFrame({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Navegacao | null>(null);

  useEffect(() => {
    if (!pending) return;
    const ver = () => {
      const agora = window.location.pathname + window.location.search;
      if (agora !== pending.origem) setPending(null);
    };
    ver();
    const id = window.setInterval(ver, 50);
    return () => window.clearInterval(id);
  }, [pending]);

  function onClick(event: MouseEvent<HTMLElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const alvo = (event.target as HTMLElement | null)?.closest("a");
    if (!alvo || alvo.target === "_blank" || alvo.hasAttribute("download")) return;

    const url = new URL(alvo.href, window.location.href);
    if (url.origin !== window.location.origin || !url.pathname.startsWith("/admin")) return;

    const destino = url.pathname + url.search;
    const origem = window.location.pathname + window.location.search;
    if (destino === origem) return;
    setPending({ destino, origem });
  }

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-10" onClick={onClick}>
      <AdminNav />
      <div className="min-w-0 flex-1">{pending ? <AdminLoading /> : children}</div>
    </div>
  );
}

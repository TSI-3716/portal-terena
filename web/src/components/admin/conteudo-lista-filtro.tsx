"use client";

import { useState } from "react";
import Link from "next/link";
import { PageHeading } from "@/components/site-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { noticiaStatusLabel } from "@/lib/schemas";
import { conteudoHref, secoes, type SecaoSlug } from "@/lib/secoes";

export type ConteudoListaItem = {
  id_conteudo: number;
  titulo: string;
  id_tipo: number;
  data_publicacao: string | null;
  status: string;
};

export type CategoriaFiltro = {
  id_tipo: number;
  slug: string;
  nome: string;
};

export function ConteudoListaFiltro({
  slug,
  categorias,
  tipos,
  conteudos,
  categoriaInicial = "",
}: {
  slug: SecaoSlug;
  categorias: CategoriaFiltro[];
  tipos: CategoriaFiltro[];
  conteudos: ConteudoListaItem[];
  categoriaInicial?: string;
}) {
  const config = secoes[slug];
  const [categoria, setCategoria] = useState(categoriaInicial);

  function selecionar(slugCategoria: string) {
    setCategoria(slugCategoria);
    const params = new URLSearchParams(window.location.search);
    if (slugCategoria) params.set("categoria", slugCategoria);
    else params.delete("categoria");
    params.delete("ok");
    params.delete("erro");
    const query = params.toString();
    window.history.replaceState(null, "", query ? `${config.admin}?${query}` : config.admin);
  }

  const ativa = categorias.find((tipo) => tipo.slug === categoria);
  const visiveis = ativa ? conteudos.filter((item) => item.id_tipo === ativa.id_tipo) : conteudos;

  return (
    <>
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <PageHeading title={config.titulo} description={config.descricaoAdmin} />
        <Button asChild>
          <Link href={`${config.admin}/novo${ativa ? `?categoria=${ativa.slug}` : ""}`}>
            Novo conteúdo
          </Link>
        </Button>
      </div>

      {categorias.length > 0 ? (
        <nav aria-label="Categorias" className="mb-6 flex flex-wrap gap-2">
          <Button
            type="button"
            variant={ativa ? "outline" : "default"}
            size="sm"
            onClick={() => selecionar("")}
          >
            Todas ({conteudos.length})
          </Button>
          {categorias.map((tipo) => {
            const total = conteudos.filter((item) => item.id_tipo === tipo.id_tipo).length;
            return (
              <Button
                key={tipo.id_tipo}
                type="button"
                variant={ativa?.id_tipo === tipo.id_tipo ? "default" : "outline"}
                size="sm"
                onClick={() => selecionar(tipo.slug)}
              >
                {tipo.nome} ({total})
              </Button>
            );
          })}
        </nav>
      ) : null}

      {visiveis.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nada cadastrado {ativa ? `em “${ativa.nome}”` : "ainda"}. Use “Novo conteúdo” para começar.
        </p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border">
          {visiveis.map((item) => {
            const tipo = tipos.find((categoriaItem) => categoriaItem.id_tipo === item.id_tipo);
            return (
              <li key={item.id_conteudo} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-primary">{item.titulo}</p>
                  <p className="text-sm text-muted-foreground">
                    {[tipo?.nome, formatDate(item.data_publicacao)].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <Badge variant={item.status === "publicado" ? "default" : "secondary"}>
                  {noticiaStatusLabel[item.status as "publicado" | "rascunho"] ?? item.status}
                </Badge>
                <div className="flex gap-2">
                  {item.status === "publicado" ? (
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={conteudoHref(slug, item.id_conteudo, tipo?.slug)}>Ver no portal</Link>
                    </Button>
                  ) : null}
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`${config.admin}/${item.id_conteudo}`}>Editar</Link>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

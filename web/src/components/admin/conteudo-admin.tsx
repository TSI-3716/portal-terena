import Link from "next/link";
import { notFound } from "next/navigation";
import { ConteudoListaFiltro } from "@/components/admin/conteudo-lista-filtro";
import { AvisoDaRota } from "@/components/aviso";
import { Carimbos } from "@/components/admin/carimbos";
import { ConteudoForm } from "@/components/admin/conteudo-form";
import { PageHeading } from "@/components/site-layout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getSecao, listAldeias, tiposDaSecao, type Secao } from "@/lib/conteudo";
import { getConteudoAdmin, listConteudosAdmin } from "@/lib/conteudos-admin";
import { listGaleria } from "@/lib/galeria";
import { conteudoHref, secoes, type SecaoSlug } from "@/lib/secoes";
import { resolveImageUrl } from "@/lib/storage";

/** Categorias que aceitam conteúdo: as subcategorias, ou a própria seção se não houver. */
function opcoesCategoria(secao: Secao) {
  const tipos = secao.categorias.length > 0 ? secao.categorias : [secao.raiz];
  return tipos.map((tipo) => ({ value: String(tipo.id_tipo), label: tipo.nome }));
}

function SecaoAusente({ slug }: { slug: SecaoSlug }) {
  return (
    <Alert variant="destructive">
      <AlertDescription>
        O tipo de conteúdo “{secoes[slug].titulo}” não foi encontrado. Aplique a migration
        20261126120000_ajustes_relatorio_celeny.sql no Supabase.
      </AlertDescription>
    </Alert>
  );
}

export async function ConteudoAdminLista({
  slug,
  categoria,
  ok,
  erro,
}: {
  slug: SecaoSlug;
  categoria?: string;
  ok?: string;
  erro?: string;
}) {
  const config = secoes[slug];
  const secao = await getSecao(slug);
  if (!secao) {
    return (
      <>
        <PageHeading title={config.titulo} />
        <SecaoAusente slug={slug} />
      </>
    );
  }

  const conteudos = await listConteudosAdmin(tiposDaSecao(secao));
  const paraFiltro = (tipo: { id_tipo: number; slug: string | null; nome: string }) =>
    tipo.slug ? [{ id_tipo: tipo.id_tipo, slug: tipo.slug, nome: tipo.nome }] : [];
  const categorias = secao.categorias.flatMap(paraFiltro);

  return (
    <>
      <AvisoDaRota ok={ok} erro={erro} />
      <ConteudoListaFiltro
        slug={slug}
        categorias={categorias}
        tipos={[secao.raiz, ...secao.categorias].flatMap(paraFiltro)}
        conteudos={conteudos.map((item) => ({
          id_conteudo: item.id_conteudo,
          titulo: item.titulo,
          id_tipo: item.id_tipo,
          data_publicacao: item.data_publicacao,
          status: item.status,
        }))}
        categoriaInicial={categoria}
      />
    </>
  );
}

async function aldeiaOptions() {
  const aldeias = await listAldeias();
  return aldeias.map((aldeia) => ({ value: String(aldeia.id_aldeia), label: aldeia.nome }));
}

export async function ConteudoAdminNovo({ slug, categoria }: { slug: SecaoSlug; categoria?: string }) {
  const secao = await getSecao(slug);
  if (!secao) return <SecaoAusente slug={slug} />;
  const escolhida = secao.categorias.find((tipo) => tipo.slug === categoria);

  return (
    <>
      <PageHeading title={`Novo conteúdo — ${secoes[slug].titulo}`} />
      <div className="mt-6">
        <ConteudoForm
          secao={slug}
          id={null}
          initial={escolhida ? { id_tipo: String(escolhida.id_tipo) } : undefined}
          categorias={opcoesCategoria(secao)}
          aldeias={await aldeiaOptions()}
        />
      </div>
    </>
  );
}

export async function ConteudoAdminEditar({
  slug,
  rawId,
  erro,
}: {
  slug: SecaoSlug;
  rawId: string;
  erro?: string;
}) {
  const id = Number(rawId);
  const [secao, conteudo] = await Promise.all([getSecao(slug), getConteudoAdmin(id)]);
  if (!secao) return <SecaoAusente slug={slug} />;
  if (!conteudo || !tiposDaSecao(secao).includes(conteudo.id_tipo)) notFound();

  const [galeria, aldeias] = await Promise.all([
    listGaleria("conteudo", conteudo.id_conteudo),
    aldeiaOptions(),
  ]);
  const tipo = [secao.raiz, ...secao.categorias].find((item) => item.id_tipo === conteudo.id_tipo);

  return (
    <>
      <div className="mb-2 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <PageHeading title={`Editar conteúdo — ${secoes[slug].titulo}`} description={conteudo.titulo} />
        {conteudo.status === "publicado" ? (
          <Button variant="outline" asChild>
            <Link href={conteudoHref(slug, conteudo.id_conteudo, tipo?.slug)}>Ver no portal</Link>
          </Button>
        ) : null}
      </div>
      <Carimbos criadoEm={conteudo.criado_em} atualizadoEm={conteudo.atualizado_em} />
      <AvisoDaRota erro={erro} />
      <ConteudoForm
        secao={slug}
        id={conteudo.id_conteudo}
        initial={{
          titulo: conteudo.titulo,
          id_tipo: String(conteudo.id_tipo),
          resumo: conteudo.resumo ?? "",
          descricao: conteudo.descricao ?? "",
          data_publicacao: conteudo.data_publicacao ?? "",
          status: conteudo.status,
          fonte: conteudo.fonte ?? "",
          id_aldeia: conteudo.id_aldeia ? String(conteudo.id_aldeia) : "",
          destaque: conteudo.destaque,
        }}
        categorias={opcoesCategoria(secao)}
        aldeias={aldeias}
        imageUrl={resolveImageUrl(conteudo.imagem)}
        galeria={galeria}
      />
    </>
  );
}

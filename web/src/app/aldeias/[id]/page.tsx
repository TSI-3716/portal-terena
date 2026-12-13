import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AldeiaContatos } from "@/components/aldeia-contatos";
import { ContentCard, InfoList } from "@/components/content-blocks";
import { AudioPlayer, FonteValor, GaleriaPublica } from "@/components/conteudo-detalhe";
import { Hero } from "@/components/hero";
import { NoticiaList } from "@/components/noticia-list";
import { Container, PageSection, SectionHeader } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import {
  INAMATY_HREF,
  aldeiaHref,
  getAldeia,
  listContatosAldeia,
} from "@/lib/conteudo";
import { formatDate } from "@/lib/format";
import { listGaleria } from "@/lib/galeria";
import { listNoticiasPublicas } from "@/lib/noticias";
import { resolveImageUrl } from "@/lib/storage";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const aldeia = await getAldeia(Number(id));
  return { title: aldeia?.nome ?? "Aldeia" };
}

export default async function AldeiaPage({ params }: Props) {
  const { id } = await params;
  const aldeia = await getAldeia(Number(id));
  if (!aldeia) notFound();
  if (aldeiaHref(aldeia) === INAMATY_HREF) redirect(INAMATY_HREF);

  const [contatos, noticias, galeria] = await Promise.all([
    listContatosAldeia(aldeia.id_aldeia),
    listNoticiasPublicas("", 6, aldeia.id_aldeia),
    listGaleria("aldeia", aldeia.id_aldeia),
  ]);

  return (
    <>
      <Hero
        eyebrow="Aldeia"
        title={aldeia.nome}
        description={aldeia.localizacao ?? "Mato Grosso do Sul"}
        imageSrc={resolveImageUrl(aldeia.imagem)}
        imageAlt={aldeia.nome}
      />
      {aldeia.audio ? (
        <Container className="pt-6">
          <AudioPlayer src={resolveImageUrl(aldeia.audio)} />
        </Container>
      ) : null}
      <PageSection className={aldeia.audio ? "pt-6" : undefined}>
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <ContentCard title="Sobre a aldeia">
            {aldeia.descricao ? (
              <div className="space-y-3 text-justify leading-relaxed text-foreground/90">
                {aldeia.descricao
                  .split(/\n+/)
                  .map((paragrafo) => paragrafo.trim())
                  .filter(Boolean)
                  .map((paragrafo, index) => (
                    <p key={index}>{paragrafo}</p>
                  ))}
              </div>
            ) : (
              <p className="text-justify leading-relaxed text-foreground/90">
                A descrição desta aldeia ainda não foi cadastrada.
              </p>
            )}
          </ContentCard>
          <ContentCard title="Informações">
            <InfoList
              items={[
                { label: "Nome", value: aldeia.nome },
                { label: "Povo", value: "Terena" },
                ...(aldeia.localizacao
                  ? [{ label: "Localização", value: aldeia.localizacao }]
                  : []),
                ...(aldeia.latitude != null && aldeia.longitude != null
                  ? [{ label: "Coordenadas", value: `${aldeia.latitude}, ${aldeia.longitude}` }]
                  : []),
                ...(aldeia.data_fundacao
                  ? [{ label: "Fundação", value: formatDate(aldeia.data_fundacao) }]
                  : []),
                ...(aldeia.fonte
                  ? [{ label: "Fonte", value: <FonteValor fonte={aldeia.fonte} /> }]
                  : []),
              ]}
            />
          </ContentCard>
        </div>
      </PageSection>
      {galeria.length > 0 ? (
        <PageSection className="pt-0">
          <GaleriaPublica imagens={galeria} titulo={aldeia.nome} />
        </PageSection>
      ) : null}
      {contatos.length > 0 ? (
        <PageSection className="pt-0">
          <SectionHeader title="Contato" />
          <AldeiaContatos contatos={contatos} />
        </PageSection>
      ) : null}
      <PageSection muted>
        <SectionHeader title="Notícias recentes" />
        <NoticiaList
          noticias={noticias}
          empty="Ainda não há notícias publicadas sobre esta aldeia."
        />
        <Button variant="outline" className="mt-8" asChild>
          <Link href="/aldeias">Voltar para aldeias</Link>
        </Button>
      </PageSection>
    </>
  );
}

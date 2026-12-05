import Link from "next/link";
import { Hero } from "@/components/hero";
import { NoticiaList } from "@/components/noticia-list";
import { CardGrid, SiteCard } from "@/components/site-card";
import { PageSection, SectionHeader } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { VillageMap } from "@/components/village-map-client";
import { staticImage } from "@/lib/images";
import { listAldeias, pontosNoMapa } from "@/lib/conteudo";
import { listNoticiasPublicas } from "@/lib/noticias";
import { resumirTexto } from "@/lib/text";

export default async function HomePage() {
  const [noticias, aldeias] = await Promise.all([listNoticiasPublicas("", 3), listAldeias()]);
  return (
    <>

      <Hero
        slides={[
          {
            eyebrow: "Portal Terena",
            title: "Povo Terena",
            description: "Conheça nossa história, cultura e território.",
            imageSrc: staticImage("carrossel_1"),
            imageAlt: "Povo Terena",
          },
          {
            eyebrow: "Nossa cultura",
            title: "Tradição e identidade",
            description: "Conheça a cultura e as tradições do povo Terena.",
            imageSrc: staticImage("carrossel_2"),
            imageAlt: "Cultura Terena",
          },
          {
            eyebrow: "Nossas aldeias",
            title: "Território e comunidade",
            description: "Conheça as aldeias e comunidades Terena.",
            imageSrc: staticImage("carrossel_3"),
            imageAlt: "Aldeia Terena",
          },
        ]}
      />

      <PageSection>
        <SectionHeader
          title="Nossas Aldeias"
          description="Explore nossas aldeias no mapa e conheça onde estamos."
          action={
            <Button variant="outline" asChild>
              <Link href="/aldeias">Ver todas as aldeias</Link>
            </Button>
          }
        />
        <VillageMap pontos={pontosNoMapa(aldeias)} />
      </PageSection>
      <PageSection muted>
        <SectionHeader
          title="Destaques"
          action={
            <Button variant="outline" asChild>
              <Link href="/noticias">Ver notícias</Link>
            </Button>
          }
        />
        <CardGrid>
          <SiteCard
            search="dança bate pau cultura"
            title="Dança do Bate-Pau"
            imageSrc={staticImage("cultura_2")}
            imageAlt="Dança do Bate-Pau"
            description={resumirTexto("Expressão cultural que representa força, união e respeito.")}
            href="/cultura"
            hrefLabel="Ver mais"
          />
          <SiteCard
            search="juventude terena ação"
            title="Juventude Terena"
            imageSrc={staticImage("juventude_1")}
            imageAlt="Juventude Terena"
            description={resumirTexto("Protagonismo, aprendizado, participação e transformação.")}
            href="/juventude"
            hrefLabel="Conheça"
          />
          <SiteCard
            search="artesanato terena"
            title="Artesanato Terena"
            imageSrc={staticImage("feira_p1")}
            imageAlt="Artesanato Terena"
            description="Valorize o trabalho das artesãs e artesãos Terena."
            href="/artesanato"
            hrefLabel="Conheça"
          />
        </CardGrid>
      </PageSection>
      {noticias.length > 0 ? (
        <PageSection>
          <SectionHeader
            title="Notícias"
            action={
              <Button variant="outline" asChild>
                <Link href="/noticias">Ver notícias</Link>
              </Button>
            }
          />
          <NoticiaList noticias={noticias} />
        </PageSection>
      ) : null}
    </>
  );
}

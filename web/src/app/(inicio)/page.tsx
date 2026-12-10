import Link from "next/link";
import { AudioPlayer } from "@/components/conteudo-detalhe";
import { Hero } from "@/components/hero";
import { NoticiaList } from "@/components/noticia-list";
import { CardGrid, SiteCard } from "@/components/site-card";
import { Container, PageSection, SectionHeader } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { VillageMap } from "@/components/village-map-client";
import { staticImage } from "@/lib/images";
import { listAldeias, pontosNoMapa } from "@/lib/conteudo";
import { listNoticiasPublicas } from "@/lib/noticias";
import { getPublicAssetUrl } from "@/lib/storage";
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
      <Container className="pt-6">
        <AudioPlayer
          src={getPublicAssetUrl("pagina-inicial-audio/inicial.mp3")}
          label="Áudio da página inicial"
        />
      </Container>

      <PageSection className="pt-6">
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

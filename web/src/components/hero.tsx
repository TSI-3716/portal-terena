"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Container } from "@/components/site-layout";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

const AUTOPLAY_MS = 5000;

type HeroSlide = {
  eyebrow: string;
  title: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  imageClassName?: string;
};

type HeroProps = {
  eyebrow?: string;
  title?: string;
  description?: string;
  imageSrc?: string;
  imageAlt?: string;
  imageClassName?: string;
  contained?: boolean;
  slides?: HeroSlide[];
};

function HeroPanel({
  slide,
  heading = false,
  priority = false,
  roomForArrows = false,
  rounded = true,
}: {
  slide: HeroSlide;
  heading?: boolean;
  priority?: boolean;
  roomForArrows?: boolean;
  rounded?: boolean;
}) {
  const Title = heading ? "h1" : "p";

  return (
    <section className={cn("relative isolate overflow-hidden bg-primary", rounded && "rounded-xl")}>
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-green2 to-brown" />
      {slide.imageSrc ? (
        <Image
          src={slide.imageSrc}
          alt={slide.imageAlt ?? ""}
          fill
          preload={priority}
          sizes="(max-width: 768px) 100vw, 1152px"
          className={cn("object-cover object-center", slide.imageClassName)}
        />
      ) : null}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-r to-primary/20",
          slide.imageSrc ? "from-primary/90 via-primary/65" : "from-primary/95 via-primary/75",
        )}
      />
      <div
        className={cn(
          "relative flex min-h-[260px] max-w-xl flex-col justify-center gap-3 py-10 pr-6 text-primary-foreground md:min-h-[280px] md:pr-10",
          roomForArrows ? "pl-14 md:pl-16" : "pl-6 md:pl-10",
        )}
      >
        <p className="text-xs font-semibold tracking-[0.16em] uppercase opacity-90">{slide.eyebrow}</p>
        <Title className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">{slide.title}</Title>
        <p className="text-base leading-relaxed text-primary-foreground/85">{slide.description}</p>
      </div>
    </section>
  );
}

function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!api) return;
    const sync = () => setCurrent(api.selectedScrollSnap());
    sync();
    api.on("select", sync);
    return () => {
      api.off("select", sync);
    };
  }, [api]);

  useEffect(() => {
    if (!api || paused) return;
    const id = window.setInterval(() => {
      if (!document.hidden) api.scrollNext();
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [api, paused]);

  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      className="z-0 w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
    >
      <CarouselContent className="ml-0" viewportClassName="rounded-xl">
        {slides.map((slide, index) => (
          <CarouselItem key={`${slide.title}-${slide.imageSrc ?? index}`} className="pl-0">
            <HeroPanel
              slide={slide}
              heading={index === current}
              priority={index === 0}
              roomForArrows
              rounded={false}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="left-3 border-white/30 bg-black/30 text-white hover:bg-black/50 hover:text-white" />
      <CarouselNext className="right-3 border-white/30 bg-black/30 text-white hover:bg-black/50 hover:text-white" />
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1">
        {slides.map((slide, index) => {
          const active = current === index;
          return (
            <button
              key={`${slide.title}-indicador`}
              type="button"
              onClick={() => api?.scrollTo(index)}
              aria-label={`Ir para o slide ${index + 1}`}
              aria-current={active ? "true" : undefined}
              className="flex size-6 items-center justify-center"
            >
              <span
                className={cn(
                  "h-2 rounded-full bg-white transition-all",
                  active ? "w-6" : "w-2 opacity-50",
                )}
              />
            </button>
          );
        })}
      </div>
    </Carousel>
  );
}

export function Hero({
  eyebrow = "",
  title = "",
  description = "",
  imageSrc,
  imageAlt = "",
  imageClassName,
  contained = true,
  slides,
}: HeroProps) {
  const varios = slides && slides.length > 1;
  const content = varios ? (
    <HeroCarousel slides={slides} />
  ) : (
    <HeroPanel
      slide={
        slides?.[0] ?? { eyebrow, title, description, imageSrc, imageAlt, imageClassName }
      }
      heading
      priority
    />
  );

  if (!contained) return content;
  return <Container className="pt-4">{content}</Container>;
}

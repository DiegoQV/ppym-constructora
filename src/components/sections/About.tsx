import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { TechoPropioLogo } from "@/components/ui/TechoPropioLogo";
import { company } from "@/data/company";
import { technicalEntity } from "@/data/navigation";
import { featuredHousePhoto } from "@/data/projects";
import { createWhatsAppUrl } from "@/lib/whatsapp";

export function About() {
  const advisoryUrl = createWhatsAppUrl(
    company.phone,
    "Hola, quisiera recibir orientación sobre mi proyecto.",
  );

  return (
    <section
      id="nosotros"
      aria-labelledby="about-title"
      className="scroll-mt-20 overflow-x-clip border-t border-charcoal/15 bg-[#ebeae5] py-14 text-charcoal sm:py-20 lg:scroll-mt-24 lg:py-[clamp(4.5rem,6.5vw,6.75rem)]"
    >
      <Container>
        <p className="section-label flex items-center gap-3 border-b border-charcoal/18 pb-4 text-charcoal sm:pb-5">
          <span aria-hidden className="h-0.5 w-7 bg-technical-yellow" />
          Nosotros
        </p>
      </Container>

      <div className="about-bleed mx-auto w-full px-6 sm:px-6 lg:mx-0 lg:max-w-none lg:pr-0">
        <Reveal className="about-reveal mt-8 grid gap-y-8 sm:mt-10 sm:gap-y-10 lg:mt-12 lg:grid-cols-[minmax(0,24.5rem)_minmax(0,1fr)] lg:items-center lg:gap-x-[clamp(3rem,5.5vw,6rem)] xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
          <div className="about-intro">
            <h2
              id="about-title"
              className="font-heading text-[clamp(2.5rem,11vw,3.25rem)] font-bold leading-[0.98] tracking-[-0.048em] text-charcoal sm:text-[clamp(3.15rem,6vw,4.25rem)] lg:text-[clamp(3.5rem,4.5vw,4.5rem)] lg:leading-[0.95]"
            >
              Rigor técnico
              <br />
              en cada etapa.
            </h2>

            <p className="mt-5 max-w-[28ch] text-balance font-heading text-xl font-semibold leading-[1.32] tracking-[-0.018em] text-charcoal sm:mt-6 sm:text-[1.375rem]">
              Constructora y consultora en {company.city}, {company.region}.
            </p>

            <p className="mt-4 max-w-[38ch] text-base leading-[1.68] text-charcoal/78 sm:text-[1.0625rem]">
              Coordinamos la revisión del predio, los trámites, los planos y la construcción en un solo equipo, según la etapa de cada proyecto.
            </p>

            <div className="mt-7 sm:mt-9">
              <a
                href={advisoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-11 items-center gap-3 border-b-2 border-technical-yellow pb-2 text-[0.9375rem] font-semibold tracking-[-0.01em] text-charcoal transition-colors hover:border-charcoal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-charcoal"
              >
                Conversar sobre mi proyecto
                <ArrowUpRight
                  aria-hidden
                  className="size-4 shrink-0 transition-transform duration-300 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                />
              </a>
            </div>
          </div>

          <figure className="about-figure min-w-0">
            <div className="about-photo-frame relative aspect-[4/3] overflow-hidden bg-charcoal/10 sm:aspect-[16/10] lg:aspect-auto lg:h-[clamp(25.5rem,35vw,32.5rem)]">
              <Image
                src={featuredHousePhoto.src}
                alt={featuredHousePhoto.alt}
                fill
                sizes="(min-width: 1280px) 62vw, (min-width: 1024px) 60vw, calc(100vw - 3rem)"
                className="object-cover object-[50%_42%] scale-[1.15] origin-[76%_44%]"
              />
            </div>

            <figcaption className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-0.5 lg:pr-8">
              <span className="technical-label text-charcoal">
                Vivienda terminada
              </span>
              <span className="text-sm font-medium leading-snug text-charcoal/75">
                {featuredHousePhoto.caption}
              </span>
            </figcaption>
          </figure>
        </Reveal>
      </div>

      <Container>
        <Reveal className="about-reveal about-facts mt-9 border-y border-charcoal/18 sm:mt-11 lg:mt-12 lg:grid lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
          <p className="flex items-center gap-3.5 border-l-2 border-technical-yellow py-4 pl-4 sm:pl-5 lg:py-5 xl:pl-6">
            <span className="technical-label text-charcoal/80">Desde</span>
            <strong className="font-heading text-[2.25rem] font-semibold leading-none tracking-[-0.045em] text-charcoal sm:text-[2.5rem]">
              {company.activitiesStarted}
            </strong>
          </p>

          <div className="flex items-center gap-4 border-t border-charcoal/18 py-4 lg:border-l lg:border-t-0 lg:py-5 lg:pl-8 xl:pl-10">
            <div className="shrink-0 border border-charcoal/10 bg-white p-0.5">
              <TechoPropioLogo className="size-11 sm:size-12" />
            </div>
            <div className="min-w-0">
              <p className="font-heading text-[0.9375rem] font-semibold leading-tight text-charcoal sm:text-base">
                {technicalEntity.label}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-medium text-charcoal/78">
                <span>{technicalEntity.issuer}</span>
                <span className="font-mono text-[11px] font-semibold text-charcoal/90">
                  ET {technicalEntity.code}
                </span>
              </p>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

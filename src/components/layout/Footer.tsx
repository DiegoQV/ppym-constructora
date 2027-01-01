import Image from "next/image";
import { ArrowUp } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { company } from "@/data/company";
import { navigation, technicalEntity } from "@/data/navigation";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-charcoal font-medium text-white">
      <div aria-hidden className="technical-grid absolute inset-0 opacity-[.07]" />
      <Container className="relative">
        <div className="grid gap-10 border-b border-white/12 py-10 sm:py-12 lg:grid-cols-[1.08fr_.52fr_.72fr] lg:gap-14 lg:py-12">
          <div>
            <a href="#inicio" aria-label={`${company.shortName}, volver al inicio`} className="group inline-flex focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-technical-yellow">
              <span className="relative block h-22 w-40 overflow-hidden">
                <Image src="/logo/ppym-logo-navbar-inverse.webp" alt="" fill sizes="160px" className="scale-[1.14] object-contain object-left transition-transform duration-500 group-hover:scale-[1.19]" />
              </span>
              <span className="sr-only">{company.legalName}</span>
            </a>
            <p className="heading-wide mt-5 max-w-md text-balance text-xl font-bold leading-tight tracking-[-.03em] text-white/90 sm:text-2xl">Arquitectura, ingeniería y construcción articuladas <em className="not-italic text-technical-yellow">desde el territorio.</em></p>
            <p className="technical-label mt-5 text-technical-yellow">Desde {company.activitiesStarted} · {company.city}, {company.region}</p>
          </div>

          <nav aria-label="Navegación del pie de página">
            <p className="section-label text-white/90">Navegación</p>
            <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-1 lg:grid-cols-1">
              {navigation.map((item) => (
                <a key={item.href} href={item.href} className="footer-link group flex min-h-9 items-center text-sm font-bold text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-technical-yellow">
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </nav>

          <div>
            <p className="section-label text-white/90">Información de la empresa</p>
            <dl className="mt-5 space-y-5 text-sm">
              <div><dt className="technical-label text-white">Razón social</dt><dd className="mt-1.5 max-w-[25ch] leading-5 text-white/85">{company.legalName}</dd></div>
              <div><dt className="technical-label text-white">RUC</dt><dd className="mt-1.5 text-white/85">{company.ruc}</dd></div>
              <div><dt className="technical-label text-white">Ubicación</dt><dd className="mt-1.5 leading-5 text-white/85">{company.city}, {company.region}, {company.country}</dd></div>
              <div>
                <dt className="technical-label text-white">{technicalEntity.label}</dt>
                <dd className="mt-1.5 space-y-1 leading-5 text-white/85">
                  <span className="block font-mono text-xs font-semibold text-technical-yellow">ET {technicalEntity.code}</span>
                  <span className="block">Techo Propio · Ministerio de Vivienda</span>
                  <a href={technicalEntity.lookupUrl} className="inline-block font-semibold underline underline-offset-4 hover:text-technical-yellow focus-visible:outline-2 focus-visible:outline-technical-yellow">
                    Consultar en {technicalEntity.issuer}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="flex flex-col gap-5 py-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-white/75">© {new Date().getFullYear()} {company.shortName}. Todos los derechos reservados.</p>
          <div className="footer-bottom-actions flex items-center justify-between gap-6 sm:justify-end">
            <a href="/privacidad" className="flex min-h-11 items-center text-xs font-bold text-white/85 transition-colors hover:text-technical-yellow focus-visible:outline-2 focus-visible:outline-technical-yellow">Privacidad</a>
            <a href="#inicio" aria-label="Volver arriba" className="footer-back-to-top group flex min-h-11 items-center gap-3 border-l border-white/20 pl-5 text-xs font-bold text-white/85 transition-colors hover:text-technical-yellow focus-visible:outline-2 focus-visible:outline-technical-yellow">
              Volver arriba
              <span className="grid size-9 place-items-center border border-white/35 transition-colors group-hover:border-technical-yellow/70"><ArrowUp aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-y-1" /></span>
            </a>
          </div>
        </div>
      </Container>
    </footer>
  );
}

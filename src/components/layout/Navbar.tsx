"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { FloatingContact } from "@/components/ui/FloatingContact";
import { Container } from "@/components/ui/Container";
import { company } from "@/data/company";
import { navigation, technicalEntity } from "@/data/navigation";
import { subscribeHeroNavTheme, type HeroNavTheme } from "@/lib/hero-theme";
import { createWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navTheme, setNavTheme] = useState<HeroNavTheme>("ivory");
  const chatButton = useRef<HTMLButtonElement>(null);

  const advisoryUrl = createWhatsAppUrl(
    company.phone,
    "Hola, quisiera solicitar asesoría técnica.",
  );

  const isNight = navTheme === "night";

  useEffect(() => {
    return subscribeHeroNavTheme(setNavTheme);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md transition-colors duration-200 ease-out",
          isNight
            ? "border-white/10 bg-[#101C29]/84 text-[#F6F5F0]"
            : scrolled || open
              ? "border-[#171B1A]/10 bg-[#F6F5F0]/86 text-[#171B1A] shadow-[0_6px_24px_rgba(23,27,26,0.04)]"
              : "border-[#171B1A]/[0.07] bg-[#F6F5F0]/80 text-[#171B1A]",
        )}
      >
        <Container className="flex h-16 items-center justify-between sm:h-[4.5rem] lg:h-[5rem]">
          {/* Dual-mode Brand Logo (crisp pixel-aligned crossfade ivory <-> night) */}
          <a
            href="#inicio"
            onClick={() => setOpen(false)}
            aria-label={`${company.shortName}, ir al inicio`}
            className={cn(
              "group relative flex min-h-11 items-center transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4",
              isNight
                ? "focus-visible:outline-[#EBC04E]"
                : "focus-visible:outline-[#B88728]",
            )}
          >
            <span className="relative block h-12 w-[7rem] overflow-hidden sm:h-[3.35rem] sm:w-[7.75rem] lg:h-[3.75rem] lg:w-[8.75rem]">
              <Image
                src="/logo/ppym-logo-navbar.webp"
                alt=""
                aria-hidden={isNight}
                fill
                unoptimized
                loading="eager"
                sizes="144px"
                className={cn(
                  "scale-[1.08] object-contain object-left transition-opacity duration-200",
                  isNight ? "opacity-0" : "opacity-100",
                )}
              />
              <Image
                src="/logo/ppym-logo-navbar-inverse.webp"
                alt=""
                aria-hidden={!isNight}
                fill
                unoptimized
                loading="eager"
                sizes="144px"
                className={cn(
                  "scale-[1.08] object-contain object-left drop-shadow-[0_1px_6px_rgba(255,255,255,0.08)] transition-opacity duration-200",
                  isNight ? "opacity-100" : "opacity-0",
                )}
              />
            </span>
            <span className="sr-only">{company.legalName}</span>
          </a>

          {/* Editorial Primary Navigation */}
          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-1 min-[1180px]:flex xl:gap-2"
          >
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={cn(
                  "relative inline-flex min-h-11 items-center px-3.5 text-[13.5px] font-bold tracking-[0.015em] transition-colors duration-300 after:absolute after:inset-x-3.5 after:bottom-2.5 after:h-px after:origin-left after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:after:scale-x-100",
                  isNight
                    ? "text-[#F6F5F0]/78 after:bg-[#EBC04E] hover:text-[#F6F5F0] focus-visible:outline-[#EBC04E]"
                    : "text-[#171B1A]/75 after:bg-[#B88728] hover:text-[#171B1A] focus-visible:outline-[#B88728]",
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Architectural Desktop CTA */}
          <a
            href={advisoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contactar a PPYM por WhatsApp"
            className={cn(
              "group hidden min-h-[2.75rem] shrink-0 items-center justify-center gap-2.5 px-5 py-2.5 text-[13px] font-[750] tracking-[0.015em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 min-[1180px]:inline-flex",
              isNight
                ? "bg-[#EBC04E] text-[#101C29] hover:bg-[#F2C230] focus-visible:outline-[#EBC04E]"
                : "bg-[#171B1A] text-[#F6F5F0] hover:bg-[#252B29] focus-visible:outline-[#B88728]",
            )}
          >
            <span>Contactar</span>
            <ArrowUpRight
              aria-hidden
              className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>

          {/* Compact / Mobile Controls */}
          <div className="flex items-center gap-2 min-[1180px]:hidden">
            <button
              ref={chatButton}
              type="button"
              aria-label="Chat IA de PPYM"
              aria-haspopup="dialog"
              aria-expanded={assistantOpen}
              aria-controls={assistantOpen ? "project-assistant" : undefined}
              onClick={() => {
                setOpen(false);
                setAssistantOpen((value) => !value);
              }}
              className={cn(
                "group inline-flex min-h-11 shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-2",
                isNight
                  ? "focus-visible:outline-[#EBC04E]"
                  : "focus-visible:outline-[#B88728]",
              )}
            >
              <span
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-semibold tracking-[0.01em] transition-colors duration-300",
                  isNight
                    ? "border-[#EBC04E]/55 bg-[#101C29]/70 text-[#EBC04E] hover:border-[#EBC04E] hover:bg-[#17283A]"
                    : "border-[#171B1A]/18 bg-white/75 text-[#171B1A] hover:border-[#B88728] hover:bg-white",
                )}
              >
                <Image
                  src="/ppym-assistant.webp"
                  alt=""
                  width={20}
                  height={20}
                  className="size-5 shrink-0 object-contain"
                />
                <span>Chat IA</span>
              </span>
            </button>

            <button
              type="button"
              className={cn(
                "grid size-11 place-items-center transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2",
                isNight
                  ? "text-[#F6F5F0] focus-visible:outline-[#EBC04E]"
                  : "text-[#171B1A] focus-visible:outline-[#B88728]",
              )}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => {
                setAssistantOpen(false);
                setOpen((value) => !value);
              }}
            >
              {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
            </button>
          </div>
        </Container>

        {/* Mobile Architectural Drawer */}
        <div
          id="mobile-navigation"
          aria-hidden={!open}
          inert={!open}
          className={cn(
            "overflow-hidden border-t transition-[max-height,opacity,background-color] duration-300 min-[1180px]:hidden",
            isNight
              ? "border-white/10 bg-[#101C29] text-[#F6F5F0]"
              : "border-[#171B1A]/10 bg-[#F6F5F0] text-[#171B1A]",
            open
              ? "max-h-[calc(100dvh-4rem)] opacity-100 sm:max-h-[calc(100dvh-4.5rem)]"
              : "pointer-events-none max-h-0 opacity-0",
          )}
        >
          <nav
            aria-label="Navegación móvil"
            className="flex min-h-[calc(100dvh-4rem)] flex-col px-6 pb-8 pt-6 sm:min-h-[calc(100dvh-4.5rem)]"
          >
            <div className="divide-y divide-current/10">
              {navigation.map((item, index) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "group flex min-h-14 items-baseline justify-between py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                    isNight
                      ? "hover:text-[#EBC04E] focus-visible:outline-[#EBC04E]"
                      : "hover:text-[#8A6114] focus-visible:outline-[#B88728]",
                  )}
                >
                  <span className="heading-wide text-[1.5rem] font-extrabold uppercase tracking-[-0.025em]">
                    {item.label}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[11px] tracking-[0.08em]",
                      isNight ? "text-[#EBC04E]/80" : "text-[#B88728]",
                    )}
                  >
                    0{index + 1}
                  </span>
                </a>
              ))}
            </div>

            <div className="mt-auto space-y-5 pt-8">
              <a
                href={advisoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setOpen(false)}
                aria-label="Solicitar asesoría por WhatsApp"
                className={cn(
                  "flex min-h-12 w-full items-center justify-center gap-2.5 px-5 py-3 text-sm font-bold tracking-[0.01em] transition-colors",
                  isNight
                    ? "bg-[#EBC04E] text-[#101C29] hover:bg-[#F2C230]"
                    : "bg-[#171B1A] text-[#F6F5F0] hover:bg-[#252B29]",
                )}
              >
                <span>Solicitar asesoría</span>
                <ArrowUpRight aria-hidden className="size-4" />
              </a>

              <p
                className={cn(
                  "text-center font-mono text-[10.5px] tracking-[0.04em]",
                  isNight ? "text-[#9FB0C4]" : "text-[#626660]",
                )}
              >
                {technicalEntity.issuer} · ET {technicalEntity.code}
              </p>
            </div>
          </nav>
        </div>
      </header>

      <FloatingContact
        assistantOpen={assistantOpen}
        onOpenChange={setAssistantOpen}
        headerLauncher={chatButton}
      />
    </>
  );
}

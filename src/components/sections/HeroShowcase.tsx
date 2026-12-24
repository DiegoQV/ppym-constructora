"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { TechoPropioLogo } from "@/components/ui/TechoPropioLogo";
import { HeroArchitecturalStage } from "@/components/sections/HeroArchitecturalStage";
import { HERO_COPY, HERO_SCENES, type HeroSceneId } from "@/data/hero";
import { setHeroNavTheme } from "@/lib/hero-theme";
import { cn } from "@/lib/utils";

interface HeroShowcaseProps {
  advisoryUrl: string;
  accreditation: {
    label: string;
    issuer: string;
    code: string;
    lookupUrl: string;
  };
}

function StageIcon({ id, className }: { id: HeroSceneId; className?: string }) {
  const common = {
    viewBox: "0 0 18 18",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.35,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: cn("size-4 shrink-0", className),
  };

  switch (id) {
    case "planificacion":
      return (
        <svg {...common}>
          <path d="M2.75 13.75V4.25h12.5v9.5z" />
          <path d="M2.75 7.5h12.5" />
          <path d="M7.5 7.5v6.25" />
          <path d="M1.5 2.5h15" strokeWidth={1} opacity={0.55} />
        </svg>
      );
    case "diseno":
      return (
        <svg {...common}>
          <path d="M9 2.25 15 5.5v7L9 15.75 3 12.5v-7z" />
          <path d="M9 8.75 15 5.5" />
          <path d="M9 8.75 3 5.5" />
          <path d="M9 8.75v7" />
        </svg>
      );
    case "construccion":
      return (
        <svg {...common}>
          <path d="M2.25 6.25h13.5" />
          <path d="M3.5 6.25v8.25h11V6.25" />
          <path d="M7.5 14.5v-4.75h3v4.75" />
          <path d="M1.75 14.5h14.5" />
        </svg>
      );
    case "entrega":
      return (
        <svg {...common}>
          <path d="M13.6 11.45A5.6 5.6 0 0 1 6.55 4.4a5.75 5.75 0 1 0 7.05 7.05Z" />
          <path d="M12.75 3.5v2" strokeWidth={1.2} />
          <path d="M11.75 4.5h2" strokeWidth={1.2} />
        </svg>
      );
  }
}

export function HeroShowcase({ advisoryUrl, accreditation }: HeroShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = Boolean(prefersReducedMotion);

  const sectionRef = useRef<HTMLElement>(null);
  const desktopTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const mobileTabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [viewportMode, setViewportMode] = useState<"unknown" | "desktop" | "mobile">("unknown");
  const [activeIndex, setActiveIndex] = useState(0);

  // Detect active layout breakpoint for device-scoped image prefetching
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setViewportMode(mq.matches ? "desktop" : "mobile");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Single deterministic DOM scroll engine across ALL devices (phones, tablets, laptops, desktops, live resize & orientation changes)
  const rawProgress = useMotionValue(0);

  const springProgress = useSpring(rawProgress, {
    stiffness: 280,
    damping: 36,
    mass: 0.16,
  });

  // Under prefers-reduced-motion, keep direct user-controlled scroll crossfade with zero spring bounce or zoom
  const activeProgress = reducedMotion ? rawProgress : springProgress;

  const heroBgColor = useTransform(
    activeProgress,
    [0, 0.68, 0.75, 1],
    ["#F6F5F0", "#F6F5F0", "#101C29", "#101C29"],
  );

  const progressScale = useTransform(activeProgress, [0, 1], [0.06, 1]);
  const draftingGridOpacity = useTransform(activeProgress, [0, 0.16, 0.28], [0.35, 0.18, 0]);

  const measureAndSync = useCallback(() => {
    const heroEl = sectionRef.current;
    if (!heroEl) return;
    const rect = heroEl.getBoundingClientRect();
    const maxScroll = Math.max(1, heroEl.offsetHeight - window.innerHeight);
    const p = Math.max(0, Math.min(1, -rect.top / maxScroll));

    rawProgress.set(p);

    const nextIndex = p < 0.24 ? 0 : p < 0.48 ? 1 : p < 0.74 ? 2 : 3;
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));

    const heroCoversHeader = rect.bottom > 84;
    setHeroNavTheme(heroCoversHeader && p >= 0.74 ? "night" : "ivory");
  }, [rawProgress]);

  useEffect(() => {
    measureAndSync();
    const rafId = window.requestAnimationFrame(measureAndSync);

    window.addEventListener("scroll", measureAndSync, { passive: true });
    window.addEventListener("resize", measureAndSync, { passive: true });
    window.addEventListener("orientationchange", measureAndSync, { passive: true });

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && sectionRef.current) {
      observer = new ResizeObserver(measureAndSync);
      observer.observe(sectionRef.current);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", measureAndSync);
      window.removeEventListener("resize", measureAndSync);
      window.removeEventListener("orientationchange", measureAndSync);
      observer?.disconnect();
      setHeroNavTheme("ivory");
    };
  }, [measureAndSync]);

  // Unified stage navigation — works identically via tab click, tap, keyboard, scroll cue, or mobile horizontal swipe
  const selectStage = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(HERO_SCENES.length - 1, index));
      const track = sectionRef.current;
      if (!track) return;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetY = trackTop + maxScroll * HERO_SCENES[clamped].targetProgress;
      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    },
    [reducedMotion],
  );

  const handleStageKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
    variant: "desktop" | "mobile",
  ) => {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % HERO_SCENES.length;
    if (event.key === "ArrowLeft")
      next = (index - 1 + HERO_SCENES.length) % HERO_SCENES.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = HERO_SCENES.length - 1;
    if (next === null) return;
    event.preventDefault();
    selectStage(next);
    if (variant === "desktop") {
      desktopTabRefs.current[next]?.focus();
    } else {
      mobileTabRefs.current[next]?.focus();
    }
  };

  // Horizontal touch swipe on the mobile house stage also steps smoothly through the 4 stages
  const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 38 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;
    if (dx < 0 && activeIndex < HERO_SCENES.length - 1) {
      selectStage(activeIndex + 1);
    } else if (dx > 0 && activeIndex > 0) {
      selectStage(activeIndex - 1);
    }
  };

  const handleScrollCueClick = () => {
    if (activeIndex < HERO_SCENES.length - 1) {
      selectStage(activeIndex + 1);
    } else {
      document.getElementById("nosotros")?.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  };

  const activeScene = HERO_SCENES[activeIndex] ?? HERO_SCENES[0];
  const isNight = activeIndex === 3;

  return (
    <motion.section
      ref={sectionRef}
      id="inicio"
      aria-label="PPYM Constructora — Del terreno a la obra"
      style={{ backgroundColor: heroBgColor }}
      className="relative h-[265svh] sm:h-[280svh] lg:h-[300vh]"
    >
      {/* ================================================================= */}
      {/* DESKTOP FULL-BLEED SCROLL EXPERIENCE (>= 1024px)                  */}
      {/* ================================================================= */}
      <motion.div
        style={{ backgroundColor: heroBgColor }}
        className="sticky top-0 hidden h-[100svh] min-h-[580px] max-h-[1080px] flex-col justify-between overflow-hidden lg:flex"
      >
        {/* Full-Bleed Architectural Panorama Canvas (fills viewport edge-to-edge behind typography & navbar) */}
        <HeroArchitecturalStage
          variant="desktop-bleed"
          progress={activeProgress}
          activeIndex={activeIndex}
          reducedMotion={reducedMotion}
          prefetch={viewportMode === "desktop"}
          className="z-0"
        />

        {/* Whisper-subtle architectural drafting register on Scene 01 only */}
        {!reducedMotion && (
          <motion.div
            aria-hidden
            style={{ opacity: draftingGridOpacity }}
            className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(rgba(23,27,26,0.032)_1px,transparent_1px),linear-gradient(90deg,rgba(23,27,26,0.032)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_75%_65%_at_68%_50%,black_0%,transparent_78%)]"
          />
        )}

        {/* Foreground Editorial Layer (Typography Left + Minimalist Stage Dock Bottom) */}
        <div className="relative z-10 flex h-full w-full flex-col justify-between pt-[5.25rem] pb-5 xl:pt-[5.75rem] xl:pb-7">
          <Container className="my-auto">
            {/* LEFT COLUMN — Editorial Typography & Commercial Actions */}
            <div className="relative z-10 max-w-[22.5rem] py-2 xl:max-w-[26rem] 2xl:max-w-[28.5rem]">
              {/* Eyebrow */}
              <p
                className={cn(
                  "mb-5 flex items-center gap-2.5 whitespace-nowrap text-[10.5px] font-semibold uppercase tracking-[0.15em] transition-colors duration-250 xl:mb-6 xl:gap-3 xl:text-[11px] xl:tracking-[0.2em]",
                  isNight ? "text-[#EBC04E]" : "text-[#8A6114]",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-px w-7 shrink-0 transition-colors duration-250",
                    isNight ? "bg-[#EBC04E]/80" : "bg-[#B88728]",
                  )}
                />
                <span>{HERO_COPY.eyebrow}</span>
              </p>

              {/* Two-Line Sculptural Editorial Serif Display Headline */}
              <div className="min-h-[clamp(6.2rem,8.4vw,8.9rem)]">
                <h1
                  key={`desktop-${activeScene.id}`}
                  className="hero-stage-headline font-serif text-[clamp(2.65rem,3.8vw,4.15rem)] leading-[1.02] tracking-[-0.03em]"
                >
                  <span
                    className={cn(
                      "block whitespace-nowrap font-light transition-colors duration-200",
                      isNight ? "text-[#F6F5F0]" : "text-[#171B1A]",
                    )}
                  >
                    {activeScene.headlineTop}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block whitespace-nowrap font-normal italic tracking-[-0.02em] transition-colors duration-200",
                      isNight ? "text-[#EBC04E]" : "text-[#9E711D]",
                    )}
                  >
                    {activeScene.headlineAccent}
                  </span>
                </h1>
              </div>

              {/* Persistent Commercial Description */}
              <p
                className={cn(
                  "mt-4 max-w-[34ch] text-[0.95rem] font-normal leading-[1.65] transition-colors duration-250 xl:mt-5 xl:text-[1.03125rem]",
                  isNight ? "text-[#C9D3DE]" : "text-[#535852]",
                )}
              >
                {HERO_COPY.description}
              </p>

              {/* Persistent Commercial CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 xl:mt-7 xl:gap-x-7">
                <a
                  href={advisoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Solicitar asesoría técnica con PPYM por WhatsApp"
                  className={cn(
                    "group inline-flex min-h-12 items-center justify-center gap-2.5 px-6 py-3 text-[0.875rem] font-semibold tracking-[0.01em] transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4",
                    isNight
                      ? "bg-[#EBC04E] text-[#101C29] hover:bg-[#F2C230] focus-visible:outline-[#EBC04E]"
                      : "bg-[#171B1A] text-[#F6F5F0] hover:bg-[#252B29] focus-visible:outline-[#B88728]",
                  )}
                >
                  <span>{HERO_COPY.primaryCta}</span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>

                <a
                  href="#proyectos"
                  className={cn(
                    "group inline-flex min-h-12 items-center text-[0.875rem] font-semibold tracking-[0.01em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4",
                    isNight
                      ? "text-[#F6F5F0] hover:text-[#EBC04E] focus-visible:outline-[#EBC04E]"
                      : "text-[#171B1A] hover:text-[#8A6114] focus-visible:outline-[#B88728]",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex items-center gap-2 border-b pb-1 transition-colors duration-300",
                      isNight
                        ? "border-[#F6F5F0]/35 group-hover:border-[#EBC04E]"
                        : "border-[#171B1A]/30 group-hover:border-[#B88728]",
                    )}
                  >
                    <span>{HERO_COPY.secondaryCta}</span>
                    <ArrowDownRight
                      aria-hidden
                      className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                    />
                  </span>
                </a>
              </div>

              {/* Discreet Fondo Mivivienda Accreditation Colophon */}
              <div
                className={cn(
                  "mt-7 flex items-center gap-3.5 border-t pt-5 transition-colors duration-250 xl:mt-9",
                  isNight
                    ? "border-white/14"
                    : activeIndex === 2
                      ? "border-[#171B1A]/16"
                      : "border-[#171B1A]/10",
                )}
              >
                <div
                  className={cn(
                    "shrink-0 rounded-[3px] border transition-colors duration-250",
                    isNight
                      ? "border-white/14 bg-[#162536]/85 p-1"
                      : "border-[#171B1A]/12 bg-white/95 p-0.5",
                  )}
                >
                  <TechoPropioLogo
                    variant={isNight ? "dark" : "light"}
                    className="size-8 sm:size-8"
                  />
                </div>
                <div className="min-w-0 text-[11.5px] leading-snug">
                  <p
                    className={cn(
                      "font-medium transition-colors duration-250",
                      isNight
                        ? "text-[#EEF2F6]"
                        : activeIndex === 2
                          ? "text-[#171B1A]"
                          : "text-[#171B1A]/90",
                    )}
                  >
                    {accreditation.label} · {accreditation.issuer}
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 flex items-center gap-2 font-mono text-[10.5px] tracking-[0.03em] transition-colors duration-250",
                      isNight
                        ? "text-[#B0C1D4]"
                        : activeIndex === 2
                          ? "text-[#383E39]"
                          : "text-[#585D57]",
                    )}
                  >
                    <span>ET {accreditation.code}</span>
                    <span aria-hidden className="opacity-40">
                      ·
                    </span>
                    <a
                      href={accreditation.lookupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        "underline decoration-current/40 underline-offset-4 transition-colors",
                        isNight
                          ? "hover:text-[#EBC04E] hover:decoration-[#EBC04E]"
                          : "hover:text-[#8A6114] hover:decoration-[#B88728]",
                      )}
                    >
                      Verificar registro
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </Container>

          {/* BOTTOM MINIMALIST ARCHITECTURAL STAGE DOCK */}
          <Container className="relative pt-1 lg:max-[1536px]:pr-28">
            {/* Subtle Stage Caption aligned right above dock hairline */}
            <p
              className={cn(
                "mb-2 flex items-center justify-end gap-2.5 text-[10px] font-medium uppercase tracking-[0.18em] transition-colors duration-250",
                isNight
                  ? "text-[#C2D0DF]/90"
                  : activeIndex === 2
                    ? "text-[#171B1A]/75"
                    : "text-[#626660]/85",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "h-px w-5 transition-colors duration-250",
                  isNight ? "bg-[#EBC04E]/60" : "bg-[#B88728]/60",
                )}
              />
              <span>{activeScene.visualLabel}</span>
            </p>

            {/* Hairline progress rail */}
            <div
              aria-hidden
              className={cn(
                "relative h-px w-full overflow-hidden transition-colors duration-250",
                isNight ? "bg-white/14" : "bg-[#171B1A]/12",
              )}
            >
              <motion.div
                style={{ scaleX: progressScale }}
                className={cn(
                  "h-full w-full origin-left transition-colors duration-250",
                  isNight ? "bg-[#EBC04E]" : "bg-[#B88728]",
                )}
              />
            </div>

            <div className="flex items-center justify-between gap-6 pt-3">
              {/* Scroll cue / next section button (inviting micro-animation on initial stage) */}
              <button
                type="button"
                onClick={handleScrollCueClick}
                className={cn(
                  "group inline-flex min-h-10 items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4",
                  isNight
                    ? "text-[#B0C1D4] hover:text-[#F6F5F0] focus-visible:outline-[#EBC04E]"
                    : activeIndex === 0
                      ? "text-[#171B1A]/85 hover:text-[#171B1A] focus-visible:outline-[#B88728]"
                      : "text-[#585D57] hover:text-[#171B1A] focus-visible:outline-[#B88728]",
                )}
              >
                <span
                  className={cn(
                    "relative grid size-7 place-items-center rounded-full border transition-colors duration-300",
                    isNight
                      ? "border-white/25 group-hover:border-[#EBC04E]"
                      : activeIndex === 0
                        ? "border-[#B88728]/65 bg-[#B88728]/[0.07] text-[#8A6114] group-hover:border-[#B88728]"
                        : "border-[#171B1A]/25 group-hover:border-[#B88728]",
                  )}
                >
                  {!reducedMotion && activeIndex === 0 && (
                    <motion.span
                      aria-hidden
                      animate={{ scale: [1, 1.42], opacity: [0.5, 0] }}
                      transition={{
                        duration: 2.1,
                        repeat: Infinity,
                        ease: "easeOut",
                      }}
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#B88728]/60"
                    />
                  )}
                  <motion.span
                    aria-hidden
                    animate={
                      !reducedMotion && activeIndex < HERO_SCENES.length - 1
                        ? { y: [-1, 2.5, -1] }
                        : { y: 0 }
                    }
                    transition={{
                      duration: 1.75,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="inline-flex"
                  >
                    <ArrowDown className="size-3.5" />
                  </motion.span>
                </span>
                <span>
                  {activeIndex < HERO_SCENES.length - 1
                    ? HERO_COPY.scrollCue
                    : HERO_COPY.nextSectionCue}
                </span>
              </button>

              {/* 4 Minimalist Stage Selectors */}
              <div
                role="tablist"
                aria-label="Etapas del proceso constructivo"
                className="flex items-center gap-4 xl:gap-8"
              >
                {HERO_SCENES.map((scene, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={scene.id}
                      ref={(el) => {
                        desktopTabRefs.current[index] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => selectStage(index)}
                      onKeyDown={(e) => handleStageKeyDown(e, index, "desktop")}
                      className={cn(
                        "group relative inline-flex min-h-10 items-center gap-2.5 px-1 text-[12.5px] font-medium tracking-[0.01em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4",
                        isNight
                          ? isActive
                            ? "text-[#F6F5F0] focus-visible:outline-[#EBC04E]"
                            : "text-[#8B9BB0] hover:text-[#E6ECF2] focus-visible:outline-[#EBC04E]"
                          : isActive
                            ? "text-[#171B1A] focus-visible:outline-[#B88728]"
                            : "text-[#626660] hover:text-[#171B1A] focus-visible:outline-[#B88728]",
                      )}
                    >
                      <StageIcon
                        id={scene.id}
                        className={cn(
                          "transition-colors duration-300",
                          isActive
                            ? isNight
                              ? "text-[#EBC04E]"
                              : "text-[#B88728]"
                            : "opacity-65 group-hover:opacity-100",
                        )}
                      />
                      <span className="font-mono text-[10.5px] opacity-60">
                        {scene.number}
                      </span>
                      <span>{scene.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="hero-desktop-stage-line"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 34,
                          }}
                          className={cn(
                            "absolute -top-[13px] inset-x-0 h-[2px]",
                            isNight ? "bg-[#EBC04E]" : "bg-[#B88728]",
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </Container>
        </div>
      </motion.div>

      {/* ================================================================= */}
      {/* MOBILE & TABLET SCROLL + TOUCH + TAP EXPERIENCE (< 1024px)        */}
      {/* ================================================================= */}
      <motion.div
        style={{ backgroundColor: heroBgColor }}
        className={cn(
          "sticky top-0 flex h-[100svh] supports-[height:100dvh]:h-[100dvh] flex-col overflow-hidden lg:hidden",
          isNight ? "text-[#F6F5F0]" : "text-[#171B1A]",
        )}
      >
        {/* Whisper-subtle drafting grid on Stage 01 on mobile/tablet too */}
        {!reducedMotion && (
          <motion.div
            aria-hidden
            style={{ opacity: draftingGridOpacity }}
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(23,27,26,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(23,27,26,0.03)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_85%_60%_at_50%_46%,black_0%,transparent_80%)]"
          />
        )}

        <Container className="relative z-10 flex h-full flex-col justify-between pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-[4.5rem] sm:pb-6 sm:pt-[5.25rem] [@media(max-height:540px)]:pt-[4.25rem] [@media(max-height:540px)]:pb-2.5">
          {/* Top Row: Eyebrow + Animated Scroll Cue / Stage Counter (zero overlap even at 360px) */}
          <div className="flex items-center justify-between gap-2">
            <p
              className={cn(
                "flex min-w-0 items-center gap-1.5 whitespace-nowrap text-[8.25px] font-semibold uppercase tracking-[0.06em] transition-colors duration-250 min-[390px]:text-[9px] min-[390px]:tracking-[0.08em] min-[450px]:gap-2 min-[450px]:text-[10px] min-[450px]:tracking-[0.13em] sm:text-[11px] sm:tracking-[0.2em]",
                isNight ? "text-[#EBC04E]" : "text-[#8A6114]",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "hidden h-px w-3.5 shrink-0 transition-colors duration-250 min-[420px]:block sm:w-7",
                  isNight ? "bg-[#EBC04E]/80" : "bg-[#B88728]",
                )}
              />
              <span className="truncate">{HERO_COPY.eyebrow}</span>
            </p>

            <button
              type="button"
              onClick={handleScrollCueClick}
              aria-label={
                activeIndex < HERO_SCENES.length - 1
                  ? "Avanzar a la siguiente etapa constructiva"
                  : "Ir a la sección Nosotros"
              }
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.04em] transition-colors duration-250 sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[10.5px]",
                isNight
                  ? "border-white/18 bg-white/[0.04] text-[#C2D0DF]"
                  : activeIndex === 0
                    ? "border-[#B88728]/50 bg-[#B88728]/[0.07] text-[#8A6114]"
                    : "border-[#171B1A]/15 text-[#585D57]",
              )}
            >
              <motion.span
                aria-hidden
                animate={
                  !reducedMotion && activeIndex < HERO_SCENES.length - 1
                    ? { y: [-0.75, 1.75, -0.75] }
                    : { y: 0 }
                }
                transition={{
                  duration: 1.7,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="inline-flex"
              >
                <ArrowDown className="size-2.5 sm:size-3" />
              </motion.span>
              <span className="hidden min-[460px]:inline">
                {activeIndex === 0 ? "Desliza" : `${activeScene.number}/04`}
              </span>
              <span className="min-[460px]:hidden">{activeScene.number}/04</span>
            </button>
          </div>

          {/* Main Adaptive Area (Portrait vertical stack OR Compact Landscape 2-column grid on rotated phones) */}
          <div className="my-auto flex flex-col justify-center gap-2 sm:gap-4 [@media(max-height:540px)]:grid [@media(max-height:540px)]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] [@media(max-height:540px)]:items-center [@media(max-height:540px)]:gap-4">
            {/* Editorial Headline (+ Landscape Description/CTAs) */}
            <div className="min-w-0">
              <div className="min-h-[clamp(4rem,16.5vw,7.4rem)] [@media(max-height:540px)]:min-h-[4.25rem]">
                <h1
                  key={`mobile-${activeScene.id}`}
                  className="hero-stage-headline font-serif text-[clamp(1.95rem,8.4vw,3.55rem)] leading-[1.02] tracking-[-0.03em] [@media(max-height:540px)]:text-[clamp(1.75rem,4.5vw,2.4rem)]"
                >
                  <span
                    className={cn(
                      "block font-light transition-colors duration-200",
                      isNight ? "text-[#F6F5F0]" : "text-[#171B1A]",
                    )}
                  >
                    {activeScene.headlineTop}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block font-normal italic tracking-[-0.02em] transition-colors duration-200",
                      isNight ? "text-[#EBC04E]" : "text-[#9E711D]",
                    )}
                  >
                    {activeScene.headlineAccent}
                  </span>
                </h1>
              </div>

              {/* Landscape-only compact copy & CTAs (keeps sideways phones clean & balanced) */}
              <div className="hidden [@media(max-height:540px)]:block">
                <p
                  className={cn(
                    "mt-2 max-w-[34ch] text-xs leading-relaxed transition-colors duration-250",
                    isNight ? "text-[#C9D3DE]" : "text-[#535852]",
                  )}
                >
                  {HERO_COPY.description}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <a
                    href={advisoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "inline-flex min-h-9 items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-colors",
                      isNight
                        ? "bg-[#EBC04E] text-[#101C29]"
                        : "bg-[#171B1A] text-[#F6F5F0]",
                    )}
                  >
                    <span>{HERO_COPY.primaryCta}</span>
                    <ArrowUpRight aria-hidden className="size-3.5" />
                  </a>
                  <a
                    href="#proyectos"
                    className={cn(
                      "inline-flex min-h-9 items-center gap-1 border-b pb-0.5 text-xs font-semibold transition-colors",
                      isNight
                        ? "border-white/30 text-[#F6F5F0]"
                        : "border-[#171B1A]/30 text-[#171B1A]",
                    )}
                  >
                    <span>{HERO_COPY.secondaryCta}</span>
                    <ArrowDownRight aria-hidden className="size-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Centerpiece Scroll-Driven + Swipe-Enabled Architectural Stage */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="-mx-6 touch-pan-y sm:-mx-4 md:mx-0 [@media(max-height:540px)]:mx-0"
            >
              <HeroArchitecturalStage
                variant="mobile"
                progress={activeProgress}
                activeIndex={activeIndex}
                reducedMotion={reducedMotion}
                prefetch={viewportMode === "mobile"}
                className="mx-auto max-w-[44rem]"
              />
            </div>
          </div>

          {/* Bottom Interactive Cluster: Progress Rail + 4 Stage Tabs + Portrait Copy/CTAs/Mivivienda */}
          <div className="space-y-2.5 sm:space-y-4">
            {/* Continuous Scroll Progress Rail + 4 Tappable Stage Selectors */}
            <div>
              <div
                aria-hidden
                className={cn(
                  "h-px w-full overflow-hidden transition-colors duration-250",
                  isNight ? "bg-white/14" : "bg-[#171B1A]/12",
                )}
              >
                <motion.div
                  style={{ scaleX: progressScale }}
                  className={cn(
                    "h-full w-full origin-left transition-colors duration-250",
                    isNight ? "bg-[#EBC04E]" : "bg-[#B88728]",
                  )}
                />
              </div>

              <div
                role="tablist"
                aria-label="Seleccionar etapa constructiva"
                className="grid grid-cols-4 gap-1 pt-1.5 sm:pt-2"
              >
                {HERO_SCENES.map((scene, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={`mobile-tab-${scene.id}`}
                      ref={(el) => {
                        mobileTabRefs.current[index] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => selectStage(index)}
                      onKeyDown={(e) => handleStageKeyDown(e, index, "mobile")}
                      className={cn(
                        "relative flex min-h-10 flex-col items-center justify-center gap-0.5 px-1 py-1 text-center transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-h-11 sm:gap-1 sm:py-1.5",
                        isNight
                          ? isActive
                            ? "text-[#F6F5F0] focus-visible:outline-[#EBC04E]"
                            : "text-[#8B9BB0] focus-visible:outline-[#EBC04E]"
                          : isActive
                            ? "text-[#171B1A] focus-visible:outline-[#B88728]"
                            : "text-[#626660] focus-visible:outline-[#B88728]",
                      )}
                    >
                      <span
                        className={cn(
                          "flex items-center gap-1",
                          isActive
                            ? isNight
                              ? "text-[#EBC04E]"
                              : "text-[#B88728]"
                            : "opacity-65",
                        )}
                      >
                        <StageIcon id={scene.id} className="size-3.5" />
                        <span className="font-mono text-[9.5px] sm:text-[10px]">
                          {scene.number}
                        </span>
                      </span>
                      <span className="text-[10.5px] font-medium leading-none tracking-[0.01em] min-[420px]:hidden">
                        {scene.shortLabel}
                      </span>
                      <span className="hidden text-[11.5px] font-medium leading-none tracking-[0.01em] min-[420px]:inline sm:text-xs">
                        {scene.label}
                      </span>
                      {isActive && (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute -top-[7px] inset-x-1 h-[2px] sm:-top-[9px]",
                            isNight ? "bg-[#EBC04E]" : "bg-[#B88728]",
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Portrait Description + Compact Side-by-Side CTAs + Discreet Fondo Mivivienda Colophon */}
            <div className="space-y-2.5 sm:space-y-4 sm:pr-20 [@media(max-height:540px)]:hidden">
              <p
                className={cn(
                  "max-w-[42ch] text-[0.84rem] leading-[1.48] transition-colors duration-250 min-[390px]:text-[0.9rem] min-[390px]:leading-[1.56] sm:text-base",
                  isNight ? "text-[#C9D3DE]" : "text-[#535852]",
                )}
              >
                {HERO_COPY.description}
              </p>

              {/* Side-by-side Action Bar keeps both CTAs cleanly above the fold even on 360x640 phones */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
                <a
                  href={advisoryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Solicitar asesoría técnica con PPYM por WhatsApp"
                  className={cn(
                    "group inline-flex min-h-11 items-center justify-center gap-2 px-4 py-2.5 text-[0.8125rem] font-semibold tracking-[0.01em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 min-[390px]:min-h-12 min-[390px]:px-5 min-[390px]:text-sm",
                    isNight
                      ? "bg-[#EBC04E] text-[#101C29] active:bg-[#F2C230] focus-visible:outline-[#EBC04E]"
                      : "bg-[#171B1A] text-[#F6F5F0] active:bg-[#252B29] focus-visible:outline-[#B88728]",
                  )}
                >
                  <span>{HERO_COPY.primaryCta}</span>
                  <ArrowUpRight aria-hidden className="size-3.5 sm:size-4" />
                </a>

                <a
                  href="#proyectos"
                  className={cn(
                    "inline-flex min-h-11 items-center justify-center gap-1.5 border-b pb-0.5 text-[0.8125rem] font-semibold tracking-[0.01em] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 min-[390px]:text-sm",
                    isNight
                      ? "border-white/30 text-[#F6F5F0] hover:border-[#EBC04E] focus-visible:outline-[#EBC04E]"
                      : "border-[#171B1A]/25 text-[#171B1A] hover:border-[#B88728] focus-visible:outline-[#B88728]",
                  )}
                >
                  <span>{HERO_COPY.secondaryCta}</span>
                  <ArrowDownRight aria-hidden className="size-3.5 sm:size-4" />
                </a>
              </div>

              {/* Mobile Discreet Fondo Mivivienda Colophon */}
              <div
                className={cn(
                  "flex items-center gap-2.5 border-t pt-2.5 transition-colors duration-250 sm:gap-3 sm:pt-3.5",
                  isNight ? "border-white/14" : "border-[#171B1A]/12",
                )}
              >
                <div
                  className={cn(
                    "shrink-0 rounded-[3px] border transition-colors duration-250",
                    isNight
                      ? "border-white/14 bg-[#162536]/85 p-1"
                      : "border-[#171B1A]/12 bg-white/95 p-0.5",
                  )}
                >
                  <TechoPropioLogo
                    variant={isNight ? "dark" : "light"}
                    className="size-7 sm:size-8"
                  />
                </div>
                <div className="min-w-0 text-[10.5px] leading-snug sm:text-xs">
                  <p
                    className={cn(
                      "truncate font-medium transition-colors duration-250",
                      isNight ? "text-[#EEF2F6]" : "text-[#171B1A]/90",
                    )}
                  >
                    {accreditation.label} · {accreditation.issuer}
                  </p>
                  <p
                    className={cn(
                      "mt-0.5 flex flex-wrap items-center gap-x-1.5 font-mono text-[9.5px] tracking-[0.03em] transition-colors duration-250 sm:text-[11px]",
                      isNight ? "text-[#B0C1D4]" : "text-[#585D57]",
                    )}
                  >
                    <span>ET {accreditation.code}</span>
                    <span aria-hidden className="opacity-40">
                      ·
                    </span>
                    <a
                      href={accreditation.lookupUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-current/40 underline-offset-4"
                    >
                      Verificar registro
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </motion.div>
    </motion.section>
  );
}

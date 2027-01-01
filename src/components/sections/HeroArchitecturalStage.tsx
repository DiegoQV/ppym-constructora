"use client";

import Image from "next/image";
import { motion, useTransform, type MotionValue } from "framer-motion";
import { HERO_SCENES } from "@/data/hero";
import { cn } from "@/lib/utils";

type StageVariant = "mobile" | "desktop-bleed";

interface HeroArchitecturalStageProps {
  variant?: StageVariant;
  progress: MotionValue<number>;
  activeIndex: number;
  reducedMotion?: boolean;
  prefetch?: boolean;
  className?: string;
}

const MOBILE_STAGE_SIZES = "(min-width: 768px) 768px, 100vw";
const DESKTOP_BLEED_SIZES = "(min-width: 1600px) 1600px, 100vw";

const DESKTOP_BLEED_IMG_CLASS =
  "select-none object-cover object-[74%_50%] xl:object-[64%_50%] 2xl:object-center";

// Keep the 16:9 drawing and model clear of the headline on taller screens.
const DESKTOP_DRAWING_IMG_CLASS =
  "select-none object-cover [@media(max-aspect-ratio:16/9)]:object-contain";

const DAY_LEFT_VEIL =
  "bg-[linear-gradient(90deg,rgba(246,245,240,0.96)_0%,rgba(246,245,240,0.97)_30%,rgba(246,245,240,0.88)_37%,rgba(246,245,240,0.34)_45%,rgba(246,245,240,0)_54%)] 2xl:bg-[linear-gradient(90deg,rgba(246,245,240,0.86)_0%,rgba(246,245,240,0.97)_18%,rgba(246,245,240,0.97)_36%,rgba(246,245,240,0.84)_42%,rgba(246,245,240,0.28)_49%,rgba(246,245,240,0)_56%)]";

const DAY_COLOPHON_ANCHOR =
  "bg-[radial-gradient(ellipse_52%_42%_at_22%_74%,rgba(246,245,240,0.88)_0%,rgba(246,245,240,0.42)_54%,rgba(246,245,240,0)_100%)] 2xl:bg-[radial-gradient(ellipse_42%_42%_at_29%_74%,rgba(246,245,240,0.9)_0%,rgba(246,245,240,0.45)_54%,rgba(246,245,240,0)_100%)]";

const DAY_BOTTOM_VEIL =
  "bg-[linear-gradient(0deg,rgba(246,245,240,0.97)_0%,rgba(246,245,240,0.9)_48%,rgba(246,245,240,0.48)_76%,rgba(246,245,240,0)_100%)]";

const NIGHT_LEFT_VEIL =
  "bg-[linear-gradient(90deg,rgba(16,28,41,0.94)_0%,rgba(16,28,41,0.9)_28%,rgba(16,28,41,0.7)_36%,rgba(16,28,41,0.22)_44%,rgba(16,28,41,0)_53%)] 2xl:bg-[linear-gradient(90deg,rgba(16,28,41,0.86)_0%,rgba(16,28,41,0.94)_20%,rgba(16,28,41,0.9)_34%,rgba(16,28,41,0.68)_40%,rgba(16,28,41,0.18)_47%,rgba(16,28,41,0)_54%)]";

const NIGHT_BOTTOM_VEIL =
  "bg-[linear-gradient(0deg,rgba(16,28,41,0.97)_0%,rgba(16,28,41,0.88)_48%,rgba(16,28,41,0.42)_76%,rgba(16,28,41,0)_100%)]";

function DesktopBleedScrollLayers({
  progress,
  reducedMotion,
  prefetch,
}: {
  progress: MotionValue<number>;
  reducedMotion?: boolean;
  prefetch?: boolean;
}) {
  const planOpacity = useTransform(progress, [0, 0.22, 0.29], [1, 1, 0]);
  const modelOpacity = useTransform(progress, [0.18, 0.28, 0.46, 0.53], [0, 1, 1, 0]);
  const realOpacity = useTransform(progress, [0.42, 0.52, 0.69, 0.76], [0, 1, 1, 0]);
  const dayVeilOpacity = useTransform(progress, [0.42, 0.52, 0.68, 0.75], [0, 1, 1, 0]);
  const twilightOpacity = useTransform(progress, [0.67, 0.76, 1], [0, 1, 1]);
  const litOpacity = useTransform(progress, [0.75, 0.87, 1], [0, 1, 1]);
  const stageScale = useTransform(progress, [0, 0.62, 1], [1, 1.01, 1.018]);

  return (
    <div className="relative size-full overflow-hidden">
      <motion.div
        style={reducedMotion ? undefined : { scale: stageScale }}
        className="relative size-full origin-[68%_50%]"
      >
        {/* Scene 01 — Planificación (Architectural Technical Drawing with subtle entrance reveal) */}
        <motion.div style={{ opacity: planOpacity }} className="absolute inset-0">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0.01, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="relative size-full origin-[68%_50%]"
          >
            <Image
              src={HERO_SCENES[0].desktopImage}
              alt={HERO_SCENES[0].alt}
              fill
              sizes={DESKTOP_BLEED_SIZES}
              unoptimized
              loading="eager"
              fetchPriority="high"
              className={DESKTOP_DRAWING_IMG_CLASS}
              draggable={false}
            />
          </motion.div>
        </motion.div>

        {prefetch && (
          <>
            {/* Scene 02 — Diseño (White Architectural Scale Model) */}
            <motion.div style={{ opacity: modelOpacity }} className="absolute inset-0">
              <Image
                src={HERO_SCENES[1].desktopImage}
                alt={HERO_SCENES[1].alt}
                fill
                sizes={DESKTOP_BLEED_SIZES}
                unoptimized
                loading="eager"
                className={DESKTOP_DRAWING_IMG_CLASS}
                draggable={false}
              />
            </motion.div>

            {/* Scene 03 — Construcción (Full-Bleed Amazonas Casco & Tarrajeo) */}
            <motion.div style={{ opacity: realOpacity }} className="absolute inset-0">
              <Image
                src={HERO_SCENES[2].desktopImage}
                alt={HERO_SCENES[2].alt}
                fill
                sizes={DESKTOP_BLEED_SIZES}
                unoptimized
                loading="eager"
                className={DESKTOP_BLEED_IMG_CLASS}
                draggable={false}
              />
            </motion.div>

            {/* Scene 04a — Entrega (Full-Bleed Moonlit Twilight Amazonas) */}
            <motion.div style={{ opacity: twilightOpacity }} className="absolute inset-0">
              <Image
                src={HERO_SCENES[3].desktopTwilightImage!}
                alt=""
                aria-hidden
                fill
                sizes={DESKTOP_BLEED_SIZES}
                unoptimized
                loading="eager"
                className={DESKTOP_BLEED_IMG_CLASS}
                draggable={false}
              />
            </motion.div>

            {/* Scene 04b — Entrega (Full-Bleed Progressive Warm Lighting Ignition) */}
            <motion.div style={{ opacity: litOpacity }} className="absolute inset-0">
              <Image
                src={HERO_SCENES[3].desktopImage}
                alt={HERO_SCENES[3].alt}
                fill
                sizes={DESKTOP_BLEED_SIZES}
                unoptimized
                loading="eager"
                className={DESKTOP_BLEED_IMG_CLASS}
                draggable={false}
              />
            </motion.div>
          </>
        )}
      </motion.div>

      {/* Silky Day Editorial Atmosphere Veil (protects left copy, Mivivienda badge & bottom dock while letting palms & greenery breathe) */}
      <motion.div
        aria-hidden
        style={{ opacity: dayVeilOpacity }}
        className="pointer-events-none absolute inset-0 z-10"
      >
        <div className={cn("absolute inset-0", DAY_LEFT_VEIL)} />
        <div className={cn("absolute inset-0", DAY_COLOPHON_ANCHOR)} />
        <div className={cn("absolute inset-x-0 bottom-0 h-44", DAY_BOTTOM_VEIL)} />
      </motion.div>

      {/* Silky Night Editorial Atmosphere Veil (deep slate-blue #101C29) */}
      <motion.div
        aria-hidden
        style={{ opacity: twilightOpacity }}
        className="pointer-events-none absolute inset-0 z-10"
      >
        <div className={cn("absolute inset-0", NIGHT_LEFT_VEIL)} />
        <div className={cn("absolute inset-x-0 bottom-0 h-44", NIGHT_BOTTOM_VEIL)} />
      </motion.div>
    </div>
  );
}

function MobileScrollLayers({
  progress,
  reducedMotion,
  prefetch,
}: {
  progress: MotionValue<number>;
  reducedMotion?: boolean;
  prefetch?: boolean;
}) {
  const planOpacity = useTransform(progress, [0, 0.22, 0.29], [1, 1, 0]);
  const modelOpacity = useTransform(progress, [0.18, 0.28, 0.46, 0.53], [0, 1, 1, 0]);
  const realOpacity = useTransform(progress, [0.42, 0.52, 0.69, 0.76], [0, 1, 1, 0]);
  const twilightOpacity = useTransform(progress, [0.67, 0.76, 1], [0, 1, 1]);
  const litOpacity = useTransform(progress, [0.75, 0.87, 1], [0, 1, 1]);
  const warmGlowOpacity = useTransform(progress, [0.76, 0.88, 1], [0, 0.9, 1]);
  const stageScale = useTransform(progress, [0, 0.62, 1], [1, 1.01, 1.018]);

  return (
    <div className="relative mx-auto aspect-[1344/706] w-full max-w-[min(100%,calc(36dvh*1.904))] sm:max-w-[min(100%,calc(40dvh*1.904))] [@media(max-height:540px)]:max-w-[min(100%,calc(56dvh*1.904))]">
      {/* Progressive warm ambient floor glow awakening during nocturnal ignition */}
      <motion.div
        aria-hidden
        style={{ opacity: warmGlowOpacity }}
        className="pointer-events-none absolute -inset-x-[6%] -bottom-[8%] top-[50%] -z-10 rounded-full bg-[radial-gradient(ellipse_at_50%_58%,rgba(242,194,48,0.22)_0%,rgba(184,135,40,0.08)_44%,transparent_72%)] blur-xl"
      />

      <motion.div
        style={reducedMotion ? undefined : { scale: stageScale }}
        className="relative size-full origin-center"
      >
        {/* Scene 01 — Planificación */}
        <motion.div style={{ opacity: planOpacity }} className="absolute inset-0">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0.01, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative size-full"
          >
            <Image
              src={HERO_SCENES[0].image}
              alt={HERO_SCENES[0].alt}
              fill
              sizes={MOBILE_STAGE_SIZES}
              unoptimized
              loading="eager"
              fetchPriority="high"
              className="select-none object-contain"
              draggable={false}
            />
          </motion.div>
        </motion.div>

        {prefetch && (
          <>
            {/* Scene 02 — Diseño */}
            <motion.div style={{ opacity: modelOpacity }} className="absolute inset-0">
              <Image
                src={HERO_SCENES[1].image}
                alt={HERO_SCENES[1].alt}
                fill
                sizes={MOBILE_STAGE_SIZES}
                unoptimized
                loading="eager"
                className="select-none object-contain"
                draggable={false}
              />
            </motion.div>

            {/* Scene 03 — Construcción (Casco & Tarrajeo) */}
            <motion.div style={{ opacity: realOpacity }} className="absolute inset-0">
              <Image
                src={HERO_SCENES[2].image}
                alt={HERO_SCENES[2].alt}
                fill
                sizes={MOBILE_STAGE_SIZES}
                unoptimized
                loading="eager"
                className="select-none object-contain"
                draggable={false}
              />
            </motion.div>

            {/* Scene 04a — Entrega (Moonlit Twilight) */}
            <motion.div style={{ opacity: twilightOpacity }} className="absolute inset-0">
              <Image
                src={HERO_SCENES[3].twilightImage!}
                alt=""
                aria-hidden
                fill
                sizes={MOBILE_STAGE_SIZES}
                unoptimized
                loading="eager"
                className="select-none object-contain"
                draggable={false}
              />
            </motion.div>

            {/* Scene 04b — Entrega (Warm Lighting Ignition) */}
            <motion.div style={{ opacity: litOpacity }} className="absolute inset-0">
              <Image
                src={HERO_SCENES[3].image}
                alt={HERO_SCENES[3].alt}
                fill
                sizes={MOBILE_STAGE_SIZES}
                unoptimized
                loading="eager"
                className="select-none object-contain"
                draggable={false}
              />
            </motion.div>
          </>
        )}
      </motion.div>
    </div>
  );
}

export function HeroArchitecturalStage({
  variant = "mobile",
  progress,
  activeIndex,
  reducedMotion,
  prefetch,
  className,
}: HeroArchitecturalStageProps) {
  const activeScene = HERO_SCENES[activeIndex] ?? HERO_SCENES[0];
  const isNight = activeIndex === 3;

  if (variant === "desktop-bleed") {
    return (
      <div
        aria-label={activeScene.alt}
        role="img"
        className={cn("absolute inset-0 size-full", className)}
      >
        <DesktopBleedScrollLayers
          progress={progress}
          reducedMotion={reducedMotion}
          prefetch={prefetch}
        />
      </div>
    );
  }

  return (
    <figure className={cn("relative w-full", className)}>
      <MobileScrollLayers
        progress={progress}
        reducedMotion={reducedMotion}
        prefetch={prefetch}
      />

      <figcaption
        className={cn(
          "relative z-10 mt-0.5 flex items-center justify-center gap-2 text-[9.5px] font-medium uppercase tracking-[0.16em] transition-colors duration-500 sm:mt-1 sm:justify-end sm:pr-4 sm:text-[10px]",
          isNight ? "text-[#B0C1D4]" : "text-[#585D57]",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "h-px w-4 transition-colors duration-500 sm:w-5",
            isNight ? "bg-[#EBC04E]/55" : "bg-[#B88728]/55",
          )}
        />
        <span>{activeScene.visualLabel}</span>
      </figcaption>
    </figure>
  );
}

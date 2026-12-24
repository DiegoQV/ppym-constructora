export type HeroSceneId = "planificacion" | "diseno" | "construccion" | "entrega";

export interface HeroScene {
  id: HeroSceneId;
  number: string;
  label: string;
  shortLabel: string;
  headlineTop: string;
  headlineAccent: string;
  visualLabel: string;
  image: string;
  twilightImage?: string;
  desktopImage: string;
  desktopTwilightImage?: string;
  alt: string;
  theme: "ivory" | "night";
  targetProgress: number;
}

export const HERO_COPY = {
  eyebrow: "Ingeniería · Construcción · Consultoría",
  description:
    "Diseñamos, gestionamos y construimos tu proyecto en Chachapoyas y la región Amazonas.",
  primaryCta: "Solicitar asesoría",
  secondaryCta: "Ver proyectos",
  scrollCue: "Desliza para descubrir",
  nextSectionCue: "Conocer PPYM",
} as const;

export const HERO_SCENES: readonly HeroScene[] = [
  {
    id: "planificacion",
    number: "01",
    label: "Planificación",
    shortLabel: "Plano",
    headlineTop: "Todo empieza",
    headlineAccent: "con un plano.",
    visualLabel: "Elevación técnica · Simulación",
    image: "/images/hero/vivienda-01-planificacion.webp",
    desktopImage: "/images/hero/hero-desktop-01-planificacion.webp",
    alt: "Dibujo arquitectónico técnico en elevación frontal de vivienda diseñada por PPYM",
    theme: "ivory",
    targetProgress: 0,
  },
  {
    id: "diseno",
    number: "02",
    label: "Diseño",
    shortLabel: "Diseño",
    headlineTop: "Tu proyecto",
    headlineAccent: "toma forma.",
    visualLabel: "Maqueta arquitectónica · Simulación",
    image: "/images/hero/vivienda-02-diseno.webp",
    desktopImage: "/images/hero/hero-desktop-02-diseno.webp",
    alt: "Maqueta arquitectónica blanca de vivienda de un nivel con voladizo, puerta central, dos ventanas y zócalo en relieve",
    theme: "ivory",
    targetProgress: 0.35,
  },
  {
    id: "construccion",
    number: "03",
    label: "Construcción",
    shortLabel: "Obra",
    headlineTop: "Del terreno",
    headlineAccent: "a la obra.",
    visualLabel: "Obra en ejecución · Casco y tarrajeo",
    image: "/images/hero/vivienda-03-construccion.webp",
    desktopImage: "/images/hero/hero-desktop-03-construccion.webp",
    alt: "Vivienda construida por PPYM en etapa de obra gris con muros de ladrillo, columnas de concreto y tarrajeo en proceso en Amazonas",
    theme: "ivory",
    targetProgress: 0.61,
  },
  {
    id: "entrega",
    number: "04",
    label: "Entrega",
    shortLabel: "Entrega",
    headlineTop: "Tu hogar",
    headlineAccent: "cobra vida.",
    visualLabel: "Vivienda terminada · Iluminación exterior",
    image: "/images/hero/vivienda-04b-entrega-iluminada.webp",
    twilightImage: "/images/hero/vivienda-04a-entrega-crepusculo.webp",
    desktopImage: "/images/hero/hero-desktop-04b-entrega-iluminada.webp",
    desktopTwilightImage: "/images/hero/hero-desktop-04a-entrega-crepusculo.webp",
    alt: "Vivienda terminada por PPYM al anochecer con fachada clara, puerta de madera, zócalo de piedra e iluminación exterior cálida",
    theme: "night",
    targetProgress: 0.96,
  },
] as const;

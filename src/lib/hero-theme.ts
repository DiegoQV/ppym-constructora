export type HeroNavTheme = "ivory" | "night";

type ThemeListener = (theme: HeroNavTheme) => void;

let currentTheme: HeroNavTheme = "ivory";
const listeners = new Set<ThemeListener>();

export function getHeroNavTheme(): HeroNavTheme {
  return currentTheme;
}

export function setHeroNavTheme(next: HeroNavTheme) {
  if (currentTheme === next) return;
  currentTheme = next;
  listeners.forEach((listener) => listener(next));
}

export function subscribeHeroNavTheme(listener: ThemeListener) {
  listeners.add(listener);
  listener(currentTheme);
  return () => {
    listeners.delete(listener);
  };
}

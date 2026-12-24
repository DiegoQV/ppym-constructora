import Image from "next/image";
import { cn } from "@/lib/utils";

interface TechoPropioLogoProps {
  className?: string;
  variant?: "light" | "dark";
}

export function TechoPropioLogo({
  className,
  variant = "light",
}: TechoPropioLogoProps) {
  const isDark = variant === "dark";

  return (
    <span className={cn("relative block size-16 shrink-0 sm:size-20", className)}>
      <Image
        src="/logo/techo-propio.png"
        alt="Techo Propio"
        aria-hidden={isDark}
        fill
        unoptimized
        loading="eager"
        sizes="80px"
        className={cn(
          "bg-white object-contain transition-opacity duration-200",
          isDark ? "opacity-0" : "opacity-100",
        )}
      />
      <Image
        src="/logo/techo-propio-dark.webp"
        alt=""
        aria-hidden={!isDark}
        fill
        unoptimized
        loading="eager"
        sizes="80px"
        className={cn(
          "bg-transparent object-contain transition-opacity duration-200",
          isDark ? "opacity-100" : "opacity-0",
        )}
      />
    </span>
  );
}

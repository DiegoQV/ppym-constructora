import { HeroShowcase } from "@/components/sections/HeroShowcase";
import { company } from "@/data/company";
import { technicalEntity } from "@/data/navigation";
import { createWhatsAppUrl } from "@/lib/whatsapp";

export function Hero() {
  const advisoryUrl = createWhatsAppUrl(
    company.phone,
    "Hola, quisiera solicitar asesoría técnica.",
  );

  return (
    <HeroShowcase
      advisoryUrl={advisoryUrl}
      accreditation={{
        label: technicalEntity.label,
        issuer: technicalEntity.issuer,
        code: technicalEntity.code,
        lookupUrl: technicalEntity.lookupUrl,
      }}
    />
  );
}

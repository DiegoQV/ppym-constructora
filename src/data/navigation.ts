export const navigation = [
  { label: "Inicio", href: "#inicio" },
  { label: "Nosotros", href: "#nosotros" },
  { label: "Servicios", href: "#servicios" },
  { label: "Proyectos", href: "#proyectos" },
  { label: "Equipos", href: "#equipos" },
  { label: "Contacto", href: "#contacto" },
] as const;

export const technicalEntity = {
  label: "Entidad Técnica autorizada",
  issuer: "Fondo Mivivienda",
  code: "AMA-1096-26-2N-25",
  lookupUrl: "https://www.gob.pe/33996-consultar-entidades-tecnicas",
  status: "verified",
} as const;

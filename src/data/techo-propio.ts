export const housingSources = {
  portal: "https://fondomivivienda.pe/personas/techo-propio/acerca-techo-propio",
  status: "https://www.gob.pe/33233-consultar-el-estado-de-tu-tramite-techo-propio",
  apply: "https://www.gob.pe/36922-postular-al-programa-techo-propio",
  forms: "https://fondomivivienda.pe/personas/techo-propio/formularios-techo-propio/",
  purchase: "https://www.gob.pe/33943-adquisicion-de-vivienda-nueva-avn",
  projects: "https://www.gob.pe/33755-buscar-proyecto-inmobiliario-financiado-por-el-programa-techo-propio",
  registry: "https://www.gob.pe/50685-consultar-gratis-partidas-registrales",
  rules: "https://www.gob.pe/institucion/vivienda/normas-legales/5327905-071-2024-vivienda",
  law: "https://www.gob.pe/36604-fondo-mivivienda-s-a-marco-legal-del-bono-familiar-habitacional",
  notices: "https://fondomivivienda.pe/",
  call: "https://busquedas.elperuano.pe/dispositivo/NL/2586742-1",
  entities: "https://wp.fondomivivienda.pe/wp-content/uploads/2026/12/LISTADO_DE_ET_CON_AFO_2N-26-PUBLICACION.pdf",
  taxUnit: "https://busquedas.elperuano.pe/dispositivo/NL/2587830-4",
} as const;

// Referencias fechadas, no disponibilidad en tiempo real. RM 071-2024, arts. 5, 16, 17 y 28.
// Al actualizar la convocatoria revisar también la UIT del año de firma y el listado de ET.
export const techoPropio = {
  modality: "Construcción en Sitio Propio",
  income: "S/ 2 706",
  requirements: [
    "Formar un grupo familiar según las reglas del programa.",
    "Tener terreno o aires independizados en SUNARP a nombre de la jefatura familiar. Se revisan cargas y gravámenes.",
    "No tener otra vivienda o terreno en el país ni haber recibido apoyo habitacional del Estado.",
  ],
  call: "segunda convocatoria nacional 2026 (2N-26)",
  schedule: "Inicio anunciado para el 6 de enero de 2027. El primer día se reserva a familias con un integrante con discapacidad severa que usa silla de ruedas. La inscripción dura hasta 5 días hábiles y puede cerrar antes si se alcanza el límite.",
  amounts: "Para contratos firmados en 2027, con una UIT de S/ 5 700, el ahorro mínimo de 0,45 UIT equivale a S/ 2 565 y el bono base de 6 UIT a S/ 34 200. En Amazonas sería S/ 38 988 si corresponde el 14 % adicional.",
  timeline: "El plazo general de obra es de hasta 120 días calendario desde el desembolso del bono y el ahorro. Si la Entidad Técnica construye con recursos propios, se cuenta desde la asignación del bono. Revisa el contrato y las ampliaciones autorizadas.",
  foundation: "Para el modelo de 42 m² de un piso, PPYM menciona zapatas de 80 cm de profundidad solo como referencia. El ingeniero debe definir la cimentación según el suelo y el cálculo estructural de cada proyecto.",
  phone: "0800 12 200",
};

export type HousingModuleArea = 42 | 48;
export type HousingModule = {
  area: HousingModuleArea;
  dimensions: string;
  bedrooms: number;
  details: string;
  layout?: string;
  tour?: string;
};

export const housingModules: readonly HousingModule[] = [
  {
    area: 42,
    dimensions: "6 × 7 m",
    bedrooms: 2,
    details: "Sala, comedor y cocina integrados, baño, lavandería y techo de calamina. Es un modelo de un piso.",
    layout: "/recorrido/planta.webp",
    tour: "/recorrido/vivienda-42m2.mp4",
  },
  {
    area: 48,
    dimensions: "6 × 8 m",
    bedrooms: 3,
    details: "Sala, cocina, comedor y techo de calamina.",
  },
];

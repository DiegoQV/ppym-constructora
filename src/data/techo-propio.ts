export const techoPropio = {
  modality: "Construcción en Sitio Propio",
  applicationUrl: "https://www.gob.pe/institucion/fondomivivienda/pages/36922-postular-al-programa-techo-propio",
  convocatoriasUrl: "https://www.gob.pe/institucion/fondomivivienda/tema/techo-propio",
  priorSupportUrl: "https://fondomivivienda.pe/personas/techo-propio/acerca-techo-propio",
  applicationStatusUrl: "https://www.gob.pe/33233-consultar-el-estado-de-postulacion-al-programa-techo-propio",
  requirements: [
    "Conformar un grupo familiar con una jefatura y al menos un dependiente.",
    "Ser propietario del terreno o de los aires independizados donde se construirá. Deben estar inscritos en SUNARP y libres de cargas y gravámenes.",
    "No tener otra vivienda o terreno en el país y no haber recibido apoyo habitacional del Estado.",
    "Cumplir el límite de ingreso familiar mensual y el ahorro mínimo que indique la convocatoria.",
    "Presentar los formularios de inscripción y el DNI físico del postulante y de su cónyuge o conviviente, si corresponde. Ten a mano los datos de todos los integrantes del grupo familiar.",
  ],
  reference: {
    label: "primera convocatoria nacional de 2026",
    monthlyIncome: "S/ 2,706",
    minimumSavings: "S/ 2,475",
    url: "https://www.gob.pe/institucion/vivienda/noticias/1377652-techo-propio-2026-abre-inscripciones-desde-el-14-de-abril-para-otorgar-bonos-de-construccion-de-viviendas",
  },
};

export type HousingModuleArea = 42 | 48;

type HousingModule = {
  area: HousingModuleArea;
  dimensions: string;
  bedrooms: number;
  details: string;
  plan?: string;
  view3d?: string;
};

export const housingModules: readonly HousingModule[] = [
  {
    area: 42,
    dimensions: "6 × 7 m",
    bedrooms: 2,
    details: "Sala, cocina y comedor en la parte posterior, lavandería, baño y techo de calamina. El diseño es de un piso, con zapatas de 80 cm de profundidad. La Entidad Técnica verifica la cimentación según el terreno.",
  },
  {
    area: 48,
    dimensions: "6 × 8 m",
    bedrooms: 3,
    details: "Sala, cocina y comedor, con techo de calamina.",
  },
];

import { housingModules, techoPropio, type HousingModuleArea } from "@/data/techo-propio";
import type { Reply, Turn } from "@/lib/project-chat";

export type TechoPropioContext = "program" | HousingModuleArea;

const moduleQueries: Record<HousingModuleArea, RegExp> = {
  42: /\b(?:6\s*(?:[x×*]|por)\s*7(?![.,]\d)\s*m?|seis por siete|42\s*(?:m2|metros?)|(?:2|dos)\s+(?:habitaciones|dormitorios|cuartos)|(?:el|la) de 42)\b|\b42\s*m²|\b(?:el|la) de (?:2|dos)(?=[?!.,\s]*$)/,
  48: /\b(?:6\s*(?:[x×*]|por)\s*8(?![.,]\d)\s*m?|seis por ocho|48\s*(?:m2|metros?)|(?:3|tres)\s+(?:habitaciones|dormitorios|cuartos)|(?:el|la) de 48)\b|\b48\s*m²|\b(?:el|la) de (?:3|tres)(?=[?!.,\s]*$)/,
};

export function techoPropioReply(query: string, previousReply: Turn | undefined): Reply | undefined {
  const previous = previousReply?.role === "assistant" ? previousReply.techoPropio : undefined;
  const mentionsProgram = /\b(?:techo propio|csp|(?:construccion|construir) en (?:sitio|terreno) propio)\b/.test(query);
  const mentionsModules = /\b(?:modulos?|modelos? de vivienda)\b/.test(query);
  const wantsPlans = /\bplanos?\b/.test(query);
  const wantsViews = /\b(?:3\s*d|renders?|perspectivas?)\b/.test(query);
  const wantsRequirements = /\b(?:requisitos?|postul\w*|aplicar|inscri(?:bir|birme|birse|pcion)\w*|documentos?|dni|requerimientos?|ahorro|ingresos?|elegib\w*)\b/.test(query);
  const wantsChanges = /\b(?:modifica\w*|ampli\w*|personaliz\w*|cambia\w*(?= (?:la|el|los|las|mi|su) (?:distribucion|diseno|vivienda|casa|ambiente|habitacion))|remodel\w*|hacer cambios|(?:segundo|2do) piso)\b/.test(query);
  const wantsDetails = /\b(?:modelos?|areas?|dimensiones?|medidas?|(?:cuanto|cuantos) (?:miden?|metros?)|ambientes?|distribucion|habitaciones|dormitorios|cuartos|cubierta|techo(?! propio)|calamina|zapatas?|cimientos?|cimentacion|lavanderia|pisos?)\b/.test(query);
  const matches = housingModules.filter(({ area }) => moduleQueries[area].test(query) || (previous && query.trim() === String(area)));
  if (!mentionsProgram && !mentionsModules && !matches.length && !previous) return;
  if (!mentionsProgram && /\b(?:inscribir|registrar|titular) (?:mi |el |un )?(?:terreno|predio|lote)\b/.test(query)) return;

  if (/\b(?:adquisicion de vivienda|vivienda nueva|avn|comprar (?:una )?(?:casa|vivienda)|mejoramiento de vivienda)\b/.test(query) && (mentionsProgram || previous)) {
    return {
      text: "El Fondo Mivivienda publica los requisitos por modalidad. Nuestra orientación aquí cubre Construcción en Sitio Propio, para familias que ya tienen un predio donde construir.",
      links: [{ label: "Ver modalidades de Techo Propio", href: techoPropio.convocatoriasUrl }],
      techoPropio: "program",
    };
  }

  const allModules = matches.length > 1 || /\b(?:ambos|los dos|todos|compara\w*|diferencias?)\b/.test(query);
  const otherModule = (previous === 42 || previous === 48) && /\b(?:el otro|la otra)\b/.test(query);
  const chosen = allModules ? housingModules : matches.length ? matches : housingModules.filter(({ area }) => otherModule ? area !== previous : area === previous);
  const modules = chosen.length ? chosen : housingModules;
  const context = modules.length === 1 ? modules[0].area : "program";

  if (wantsRequirements && (mentionsProgram || previous)) {
    const { requirements, reference } = techoPropio;
    const moduleList = mentionsModules || matches.length
      ? "\n\nMódulos PPYM\n" + modules.map(({ dimensions, area, bedrooms }) => `• ${dimensions} (${area} m²), ${bedrooms} habitaciones.`).join("\n")
      : "";
    return {
      text: `Para postular a Techo Propio en la modalidad ${techoPropio.modality}:\n\n${requirements.map(requirement => `• ${requirement}`).join("\n")}\n\nEn la ${reference.label}, el tope fue de ${reference.monthlyIncome} al mes y el ahorro mínimo de ${reference.minimumSavings}. Revisa las condiciones de la convocatoria que corresponda a tu región.${moduleList}`,
      links: [
        { label: "Cómo postular · Fondo Mivivienda", href: techoPropio.applicationUrl },
        { label: "Ver primera convocatoria 2026", href: reference.url },
      ],
      techoPropio: context,
    };
  }

  if (wantsChanges) {
    return {
      text: "Si quieres modificar o ampliar tu vivienda, consulta primero con PPYM como Entidad Técnica autorizada. El equipo puede revisar el diseño, la cimentación y las condiciones de tu proyecto para orientarte sobre el cambio.",
      contact: true,
      techoPropio: context,
    };
  }

  if (wantsPlans || wantsViews) {
    if (/\b(?:topograf\w*|catastro|levantamiento|saneamiento|ploteo|escaneo|linderos?)\b/.test(query) && !mentionsProgram && !matches.length) return;
    const assets = modules.flatMap(module => [
      ...(wantsPlans ? [{ label: `Plano del módulo de ${module.area} m²`, href: module.plan }] : []),
      ...(wantsViews ? [{ label: `Vista 3D del módulo de ${module.area} m²`, href: module.view3d }] : []),
    ]);
    const links = assets.flatMap(({ label, href }) => href ? [{ label, href }] : []);
    const missing = assets.filter(({ href }) => !href).map(({ label }) => `• ${label}`).join("\n");
    return {
      text: [links.length && "Aquí puedes abrir los archivos publicados.", missing && `Archivos aún pendientes de publicación:\n${missing}`].filter(Boolean).join("\n\n"),
      links,
      techoPropio: context,
    };
  }

  if (/\b(?:fotos?|imagenes|fachadas?|galeria|cotiz\w*|precios?|costos?|presupuesto|cuanto (?:cuesta|sale)|plazos?|whatsapp|acredit\w*|entidad tecnica|codigo)\b/.test(query)) return;
  if (mentionsModules || matches.length || otherModule || ((mentionsProgram || previous) && (wantsDetails || allModules))) {
    return {
      text: modules.map(({ dimensions, area, bedrooms, details }) => `${dimensions} (${area} m²) · ${bedrooms} habitaciones. ${details}`).join("\n\n"),
      techoPropio: context,
    };
  }

  if (mentionsProgram && !/\b(?:ver|muestra\w*|ensena\w*)\b.{0,30}\b(?:viviendas?|obras?)\b/.test(query)) {
    return {
      text: "PPYM construye viviendas de Techo Propio en la modalidad Construcción en Sitio Propio. Tenemos módulos de 42 m² con 2 habitaciones y de 48 m² con 3 habitaciones. Puedes preguntarme por las medidas, la distribución o los requisitos para postular.",
      techoPropio: "program",
    };
  }
}

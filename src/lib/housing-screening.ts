import { housingSources as source, techoPropio as program } from "@/data/techo-propio";
import type { Reply } from "@/lib/project-chat";

export const housingSteps = ["land", "family", "property", "aid", "income", "savings"] as const;
export type HousingStep = typeof housingSteps[number];

const registry = { label: "Consultar partida en SUNARP", href: source.registry };
const rules = { label: "Reglamento de construcción", href: source.rules };
const portal = { label: "Abrir el Fondo MIVIVIENDA", href: source.portal };

export const housingAnswers = {
  noLand: {
    text: "Si no tienes terreno, puedes explorar Adquisición de Vivienda Nueva. El bono ayuda a comprar una vivienda en un proyecto registrado en Techo Propio. No financia la compra de un lote vacío.\n\nSi buscas casa con terreno en Amazonas, consulta al promotor qué incluye el precio, la titularidad del lote y la disponibilidad.",
    links: [{ label: "Requisitos para comprar", href: source.purchase }, { label: "Buscar proyectos", href: source.projects }],
    suggestions: ["Ya tengo terreno", "Consultar con DNI"],
    topic: "las opciones para comprar una vivienda",
  },
  title: {
    text: "Antes de construir con Techo Propio, revisa la partida en SUNARP. El predio debe estar inscrito a nombre de al menos un integrante de la jefatura familiar. Una constancia de posesión o una compraventa por sí solas no acreditan esa inscripción.\n\nPPYM puede revisar tus documentos y orientarte con el saneamiento físico-legal. No envíes documentos por el chat.",
    links: [registry],
    suggestions: ["Ya está inscrito", "No tengo terreno"],
    contact: true, topic: "el saneamiento de mi terreno para Techo Propio",
  },
  family: {
    text: "Puedes consultar por Techo Propio aunque seas soltero o no tengas hijos. Se evalúa al grupo familiar. Puede ser una pareja casada o conviviente sin impedimento matrimonial, o una persona con familiares que viven con ella y cumplen los requisitos de dependencia.\n\nPor ejemplo, se consideran padres, abuelos e hijos, hermanos o nietos según edad y discapacidad. Si vives solo, pide revisar tu caso antes de inscribirte.",
    links: [rules], contact: true, topic: "cómo acreditar mi grupo familiar",
  },
  property: {
    text: "La familia debe tener el predio donde construirá y, en general, ninguna otra vivienda, terreno o aires independizados para vivienda en el país. Si hay copropietarios, deben formar parte del mismo grupo familiar.\n\nRevisa con la Entidad Técnica si hay cargas, gravámenes o títulos pendientes. El reglamento prevé algunas excepciones.",
    links: [registry, rules], contact: true, topic: "la situación registral de mi predio",
  },
  aid: {
    text: "Uno de los requisitos es no haber recibido apoyo habitacional del Estado. En el portal del Fondo abre «Apoyo Habitacional» y elige «Consulta ahora». Ingresa el DNI solo allí.\n\nSi apareces en el registro o fuiste dependiente en otro grupo familiar, consulta al Fondo sobre tu caso antes de postular.",
    links: [portal], suggestions: ["Revisar mi caso", "Ya postulé"], topic: "el requisito de apoyo habitacional previo",
  },
  income: {
    text: `Para construir en sitio propio, el Fondo publica un tope mensual de ${program.income} para la jefatura familiar, después de los descuentos de ley. Si es una pareja, se suman ambos ingresos.\n\nSi trabajas por tu cuenta o tus ingresos varían, consulta cómo declararlos con la Entidad Técnica. No necesitas compartir aquí cuánto ganas.`,
    links: [portal, rules], suggestions: ["Bono y ahorro", "Revisar mi caso"], topic: "el requisito de ingresos familiares",
  },
  savings: {
    text: `El ahorro es el aporte de tu familia. El Bono Familiar Habitacional es un subsidio del Estado que no se devuelve si cumples las condiciones.\n\nReferencia para la ${program.call}. ${program.amounts}\n\nLa UIT depende de la fecha de firma. Confirma el importe de tu caso antes de depositar.`,
    links: [{ label: "Convocatoria 2N-26", href: source.call }, { label: "UIT de 2027", href: source.taxUnit }, rules],
    suggestions: ["Cómo postular", "Fechas y cupos"], topic: "el bono y el ahorro de Techo Propio",
  },
  documents: {
    text: "Para inscribirte prepara el DNI físico del titular y de su cónyuge o conviviente, si corresponde, los datos de los demás integrantes y el formulario de inscripción del grupo familiar. Si son convivientes, ambos deben firmar.\n\nTen a mano la partida del predio para la revisión. La inscripción es gratuita y la realiza una Entidad Técnica habilitada durante la convocatoria.",
    links: [{ label: "Formularios oficiales", href: source.forms }, { label: "Guía de postulación", href: source.apply }],
    suggestions: ["Fechas y cupos", "Verificar PPYM"], contact: true, topic: "los documentos para inscribirme en Techo Propio",
  },
  dni: {
    text: "Por tu seguridad, ingresa tu DNI solo en el portal del Fondo MIVIVIENDA.\n\n• Antes de postular, abre «Apoyo Habitacional» y pulsa «Consulta ahora» para revisar si recibiste ayuda del Estado.\n• Si ya postulaste, abre «Estado de Trámite» y pulsa «Ver estado de trámite».\n\nSolo el Fondo determina si eres elegible al evaluar la postulación.",
    links: [portal], suggestions: ["Revisar mi caso", "Ya postulé"], topic: "cómo consultar mi situación en Techo Propio",
  },
} satisfies Record<string, Reply>;

const questions: Record<HousingStep, string> = {
  land: "¿Ya tienes un terreno o aires independizados inscritos en SUNARP a tu nombre o al de tu pareja?",
  family: "¿Postularás con tu pareja o con familiares a tu cargo que viven contigo?",
  property: "¿Tu grupo familiar tiene otra vivienda, terreno o aires para vivienda en Perú?",
  aid: "¿Tu grupo familiar recibió antes apoyo habitacional del Estado?",
  income: `¿El ingreso mensual de la jefatura familiar, sumando el de ambos si son pareja y descontando lo de ley, es de ${program.income} o menos?`,
  savings: "¿Cuentan con el ahorro mínimo? Como referencia, 0,45 UIT son S/ 2 565 para un contrato firmado en 2027.",
};

function ask(step: HousingStep): Reply {
  const intro = step === "land" ? "Hagamos una revisión orientativa para construir en sitio propio. No necesito nombres, DNI ni montos personales.\n\n" : "";
  return {
    text: intro + `${housingSteps.indexOf(step) + 1} de ${housingSteps.length} · ${questions[step]}`,
    step, topic: "los requisitos para construir en sitio propio",
    suggestions: step === "land" ? ["Sí, inscrito", "Sin título", "No tengo terreno", "No sé"] : ["Sí", "No", "No sé"],
  };
}

// La guía avanza solo con respuestas explícitas. Cualquier otra consulta sale del cuestionario.
export function screening(query: string, step?: HousingStep): Reply | undefined {
  if (/^(?:revisar mi caso|evaluar mi caso|quiero revisar mi caso|prefiltro|precalificarme)$/.test(query)) return ask("land");
  if (!step) return;
  const yes = /^(?:si|claro|correcto|asi es|si tengo|si cuento|si inscrito|si esta inscrito|si contamos|si puedo)$/.test(query);
  const no = /^(?:no|no tengo|no tenemos|ninguno|ninguna|nunca|todavia no|aun no)$/.test(query);
  const unsure = /^(?:no se|no lo se|no estoy segur[oa]|tengo dudas)$/.test(query);
  if (!yes && !no && !unsure) return;
  if (step === "land" && no) return { ...housingAnswers.noLand, suggestions: ["Tengo terreno sin título", "Consultar con DNI"] };
  const requiresNo = step === "property" || step === "aid";
  if (unsure || (requiresNo ? yes : no)) {
    return { ...housingAnswers[step === "land" ? "title" : step], contact: true };
  }
  const next = housingSteps[housingSteps.indexOf(step) + 1];
  if (next) return ask(next);
  return {
    text: "Según tus respuestas, el siguiente paso es revisar la partida y los documentos de tu familia con una Entidad Técnica habilitada. Esta orientación no confirma elegibilidad, cupo ni asignación del bono. El Fondo evalúa la postulación.",
    links: [{ label: "Cómo postular", href: source.apply }], suggestions: ["Documentos", "Fechas y cupos", "Verificar PPYM"],
    contact: true, topic: "la revisión de mis documentos para postular a Techo Propio",
  };
}

import { company } from "@/data/company";
import { technicalEntity } from "@/data/navigation";
import { housingModules, housingSources as source, techoPropio as program, type HousingModule, type HousingModuleArea } from "@/data/techo-propio";
import { housingAnswers, screening } from "@/lib/housing-screening";
import type { Reply, Turn } from "@/lib/project-chat";

export type TechoPropioContext = "program" | HousingModuleArea;

const moduleQueries: Record<HousingModuleArea, RegExp> = {
  42: /\b(?:6\s*m?\s*(?:[x×*]|por)\s*7(?![.,]\d)\s*m?|seis por siete|42(?!\s*anos)\s*(?:m2?|metros?)?|(?:2|dos)\s+(?:habitaciones|dormitorios|cuartos)|(?:el|la|modulo|casa) de (?:2|dos)$)\b/,
  48: /\b(?:6\s*m?\s*(?:[x×*]|por)\s*8(?![.,]\d)\s*m?|seis por ocho|48(?!\s*anos)\s*(?:m2?|metros?)?|(?:3|tres)\s+(?:habitaciones|dormitorios|cuartos)|(?:el|la|modulo|casa) de (?:3|tres)$)\b/,
};
const moduleChoices = ["42 m² · 2 dormitorios", "48 m² · 3 dormitorios"];
const statusLink = { label: "Consultar mi trámite", href: source.portal };
const rulesLink = { label: "Reglamento de construcción", href: source.rules };
const callLink = { label: "Convocatoria 2N-26", href: source.call };
const entityLink = { label: "Ver a PPYM en la lista oficial · PDF", href: source.entities };

function dimensions(model: HousingModule) {
  return `${model.area} m² · ${model.bedrooms} habitaciones · aprox. ${model.dimensions}`;
}

function moduleReply(query: string, models: readonly HousingModule[], wantsPlans: boolean): Reply {
  const single = models.length === 1 ? models[0] : undefined;
  const wantsPhotos = /\b(?:fotos?|imagenes|fachadas?)\b/.test(query);
  const technical = /\b(?:estructural\w*|cimentacion|instalaciones|sanitari\w*|electric\w*|acotado\w*|tecnicos?|autocad|dwg)\b/.test(query);
  const links = technical ? [] : models.flatMap(model => [
    ...(model.layout ? [{ label: `Ver distribución · ${model.area} m²`, href: model.layout }] : []),
    ...(model.tour ? [{ label: `Recorrido 3D · ${model.area} m²`, href: model.tour }] : []),
  ]);
  const details = models.map(model => `${dimensions(model)}\n${model.details}`);
  if (wantsPhotos) details.push("Las fotos de las fachadas no están clasificadas por metraje. Puedes verlas como referencia.");
  if (single?.area === 48 && /\b(?:bano|lavanderia|acabados|ventanas|puertas)\b/.test(query)) {
    details.push("El equipo debe confirmar ese detalle en el plano y las especificaciones del modelo de 48 m².");
  }
  if (wantsPlans || (single && !single.layout)) {
    if (technical) details.push("Los planos técnicos dependen del proyecto y del terreno. Puedes pedirle al equipo que revise qué documentación está disponible.");
    else {
      if (links.length) details.push("La planta y el recorrido 3D de 42 m² muestran la distribución de referencia. Para construir se necesitan los planos técnicos del proyecto.");
      if (models.some(m => !m.layout || !m.tour)) details.push("El plano y el recorrido 3D de 48 m² aún no están publicados. Puedes solicitarlos al equipo.");
    }
  }
  return {
    text: details.join("\n\n"), links,
    suggestions: single
      ? [single.area === 42 ? "Ver el de 48 m²" : "Ver el de 42 m²", ...(wantsPhotos ? ["Ver viviendas"] : []), "¿Puedo modificarlo?"]
      : [...moduleChoices, "Requisitos"],
    contact: technical || (!!single && (!single.layout || !single.tour)),
    topic: technical ? "los planos técnicos del proyecto" : wantsPlans || single?.area === 48
      ? "la disponibilidad de los planos y el recorrido 3D" : "los módulos de vivienda de PPYM",
  };
}

export function techoPropioReply(input: string, last?: Turn): Reply | undefined {
  const query = input.normalize("NFKC").replace(/[¿?¡!,;:]/g, " ").replace(/\.+$/, "").replace(/\s+/g, " ").trim();
  const previous = last?.role === "assistant" ? last.techoPropio : undefined;
  const mentionsProgram = /\b(?:techo\s*propi[oa]|techo pro[pb]io|csp|bfh|bonos?|(?:construir|construccion) en (?:sitio|terreno) propio)\b/.test(query);
  const context = mentionsProgram || !!previous;
  const asks = (pattern: RegExp) => pattern.test(query);

  // Dejar las consultas de otros servicios y la galería en sus propios flujos.
  if (!mentionsProgram && asks(/\b(?:topogra\w*|catastr\w*|ploteo|escaneo|linderos?|licencias?|permisos?|alquiler|maquinaria|equipos?|inmatriculacion|(?:inscribir|registrar|titular) (?:mi |el |un )?(?:terreno|predio|lote))\b/)) return;
  if (last?.registration && !mentionsProgram && asks(/\b(?:tengo|tenemos|cuento|contrato|documentos?|planos?|escritura)\b/)) return;

  if (query === "modulos y planos") return {
    text: "¿Qué modelo te interesa? Ambos tienen sala, comedor, cocina y techo de calamina.\n\n" +
      housingModules.map(dimensions).join("\n") + "\n\nElige uno para ver su distribución o consultar por sus planos.",
    suggestions: moduleChoices, techoPropio: "program", topic: "los módulos y planos de PPYM",
  };
  const wantsPlans = asks(/\b(?:planos?|planta|3\s*d|renders?|recorrido\w*|video|perspectivas?)\b/);
  const wantsModules = asks(/\b(?:modulos?|modelos? de (?:casas?|viviendas?)|calamina|zapatas?|tipo de techo|techo de (?:las?|sus) (?:viviendas?|casas?)|habitaciones|dormitorios|cuartos|(?:medidas|dimensiones|distribucion|areas?) (?:tienen?|son|de)|cuantos? (?:miden?|metros?)|(?:que|de que) (?:areas?|tamano|medidas|materiales?) (?:construyen|hacen|usan|tiene\w*)|que (?:trae|incluye|tiene) (?:la |una )?(?:vivienda|casa)|planos? de (?:la |una |las )?(?:viviendas?|casas?)|modificaciones|puedo modificarl[oa]|cambiar la distribucion|(?:agrandar|ampliar|mover) (?:la |el )?(?:cocina|bano|habitacion)|(?:ver|ensenar\w*|muestra\w*) (?:el |los )?planos?)\b/);
  const all = asks(/\b(?:ambos|los dos|todos|compara\w*|diferencias?|(?:dos|2|42)\s*(?:y|o|\/)\s*(?:el de |de )?(?:tres|3|48))\b/);
  const other = (previous === 42 || previous === 48) && asks(/\b(?:el otro|la otra)\b/);
  const matches = housingModules.filter(m => moduleQueries[m.area].test(query) || (previous && query === String(m.bedrooms)));
  const models = all || matches.length > 1 ? housingModules : matches.length ? matches :
    housingModules.filter(m => other ? m.area !== previous : previous === "program" || !previous || m.area === previous);
  const area = models.length === 1 ? models[0].area : "program";
  const answer = (reply: Reply): Reply => ({ techoPropio: area, ...reply });
  const step = screening(query, previous ? last?.step : undefined);
  if (step) return answer(step);

  const wantsRequirements = asks(/\b(?:requisit\w*|requicitos|requerimientos|que (?:se )?(?:necesit[oa]|piden|se requiere)|que debo cumplir)\b/);
  const applies = asks(/\b(?:postul(?:ar\w*|o|amos)|inscrib\w*|inscripcion|acced\w*|aplic[ao]\w*|obten\w*|solicit\w*|tramitar|adquirir|conseguir|me registro|quiero (?:el |un )?bono|que tengo que hacer)\b/);
  const status = asks(/\b(?:ya (?:postule|me inscribi|me registre|estoy inscrit[oa])|estado (?:de (?:mi |la )?|del )?(?:tramite|postulacion|solicitud|bono|techo propio)|seguimiento|resultados?|mi postulacion|consultar mi tramite)\b/);
  const eligible = asks(/\b(?:sali|salimos|figuro|aparezco|me sale|ya soy|me declararon) (?:como )?(?:apt[oa]s?|elegibles?)\b|^(?:soy |estoy )?elegible\b/) && !asks(/\b(?:si|saber|consultar|verificar|ver|donde)\b/);
  const privateLookup = asks(/\b(?:dni|dnis|numero de documento|apto|apta|aptos|califico|califica|calificamos|(?:como )?(?:se|saber) si (?:accedo|puedo postular)|elegib\w*|pre[ -]?(?:filtro|calific\w*))\b/);
  const amount = asks(/\b(?:ahorr\w*|aporte\w*|monto|valor del bono|uit|(?:cuanto|cuanta|de cuanto).{0,35}(?:bono|dan|recibo|subsidio|pongo|aportar|depositar|pagar)|(?:bono|subsidio).{0,25}cuanto)\b/);
  const noLand = asks(/\b(?:sin (?:un )?(?:terreno|lote|predio)|no (?:tengo|tenemos|cuento con|dispongo de) (?:un |mi |ningun )?(?:terreno|lote|predio)|(?:terreno|lote) (?:mas|con|y|\+) (?:la |una )?(?:casa|vivienda)|(?:comprar|adquirir) (?:un |una |el |la )?(?:lote|terreno)|avn|adquisicion de vivienda)\b/);
  const unresolved = asks(/\b(?:sin (?:titulo|papeles|sanear|inscribir|registrar)|no (?:tengo |tiene |esta |lo tengo |lo he |esta bien )?(?:titulo|sanead[oa]|inscrit[oa]|registrad[oa]|a mi nombre)|(?:constancia|certificado) de posesion|solo (?:tengo|cuento con) (?:un |una )?(?:contrato|minuta|escritura)|falta sanear|a nombre de mi (?:papa|mama|padre|madre))\b/);
  const hasLand = asks(/\b(?:tengo|tenemos|cuento con) (?:un |mi |el )?(?:terreno|lote|predio)\b|^(?:ya )?esta inscrito$/);
  const schedule = asks(/\b(?:convocatorias?|cupos?|inscripciones|cuando (?:abren|empieza la convocatoria|puedo postular|me puedo inscribir)|fechas? de (?:inscripcion|postulacion))\b/);
  const checksLand = asks(/\b(?:servicios basicos|(?:sin|falta|tiene|tengo) (?:agua|luz|desague)|zona de riesgo|area minima|terreno minimo|medidas minimas|terreno en pendiente)\b/);
  const disability = asks(/\b(?:discapacidad|silla de ruedas|conadis)\b/);
  const delivery = asks(/\b(?:cuando|cuanto (?:tiempo|tarda\w*|demora\w*)|plazo\w*|fecha\w*)\b.{0,60}\b(?:casas?|viviendas?|entreg\w*|constru\w*|obra|llaves)\b|\b(?:entrega de mi casa|plazo de obra)\b/);
  const authority = asks(/\b(?:acredit\w*|entidad tecnica|codigo (?:de )?et|verificar ppym|habilitad\w*|autorizad\w*|afo)\b/);
  const family = asks(/\b(?:familiares a cargo|grupo familiar|pareja|solter[oa]|(?:sin|tengo|mis) hijos|conviv\w*|casad[oa]|padres|dependientes?|carga familiar|vivo sol[oa])\b/);
  const housing = context || wantsModules || matches.length || asks(/\b(?:3\s*d|recorrido virtual|mejoramiento de vivienda)\b/);
  if (!housing && !checksLand && !disability && !family && !authority && !wantsRequirements && !status && !eligible && !privateLookup && !noLand && !unresolved && !hasLand && !schedule && !delivery &&
    !asks(/\b(?:postul\w*|inscribirme|me inscribo|me registro|inscripcion|plazo del expediente|ahorr\w*|aporte familiar|ingresos?|independiente|apoyo habitacional|boletas?|planilla|copropie\w*|otro (?:lote|terreno)|otra (?:propiedad|vivienda|casa)|como postulo|sueldo|gano|documentos|formularios?|desembolso|asignacion|subsidio)\b/)) return;

  if (noLand || (context && asks(/\b(?:comprar|adquirir) (?:una )?(?:casa|vivienda)\b|\bvivienda nueva\b/))) return answer({ ...housingAnswers.noLand, techoPropio: "program" });
  if (unresolved) return answer(housingAnswers.title);
  if (checksLand) return answer({
    text: "El área construida de 42 o 48 m² no fija el área mínima del lote. La Entidad Técnica revisa medidas, retiros, posibilidad de obtener licencia y condiciones de riesgo. Un predio en zona de riesgo no mitigable no es elegible.\n\nSi faltan redes de agua, saneamiento o electricidad, se debe evaluar una solución alternativa aprobada por la autoridad competente.",
    links: [rulesLink], contact: true, topic: "la evaluación técnica de mi terreno", suggestions: ["Requisitos", "Módulos y planos"],
  });
  if (disability) return answer({
    text: "En la convocatoria 2N-26 el primer día de inscripción es exclusivo para familias con un integrante con discapacidad severa que usa silla de ruedas. También pueden inscribirse los demás días del plazo.\n\nPara este caso, además de los documentos familiares, se pide el carné de CONADIS y el certificado de discapacidad correspondiente. Coordina el diseño accesible con la Entidad Técnica.",
    links: [callLink], contact: true, topic: "la orientación sobre vivienda accesible", suggestions: ["Documentos", "Fechas y cupos"],
  });
  if (asks(/\b(?:primera convocatoria|1n-26|sin codigo de proyecto)\b/)) return answer({
    text: "Si saliste elegible en la primera convocatoria de 2026 y no obtuviste código de registro de proyecto, la 2N-26 permite tu participación. Confirma que figures en la relación especial del Fondo. Para ese grupo la elegibilidad cuenta hasta seis meses desde la publicación del listado.",
    links: [callLink, { label: "Avisos del Fondo", href: source.notices }], contact: true, topic: "el código de mi proyecto de la primera convocatoria de 2026",
  });
  if (asks(/\b(?:plazo del expediente|presentar (?:mi |el )?expediente|cuando (?:se )?presenta\w* (?:el )?proyecto)\b/)) return answer({
    text: "En la convocatoria 2N-26 la Entidad Técnica tiene 20 días calendario para presentar el expediente. En general se cuentan desde el octavo día hábil tras la publicación de familias elegibles. Para familias con un integrante con discapacidad severa que usa silla de ruedas, desde el séptimo.\n\nConfirma tu fecha con la entidad cuanto antes. La recepción depende de los bonos disponibles.",
    links: [callLink], contact: true, topic: "el plazo de presentación del expediente de mi proyecto", suggestions: ["Plazo de obra", "Verificar PPYM"],
  });
  if (asks(/\b(?:mejoramiento de vivienda|mejorar mi (?:vivienda|casa))\b/)) return answer({
    text: "Mejoramiento de Vivienda es una modalidad distinta para intervenir una vivienda existente. Revisa sus condiciones y convocatorias en el Fondo. Los módulos de PPYM corresponden a construcción en sitio propio.",
    links: [{ label: "Ver modalidades", href: source.portal }],
  });
  if (asks(/\b(?:no (?:elegible|apt[oa]|califico)|observad[oa]|rechazad[oa]|subsan\w*)\b/)) return answer({
    text: `Busca el estado exacto y el motivo en «Estado de Trámite» del Fondo. Si hay una observación, revisa con tu Entidad Técnica si se puede subsanar y en qué plazo. Para consultas al Fondo llama al ${program.phone}.`,
    links: [statusLink], contact: true, topic: "una observación en mi trámite de Techo Propio",
  });
  if (asks(/\b(?:cuando|cuanto tiempo|cuanto (?:tarda|demora))\b.{0,48}\b(?:bono|tramite|postulacion|resultados)\b/) && !delivery && !schedule) return answer({
    text: "No hay una fecha única para recibir el bono. En la 2N-26 el Fondo prevé verificar requisitos hasta el décimo día hábil siguiente al cierre de inscripción. Si sales elegible, la Entidad Técnica debe presentar el expediente. La asignación y el desembolso dependen de las revisiones y los recursos disponibles.",
    links: [statusLink, callLink], suggestions: ["Plazo del expediente", "Plazo de obra"],
  });
  if (delivery || (context && asks(/\b(?:entrega|llaves|plazo de construccion|cuanto (?:tarda|demora)(?:n)?|para cuando)\b/) && !schedule && !status)) return answer({
    text: `La fecha de entrega depende de la etapa de tu expediente. La inscripción por sí sola no inicia el plazo de construcción.\n\n${program.timeline}\n\n¿Ya se asignó o desembolsó tu bono?`,
    links: [rulesLink], suggestions: ["Ya postulé", "Salí apto", "Ya tengo bono asignado"],
    contact: true, topic: "el plazo de entrega de mi vivienda",
  });
  if (asks(/\b(?:bono (?:ya )?(?:asignado|desembolsado)|me (?:asignaron|desembolsaron)|asignacion|desembolso|beneficiari[oa])\b/) && !privateLookup) return answer({
    text: "Con la asignación del bono pasas a ser beneficiario. El desembolso es la liberación de los fondos para la obra. Pide a tu Entidad Técnica la fecha registrada, cómo se financiará la construcción y el cronograma del contrato.",
    links: [statusLink, rulesLink], suggestions: ["Plazo de obra", "Verificar PPYM"], contact: true, topic: "la asignación y el desembolso de mi bono",
  });
  if (eligible) return answer({
    text: "Si apareces como «elegible», puedes continuar el trámite. El bono aún requiere asignación. Coordina con una Entidad Técnica habilitada la revisión del predio, el diseño, el contrato y la presentación del expediente para obtener el código de proyecto.\n\nRevisa pronto los plazos de tu convocatoria. La elegibilidad tiene un máximo general de 12 meses desde la inscripción y los plazos para presentar el expediente pueden ser más cortos.",
    links: [statusLink, rulesLink], suggestions: ["Plazo del expediente", "Plazo de obra", "Módulos y planos"], contact: true, topic: "los pasos luego de salir elegible",
  });
  if (status) return answer({
    text: `En el portal del Fondo, abre «Estado de Trámite» y pulsa «Ver estado de trámite». Consulta con tu documento o apellido solo allí.\n\nPara la ${program.call}, el Fondo prevé verificar requisitos hasta el décimo día hábil siguiente al cierre de inscripción. ¿Qué estado te aparece?`,
    links: [statusLink, { label: "Guía de la consulta", href: source.status }],
    suggestions: ["Salí apto", "No elegible", "Bono asignado"], topic: "el seguimiento de mi postulación",
  });
  if (asks(/\b(?:apoyo habitacional|ya recibi|recibi (?:un |el )?(?:bono|apoyo)|ayuda del estado|bono antes)\b/)) return answer(housingAnswers.aid);
  if (privateLookup && !wantsRequirements && !asks(/\b(?:documentos|formularios)\b/)) return answer(housingAnswers.dni);
  if (asks(/\b(?:copropie\w*|compartido|herencia|heredad\w*|otro (?:lote|terreno)|otra (?:propiedad|vivienda|casa)|hipoteca\w*|gravamen\w*|aires|cargas)\b/)) return answer(housingAnswers.property);
  if (family && !wantsRequirements && !amount && !asks(/ingres|sueldo|ganamos/)) return answer(housingAnswers.family);
  if (asks(/\b(?:ingresos?|gano|ganamos|sueldo|boletas?|planilla|independiente|cuanto (?:debo|puedo) ganar)\b/) && !wantsRequirements) return answer(housingAnswers.income);
  if (asks(/\b(?:documentos?|papele[os]|formulario\w*|que llevo|que debo llevar|que presentar)\b/) && !wantsRequirements) return answer(housingAnswers.documents);
  if (asks(/\b(?:donde|cuando|como|a quien|en que banco|numero de cuenta)\b.{0,40}\b(?:deposit\w*|pago|pagar|ahorro|aporto|transferir)\b|\b(?:deposit\w*|ahorro)\b.{0,28}\b(?:cuenta|banco|directamente|efectivo)\b/)) return answer({
    text: `El ahorro se deposita en la cuenta recaudadora del Fondo MIVIVIENDA después de obtener el código de registro del proyecto. Nunca entregues ese dinero directamente a la Entidad Técnica.\n\nAntes de pagar, confirma las instrucciones y el plazo de tu expediente con el Fondo al ${program.phone}. La inscripción es gratuita.`,
    links: [rulesLink, { label: "Portal del Fondo", href: source.notices }], suggestions: ["Bono y ahorro", "Verificar PPYM"],
  });
  if (authority && !wantsRequirements && !asks(/modific|cambiar|amplia|postular|inscrib/)) return answer({
    text: `PPYM es ${technicalEntity.label} con código ${technicalEntity.code}. Puedes buscar nuestro RUC ${company.ruc} en el registro del Fondo MIVIVIENDA.\n\nPara la convocatoria 2N-26, PPYM figura en Chachapoyas, Amazonas, en la página 1, fila 6 del listado oficial. Revisa siempre el listado de tu convocatoria.`,
    links: [entityLink, { label: "Consultar registro", href: technicalEntity.lookupUrl }], suggestions: ["Cómo postular", "Módulos y planos"], topic: "la participación de PPYM en Techo Propio",
  });
  if (schedule || asks(/\bhay bonos\b/)) return answer({
    text: `Para la ${program.call} se destinaron hasta 64 bonos a Amazonas. ${program.schedule}\n\nConfirma las fechas y la disponibilidad con el Fondo o una Entidad Técnica habilitada. El chat no consulta cupos en tiempo real.`,
    links: [{ label: "Avisos del Fondo", href: source.notices }, callLink, entityLink],
    suggestions: ["Documentos", "Requisitos", "Verificar PPYM"], topic: "las fechas de inscripción de Techo Propio",
  });
  if (asks(/\b(?:es gratis|cuesta (?:la )?(?:inscripcion|inscribir\w*|postular)|cobran por (?:inscribir|postular)|pagar (?:para|por) (?:postular|inscribir))\b/)) return answer(housingAnswers.documents);
  if (asks(/\b(?:que cubre|que es (?:el |un )?bono|es un (?:credito|prestamo)|devolver|se devuelve|se paga el bono)\b/)) return answer({
    text: "El Bono Familiar Habitacional es una ayuda del Estado. En Construcción en Sitio Propio se suma al ahorro familiar para financiar la vivienda del proyecto aprobado. Si cumples las condiciones del programa, no se devuelve. Verifica los acabados, cambios y posibles costos adicionales en el contrato.",
    links: [{ label: "Marco legal del bono", href: source.law }], suggestions: ["Bono y ahorro", "Cómo postular"],
  });
  if (amount && !wantsRequirements) return answer(housingAnswers.savings);
  if (asks(/\b(?:ley|normativa|reglamento|resolucion|base legal|marco legal|quien (?:otorga|asigna|aprueba))\b/)) return answer({
    text: "La Ley 27829 crea el Bono Familiar Habitacional. El Ministerio de Vivienda aprueba las convocatorias y el Fondo MIVIVIENDA evalúa a las familias y asigna el bono. La Entidad Técnica prepara el proyecto y ejecuta la obra.\n\nLa RM 071-2024-VIVIENDA regula Construcción en Sitio Propio. Revisa también la resolución de tu convocatoria.",
    links: [{ label: "Marco legal del bono", href: source.law }, rulesLink, callLink], suggestions: ["Fechas y cupos", "Requisitos"],
  });
  if (wantsRequirements || (hasLand && !matches.length && !wantsPlans && !wantsModules)) return answer({
    text: [
      `Para postular a Techo Propio en ${program.modality} necesitas`,
      ...program.requirements.map(item => "• " + item),
      `• Ingreso familiar mensual de hasta ${program.income} y ahorro mínimo de 0,45 UIT (S/ 2 565 si firmas en 2027).`,
      "\nPrepara el formulario familiar, los DNI físicos del titular y su pareja, si corresponde, y los datos de los integrantes.",
      ...(wantsModules || matches.length ? ["\nMódulos de PPYM", ...models.map(dimensions)] : []),
    ].join("\n"),
    links: [{ label: "Cómo postular", href: source.apply }, rulesLink],
    suggestions: ["Revisar mi caso", "Documentos", "Bono y ahorro"], topic: "los requisitos para construir en sitio propio",
  });
  if ((applies && !wantsPlans && !wantsModules) || asks(/^(?:y )?(?:como empiezo|como funciona|que sigue|que hago|pasos|etapas|que hago ahora|como es el proceso|como consigo el bono)$/)) return answer({
    text: "Para acceder al bono de construcción en sitio propio sigue estos pasos.\n\n1. Revisa tu grupo familiar, el predio en SUNARP, los ingresos y el ahorro.\n2. Durante la convocatoria, inscríbete gratis mediante una Entidad Técnica habilitada. El Fondo evalúa tu postulación.\n3. Si sales elegible, coordina el proyecto y el expediente con la entidad. Luego vienen la asignación del bono, el desembolso según el financiamiento y la obra.",
    links: [{ label: "Guía de postulación", href: source.apply }],
    suggestions: ["Revisar mi caso", "Documentos", "Fechas y cupos"], topic: "cómo postular a Techo Propio",
  });

  if (asks(/\b(?:zapatas?|cimientos?|cimentacion|segundo piso|2do piso|dos pisos|2 pisos|otro piso|construir arriba)\b/) && !(wantsPlans && asks(/\bcimentacion\b/))) return answer({
    text: (area === 48 ? "Para el módulo de 48 m², PPYM debe confirmar la cimentación según el estudio del suelo y el diseño estructural." : program.foundation) + "\n\nSi piensas añadir un piso, consulta antes con PPYM. Hace falta una evaluación estructural específica.",
    contact: true, topic: "la evaluación de la cimentación y posibles ampliaciones", suggestions: ["¿Puedo modificarlo?", ...moduleChoices],
  });
  if (asks(/\b(?:modifica\w*|ampli\w*|agrandar|personaliz\w*|cambia\w*|mover|agregar|adaptar|reubicar|hacer cambios|remodel\w*)\b/)) return answer({
    text: `Puedes proponer cambios ${area === "program" ? "al módulo" : "al módulo de " + area + " m²"}. Antes de construir, PPYM como Entidad Técnica debe revisar el terreno, la estructura, las reglas del programa y el presupuesto. La viabilidad y cualquier costo adicional se confirman con el proyecto.\n\nDescribe el cambio en tu consulta al equipo.`,
    contact: true, topic: "la posibilidad de modificar la distribución o los materiales de mi vivienda", suggestions: ["Ver planos y 3D", "Plazo de obra"],
  });
  if (asks(/\b(?:precio\w*|cuanto (?:cuesta|sale|vale)|costo\w*|cotiz\w*|presupuesto|whatsapp|contactar|asesor|hablar con el equipo)\b/)) return answer({
    text: "PPYM puede revisar contigo la ubicación, las condiciones del terreno y el modelo que te interesa para confirmar el presupuesto y lo que cubre el bono. Puedes editar el mensaje antes de abrir WhatsApp.",
    contact: true, topic: "el presupuesto y el alcance de la vivienda", suggestions: ["Bono y ahorro", ...moduleChoices],
  });
  if (asks(/\b(?:fotos?|imagenes|fachadas?|galeria|(?:ver|muestra\w*|ensena\w*) (?:las |sus |las casas de )?(?:viviendas|obras|casas))\b/) && !wantsPlans && !matches.length) return;
  if (matches.length && asks(/\b(?:terreno|lote|predio|entra|cabe|alcanza)\b/)) return answer({
    text: "Las medidas de los módulos corresponden al área construida. Para saber si cabe en tu terreno hay que revisar frente, fondo, retiros, accesos y condiciones del suelo.\n\n" + models.map(dimensions).join("\n"),
    contact: true, topic: "si el módulo cabe en mi terreno", suggestions: ["Ver planos y 3D", "Requisitos"],
  });
  if (wantsPlans || wantsModules || matches.length || other || (context && (all || asks(/\b(?:modelos?|areas?|dimensiones?|medidas?|tamano|ambientes?|distribucion|cubierta|techo(?!\s*propio)|lavanderia|pisos?|cocina|comedor|bano|como son las (?:casas|viviendas))\b/)))) {
    return answer(moduleReply(query, models, wantsPlans));
  }
  if (mentionsProgram || (context && asks(/^(?:mas (?:info|informacion)|cuentame mas|y ahora|que mas|ayuda)$/))) return answer({
    text: "Techo Propio ayuda a las familias a financiar una vivienda con el Bono Familiar Habitacional. PPYM construye en sitio propio en Amazonas. Ofrecemos modelos de 42 m² con 2 habitaciones y de 48 m² con 3.\n\n¿Ya tienes un terreno inscrito o estás buscando una vivienda con terreno?",
    suggestions: ["Ya tengo terreno", "Sin título", "No tengo terreno", "Módulos y planos"],
  });
}

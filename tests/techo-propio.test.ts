// npx tsx --test tests/techo-propio.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { POST } from "@/app/api/asistente/route";
import { catalogReply, containsDni, housingSummary, shortcuts, type Reply, type Turn } from "@/lib/project-chat";
import { housingSteps } from "@/lib/housing-screening";
import { housingSources } from "@/data/techo-propio";

function ask(message: string, previous?: Reply) {
  const history: Turn[] = previous ? [{ role: "assistant", ...previous }] : [];
  return catalogReply(message, "", history);
}

test("preguntas del cliente en lenguaje natural, sin exigir la palabra Techo Propio", () => {
  const examples: [string, RegExp][] = [
    ["¿Qué requisitos necesito?", /2 706/],
    ["¿qué módulos construyen y de cuánto es el área?", /42 m²[\s\S]*48 m²/],
    ["¿cuánto miden las casas?", /6 × 7 m[\s\S]*6 × 8 m/],
    ["¿Cómo accedo al bono de Techo Propio?", /inscríbete gratis/],
    ["¿Qué hago si mi terreno no está saneado?", /SUNARP/],
    ["Tengo solo una constancia de posesión", /saneamiento/],
    ["¿Y si no tengo terreno?", /Adquisición de Vivienda Nueva/],
    ["¿Puedo adquirir un terreno más la vivienda?", /lote vacío/],
    ["soy soltera sin hijos", /grupo familiar/],
    ["trabajo independiente", /ingresos/],
    ["¿Cómo puedo ver si soy apto con DNI?", /Apoyo Habitacional[\s\S]*Estado de Trámite/],
    ["¿Ya recibí un bono antes?", /Apoyo Habitacional/],
    ["Ya me inscribí", /Estado de Trámite/],
    ["salí apto, ¿qué sigue?", /requiere asignación/],
    ["salí no elegible", /motivo/],
    ["ya me asignaron el bono", /desembolso/],
    ["¿Cuándo me dan mi casa?", /120 días calendario/],
    ["¿Cuándo empieza la obra?", /desembolso/],
    ["¿Cuánto debo ahorrar?", /2 565/],
    ["¿Cuánto es el bono en Amazonas?", /38 988/],
    ["¿En qué banco deposito el ahorro?", /cuenta recaudadora.*Fondo MIVIVIENDA/],
    ["¿Cuánto tiempo demora el bono?", /décimo día hábil/],
    ["¿Qué hago si mi terreno no tiene agua?", /solución alternativa/],
    ["Mi mamá usa silla de ruedas", /CONADIS/],
    ["Ya me registré cómo veo mi estado", /Estado de Trámite/],
    ["¿Qué tipo de techo tienen las casas?", /calamina/],
    ["¿Hay planos de dos y tres habitaciones?", /42 m²[\s\S]*48 m²/],
    ["¿cuánto cuesta inscribirse a Techo Propio?", /gratuita/],
    ["¿Cuándo abren las inscripciones?", /6 de enero de 2027/],
    ["¿Qué documentos debo llevar?", /DNI físico/],
    ["¿Son una entidad técnica autorizada?", /AMA-1096-26-2N-25/],
    ["¿de qué profundidad son las zapatas?", /80 cm[\s\S]*referencia/],
    ["¿puedo hacer modificaciones?", /Entidad Técnica/],
  ];
  for (const [question, result] of examples) {
    const answer = ask(question);
    assert.ok(answer.techoPropio, question);
    assert.match(answer.text, result, question + " => " + answer.text);
    assert.ok(!answer.photos, question);
  }
});

test("las plantas y recorridos corresponden al módulo consultado", () => {
  for (const question of ["6x7", "dos habitaciones", "plano 42 m²", "seis por siete", "6 por 7"]) {
    const small = ask(question);
    assert.equal(small.techoPropio, 42);
    assert.match(small.text, /lavandería.*calamina/);
    const assets = ask("ver los planos 3D", small);
    assert.deepEqual(assets.links?.map(l => l.href), ["/recorrido/planta.webp", "/recorrido/vivienda-42m2.mp4"]);
    for (const link of assets.links ?? []) assert.ok(existsSync("public" + link.href));
    const large = ask("¿y el otro?", assets);
    assert.equal(large.techoPropio, 48);
    assert.match(large.text, /3 habitaciones/);
    const requested = ask("pásame el plano", large);
    assert.match(requested.text, /48 m² aún no están publicados/);
    assert.equal(requested.links?.length, 0);
    assert.equal(requested.contact, true);
    assert.match(housingSummary(requested), /planos.*48 m²/);
    assert.doesNotMatch(ask("¿y las zapatas?", large).text, /80 cm/);
    assert.match(ask("¿puedo modificarlo?", large).text, /48 m²/);
  }
  assert.equal(ask("plano estructural de 42m2").links?.length, 0);
  assert.equal(ask("¿y el de tres?", ask("dos cuartos")).techoPropio, 48);
  assert.match(ask("mi terreno mide 6x8, ¿entra?").text, /retiros/);
  assert.match(ask("compara los dos", ask("6 × 8")).text, /42 m²[\s\S]*48 m²/);
});

test("la guía orienta sin aprobar, conserva rutas alternativas y permite cambiar de tema", () => {
  let current = ask("Revisar mi caso");
  assert.match(ask("No", current).text, /Adquisición/);
  assert.match(ask("Sin título", current).text, /saneamiento/);
  assert.equal(ask("cómo llegar", current).directions, true);
  const answers = ["Sí, inscrito", "Sí", "No", "No", "Sí", "Sí"];
  for (const [i, value] of answers.entries()) {
    assert.equal(current.step, housingSteps[i]);
    assert.equal(ask("No sé", current).contact, true);
    const alternate = ask(value === "No" ? "Sí" : "No", current);
    assert.equal(alternate.step, undefined);
    current = ask(value, current);
  }
  assert.match(current.text, /no confirma elegibilidad/);
  assert.equal(current.step, undefined);
});

test("los botones del bot llevan a respuestas locales y los servicios se mantienen separados", () => {
  const queue = shortcuts.map(message => ask(message));
  const seen = new Set<string>();
  for (const parent of queue) {
    assert.ok(parent.text.length <= 1500);
    for (const label of parent.suggestions ?? []) {
      const key = [parent.techoPropio, parent.step, label].join("/");
      if (seen.has(key)) continue;
      seen.add(key);
      const result = ask(label, parent);
      assert.ok(result.techoPropio, key);
      queue.push(result);
    }
  }
  assert.ok(seen.size > 25);
  const previous = ask("requisitos");
  assert.equal(ask("cómo inscribir mi terreno", previous).registration, "documents");
  assert.equal(ask("planos de topografía", previous).techoPropio, undefined);
  assert.equal(ask("Consultar servicios", previous).techoPropio, undefined);
  assert.ok(ask("ver viviendas", previous).photos?.length);
});

async function callApi(history: Turn[], summary = "") {
  const res = await POST(new Request("http://localhost/api/asistente", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ history, summary, selected: "" }),
  }));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  return res.json();
}

test("el DNI no se refleja en el historial devuelto ni en el resumen del servidor", async () => {
  assert.equal(containsDni("42 m², 6 × 7, dos habitaciones"), false);
  for (const dni of ["12345678", "12 345 678", "12-34-56-78"]) {
    assert.equal(containsDni(dni), true);
    assert.doesNotMatch(housingSummary(ask(dni)), /\d/);
    for (const result of [
      await callApi([{ role: "user", text: "Soy apto con DNI " + dni }]),
      await callApi([{ role: "user", text: dni }, { role: "user", text: "hola" }]),
      await callApi([{ role: "user", text: "hola" }], dni),
    ]) {
      assert.equal(result.summary, "");
      assert.equal(result.links[0].href, housingSources.portal);
      assert.ok(!JSON.stringify(result).includes(dni));
    }
  }
});

test("la API responde sin IA y conserva el contexto de la vivienda", async () => {
  const previous = ask("3 dormitorios");
  const result = await callApi([{ role: "assistant", ...previous }, { role: "user", text: "¿y el plano?" }]);
  assert.equal(result.techoPropio, 48);
  assert.match(result.summary, /48 m²/);
});

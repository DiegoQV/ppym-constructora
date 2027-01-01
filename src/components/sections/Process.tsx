"use client";

import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { useInView } from "framer-motion";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { stages } from "@/data/process";
import { ProcessDrawing } from "./ProcessDrawing";
import styles from "./Process.module.css";

const scenes = [
  { label: "Consulta", lead: "Todo comienza", accent: "escuchándote.", drawing: "Boceto inicial" },
  { label: "Revisión", lead: "Conocemos", accent: "tu terreno.", drawing: "Lectura del terreno" },
  { label: "Alcance", lead: "Definimos", accent: "cada detalle.", drawing: "Planta de distribución" },
  { label: "Ejecución", lead: "Tu obra", accent: "en marcha.", drawing: "Estructura en obra" },
  { label: "Entrega", lead: "Llega el día", accent: "de la entrega.", drawing: "Vivienda terminada" },
];

export function Process() {
  const [index, setIndex] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const inView = useInView(panel, { once: true, amount: 0.16 });
  const start = useRef<{ x: number; y: number } | null>(null);
  const scene = scenes[index];
  const stage = stages[index];
  const last = scenes.length - 1;

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    let target: number;
    switch (event.key) {
      case "ArrowLeft": target = index === 0 ? last : index - 1; break;
      case "ArrowRight": target = index === last ? 0 : index + 1; break;
      case "Home": target = 0; break;
      case "End": target = last; break;
      default: return;
    }
    event.preventDefault();
    setIndex(target);
    event.currentTarget.querySelectorAll("button")[target].focus({ preventScroll: true });
  }

  function finishSwipe(event: TouchEvent) {
    const origin = start.current;
    start.current = null;
    const touch = event.changedTouches[0];
    if (!origin || !touch) return;
    const dx = touch.clientX - origin.x;
    if (Math.abs(dx) > Math.max(40, Math.abs(touch.clientY - origin.y) * 1.4)) {
      setIndex(Math.min(last, Math.max(0, index + (dx < 0 ? 1 : -1))));
    }
  }

  return (
    <section id="proceso" aria-labelledby="process-title" className={styles.section}>
      <div className={styles.content}>
        <header className={styles.header}>
          <div>
            <p className={styles.label}>Método PPYM</p>
            <h2 id="process-title" className="section-title section-title-long">Cada etapa cuenta. <em>Cada detalle importa.</em></h2>
          </div>
          <p className={styles.intro}>
            Desde la primera conversación hasta la entrega, te explicamos qué vamos a hacer, qué necesitamos de ti y qué recibirás.
          </p>
        </header>

        <div className={styles.timeline} role="tablist" aria-label="Etapas del método PPYM" onKeyDown={navigate}>
          <div className={styles.track} aria-hidden>
            <span style={{ transform: "scaleX(" + index / last + ")" }} />
          </div>
          {scenes.map(({ label }, i) => (
            <button
              key={label}
              role="tab"
              id={"method-tab-" + i}
              aria-controls="method-panel"
              aria-selected={index === i}
              tabIndex={index === i ? 0 : -1}
              data-complete={i < index}
              type="button"
              onClick={() => setIndex(i)}
            >
              <span>{stages[i].number}</span>
              {label}
            </button>
          ))}
        </div>

        <div
          ref={panel}
          id="method-panel"
          role="tabpanel"
          aria-labelledby={"method-tab-" + index}
          className={styles.panel}
          onTouchStart={({ touches }) => {
            start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
          }}
          onTouchEnd={finishSwipe}
          onTouchCancel={() => { start.current = null; }}
        >
          <figure className={styles.figure}>
            <ProcessDrawing key={index} step={index} animate={inView} />
            <figcaption>
              <span>Vivienda de 42 m²</span>
              {scene.drawing}
            </figcaption>
          </figure>
          <div className={styles.copy} aria-live="polite" aria-atomic="true">
            <div key={index} className={styles.text}>
              <p className={styles.kicker}><span>{stage.number} / {stages[last].number}</span>{stage.title}</p>
              <h3>{scene.lead} <em>{scene.accent}</em></h3>
              <p>{stage.output}</p>
            </div>
          </div>
          <div className={styles.controls}>
            <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              <ArrowLeft aria-hidden size={18} /> Anterior
            </button>
            <button type="button" onClick={() => setIndex(index === last ? 0 : index + 1)}>
              {index === last ? <>Reiniciar <RotateCcw aria-hidden size={16} /></> : <>Siguiente <ArrowRight aria-hidden size={18} /></>}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

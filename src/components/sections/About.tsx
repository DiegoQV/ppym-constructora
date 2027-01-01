"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Bath, BedDouble, Maximize, PanelsTopLeft, Pause, Play, X } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import styles from "./About.module.css";

type View = "tour" | "plan";
const tour = "/recorrido/vivienda-42m2.mp4";
const poster = "/recorrido/sala.webp";

function Preview({ suspended }: { suspended: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const manualPlay = useRef<boolean | null>(null);

  useEffect(() => {
    const player = video.current;
    if (!player || suspended) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden && (manualPlay.current ?? !reduced.matches)) {
        player.play().catch(() => setPlaying(false));
      } else {
        player.pause();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.25;
      sync();
    }, { threshold: 0.25 });
    observer.observe(player);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      player.pause();
    };
  }, [suspended]);

  function toggle() {
    const player = video.current;
    if (!player) return;
    manualPlay.current = player.paused;
    if (player.paused) player.play().catch(() => setPlaying(false));
    else player.pause();
  }

  return (
    <div className={styles.movie}>
      <video
        ref={video}
        aria-hidden="true"
        src="/recorrido/avance.mp4"
        poster={poster}
        muted loop playsInline preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        onTimeUpdate={({ currentTarget }) => {
          if (ring.current && currentTarget.duration) {
            ring.current.style.strokeDashoffset = String(1 - currentTarget.currentTime / currentTarget.duration);
          }
        }}
      />
      {!failed && (
        <button
          type="button"
          className={styles.pause}
          onClick={toggle}
          aria-label={playing ? "Pausar adelanto" : "Reproducir adelanto"}
        >
          <svg aria-hidden="true" viewBox="0 0 44 44" className={styles.progress}>
            <circle ref={ring} cx="22" cy="22" r="21" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
          </svg>
          {playing ? <Pause aria-hidden size={15} fill="currentColor" /> : <Play aria-hidden size={15} fill="currentColor" />}
        </button>
      )}
    </div>
  );
}

function Viewer({ view, onClose }: { view: View; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="tour-viewer-title"
      className={styles.viewer}
      onClose={(event) => { if (!event.currentTarget.open) onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
    >
      <header>
        <h3 id="tour-viewer-title">
          {view === "plan" ? "Distribución" : "Recorrido 3D"} · Vivienda de 42 m²
        </h3>
        <button type="button" className="gallery-control" aria-label="Cerrar" onClick={() => dialog.current?.close()}>
          <X aria-hidden size={21} />
        </button>
      </header>
      {view === "plan" ? (
        <figure>
          <Image
            src="/recorrido/planta.webp" width={862} height={950} unoptimized loading="eager"
            alt="Planta de la vivienda. A la izquierda, sala, comedor y cocina integrados, con baño y lavandería al fondo. A la derecha, dormitorio principal y dormitorio con dos camas."
          />
          <figcaption>2 dormitorios · 1 baño · Sala, comedor, cocina y lavandería</figcaption>
        </figure>
      ) : failed ? (
        <p role="alert">No se pudo reproducir el video. <a className="underline" href={tour}>Abrir el archivo MP4</a></p>
      ) : (
        <video
          aria-label="Recorrido por la vivienda de 42 m²"
          src={tour} controls autoPlay playsInline poster={poster}
          onError={() => setFailed(true)}
        />
      )}
    </dialog>
  );
}

export function About() {
  const [view, setView] = useState<View | null>(null);

  return (
    <section id="nosotros" aria-labelledby="about-title" className={styles.section}>
      <Reveal className={styles.stage}>
        <div className={styles.intro}>
          <p className={styles.label}>Experiencia PPYM</p>
          <h2 id="about-title" className="section-title section-title-long">
            Imagina tu hogar.
            <em>Recorre cada espacio.</em>
          </h2>
          <p className={styles.description}>
            En PPYM diseñamos y construimos en Amazonas. Explora cómo integramos la sala, el comedor y la cocina en una vivienda de 42 m².
          </p>
        </div>

        <Preview suspended={view !== null} />

        <button type="button" aria-haspopup="dialog" className={styles.play} onClick={() => setView("tour")}>
          <span className={styles.playIcon}><Play size={19} fill="currentColor" aria-hidden /></span>
          Ver recorrido 3D
          <span className={styles.duration}>00:48</span>
        </button>

        <div className={styles.details}>
          <ul aria-label="Características de la vivienda">
            <li><Maximize aria-hidden />42 m²</li>
            <li><BedDouble aria-hidden />2 dormitorios</li>
            <li><Bath aria-hidden />1 baño</li>
          </ul>
          <button type="button" aria-haspopup="dialog" onClick={() => setView("plan")}>
            <PanelsTopLeft aria-hidden size={19} />
            Ver distribución
            <ArrowUpRight aria-hidden size={16} />
          </button>
        </div>
      </Reveal>
      {view && <Viewer view={view} onClose={() => setView(null)} />}
    </section>
  );
}

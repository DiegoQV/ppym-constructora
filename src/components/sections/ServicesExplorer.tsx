"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { createWhatsAppUrl } from "@/lib/whatsapp";
import type { Service } from "@/types";
import styles from "./Services.module.css";

interface ServicesExplorerProps {
  services: Service[];
  phone: string;
}

export function ServicesExplorer({ services, phone }: ServicesExplorerProps) {
  const [index, setIndex] = useState(0);
  const selected = services[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  function adjacent(step: number, from = index) {
    return (from + step + services.length) % services.length;
  }

  function swipe(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end) return;
    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) {
      setIndex(adjacent(dx < 0 ? 1 : -1));
    }
  }

  function navigateList(event: KeyboardEvent<HTMLDivElement>) {
    const options = Array.from(event.currentTarget.querySelectorAll("button"));
    const focused = options.findIndex((button) => button === event.target);
    let next: number;
    switch (event.key) {
      case "ArrowUp":
      case "ArrowLeft": next = adjacent(-1, focused); break;
      case "ArrowDown":
      case "ArrowRight": next = adjacent(1, focused); break;
      case "Home": next = 0; break;
      case "End": next = services.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setIndex(next);
    options[next].focus();
  }

  return (
    <div className={styles.explorer}>
      <div className={styles.list} role="group" aria-label="Elegir servicio" onKeyDown={navigateList}>
        {services.map((service, i) => (
          <button
            key={service.id}
            type="button"
            aria-pressed={i === index}
            aria-controls="service-preview"
            onClick={() => setIndex(i)}
          >
            <span className={styles.number}>{service.number}</span>
            {service.title}
            <ArrowUpRight aria-hidden size={19} strokeWidth={1.6} />
          </button>
        ))}
      </div>

      <div
        id="service-preview"
        className={styles.preview}
        onTouchStart={({ touches }) => {
          touchStart.current = touches.length === 1
            ? { x: touches[0].clientX, y: touches[0].clientY }
            : null;
        }}
        onTouchEnd={swipe}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        <div className={styles.scene}>
          {services.map((service, i) => (
            <Image
              key={service.id}
              src={service.image}
              alt={service.imageAlt}
              aria-hidden={index !== i}
              fill
              sizes="(min-width: 1400px) 720px, (min-width: 900px) 55vw, 100vw"
              className={styles.photo}
              style={{ objectPosition: service.imagePosition }}
            />
          ))}
          <div className={styles.toolbar}>
            <span aria-hidden className={styles.count}>
              {selected.number} <span>/</span> {String(services.length).padStart(2, "0")}
            </span>
            <button type="button" aria-label="Servicio anterior" onClick={() => setIndex(adjacent(-1))}>
              <ArrowLeft aria-hidden size={19} />
            </button>
            <button type="button" aria-label="Servicio siguiente" onClick={() => setIndex(adjacent(1))}>
              <ArrowRight aria-hidden size={19} />
            </button>
          </div>
          <div className={styles.caption}>
            <div aria-live="polite" aria-atomic="true">
              <h3 key={selected.id}>{selected.title}</h3>
            </div>
            <button
              className={styles.action}
              type="button"
              aria-haspopup="dialog"
              aria-controls="service-details"
              onClick={() => dialog.current?.showModal()}
            >
              Explorar servicio <ArrowUpRight aria-hidden size={17} />
            </button>
          </div>
        </div>
        <div className={styles.steps} aria-hidden>
          {services.map((service, i) => <span key={service.id} data-active={i === index} />)}
        </div>
      </div>

      <dialog
        ref={dialog}
        id="service-details"
        className={styles.dialog}
        aria-labelledby="service-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onClose={(event) => { event.currentTarget.scrollTop = 0; }}
      >
        <div className={styles.sheet}>
          <button type="button" aria-label="Cerrar ficha" className={styles.close} onClick={() => dialog.current?.close()}>
            <X aria-hidden size={21} />
          </button>
          <div className={styles.cover}>
            <Image src={selected.image} alt="" fill sizes="(min-width: 768px) 360px, 100vw"
              style={{ objectPosition: selected.imagePosition }} />
          </div>
          <div className={styles.details}>
            <p className={styles.label}>Servicio {selected.number}</p>
            <h3 id="service-title">{selected.title}</h3>
            <p>{selected.description}</p>
            <h4>Qué incluye</h4>
            <ul>
              {selected.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <a className={styles.action} href={createWhatsAppUrl(phone, selected.whatsappMessage)}
              target="_blank" rel="noopener noreferrer">
              Consultar por WhatsApp <ArrowUpRight aria-hidden size={17} />
            </a>
          </div>
        </div>
      </dialog>
    </div>
  );
}

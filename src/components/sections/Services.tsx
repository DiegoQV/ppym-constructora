import { ServicesExplorer } from "@/components/sections/ServicesExplorer";
import { Reveal } from "@/components/ui/Reveal";
import { company } from "@/data/company";
import { services } from "@/data/services";
import styles from "./Services.module.css";

export function Services() {
  return (
    <section id="servicios" aria-labelledby="services-title" className={styles.section}>
      <Reveal className={styles.content}>
        <header className={styles.header}>
          <div className="@container">
            <p className={styles.label}>Nuestros servicios</p>
            <h2 id="services-title" className="section-title">De la idea <em>a la realidad.</em></h2>
          </div>
          <p className={styles.intro}>
            Desde la evaluación del terreno hasta la entrega de tu obra, elige el servicio que necesitas para dar el siguiente paso.
          </p>
        </header>
        <ServicesExplorer services={services} phone={company.phone} />
      </Reveal>
    </section>
  );
}

import styles from "./ProcessDrawing.module.css";

const ink = "#293533";
const brass = "#ae7b23";
const paper = "#faf9f2";
const range = (length: number) => Array.from({ length }, (_, i) => i);

function Materials() {
  return (
    <defs>
      <pattern id="ppym-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0 5 5 0" stroke={ink} strokeWidth=".65" opacity=".55" />
      </pattern>
      <radialGradient id="ppym-fade">
        <stop offset=".45" stopColor="white" /><stop offset="1" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id="ppym-contour-limit" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="420">
        <rect width="720" height="420" fill="url(#ppym-fade)" stroke="none" />
      </mask>
    </defs>
  );
}

const houseViews = {
  0: { src: "/images/process/vivienda-01-boceto.webp", className: styles.sketch },
  3: { src: "/images/process/vivienda-04-obra.webp", className: styles.raise },
  4: { src: "/images/process/vivienda-05-entrega.webp", className: styles.finish },
};

function House({ step }: { step: keyof typeof houseViews }) {
  const view = houseViews[step];

  return (
    <>
      {/* All three drawings share the same roof corners and slab projection. */}
      <g className={styles.guides} strokeWidth=".8" opacity=".44">
        <path d="M18 105 522 159M28 321 541 378M36 131 301 4M421 180 688 47M423 395 697 233" />
        <path d="M66 64V365M466 120V411M650 42V299M280 2V41" />
        <path strokeDasharray="6 5" d="M278 102V382M25 247 516 300" />
      </g>

      <image href={view.src} x="24" y="4" width="672" height="384" className={view.className} />

      <g className={styles.guides} stroke={brass} strokeWidth="1.25">
        <path d="M56 351 476 397M62 359l8-14M274 382l8-14M462 403l8-14" />
        <path d="M476 392 677 272M489 393l-9-12M673 282l-9-12" />
        <path d="M31 99V330M24 104l14 2M24 320l14 2" />
        <path d="M58 110h16m-8-8v16M642 72h16m-8-8v16" />
      </g>
    </>
  );
}

function Survey() {
  const corners = [[90, 266], [313, 46], [642, 133], [406, 374]];
  return (
    <>
      <g className={styles.contours} mask="url(#ppym-contour-limit)">
        {range(31).map(i => (
          <path key={i} transform={`translate(${i*19-350} ${i*11-165})`}
            d={`M-80 465Q110 ${425+i*2} 190 310T335 ${214-i*2}C480 171 399 78 515 85S658 -3 793 -170`}
            stroke={i % 5 === 0 ? "#8e906e" : "#9a9e83"} strokeWidth={i % 5 === 0 ? 1.8 : .9} />
        ))}
      </g>
      <g className={styles.base}>
        <path d="M72 291 407 404 668 135M67 304 409 420 685 140" strokeWidth="1.1" />
        <path d="M70 287 406 397 663 129 685 140 409 420 67 304Z" fill="url(#ppym-hatch)" stroke="none" opacity=".55" />
        <polygon points={corners.map(point => point.join(",")).join(" ")} fill="#fbf6e2" fillOpacity=".64" stroke={brass} strokeWidth="2.6" />
        <path d="M90 266 642 133M313 46 406 374M44 251 467 396M266 33 685 144M283 44 75 247M659 149 419 395" strokeDasharray="7 5" />
        <g transform="matrix(.53 .16 .45 -.45 186 253)">
          <rect width="342" height="399" fill="url(#ppym-hatch)" strokeWidth="3" />
          <path d="M182 0V399M182 202H342M0 275H128V399M0 0H342V399H0Z" strokeWidth="3" />
        </g>
      </g>
      {corners.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className={styles.point} style={{ animationDelay: (i*.15+.35) + "s" }}>
            <circle r="12" fill={paper} stroke={brass} strokeWidth="1.5" />
            <path d="M-18 0H18M0-18V18" />
            <circle r="5" fill={brass} stroke="none" />
            <text x={i === 1 ? 27 : -12} y={i === 1 ? -13 : -25}>P{i+1}</text>
          </g>
        </g>
      ))}
      <g className={styles.notes}>
        <path d="M124 123V65L111 102 124 96 137 102 124 65" strokeWidth="1.8" />
        <path d="M124 65 111 102 124 96Z" fill={ink} />
        <text x="118" y="53">N</text>
        <g strokeWidth="1.7" transform="translate(582 317)">
          <path d="M-30 64 0 0 31 64M0 0V61M-10 0H10V-22H-10Z" fill={paper} />
          <circle cy="-13" r="5" fill={brass} />
          <path d="M-12 10 12 10M-18 39 16 39" />
          <path d="M-12-13-222-108M-12-13-176 57" stroke={brass} strokeDasharray="6 5" />
        </g>
      </g>
    </>
  );
}

function Bed({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={paper}>
      <rect width={width} height="102" rx="2" />
      <rect x="4" y="5" width={width-8} height="19" rx="5" />
      {width > 60 && <path d={`M${width/2} 5v19`} />}
      <rect x="2" y="28" width={width-4} height="71" fill="#e2e3d5" />
      <path d={`M2 38H${width-2}M2 85H${width-2}M2 88H${width-2}`} />
    </g>
  );
}

function Callout({ x, y, right = false, children }: { x: number; y: number; right?: boolean; children: string }) {
  const end = right ? 530 : 190;
  const labelX = right ? end+9 : end-9;
  const words = children.split(" ");
  return (
    <g className={styles.notes}>
      <path d={`M${x} ${y}H${end}`} stroke={brass} strokeWidth="1.3" />
      <circle cx={x} cy={y} r="3" fill={brass} stroke="none" />
      <text x={labelX} y={y+6} textAnchor={right ? "start" : "end"}>
        {words.map((word, i) => <tspan key={word} x={labelX} dy={i ? "1.15em" : 0}>{word}</tspan>)}
      </text>
    </g>
  );
}

function FloorPlan() {
  return (
    <>
      <g transform="translate(210 35)">
        <g className={styles.guides}>
          <path d="M-24 0H332M-24 350H332M0-18V375M300-18V375M-12-12H312M-12 362H312M-13-17V368M312-17V368" strokeWidth=".8" />
          <path d="M-5-7 5-17M155-7 165-17M295-7 305-17M-5 367 5 357M295 367 305 357M307 5l10-10M307 180l10-10M307 355l10-10" strokeWidth="1.75" stroke={brass} />
        </g>
        <g className={styles.base}>
          <rect width="300" height="350" fill={paper} />
          <path d="M0 0H160V119H0ZM160 175H300V350H160Z" fill="#efeada" stroke="none" />
          <path d="M0 0V350H300V0ZM160 0V118M160 158V185H300M160 185V193M160 231V350M0 114H111V98M111 62V0" strokeWidth="6" />
          <path d="M160 118h40a40 40 0 0 1-40 40M160 193h38a38 38 0 0 1-38 38M111 98H75a36 36 0 0 1 36-36M148 349v-42a42 42 0 0 0-42 42" strokeWidth="1.15" />
          <path d="M106 350H148M16 350H77M213 350H275M17 0H60M216 0H274" stroke={paper} strokeWidth="6" />
          <path d="M16 350H77M213 350H275M17 0H60M216 0H274" strokeWidth="1.5" />
        </g>
        <g className={styles.furnish} strokeWidth="1.05">
          <Bed x={178} y={9} width={48} />
          <Bed x={244} y={9} width={48} />
          <g transform="rotate(180 231 272)"><Bed x={191} y={202} width={80} /></g>
          <path d="M228 5h14v24H228ZM170 321h18v21h-18ZM274 321h18v21h-18Z" />
          <rect x="11" y="119" width="113" height="32" fill="#e3dfd4" />
          <rect x="69" y="123" width="34" height="23" rx="4" fill={paper} />
          {[20, 33].map(x => <g key={x}><circle cx={x} cy="129" r="5" /><circle cx={x} cy="141" r="5" /></g>)}
          <path d="M4 4H56V54H4ZM4 54 56 4M4 4 56 54M60 4H107V32H60ZM116 5H153V42H116Z" />
          <circle cx="134" cy="23" r="13" />
          <ellipse cx="83" cy="18" rx="17" ry="9" />
          <rect x="10" y="76" width="31" height="20" rx="9" />
          <path d="M4 71H13V101H4Z" fill={paper} />
          {[48,82].map(x => <g key={x}>
            <rect x={x} y="163" width="23" height="19" rx="5" />
            <rect x={x} y="220" width="23" height="19" rx="5" />
          </g>)}
          <rect x="39" y="179" width="77" height="45" rx="3" fill="#ede2c7" />
          <circle cx="78" cy="202" r="7" />
          <rect x="10" y="252" width="84" height="87" fill="url(#ppym-hatch)" stroke="none" opacity=".5" />
          <rect x="6" y="253" width="37" height="86" rx="5" fill={paper} />
          <path d="M15 254V338M15 295H43M153 263H142V314H153Z" />
          <circle cx="75" cy="296" r="16" fill={paper} />
        </g>
      </g>
      <Callout x={236} y={98}>Baño</Callout>
      <Callout x={249} y={170}>Cocina</Callout>
      <Callout x={261} y={237}>Comedor</Callout>
      <Callout x={244} y={311}>Sala</Callout>
      <Callout x={345} y={59}>Lavandería</Callout>
      <Callout x={442} y={160} right>Dormitorio doble</Callout>
      <Callout x={477} y={297} right>Dormitorio principal</Callout>
    </>
  );
}

const descriptions = [
  "Boceto a lápiz de la vivienda de 42 m², con acceso central, dos ventanas al frente y techo plano.",
  "Esquema ilustrativo del terreno con curvas de nivel, cuatro puntos de referencia y la huella de la vivienda.",
  "Planta referencial con sala, comedor, cocina, baño y lavandería a la izquierda y dos dormitorios a la derecha.",
  "Vivienda en obra con muros de ladrillo, columnas de concreto y vigas expuestas antes de colocar el techo.",
  "Vivienda terminada con puerta de madera, ventanas con marcos oscuros, zócalo de piedra e iluminación de fachada.",
];

export function ProcessDrawing({ step, animate }: { step: number; animate: boolean }) {
  return (
    <svg
      viewBox="0 0 720 420" role="img" aria-label={descriptions[step]}
      fill="none" stroke={ink} strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round"
      className={animate ? styles.animated : undefined}
    >
      {step === 0 || step === 3 || step === 4 ? <House step={step} /> : (
        <>
          <Materials />
          {step === 1 ? <Survey /> : <FloorPlan />}
        </>
      )}
    </svg>
  );
}

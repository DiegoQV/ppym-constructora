import styles from "./ProcessDrawing.module.css";

const ink = "#293533";
const brass = "#ae7b23";
const paper = "#faf9f2";
const range = (length: number) => Array.from({ length }, (_, i) => i);

// One common axonometric frame for the sketch, the frame and the finished house.
// Drawing units describe proportions only. They are not surveyed measurements.
const floor = "matrix(1 .22 .5 -.26 90 278)";
const front = "matrix(1 .22 0 1 90 133)";
const side = "matrix(.5 -.26 0 1 432 208)";
const heights = [0, 199, 399];
const widths = [0, 146, 198, 342];

function Materials() {
  return (
    <defs>
      <pattern id="ppym-hatch" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0 5 5 0" stroke={ink} strokeWidth=".65" opacity=".55" />
      </pattern>
      <pattern id="ppym-brick" width="28" height="14" patternUnits="userSpaceOnUse">
        <path d="M0 0H28M0 7H28M0 0V7M14 7V14" stroke={ink} strokeWidth=".65" opacity=".75" />
      </pattern>
      <pattern id="ppym-stone" width="54" height="19" patternUnits="userSpaceOnUse">
        <path fill="#928779" d="M0 0H54V19H0Z" />
        <path fill="#716c60" d="M0 0H18V6H0ZM24 12H45V19H24Z" />
        <path fill="#b7ae9d" d="M8 6H36V12H8Z" />
        <path d="M0 0H54M0 6H54M0 12H54M18 0V6M43 0V6M8 6V12M36 6V12M24 12V19M45 12V19" fill="none" stroke="#544f43" strokeWidth=".65" />
      </pattern>
      <linearGradient id="ppym-glass" x2=".85" y2="1">
        <stop stopColor="#202e32" /><stop offset=".57" stopColor="#526465" /><stop offset="1" stopColor="#a7a996" />
      </linearGradient>
      <linearGradient id="ppym-timber">
        <stop stopColor="#784425" /><stop offset=".5" stopColor="#b97241" /><stop offset="1" stopColor="#925129" />
      </linearGradient>
      <linearGradient id="ppym-wall" x2="0" y2="1">
        <stop stopColor="#b5a994" /><stop offset=".25" stopColor="#f7ecd6" /><stop offset="1" stopColor="#e9d7b9" />
      </linearGradient>
      <radialGradient id="ppym-light">
        <stop stopColor="#fff8ba" /><stop offset="1" stopColor="#ffda77" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ppym-fade">
        <stop offset=".45" stopColor="white" /><stop offset="1" stopColor="white" stopOpacity="0" />
      </radialGradient>
      <mask id="ppym-contour-limit" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="420">
        <rect width="720" height="420" fill="url(#ppym-fade)" stroke="none" />
      </mask>
      <g id="ppym-tree">
        <path d="M-4 0Q0-45-4-94L2-113 3-53 7 1Z" fill="currentColor" strokeWidth="1" />
        {range(12).map((i) => {
          const x = (i % 2 ? 1 : -1) * (16 + 25 * Math.sin(i / 3.6));
          const y = -145 + i * 7;
          return (
            <g key={i}>
              <path d={`M0 ${y+51} Q${x/4} ${y+16} ${x} ${y} m${-x/3} 12 -3 -17`} strokeWidth="1.05" />
              <g transform={`translate(${x} ${y}) rotate(${i*41})`} fill="currentColor" strokeWidth=".65">
                <path d="M-24 1q-5-7 3-11-2-8 9-6 2-9 13-4 11-6 14 3 11-2 9 7 9 8-2 12 3 8-10 9-4 12-14 5-13 4-12-6-15 1-10-9Z" fillOpacity=".35" />
                <path d="M-19-1l4-5 3 2 3-5 4 1m13 18 4-4 4 1 3-5M-10 9l3 2 3-3M4-14l3 3 4-1M0-4l4-2 4 4" />
              </g>
            </g>
          );
        })}
      </g>
    </defs>
  );
}

function Guides() {
  return (
    <g strokeWidth=".8" className={styles.guides}>
      <path opacity=".42" d="M24 118 520 227M24 263 547 378M40 304 352 142M380 380 692 218M378 236 692 73M90 49V333M432 118V404M632 46V289M290 5V102" />
      <path strokeDasharray="7 5" opacity=".55" d="M261 127V373M45 206 471 300M94 279 290 175 627 248" />
      <g stroke={brass} strokeWidth="1.35">
        <path d="M48 120V278M41 118l14 4M41 266l14 4M54 323 413 402M59 330l7-13M230 368l7-13M401 405l7-13M465 371 669 265M474 373l-7-11M665 273l-7-11" />
        <path d="M66 96H80M73 89V103M648 67H664M656 59V75M261 95V115M251 105H271" />
      </g>
    </g>
  );
}

function Site({ color = false }) {
  return (
    <g className={styles.environment}>
      <g strokeWidth=".75" opacity=".62">
        <path d="M12 218 80 185 95 189 124 169 172 151 246 142 370 100 431 106 525 64 552 71 611 54 701 105M14 236 93 208 160 168 241 166 356 129 457 130 598 83 707 121" />
        <path d="M21 278 290 137 708 227 430 381ZM39 290 409 372M452 377 689 254" />
      </g>
      <path d="M40 270 262 152 692 231 440 367 358 361Z" fill={color ? "#adb197" : "url(#ppym-hatch)"} opacity=".43" stroke="none" />
      <g color={color ? "#708061" : "#a8ac99"} stroke={color ? "#536047" : "#7b8277"}>
        <use href="#ppym-tree" transform="translate(632 231) scale(.99)" />
        <use href="#ppym-tree" transform="translate(674 237) scale(.48)" />
        <use href="#ppym-tree" transform="translate(92 255) scale(1.05)" />
        <use href="#ppym-tree" transform="translate(147 213) scale(.76)" />
        <use href="#ppym-tree" transform="translate(42 264) scale(.47)" />
      </g>
      <path d="M66 287 421 365 655 243 615 230 362 241Z" fill={ink} opacity=".16" stroke="none" />
    </g>
  );
}

function Slab({ roof = false, color = false }) {
  const lip = roof ? 20 : 38;
  const low = roof ? -12 : -7;
  const high = 342 - low;
  return (
    <g transform={roof ? "translate(0 -153)" : undefined} strokeWidth="1.35">
      <g transform={floor}>
        <rect x={low} y={-lip} width={high-low} height={410+lip} fill={color ? (roof ? "#e1d9c9" : "#d9cfbe") : paper} />
        {roof ? (
          <>
            <rect x="0" y="-8" width="342" height="406" strokeWidth="1" fill={color ? "#cec9bc" : "url(#ppym-hatch)"} />
            <path d="M0-8 9 0H333L342-8M9 0V388H333V0M0 398l9-10M342 398l-9-10" strokeWidth=".8" />
          </>
        ) : range(13).map(i => <path key={i} d={`M${i*28} -38v445`} strokeWidth=".6" opacity=".58" />)}
      </g>
      <path d={`M${90+low-lip*.5} ${278+low*.22+lip*.26}l${high-low} ${(high-low)*.22} ${(410+lip)*.5} -${(410+lip)*.26}v8l-${(410+lip)*.5} ${(410+lip)*.26} -${high-low} -${(high-low)*.22}Z`}
        fill={color ? (roof ? "#343b39" : "#918b7d") : "url(#ppym-hatch)"} />
      <path transform={floor} d={`M${low} ${-lip}H${high}V410`} strokeWidth="2.8" />
    </g>
  );
}

function WindowFrame({ x, color }: { x: number; color: boolean }) {
  return (
    <g transform={`translate(${x} 32)`}>
      <rect width="67" height="63" fill={color ? "#263130" : paper} />
      <rect x="3" y="3" width="61" height="57" fill={color ? "url(#ppym-glass)" : "url(#ppym-hatch)"} />
      <path d="M32 3V60M35 3V60M-2 63H70V66H-2Z" fill={paper} />
      <path d="M9 40 24 20M12 43 28 22M40 31 55 11M45 32 57 16" stroke={color ? paper : ink} opacity=".74" strokeWidth="1.2" />
    </g>
  );
}

function Exterior({ color }: { color: boolean }) {
  return (
    <g strokeWidth="1.45">
      <g transform={side}>
        <rect width="399" height="145" fill={color ? "#c5b799" : paper} />
        <rect width="399" height="145" fill="url(#ppym-hatch)" opacity={color ? ".32" : ".72"} />
        <rect y="110" width="399" height="35" fill={color ? "url(#ppym-stone)" : "url(#ppym-brick)"} />
        <WindowFrame x={68} color={color} />
        <WindowFrame x={264} color={color} />
        <path d="M390 0V137l8 6M385 0V139l8 6" strokeWidth="2" />
      </g>
      <g transform={front}>
        <rect width="342" height="145" fill={color ? "url(#ppym-wall)" : paper} />
        <path d="M0 0H342L335 17H0Z" fill={color ? "#a08967" : "url(#ppym-hatch)"} stroke="none" />
        <rect y="110" width="342" height="35" fill={color ? "url(#ppym-stone)" : "url(#ppym-brick)"} />
        <WindowFrame x={24} color={color} />
        <WindowFrame x={251} color={color} />
        <rect x="144" y="23" width="54" height="122" fill={color ? "#42352c" : paper} />
        <rect x="147" y="26" width="48" height="116" fill={color ? "url(#ppym-timber)" : "#eee2c8"} />
        {range(7).map(i => <path key={i} d={`M148 ${38+i*15}h46`} strokeWidth="1.2" opacity=".85" />)}
        <circle cx="154" cy="87" r="2.8" fill={brass} />
        {[116, 226].map(x => (
          <g key={x}>
            {color && <circle cx={x} cy="47" r="29" stroke="none" fill="url(#ppym-light)" />}
            <rect x={x-4} y="42" width="8" height="10" fill={ink} />
          </g>
        ))}
        <path d="M3 0V144M6 0V144M0 109H143M198 109H342" />
      </g>
      <Slab roof color={color} />
    </g>
  );
}

function Structure() {
  return (
    <>
      <g className={styles.raise}>
        {[...heights].reverse().map(depth => (
          <g key={depth} transform={`translate(${depth*.5} ${depth*-.26})`}>
            <g transform={front}>
              {widths.map(x => (
                <g key={x}>
                  <path d={`M${x+2} 0v-19m4 19v-19`} stroke={brass} />
                  <rect x={x-4} width="9" height="145" fill="#e5e2d5" />
                  <path d={`M${x+5} 0l6 -5V140l-6 5Z`} fill="#999e95" />
                </g>
              ))}
              <path d="M-4 0H347V10H-4Z" fill="#d6d6cb" />
              {depth === 0 && (
                <g>
                  <path d="M0 89H144V145H0ZM202 75H341V145H202Z" fill="#efe0c1" />
                  <path d="M0 89H144V145H0ZM202 75H341V145H202Z" fill="url(#ppym-brick)" />
                </g>
              )}
            </g>
          </g>
        ))}
        <g transform={side}>
          <path d="M0 85H399V145H0Z" fill="#e5cfaa" />
          <path d="M0 85H399V145H0Z" fill="url(#ppym-brick)" />
        </g>
      </g>
      <g className={styles.assemble}>
        <g transform="translate(0 -145)">
          <g transform={floor} strokeWidth="2" fill="#e9e7da">
            {widths.map(x => <rect key={x} x={x-4} width="10" height="399" />)}
            {heights.map(y => <rect key={y} x="-4" y={y} width="352" height="10" />)}
            {range(12).map(i => <path key={i} d={`M${14+28*i} 0V402`} strokeWidth=".9" />)}
          </g>
        </g>
      </g>
    </>
  );
}

function House({ step }: { step: number }) {
  const color = step === 4;
  return (
    <>
      <Site color={color} />
      <Guides />
      <g className={styles.base}>
        <Slab color={color} />
      </g>
      {step === 3 ? <Structure /> : (
        <>
          <g className={styles.sketch}><Exterior color={false} /></g>
          {color && <g className={styles.finish}><Exterior color /></g>}
        </>
      )}
      <g color={color ? "#8b9862" : "#b6b6a6"} stroke="#6b755f" className={styles.environment}>
        <use href="#ppym-tree" transform="translate(60 292) scale(.26)" />
        <use href="#ppym-tree" transform="translate(615 274) scale(.33)" />
        <use href="#ppym-tree" transform="translate(585 290) scale(.21)" />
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
  "Boceto en perspectiva de la vivienda de 42 m², con acceso central, dos ventanas y techo plano.",
  "Esquema ilustrativo del terreno con curvas de nivel, cuatro puntos de referencia y la huella de la vivienda.",
  "Planta referencial con sala, comedor, cocina, baño y lavandería a la izquierda y dos dormitorios a la derecha.",
  "Vista esquemática del montaje de columnas, muros y vigas sobre la base de la vivienda.",
  "Vivienda terminada con puerta de madera, dos ventanas, zócalo de piedra e iluminación de fachada.",
];

export function ProcessDrawing({ step, animate }: { step: number; animate: boolean }) {
  return (
    <svg
      viewBox="0 0 720 420" role="img" aria-label={descriptions[step]}
      fill="none" stroke={ink} strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round"
      className={animate ? styles.animated : undefined}
    >
      <Materials />
      {step === 1 ? <Survey /> : step === 2 ? <FloorPlan /> : <House step={step} />}
    </svg>
  );
}

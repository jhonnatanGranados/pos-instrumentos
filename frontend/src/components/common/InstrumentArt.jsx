// Ilustraciones de los productos en SVG. Cada una se dibuja en 120 x 120 con
// colores propios del instrumento, así se reconocen de un vistazo en la caja.

const WOOD = '#b8692e';
const WOOD_DARK = '#7a3f1b';
const NECK = '#e0b778';
const BLACK = '#24262e';
const STEEL = '#c9ccd6';
const GOLD = '#eeb33b';
const GOLD_DARK = '#b97d13';
const INDIGO = '#4f46d8';
const INDIGO_DARK = '#332c9c';
const CREAM = '#f7f1e3';

const Strings = ({ x = [57, 59, 61, 63], y1, y2 }) =>
  x.map((v) => <line key={v} x1={v} x2={v} y1={y1} y2={y2} stroke="#fff" strokeOpacity=".75" strokeWidth=".6" />);

const Frets = ({ from, to, n, x = 55.5, w = 9 }) =>
  Array.from({ length: n }, (_, i) => (
    <rect key={i} x={x} y={from + ((to - from) / n) * i} width={w} height=".8" fill="#fff" opacity=".55" />
  ));

const Pegs = ({ y, n, left = 52, right = 68, step = 5 }) =>
  Array.from({ length: n }, (_, i) => (
    <g key={i} fill={STEEL}>
      <circle cx={left} cy={y + i * step} r="1.8" />
      <circle cx={right} cy={y + i * step} r="1.8" />
    </g>
  ));

/** Guitarra acústica; el ukulele reutiliza el mismo cuerpo a menor escala. */
const Acoustic = () => (
  <g>
    <rect x="54" y="4" width="12" height="17" rx="2" fill={WOOD_DARK} />
    <Pegs y={8} n={3} />
    <path d="M60 52c11 0 17 5 17 13 0 5-3 7-3 10 0 4 9 7 9 19 0 13-10 21-23 21s-23-8-23-21c0-12 9-15 9-19 0-3-3-5-3-10 0-8 6-13 17-13z" fill={WOOD} />
    <path d="M60 55c9 0 14 4 14 10 0 5-3 6-3 10 0 5 9 8 9 19 0 11-9 18-20 18z" fill="#d18a45" />
    <rect x="55.5" y="19" width="9" height="53" fill={WOOD_DARK} />
    <Frets from={23} to={68} n={9} />
    <circle cx="60" cy="77" r="8" fill={BLACK} stroke={NECK} strokeWidth="1.6" />
    <rect x="50" y="97" width="20" height="4" rx="1.5" fill={WOOD_DARK} />
    <Strings y1={12} y2={98} />
  </g>
);

/** Acabados para que dos guitarras del catálogo no se vean iguales. */
const FINISHES = [
  [INDIGO, INDIGO_DARK], ['#d98a1f', '#9a5a0e'], ['#b5302b', '#7d1c19'], ['#2f8f86', '#1d625c'], ['#343743', '#1f2128'],
];
const finishFor = (seed) => FINISHES[[...String(seed)].reduce((s, c) => s + c.charCodeAt(0), 0) % FINISHES.length];

const ART = {
  electric: ([body, shade]) => (
    <g transform="rotate(32 60 62)">
      <path d="M54 4l13-3 1 18H55z" fill={NECK} />
      {[4, 7, 10, 13, 16].map((y) => <circle key={y} cx="53" cy={y + 1} r="1.6" fill={STEEL} />)}
      <path d="M47 58c-8-6-14-1-13 7 1 7 4 9 3 15-1 7-7 9-6 19 1 12 13 19 28 19 17 0 29-8 29-20 0-9-6-12-7-18-1-7 6-13 5-20-1-6-7-7-12-2-3 3-6 6-14 6-7 0-9-3-13-6z" fill={body} />
      <path d="M88 98c0 12-12 20-29 20-15 0-27-7-28-19 5 8 15 12 28 12 14 0 25-5 29-13z" fill={shade} />
      <path d="M50 66c-6 0-7 8-4 14s0 14 6 20c8 6 18 4 24-2-6-4-7-10-5-17 1-5 3-9 1-14-5 3-16 3-22-1z" fill={CREAM} />
      <rect x="55.5" y="18" width="9" height="52" fill={NECK} />
      <Frets from={22} to={68} n={11} />
      <rect x="50" y="74" width="20" height="4" rx="2" fill={BLACK} />
      <rect x="50" y="83" width="20" height="4" rx="2" fill={BLACK} />
      <rect x="51" y="95" width="18" height="6" rx="1" fill={STEEL} />
      <circle cx="75" cy="94" r="2.4" fill={BLACK} />
      <circle cx="78" cy="102" r="2.4" fill={BLACK} />
      <Strings y1={8} y2={96} />
    </g>
  ),
  acoustic: <g transform="rotate(24 60 60)"><Acoustic /></g>,
  ukulele: <g transform="rotate(-20 60 60) translate(12 16) scale(.8)"><Acoustic /></g>,
  bass: ([body, shade]) => (
    <g transform="rotate(38 60 62)">
      <path d="M54-4h12l1 16H54z" fill={BLACK} />
      <Pegs y={-1} n={2} step={7} left={51} right={69} />
      <path d="M45 56c-9-5-12 3-10 11 1 7 3 10 0 17-3 6-5 9-4 16 2 11 13 17 27 17s27-7 28-18c1-9-6-13-6-20s5-9 4-15-6-6-10-2c-3 3-7 6-14 6-8 0-9-8-15-12z" fill={body} />
      <path d="M86 99c-1 11-14 18-28 18s-25-6-27-17c6 7 15 10 27 10 13 0 23-4 28-11z" fill={shade} />
      <rect x="55.5" y="10" width="9" height="62" fill={WOOD_DARK} />
      <Frets from={14} to={70} n={11} />
      <rect x="51" y="78" width="18" height="6" rx="2" fill={BLACK} />
      <rect x="51" y="90" width="18" height="6" rx="2" fill={BLACK} />
      <rect x="52" y="101" width="16" height="6" rx="1" fill={STEEL} />
      <Strings x={[57, 59, 61, 63]} y1={2} y2={102} />
    </g>
  ),
  violin: (
    <g transform="rotate(22 60 60)">
      <path d="M57 8c0-5 7-5 7 0 0 3-3 3-3 5h2v12h-6V12z" fill={WOOD_DARK} />
      <path d="M60 46c10 0 15 5 15 11 0 5-5 6-5 11s8 7 8 18c0 12-8 18-18 18s-18-6-18-18c0-11 8-13 8-18s-5-6-5-11c0-6 5-11 15-11z" fill="#a34a1d" />
      <path d="M60 49c8 0 12 4 12 8 0 5-5 6-5 11s8 8 8 18c0 10-7 15-15 15z" fill="#c4672c" />
      <path d="M57 24h6l1 47h-8z" fill={BLACK} />
      <path d="M50 72c-3 3 2 8-1 13M70 72c3 3-2 8 1 13" stroke={BLACK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <rect x="53" y="80" width="14" height="2.6" rx="1" fill={NECK} />
      <path d="M57 86h6l1 14h-8z" fill={BLACK} />
      <Strings x={[58, 59.4, 60.8, 62.2]} y1={16} y2={88} />
      <path d="M92 10v98" stroke={WOOD_DARK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M89.500 16v86" stroke={CREAM} strokeWidth="1.6" />
      <rect x="88.500" y="98" width="5" height="9" rx="1" fill={BLACK} />
    </g>
  ),
  keyboard: (
    <g>
      <rect x="6" y="38" width="108" height="46" rx="5" fill={BLACK} />
      <rect x="6" y="38" width="108" height="5" rx="2.500" fill="#41444f" />
      <rect x="44" y="46" width="30" height="10" rx="1.500" fill="#9fb4ff" />
      {[14, 22, 30].map((x) => <circle key={x} cx={x} cy="51" r="3" fill={STEEL} />)}
      {[82, 90, 98, 106].map((x) => <rect key={x} x={x - 3} y="48" width="5.500" height="5.500" rx="1" fill={GOLD} />)}
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={10 + i * 7.15} y="60" width="6.500" height="21" rx="1" fill={CREAM} />)}
      {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12].map((i) => <rect key={i} x={14.700 + i * 7.15} y="60" width="4.200" height="12" fill={BLACK} />)}
    </g>
  ),
  piano: (
    <g>
      <rect x="16" y="22" width="88" height="34" rx="3" fill={BLACK} />
      <rect x="34" y="27" width="52" height="19" rx="1" fill={CREAM} />
      <path d="M60 27v19M38 32h18M38 36h18M38 40h18M64 32h18M64 36h18M64 40h18" stroke="#b9b3a2" strokeWidth=".9" />
      <rect x="10" y="54" width="100" height="18" rx="3" fill="#353843" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={15 + i * 5.650} y="57" width="5" height="12" fill={CREAM} />)}
      {[0, 1, 3, 4, 5, 7, 8, 10, 11, 12, 14].map((i) => <rect key={i} x={18.600 + i * 5.650} y="57" width="3.200" height="7" fill={BLACK} />)}
      <path d="M16 72h8v36h-8zM96 72h8v36h-8z" fill={BLACK} />
      <rect x="24" y="90" width="72" height="5" fill="#353843" />
      <path d="M52 95h4v9h-4zM58 95h4v9h-4zM64 95h4v9h-4z" fill={GOLD} />
    </g>
  ),
  drums: (
    <g>
      <path d="M20 40v66M100 34v72M20 106l-8 6M20 106l8 6M100 106l-8 6M100 106l8 6" stroke="#9a9dab" strokeWidth="2" />
      <ellipse cx="20" cy="39" rx="17" ry="4" fill={GOLD} transform="rotate(-8 20 39)" />
      <ellipse cx="100" cy="32" rx="18" ry="4.500" fill={GOLD} transform="rotate(10 100 32)" />
      <rect x="32" y="36" width="25" height="20" rx="2" fill="#a62f2a" />
      <ellipse cx="44.500" cy="36" rx="12.500" ry="4" fill={CREAM} />
      <rect x="62" y="36" width="25" height="20" rx="2" fill="#a62f2a" />
      <ellipse cx="74.500" cy="36" rx="12.500" ry="4" fill={CREAM} />
      <rect x="86" y="70" width="27" height="28" rx="2" fill="#8c2622" />
      <ellipse cx="99.500" cy="70" rx="13.500" ry="4" fill={CREAM} />
      <rect x="10" y="68" width="25" height="12" rx="2" fill={STEEL} />
      <ellipse cx="22.500" cy="68" rx="12.500" ry="4" fill={CREAM} />
      <circle cx="60" cy="82" r="28" fill="#a62f2a" />
      <circle cx="60" cy="82" r="23.500" fill={CREAM} />
      <circle cx="60" cy="82" r="8" fill={BLACK} />
    </g>
  ),
  cajon: (
    <g>
      <path d="M34 22l42-6 14 10v74l-14 10z" fill={WOOD_DARK} />
      <path d="M34 22h42v88H34z" fill="#cf8b45" />
      <path d="M41 24c4 28-3 56 1 84M52 24c-3 30 4 50 0 84M65 24c4 24-4 60 0 84" stroke={WOOD} strokeWidth="1.500" fill="none" />
      {[27, 105].map((y) => [39, 55, 71].map((x) => <circle key={x + y} cx={x} cy={y} r="1.500" fill={BLACK} />))}
      <ellipse cx="83" cy="58" rx="3.500" ry="9" fill={BLACK} />
    </g>
  ),
  sax: (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M36 21c10-9 21-7 23 3" stroke={GOLD_DARK} strokeWidth="4" />
      <path d="M28 27l9-6" stroke={BLACK} strokeWidth="6" />
      <path d="M59 24l4 60c1 22 26 24 28 4" stroke={GOLD_DARK} strokeWidth="13" />
      <path d="M58.500 24l4 60c1 20 25 22 27 3" stroke={GOLD} strokeWidth="9" />
      <path d="M83 92l-3-34c7-4 20-5 27-1l-10 35z" fill={GOLD} stroke={GOLD_DARK} strokeWidth="1.500" />
      <ellipse cx="93.500" cy="56.500" rx="13.500" ry="4.500" fill={GOLD_DARK} />
      {[36, 46, 56, 66, 76].map((y) => <circle key={y} cx={56.500 + y * 0.066} cy={y} r="3.600" fill={CREAM} stroke={GOLD_DARK} strokeWidth="1.300" />)}
    </g>
  ),
  trumpet: (
    <g transform="rotate(-14 60 60)">
      <g fill="none" stroke={GOLD_DARK} strokeWidth="5"><rect x="34" y="54" width="46" height="22" rx="11" /></g>
      <path d="M8 54h76c10 0 17-5 24-14v32c-7-9-14-14-24-14H8z" fill={GOLD} />
      <path d="M108 40c5 0 5 32 0 32s-5-32 0-32z" fill={GOLD_DARK} />
      <path d="M3 51h7v10H3z" fill={STEEL} />
      {[46, 56, 66].map((x) => (
        <g key={x}><rect x={x - 3.500} y="42" width="7" height="42" rx="2" fill={GOLD} stroke={GOLD_DARK} strokeWidth="1" /><rect x={x - 1} y="34" width="2" height="8" fill={STEEL} /><ellipse cx={x} cy="33" rx="3.500" ry="1.800" fill={CREAM} /></g>
      ))}
    </g>
  ),
  flute: (
    <g transform="rotate(-34 60 60)">
      <rect x="-4" y="55" width="128" height="9" rx="3" fill={STEEL} />
      <rect x="-4" y="60" width="128" height="4" rx="2" fill="#9296a6" />
      <rect x="14" y="52" width="14" height="6" rx="3" fill="#e6e8ef" /><ellipse cx="21" cy="55" rx="3.500" ry="1.600" fill={BLACK} />
      <path d="M34 54v11M88 54v11" stroke="#777b8c" strokeWidth="3" />
      {[44, 53, 62, 71, 80, 96, 105, 114].map((x) => <circle key={x} cx={x} cy="56" r="3.800" fill="#eceef4" stroke="#777b8c" strokeWidth="1.200" />)}
    </g>
  ),
  amp: (
    <g>
      <path d="M46 18c0-7 28-7 28 0" stroke={BLACK} strokeWidth="4" fill="none" />
      <rect x="16" y="18" width="88" height="88" rx="6" fill={BLACK} />
      <rect x="22" y="24" width="76" height="13" rx="2" fill={GOLD} />
      {[30, 40, 50, 60, 70].map((x) => <circle key={x} cx={x} cy="30.500" r="3.200" fill={BLACK} />)}
      <circle cx="88" cy="30.500" r="2.500" fill="#d8322b" />
      <rect x="22" y="42" width="76" height="58" rx="2" fill="#5b5e6b" />
      <circle cx="60" cy="71" r="25" fill="#474a56" /><circle cx="60" cy="71" r="9" fill="#33353f" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${28 + i * 5.800} 42v58`} stroke="#7b7e8c" strokeWidth=".8" />)}
    </g>
  ),
  speaker: (
    <g>
      <path d="M82 12l10 6v88l-10 4z" fill="#111216" />
      <rect x="30" y="12" width="52" height="98" rx="4" fill={BLACK} />
      <circle cx="56" cy="35" r="11" fill="#41444f" /><circle cx="56" cy="35" r="4.500" fill={STEEL} />
      <circle cx="56" cy="76" r="21" fill="#41444f" /><circle cx="56" cy="76" r="17" fill="#e9e9ea" /><circle cx="56" cy="76" r="6.500" fill="#b5b7c0" />
      <circle cx="56" cy="103" r="1.800" fill="#fff" />
    </g>
  ),
  mic: (
    <g transform="rotate(38 60 60)">
      <path d="M50 46h20l-4 62c0 5-12 5-12 0z" fill="#3a3d48" /><path d="M60 46h10l-4 62c0 3-3 4-6 4z" fill={BLACK} />
      <rect x="47" y="40" width="26" height="8" rx="2" fill={STEEL} />
      <path d="M46 40V24c0-19 28-19 28 0v16z" fill="#a3a7b5" />
      <path d="M46 25h28M46 32h28M53 12v28M60 9v31M67 12v28M47 19h26" stroke="#6f7384" strokeWidth="1.100" />
      <rect x="57" y="58" width="6" height="11" rx="2" fill={STEEL} />
    </g>
  ),
  strings: (
    <g>
      <rect x="22" y="18" width="76" height="84" rx="3" fill={GOLD} /><rect x="22" y="18" width="76" height="20" rx="3" fill={INDIGO} />
      <path d="M30 28h34" stroke="#fff" strokeWidth="4" />
      {[23, 20, 17, 14].map((r, i) => <circle key={r} cx="60" cy="70" r={r} fill="none" stroke={i % 2 ? GOLD_DARK : BLACK} strokeWidth="1.300" />)}
      <path d="M81 60c8-4 9-10 7-16" stroke={BLACK} strokeWidth="1.300" fill="none" />
    </g>
  ),
  sticks: [-32, 32].map((a) => (
    <g key={a} transform={`rotate(${a} 60 64)`}>
      <path d="M57 112V24l3-5 3 5v88c0 3-6 3-6 0z" fill={NECK} /><path d="M60 19l3 5v88c0 1-1 2-3 2z" fill="#c4934f" />
      <ellipse cx="60" cy="14" rx="4" ry="6.500" fill={CREAM} stroke="#c4934f" strokeWidth=".8" />
    </g>
  )),
  cable: (
    <g fill="none" strokeLinecap="round">
      <circle cx="60" cy="62" r="33" stroke={BLACK} strokeWidth="5" /><circle cx="62" cy="60" r="26" stroke="#454854" strokeWidth="5" />
      <path d="M33 82L20 98M88 82l13 16" stroke={BLACK} strokeWidth="5" />
      <path d="M23 94l-9 11M98 94l9 11" stroke={GOLD} strokeWidth="9" strokeLinecap="butt" /><path d="M14 105l-6 8M107 105l6 8" stroke={STEEL} strokeWidth="4" />
      <path d="M54 25h12v12H54z" fill={INDIGO} />
    </g>
  ),
  picks: [[-22, -16, 6, INDIGO], [18, 14, -6, GOLD], [2, 2, 22, '#c23a33']].map(([a, x, y, fill]) => (
    <path key={fill} transform={`translate(${x} ${y}) rotate(${a} 60 55)`} d="M60 84C48 84 34 50 38 40s40-10 44 0-10 44-22 44z" fill={fill} stroke="#fff" strokeOpacity=".5" strokeWidth="1.500" />
  )),
  head: (
    <g>
      <circle cx="60" cy="62" r="46" fill="#8f93a3" /><circle cx="60" cy="60" r="46" fill={STEEL} /><circle cx="60" cy="60" r="41" fill={CREAM} />
      <path d="M31 40a35 35 0 0 1 28-15" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" /><rect x="50" y="26" width="20" height="8" rx="2" fill={BLACK} />
    </g>
  ),
  pedal: (
    <g>
      <rect x="30" y="12" width="60" height="98" rx="6" fill="#d9dbe2" /><rect x="30" y="102" width="60" height="8" rx="4" fill="#9a9dab" />
      <rect x="38" y="20" width="44" height="20" rx="2" fill={BLACK} />
      {[44, 50, 56, 62, 68, 74].map((x, i) => <rect key={x} x={x} y="26" width="3" height="8" fill={i === 3 ? '#5bd67f' : '#c23a33'} />)}
      <rect x="36" y="56" width="48" height="46" rx="3" fill={BLACK} /><path d="M42 64h36M42 72h36M42 80h36M42 88h36" stroke="#4b4e5a" strokeWidth="2.500" />
      <circle cx="60" cy="48" r="3" fill="#c23a33" />
    </g>
  ),
  other: (
    <g>
      <path d="M46 88V32l40-9v56" fill="none" stroke={INDIGO} strokeWidth="7" strokeLinejoin="round" />
      <ellipse cx="36" cy="89" rx="14" ry="10" fill={INDIGO} transform="rotate(-18 36 89)" /><ellipse cx="76" cy="80" rx="14" ry="10" fill={INDIGO} transform="rotate(-18 76 80)" />
    </g>
  ),
};

/** `seed` (el SKU) fija el color; sin él se usa el índigo de la marca. */
export default function InstrumentArt({ art, seed, className = '' }) {
  const drawing = ART[art] ?? ART.other;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {typeof drawing === 'function' ? drawing(seed ? finishFor(seed) : FINISHES[0]) : drawing}
    </svg>
  );
}

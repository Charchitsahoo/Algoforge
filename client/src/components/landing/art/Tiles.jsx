import { C, Person, grain } from './kit.jsx';

// Feature tile pictures (viewBox 280 x 170). Each one has a small hover animation, driven by CSS classes in
// landing.css (.lp-tile:hover ...), so nothing here needs JavaScript.
const W = { width: '100%', height: '100%' };

function Problems() {
  const cards = [['Easy', C.green, '#d8f3e3', 24], ['Medium', C.yellow, '#fff1c4', 12], ['Hard', C.red, '#ffdcd5', 0]];
  return (
    <svg viewBox="0 0 280 170" style={W} aria-hidden="true" focusable="false">
      <g className="t-stack">
        {cards.map(([label, col, bg, dy], i) => (
          <g key={label} className={`t-card t-card-${i}`} style={{ transform: `translate(${34 + i * 8}px, ${22 + (2 - i) * 0 + i * 30}px)` }}>
            <rect width="190" height="46" rx="14" fill="#fff" stroke="#1f243022" />
            <rect x="12" y="13" width="20" height="20" rx="7" fill={bg} />
            <path d="M17 24 l4 4 l8 -9" stroke={col} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="42" y="14" width="76" height="7" rx="3.5" fill="#1f2430" opacity="0.8" />
            <rect x="42" y="27" width="52" height="6" rx="3" fill="#1f2430" opacity="0.18" />
            <rect x="136" y="13" width="42" height="20" rx="10" fill={bg} />
            <text x="157" y="27" textAnchor="middle" fontSize="10" fontWeight="800" fill={col} fontFamily="Inter, system-ui, sans-serif">{label}</text>
          </g>
        ))}
      </g>
      <circle cx="244" cy="40" r="14" fill={C.blue} style={grain} /><circle cx="252" cy="130" r="8" fill={C.pink} />
    </svg>
  );
}

function Visualizer() {
  const hs = [46, 88, 62, 112, 74, 128, 54];
  const cols = [C.blue, C.red, C.yellow, C.green, C.pink, C.teal, C.violet];
  return (
    <svg viewBox="0 0 280 170" style={W} aria-hidden="true" focusable="false">
      <rect x="20" y="146" width="240" height="6" rx="3" fill="#1f243022" />
      {hs.map((h, i) => (
        <g key={i} className="t-bar" style={{ '--i': i }}>
          <rect x={30 + i * 32} y={146 - h} width="24" height={h} rx="6" fill={cols[i]} style={grain} />
        </g>
      ))}
      <g className="t-arrow"><path d="M42 24 l8 10 l8 -10 z" fill={C.ink} /><rect x="48" y="12" width="4" height="12" rx="2" fill={C.ink} /></g>
    </svg>
  );
}

export function Mascot({ size = 120, blink = true }) {
  return (
    <svg viewBox="0 0 120 130" width={size} height={size * 130 / 120} aria-hidden="true" focusable="false" className="lp-mascot">
      <line x1="60" y1="14" x2="60" y2="30" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      <path className="m-star" d="M60 0 l3.4 7 l7.6 1 l-5.6 5.2 l1.5 7.6 l-6.9 -3.8 l-6.9 3.8 l1.5 -7.6 l-5.6 -5.2 l7.6 -1z" fill={C.yellow} transform="translate(0 -2) scale(0.9) translate(6.5 0)" />
      <rect x="18" y="30" width="84" height="70" rx="26" fill={C.blue} style={grain} />
      <rect x="28" y="42" width="64" height="44" rx="18" fill="#fff" />
      <g className={blink ? 'm-eyes' : undefined}><circle cx="46" cy="64" r="6" fill={C.ink} /><circle cx="74" cy="64" r="6" fill={C.ink} /></g>
      <path d="M52 76 q8 7 16 0" stroke={C.ink} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <circle cx="36" cy="76" r="4.5" fill={C.pink} opacity="0.8" /><circle cx="84" cy="76" r="4.5" fill={C.pink} opacity="0.8" />
      <rect x="6" y="56" width="10" height="22" rx="5" fill={C.violet} /><rect x="104" y="56" width="10" height="22" rx="5" fill={C.violet} />
      <rect x="40" y="100" width="12" height="18" rx="6" fill={C.ink} /><rect x="68" y="100" width="12" height="18" rx="6" fill={C.ink} />
    </svg>
  );
}

function Assistant() {
  return (
    <svg viewBox="0 0 280 170" style={W} aria-hidden="true" focusable="false">
      <g transform="translate(26 26) scale(0.95)"><Mascot size={120} /></g>
      <g className="t-bubble">
        <rect x="136" y="30" width="124" height="64" rx="18" fill="#fff" stroke="#1f243022" />
        <path className="t-tail" d="M144 88 l-14 14 l26 -8z" fill="#fff" />
        <rect x="152" y="46" width="84" height="7" rx="3.5" fill="#1f2430" opacity="0.75" />
        <rect x="152" y="60" width="64" height="7" rx="3.5" fill="#1f2430" opacity="0.25" />
        <g className="t-dots"><circle cx="156" cy="80" r="3.4" fill={C.blue} /><circle cx="168" cy="80" r="3.4" fill={C.blue} /><circle cx="180" cy="80" r="3.4" fill={C.blue} /></g>
      </g>
      <circle cx="252" cy="132" r="9" fill={C.pink} /><circle cx="236" cy="146" r="5" fill={C.yellow} />
    </svg>
  );
}

function Execution() {
  return (
    <svg viewBox="0 0 280 170" style={W} aria-hidden="true" focusable="false">
      <rect x="40" y="22" width="200" height="118" rx="16" fill="#1d2130" />
      <rect x="40" y="22" width="200" height="22" rx="16" fill="#2a3045" /><rect x="40" y="34" width="200" height="10" fill="#2a3045" />
      <circle cx="56" cy="33" r="3.4" fill={C.red} /><circle cx="68" cy="33" r="3.4" fill={C.yellow} /><circle cx="80" cy="33" r="3.4" fill={C.green} />
      {[[56, 62, 70, C.violet], [70, 76, 96, C.blue], [70, 90, 62, '#8e96b5'], [56, 104, 40, C.violet]].map(([x, y, w, c], i) => <rect key={i} x={x} y={y} width={w} height="7" rx="3.5" fill={c} />)}
      <g className="t-badge">
        <rect x="142" y="104" width="116" height="34" rx="17" fill={C.green} style={grain} />
        <path d="M158 121 l6 6 l11 -13" stroke="#fff" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x="184" y="126" fontSize="12" fontWeight="800" fill="#fff" fontFamily="Inter, system-ui, sans-serif">Accepted</text>
      </g>
      <rect x="22" y="146" width="236" height="8" rx="4" fill="#1f243030" />
    </svg>
  );
}

function Trace() {
  const vals = [3, 8, 5, 1, 9, 4];
  return (
    <svg viewBox="0 0 280 170" style={W} aria-hidden="true" focusable="false">
      {vals.map((v, i) => (
        <g key={i} className={`t-cell t-cell-${i}`}>
          <rect x={22 + i * 41} y="74" width="36" height="40" rx="11" fill="#fff" stroke="#1f243030" strokeWidth="2" />
          <text x={40 + i * 41} y="100" textAnchor="middle" fontSize="16" fontWeight="800" fill={C.ink} fontFamily="Inter, system-ui, sans-serif">{v}</text>
        </g>
      ))}
      <g className="t-pointer">
        <path d="M40 66 l-8 -12 h16z" fill={C.red} /><rect x="30" y="30" width="20" height="24" rx="8" fill={C.red} style={grain} />
        <text x="40" y="47" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff" fontFamily="Inter, system-ui, sans-serif">i</text>
      </g>
      <g><rect x="22" y="130" width="62" height="20" rx="10" fill={C.lemon} /><text x="53" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#8a6200" fontFamily="Inter, system-ui, sans-serif">min = 1</text></g>
      <g><rect x="94" y="130" width="62" height="20" rx="10" fill={C.sky} /><text x="125" y="144" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2b4bb5" fontFamily="Inter, system-ui, sans-serif">step 4</text></g>
    </svg>
  );
}

const HEAT = [0, 1, 0, 2, 3, 0, 1, 2, 3, 3, 1, 0, 0, 2, 2, 3, 1, 0, 1, 3, 3, 2];
function Progress() {
  const shades = ['#e3e8f5', '#bcd0ff', '#7ea2fb', C.blue];
  return (
    <svg viewBox="0 0 280 170" style={W} aria-hidden="true" focusable="false">
      <g>
        {HEAT.map((v, i) => <rect key={i} className="t-heat" style={{ '--i': i }} x={22 + (i % 11) * 14} y={26 + Math.floor(i / 11) * 14} width="11" height="11" rx="3" fill={shades[v]} />)}
      </g>
      <g className="t-plant" transform="translate(206 150)">
        <path d="M-22 0 h44 l-6 -26 h-32 z" fill={C.red} style={grain} />
        <path className="t-stem" d="M0 -26 C0 -58 -2 -78 0 -96" stroke={C.green} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path className="t-leaf t-leaf-a" d="M0 -52 C-26 -58 -32 -80 -30 -88 C-8 -86 0 -70 0 -52z" fill={C.green} />
        <path className="t-leaf t-leaf-b" d="M0 -66 C24 -72 32 -92 30 -102 C8 -98 0 -84 0 -66z" fill="#47c08a" />
        <circle className="t-flower" cx="0" cy="-100" r="8" fill={C.yellow} />
      </g>
      <g><path d="M30 106 C30 96 40 92 40 80 C46 88 52 94 50 104 C50 112 44 118 40 118 C34 118 30 114 30 106z" fill={C.red} style={grain} /><text x="62" y="112" fontSize="13" fontWeight="800" fill={C.ink} fontFamily="Inter, system-ui, sans-serif">streak</text></g>
    </svg>
  );
}

export const TILES = { list: Problems, chart: Visualizer, sparkles: Assistant, terminal: Execution, eye: Trace, trending: Progress };
export default function Tile({ kind }) {
  const Pic = TILES[kind];
  return Pic ? <Pic /> : null;
}

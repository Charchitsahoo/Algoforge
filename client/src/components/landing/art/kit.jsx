// Shared pieces for the landing illustrations. Everything is built from basic shapes (circles, rounded
// rectangles, a few paths), a small palette and a light grain filter, so the pictures stay sharp at any size and
// cost no image downloads. All of it is decoration: every svg is aria-hidden.

export const C = {
  ink: '#1f2430', blue: '#3b6cf6', red: '#ee5a45', yellow: '#fbbc2e', green: '#2fa866', pink: '#f4a3c4',
  teal: '#22b8b0', violet: '#8b6cf0', sky: '#e6efff', mint: '#dcf3e6', peach: '#ffe4d8', lemon: '#fff4c9',
  lilac: '#ece6ff', rose: '#ffe3ee', trunk: '#4a3b4f', skinA: '#f3c9a5', skinB: '#c98b5f', skinC: '#8a5a3b',
};

export const BUILD_COLORS = [C.blue, C.red, C.yellow, C.green, C.pink, C.teal, C.violet];

// One shared filter. Grain is drawn as faint dark specks inside each shape's own outline, like a printed poster.
export function GrainDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="lpGrain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.1  0 0 0 0 0.2  0 0 0 -0.7 0.3" result="specks" />
          <feComposite in="specks" in2="SourceGraphic" operator="in" result="clipped" />
          <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="clipped" /></feMerge>
        </filter>
      </defs>
    </svg>
  );
}

export const grain = { filter: 'url(#lpGrain)' };

export function Cloud({ x, y, s = 1, drift = 0, dur = 24, animate = true, fill = '#fff' }) {
  return (
    <g className="sc-cloud" transform={`translate(${x} ${y}) scale(${s})`} opacity="0.95">
      <g>
        {animate && drift ? <animateTransform attributeName="transform" type="translate" values={`0 0; ${drift} 0; 0 0`} dur={`${dur}s`} repeatCount="indefinite" /> : null}
        <rect x="0" y="14" width="74" height="22" rx="11" fill={fill} />
        <circle cx="22" cy="16" r="14" fill={fill} />
        <circle cx="44" cy="10" r="17" fill={fill} />
      </g>
    </g>
  );
}

export function Sun({ x, y, r = 22, animate = true }) {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        {animate ? <animateTransform attributeName="transform" type="rotate" values="0;360" dur="40s" repeatCount="indefinite" /> : null}
        {rays.map((a) => <rect key={a} x="-2" y={-r - 15} width="4" height="10" rx="2" fill={C.yellow} className="sc-ray" transform={`rotate(${a})`} />)}
      </g>
      <circle r={r} fill={C.yellow} style={grain} className="sc-orb" />
      <g className="sc-night" fill="#d9d2b4"><circle cx={-r * 0.35} cy={-r * 0.25} r={r * 0.2} /><circle cx={r * 0.3} cy={r * 0.3} r={r * 0.26} /><circle cx={r * 0.3} cy={-r * 0.42} r={r * 0.12} /></g>
    </g>
  );
}

/** A faceless flat person. Origin is the middle of the feet. pose: stand | wave | sit | cheer | point */
export function Person({ x, y, s = 1, skin = C.skinA, hair = C.ink, top = C.blue, bottom = C.ink, pose = 'stand', flip = false, animate = true }) {
  const armStroke = { stroke: top, strokeWidth: 7, strokeLinecap: 'round', fill: 'none' };
  const hand = (cx, cy) => <circle cx={cx} cy={cy} r="4.2" fill={skin} />;
  const sitting = pose === 'sit';
  const body = sitting ? -6 : 0; // sitting people are a little lower
  return (
    <g className="sc-person" transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {sitting ? (
        <>
          <rect x="-8" y="-30" width="34" height="9" rx="4" fill={bottom} />
          <rect x="19" y="-30" width="9" height="30" rx="4" fill={bottom} />
          <rect x="17" y="-4" width="15" height="5" rx="2.5" fill={C.ink} />
        </>
      ) : (
        <>
          <rect x="-10" y="-36" width="8" height="34" rx="4" fill={bottom} />
          <rect x="2" y="-36" width="8" height="34" rx="4" fill={bottom} />
          <rect x="-12" y="-5" width="12" height="6" rx="3" fill={C.ink} />
          <rect x="1" y="-5" width="12" height="6" rx="3" fill={C.ink} />
        </>
      )}
      <rect x="-13" y={-72 - body * 0} width="26" height="42" rx="11" fill={top} style={grain} transform={sitting ? 'translate(0 2)' : undefined} />
      <circle cx="0" cy="-84" r="11" fill={skin} />
      <path d="M-11.5 -85 A11.5 11.5 0 0 1 11.5 -85 Q2 -93 -11.5 -85 Z" fill={hair} />
      {pose === 'wave' || pose === 'cheer' ? (
        <>
          <g>
            {animate ? <animateTransform attributeName="transform" type="rotate" values="-7 -11 -64;9 -11 -64;-7 -11 -64" dur="1.5s" repeatCount="indefinite" /> : null}
            <path d="M-11 -64 L-25 -92" {...armStroke} />{hand(-25.5, -94)}
          </g>
          <g>
            {animate && pose === 'cheer' ? <animateTransform attributeName="transform" type="rotate" values="7 11 -64;-9 11 -64;7 11 -64" dur="1.5s" repeatCount="indefinite" /> : null}
            {pose === 'cheer' ? <><path d="M11 -64 L25 -92" {...armStroke} />{hand(25.5, -94)}</> : <><path d="M11 -64 L14 -42" {...armStroke} />{hand(14, -40)}</>}
          </g>
        </>
      ) : pose === 'point' ? (
        <>
          <path d="M11 -64 L34 -70" {...armStroke} />{hand(36, -70.5)}
          <path d="M-11 -64 L-13 -42" {...armStroke} />{hand(-13, -40)}
        </>
      ) : sitting ? (
        <>
          <path d="M10 -60 L24 -46" {...armStroke} />{hand(25, -45)}
          <g>
            <rect x="21" y="-47" width="26" height="4" rx="2" fill="#2a3042" />
            <rect x="40" y="-70" width="4" height="25" rx="2" fill="#2a3042" transform="rotate(8 42 -45)" />
            <rect x="36" y="-68" width="2.5" height="2.5" rx="1" fill={C.green} />
          </g>
        </>
      ) : (
        <>
          <path d="M-11 -64 L-13 -42" {...armStroke} />{hand(-13, -40)}
          <path d="M11 -64 L13 -42" {...armStroke} />{hand(13, -40)}
        </>
      )}
    </g>
  );
}

/** A building drawn as a column of an "array": colour block, window grid, flat roof strip. */
export function Building({ w = 40, h, color, windows = true, label }) {
  const rows = Math.max(1, Math.floor((h - 18) / 16));
  return (
    <g>
      <rect x="0" y={-h} width={w} height={h} rx="4" fill={color} style={grain} />
      <rect x="0" y={-h} width={w} height="7" rx="3" fill="#fff" opacity="0.28" />
      {windows && Array.from({ length: rows }).map((_, r) => (
        <g key={r} className="sc-win" opacity="0.55">
          <rect x="7" y={-h + 16 + r * 16} width="9" height="8" rx="2" fill="#fff" />
          <rect x={w - 16} y={-h + 16 + r * 16} width="9" height="8" rx="2" fill="#fff" />
        </g>
      ))}
      {label != null ? <text className="sc-label" x={w / 2} y={-h - 8} textAnchor="middle" fontSize="12" fontWeight="700" fill={C.ink} fontFamily="Inter, system-ui, sans-serif">{label}</text> : null}
    </g>
  );
}

/** Night sky, shown by the dark theme only. `spots` are [x, y, radius]. */
export function Stars({ spots }) {
  return (
    <g className="sc-night" fill="#fff">
      {spots.map(([x, y, r], i) => <circle key={i} className="sc-star" cx={x} cy={y} r={r} style={{ animationDelay: `${(i % 5) * 0.7}s` }} />)}
    </g>
  );
}

export function Confetti({ w, h, n = 18, animate = true }) {
  const cols = [C.blue, C.red, C.yellow, C.green, C.pink, C.violet];
  const items = Array.from({ length: n }, (_, i) => ({
    x: ((i * 97) % 100) / 100 * w, y: ((i * 53) % 60) / 100 * h, c: cols[i % cols.length], t: i % 3, d: 5 + (i % 5), r: (i * 37) % 360,
  }));
  return (
    <g>
      {items.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.r})`}>
          {animate ? <animateTransform attributeName="transform" additive="sum" type="translate" values={`0 0; 0 ${14 + (i % 4) * 4}; 0 0`} dur={`${p.d}s`} repeatCount="indefinite" /> : null}
          {p.t === 0 ? <rect x="-4" y="-2" width="8" height="4" rx="2" fill={p.c} /> : p.t === 1 ? <circle r="3.2" fill={p.c} /> : <path d="M-4 3 L0 -4 L4 3 Z" fill={p.c} />}
        </g>
      ))}
    </g>
  );
}

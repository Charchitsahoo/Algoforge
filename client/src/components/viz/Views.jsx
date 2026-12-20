import { layoutTree } from '../../lib/viz/algorithms.js';

// Pure presentational pieces for the visualizer. Each one draws a single frame and holds no state.

export function BarsView({ frame }) {
  const { arr, marks } = frame;
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const height = (v) => (max === min ? 60 : 14 + ((v - min) / (max - min)) * 86);
  return (
    <div className="viz-bars" role="img" aria-label={`Array ${arr.join(', ')}`}>
      {arr.map((v, i) => (
        <div key={i} className="viz-bar-col">
          <span className="viz-bar-val">{v}</span>
          <div className={`viz-bar ${marks[i] ? `viz-${marks[i]}` : ''}`} style={{ height: `${height(v)}%` }} />
          <span className="viz-bar-idx">{i}</span>
        </div>
      ))}
    </div>
  );
}

export function CellsView({ frame }) {
  const { arr, marks } = frame;
  return (
    <div className="viz-cells" role="img" aria-label={`Array ${arr.join(', ')}`}>
      {arr.map((v, i) => (
        <div key={i} className="viz-cell-col">
          <div className={`viz-cell ${marks[i] ? `viz-${marks[i]}` : 'viz-dim'}`}>{v}</div>
          <span className="viz-bar-idx">{i}</span>
        </div>
      ))}
    </div>
  );
}

export function GraphView({ frame }) {
  const { nodes, edges, current, visited, frontier, order, frontierLabel } = frame;
  const pos = new Map(nodes.map((n) => [n.id, n]));
  const cls = (id) => (id === current ? 'viz-node-current' : frontier.includes(id) ? 'viz-node-frontier' : visited.includes(id) ? 'viz-node-visited' : '');
  return (
    <div>
      <svg className="viz-svg" viewBox="0 0 300 300" role="img" aria-label="Graph">
        {edges.map(([u, v], i) => (
          <line key={i} className="viz-edge" x1={pos.get(u).x} y1={pos.get(u).y} x2={pos.get(v).x} y2={pos.get(v).y} />
        ))}
        {nodes.map((n) => (
          <g key={n.id} className={`viz-node ${cls(n.id)}`}>
            <circle cx={n.x} cy={n.y} r="17" />
            <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="central">{n.id}</text>
          </g>
        ))}
      </svg>
      <p className="viz-line"><strong>{frontierLabel}:</strong> {frontier.length ? frontier.join(', ') : 'empty'}</p>
      <p className="viz-line"><strong>Visit order:</strong> {order.length ? order.join(' → ') : '—'}</p>
      <Legend items={[['viz-node-current', 'current'], ['viz-node-frontier', frontierLabel === 'Queue' ? 'in queue' : 'on stack'], ['viz-node-visited', 'visited']]} />
    </div>
  );
}

export function TreeView({ frame }) {
  const { values, active, path, visited, output } = frame;
  const { nodes, edges } = layoutTree(values);
  const stepX = 46;
  const stepY = 58;
  const width = Math.max(1, nodes.length) * stepX + 20;
  const depth = nodes.reduce((m, n) => Math.max(m, n.y), 0);
  const height = (depth + 1) * stepY + 10;
  const at = new Map(nodes.map((n) => [n.val, { x: 20 + n.x * stepX, y: 28 + n.y * stepY }]));
  const cls = (val) => (val === active ? 'viz-node-current' : path.includes(val) ? 'viz-node-frontier' : visited.includes(val) ? 'viz-node-visited' : '');
  return (
    <div>
      <div className="viz-scroll">
        <svg className="viz-svg viz-tree" viewBox={`0 0 ${width} ${height}`} style={{ minWidth: Math.min(width, 700) }} role="img" aria-label="Binary search tree">
          {edges.map(([p, c]) => (
            <line key={`${p}-${c}`} className="viz-edge" x1={at.get(p).x} y1={at.get(p).y} x2={at.get(c).x} y2={at.get(c).y} />
          ))}
          {nodes.map((n) => (
            <g key={n.val} className={`viz-node ${cls(n.val)}`}>
              <circle cx={at.get(n.val).x} cy={at.get(n.val).y} r="18" />
              <text x={at.get(n.val).x} y={at.get(n.val).y} textAnchor="middle" dominantBaseline="central">{n.val}</text>
            </g>
          ))}
        </svg>
      </div>
      {output.length > 0 && <p className="viz-line"><strong>Output:</strong> {output.join(' → ')}</p>}
      <Legend items={[['viz-node-current', 'current'], ['viz-node-frontier', 'on the path'], ['viz-node-visited', 'visited']]} />
    </div>
  );
}

function Legend({ items }) {
  return (
    <p className="viz-legend">
      {items.map(([c, label]) => (
        <span key={label}><i className={`viz-swatch ${c}`} />{label}</span>
      ))}
    </p>
  );
}

export function ArrayLegend({ search }) {
  const items = search
    ? [['viz-range', 'still possible'], ['viz-compare', 'checking'], ['viz-found', 'found']]
    : [['viz-compare', 'compare'], ['viz-swap', 'write / swap'], ['viz-pivot', 'pivot / minimum'], ['viz-range', 'active range'], ['viz-sorted', 'sorted']];
  return <Legend items={items} />;
}

export function FrameView({ frame }) {
  if (frame.kind === 'graph') return <GraphView frame={frame} />;
  if (frame.kind === 'tree') return <TreeView frame={frame} />;
  return (
    <div>
      {frame.search ? <CellsView frame={frame} /> : <BarsView frame={frame} />}
      <ArrayLegend search={frame.search} />
    </div>
  );
}

export function CodePanel({ code, line }) {
  return (
    <ol className="viz-code" aria-label="Pseudocode">
      {code.map((text, i) => (
        <li key={i} className={i === line ? 'viz-code-on' : undefined} aria-current={i === line ? 'step' : undefined}>
          <code>{text}</code>
        </li>
      ))}
    </ol>
  );
}

export function VarsPanel({ vars }) {
  const entries = Object.entries(vars);
  if (!entries.length) return <p className="muted small">No variables at this step.</p>;
  return (
    <table className="viz-vars">
      <tbody>
        {entries.map(([k, v]) => (
          <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>
        ))}
      </tbody>
    </table>
  );
}

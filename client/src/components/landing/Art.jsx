// Small hand-drawn pictures for the feature cards. They are decoration (aria-hidden), built from plain markup
// and CSS so they stay sharp at any size and add no image downloads.

const HEAT = [0, 1, 0, 2, 3, 0, 1, 2, 3, 3, 1, 0, 0, 2, 2, 3, 1, 0, 1, 3, 3, 2, 0, 1, 2, 3, 3, 3];

export default function Art({ kind }) {
  switch (kind) {
    case 'list':
      return (
        <div className="art art-list">
          {[['Easy', 82], ['Medium', 58], ['Hard', 34]].map(([d, w]) => (
            <div key={d} className="art-row"><i className={`art-pill art-${d.toLowerCase()}`}>{d}</i><b style={{ '--w': `${w}%` }} /></div>
          ))}
        </div>
      );
    case 'chart':
      return (
        <div className="art art-bars">
          {[40, 70, 30, 85, 55, 95, 20].map((h, i) => <b key={i} style={{ '--h': `${h}%`, '--i': i }} />)}
        </div>
      );
    case 'sparkles':
      return (
        <div className="art art-chat">
          <span className="art-bubble art-me" />
          <span className="art-bubble art-ai"><i /><i /><i /></span>
        </div>
      );
    case 'terminal':
      return (
        <div className="art art-term">
          <span><em>$</em> run solution</span>
          <span className="art-ok">✓ Accepted · 12 ms</span>
          <span className="art-cursor" />
        </div>
      );
    case 'eye':
      return (
        <div className="art art-trace">
          <div className="art-cells">{[3, 8, 5, 1, 9].map((v, i) => <b key={i} className={i === 2 ? 'on' : ''}>{v}</b>)}</div>
          <div className="art-vars"><i>i = 2</i><i>min = 1</i></div>
        </div>
      );
    case 'trending':
      return (
        <div className="art art-heat">
          {HEAT.map((v, i) => <b key={i} data-l={v} />)}
        </div>
      );
    default:
      return null;
  }
}

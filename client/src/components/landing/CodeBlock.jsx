import { tokenizeGeneric, tokenizePython } from '../../lib/landing.js';

// Read-only, syntax-highlighted code. It is a display, not an editor.
export default function CodeBlock({ code, lang = 'python', label }) {
  const tokenize = lang === 'python' ? tokenizePython : tokenizeGeneric;
  const lines = String(code).replace(/\n$/, '').split('\n');
  return (
    <pre className="lp-code" tabIndex={0} aria-label={label || 'Code'}>
      <code>
        {lines.map((line, i) => (
          <span className="lp-code-line" key={i}>
            <span className="lp-ln" aria-hidden="true">{i + 1}</span>
            <span>{tokenize(line).map((t, j) => <span key={j} className={`tk-${t.t}`}>{t.v}</span>)}{'\n'}</span>
          </span>
        ))}
      </code>
    </pre>
  );
}

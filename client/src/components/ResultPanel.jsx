const VERDICT = {
  accepted: ['Accepted', 'good'],
  ran: ['Ran successfully', 'good'],
  wrong_answer: ['Wrong Answer', 'bad'],
  time_limit: ['Time Limit Exceeded', 'bad'],
  memory_limit: ['Memory Limit Exceeded', 'bad'],
  runtime_error: ['Runtime Error', 'bad'],
  compile_error: ['Compilation Error', 'bad'],
};
export const verdictLabel = (v) => VERDICT[v]?.[0] || v;

const MARK = { passed: '✓', failed: '✗', error: '!', skipped: '–' };

function Stats({ result }) {
  const bits = [];
  if (result.timeMs != null) bits.push(`${result.timeMs} ms`);
  if (result.memoryKb) bits.push(`${(result.memoryKb / 1024).toFixed(1)} MB`);
  return bits.length ? <span className="muted small">{bits.join(' · ')}</span> : null;
}

export default function ResultPanel({ result }) {
  const [label, tone] = VERDICT[result.verdict] || [result.verdict, 'bad'];
  const samples = (result.results || []).filter((r) => r.kind !== 'hidden');
  const hidden = (result.results || []).filter((r) => r.kind === 'hidden');

  return (
    <div className="result">
      <div className="result-head">
        <strong className={tone}>{label}</strong>
        {result.mode !== 'custom' && result.total != null && <span className="muted small">{result.passed} / {result.total} tests passed</span>}
        <Stats result={result} />
      </div>

      {result.message && <pre className="result-pre">{result.message}</pre>}

      {result.mode === 'custom' && result.verdict === 'ran' && (
        <div className="case"><p className="case-label">Output</p><pre className="result-pre">{result.output}</pre></div>
      )}
      {result.mode === 'custom' && result.error && <pre className="result-pre">{result.error}</pre>}

      {samples.map((r) => (
        <div className={`case case-${r.status}`} key={r.index}>
          <p className="case-label"><span aria-hidden="true">{MARK[r.status]}</span> Example {r.index + 1}{r.status === 'skipped' ? ' (not run)' : ''}</p>
          {r.status !== 'skipped' && (
            <pre className="result-pre">
              <span className="muted">Input:    </span>{r.input}{'\n'}
              <span className="muted">Expected: </span>{r.expected}{'\n'}
              <span className="muted">Yours:    </span>{r.error ? r.error : r.actual ?? ''}
            </pre>
          )}
        </div>
      ))}

      {hidden.length > 0 && (
        <div className="hidden-grid" aria-label="Hidden tests">
          {hidden.map((r) => (
            <span key={r.index} className={`hidden-chip hidden-${r.status}`} title={`${r.label}: ${r.status === 'passed' ? 'passed' : r.status === 'skipped' ? 'not run' : 'failed'}`}>
              {r.label.replace('Hidden test ', '#')} {MARK[r.status]}
            </span>
          ))}
        </div>
      )}

      {result.stdout && (
        <div className="case"><p className="case-label">Your printed output</p><pre className="result-pre">{result.stdout}</pre></div>
      )}
      {result.quota && (
        <p className="muted small quota-line">{result.quota.remaining} of {result.quota.limit} runs left today (resets at midnight UTC).</p>
      )}
    </div>
  );
}

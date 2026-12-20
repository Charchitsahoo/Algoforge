import { useEffect, useRef, useState } from 'react';
import Editor, { loader } from '@monaco-editor/react';

// Monaco is fetched from a CDN the first time this component renders (see @monaco-editor/react), so it is never
// part of the main bundle. If it cannot load within a few seconds, a plain textarea keeps the page usable.
const MONACO_LANG = { cpp: 'cpp', python: 'python', javascript: 'javascript' };
const LOAD_TIMEOUT_MS = 12000;

// Pinned to the same release as the `monaco-editor` entry in package.json, so the editor that runs in the
// browser is the version npm audit checks, not whatever the loader's default happens to be.
loader.config({ paths: { vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.52.2/min/vs' } });

// Starts downloading Monaco without rendering it, so the first problem page opens with the editor ready.
export const preloadEditor = () => loader.init().catch(() => {});

export default function CodeEditor({ path, language, value, onChange }) {
  const editorRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (ready) return undefined;
    const t = setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [ready]);

  if (failed && !ready) {
    return (
      <div className="editor-fallback">
        <p className="muted small">The code editor could not be loaded, so this is a plain text box. Your code is still saved.</p>
        <textarea
          aria-label="Code"
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Tab') {
              e.preventDefault();
              const el = e.target;
              const { selectionStart: s, selectionEnd: en } = el;
              onChange(`${value.slice(0, s)}    ${value.slice(en)}`);
              requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 4; });
            }
          }}
        />
      </div>
    );
  }

  const isJs = language === 'javascript';
  return (
    <div className="editor-host">
      {isJs && ready && (
        <button
          type="button"
          className="btn-link editor-format"
          onClick={() => editorRef.current?.getAction('editor.action.formatDocument')?.run()}
        >
          Format
        </button>
      )}
      <Editor
        height="100%"
        theme="vs-dark"
        path={path}
        language={MONACO_LANG[language] || 'plaintext'}
        value={value}
        onChange={(v) => onChange(v ?? '')}
        onMount={(editor) => { editorRef.current = editor; setReady(true); }}
        loading={<p className="muted editor-loading">Loading editor…</p>}
        options={{
          automaticLayout: true,
          minimap: { enabled: false },
          fontSize: 14,
          tabSize: language === 'javascript' ? 2 : 4,
          insertSpaces: true,
          detectIndentation: false,
          autoIndent: 'full',
          // Formatting is only offered for JavaScript, where Monaco has a built-in formatter.
          formatOnType: isJs,
          formatOnPaste: isJs,
          scrollBeyondLastLine: false,
          padding: { top: 12, bottom: 12 },
          renderLineHighlight: 'line',
        }}
      />
    </div>
  );
}

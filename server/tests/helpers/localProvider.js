// TEST HELPER ONLY. Runs a composed program with the compilers and interpreters installed on the developer's
// machine, and returns the same shape as the real provider. It lives in tests/ and is never imported by src/:
// the API server never runs user code.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const OUTPUT_CAP = 64 * 1024; // the real provider returns at most 64 KB of output

// Finds the first working command from a list, once.
const found = {};
function find(name, candidates, versionArg = '--version') {
  if (!(name in found)) {
    found[name] = candidates.find((c) => spawnSync(c, [versionArg], { stdio: 'ignore', shell: false }).status === 0) || null;
  }
  return found[name];
}
const RUNTIMES = {
  cpp: () => find('g++', ['g++']),
  python: () => find('python', ['python3', 'python']),
  javascript: () => process.execPath,
};
/** For test({ skip: ... }): false when the runtime exists, otherwise a short reason. */
export const needs = (language) => (RUNTIMES[language]() ? false : `${language === 'cpp' ? 'g++' : language} is not installed`);

export function createLocalProvider({ onCall } = {}) {
  const calls = [];
  async function execute({ language, source, stdin, timeLimitSec }) {
    calls.push({ language, bytes: source.length });
    onCall?.({ language, source, stdin, timeLimitSec });
    const dir = mkdtempSync(path.join(tmpdir(), 'af-run-'));
    try {
      let cmd;
      let args;
      if (language === 'cpp') {
        writeFileSync(path.join(dir, 'solution.cpp'), source);
        const c = spawnSync(RUNTIMES.cpp(), ['-std=c++20', '-O1', '-o', path.join(dir, 'prog'), path.join(dir, 'solution.cpp')], { encoding: 'utf8', timeout: 60000 });
        if (c.status !== 0) return { stdout: '', stderr: c.stderr || 'compile failed', exitCode: c.status ?? 1, signal: null, truncated: false, timeSec: 0, memoryKb: null, status: 'compilation_error' };
        cmd = path.join(dir, 'prog'); args = [];
      } else if (language === 'python') {
        writeFileSync(path.join(dir, 'main.py'), source);
        cmd = RUNTIMES.python(); args = ['-I', path.join(dir, 'main.py')];
      } else {
        writeFileSync(path.join(dir, 'main.js'), source);
        cmd = process.execPath; args = [path.join(dir, 'main.js')];
      }
      const t0 = Date.now();
      const r = spawnSync(cmd, args, { input: stdin, encoding: 'utf8', timeout: timeLimitSec * 1000, maxBuffer: 16 * 1024 * 1024 });
      const timeSec = (Date.now() - t0) / 1000;
      const timedOut = r.error && r.error.code === 'ETIMEDOUT';
      let stdout = r.stdout || '';
      const truncated = stdout.length > OUTPUT_CAP;
      if (truncated) stdout = stdout.slice(0, OUTPUT_CAP);
      return {
        stdout,
        stderr: (r.stderr || '').slice(0, OUTPUT_CAP),
        exitCode: timedOut ? null : r.status,
        signal: r.signal ? 9 : null,
        truncated,
        timeSec,
        memoryKb: 1000,
        status: timedOut ? 'time_limit_exceeded' : r.status === 0 ? 'finished' : 'runtime_error',
      };
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  return { name: 'local-test', execute, calls };
}

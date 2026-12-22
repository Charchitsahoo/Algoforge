import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CANVAS, THEME_KEY, cleanPref, resolveTheme } from '../src/lib/landingTheme.js';
import { tokenizePython, tokenizeGeneric, countAt, easeOutCubic, previewText, FEATURES, STEPS, HERO_CODE, FALLBACK_PROBLEM, bubbleFrames, DEMO_ARRAY, HINT_LEVELS } from '../src/lib/landing.js';

const join = (toks) => toks.map((t) => t.v).join('');

test('tokenizer never loses or changes any characters', () => {
  for (const line of HERO_CODE.split('\n').concat(FALLBACK_PROBLEM.starters.python.split('\n'), FALLBACK_PROBLEM.starters.javascript.split('\n'), FALLBACK_PROBLEM.starters.cpp.split('\n'))) {
    assert.equal(join(tokenizePython(line)), line);
    assert.equal(join(tokenizeGeneric(line)), line);
  }
});

test('python tokens: keywords, function names, strings, numbers, comments', () => {
  const t = tokenizePython('    def go(self, x):  # note');
  const by = (v) => t.find((k) => k.v === v)?.t;
  assert.equal(by('def'), 'kw'); assert.equal(by('go'), 'fn'); assert.equal(by('self'), 'kw'); assert.equal(by('x'), 'txt');
  assert.equal(t.at(-1).t, 'cm');
  assert.deepEqual(tokenizePython('a = "hi" + 3').filter((k) => k.t !== 'txt').map((k) => k.t), ['str', 'num']);
  assert.equal(tokenizePython("return 'a # b'").find((k) => k.t === 'str').v, "'a # b'");
});

test('counter easing starts at 0, ends at the target and never overshoots', () => {
  assert.equal(countAt(220, 0, 1000), 0);
  assert.equal(countAt(220, 1000, 1000), 220);
  assert.equal(countAt(220, 5000, 1000), 220);
  let last = -1;
  for (let ms = 0; ms <= 1000; ms += 50) { const v = countAt(220, ms, 1000); assert.ok(v >= last && v <= 220); last = v; }
  assert.equal(easeOutCubic(-1), 0); assert.equal(easeOutCubic(2), 1);
});

test('content: six distinct features with real routes, three steps', () => {
  assert.equal(FEATURES.length, 6);
  assert.equal(new Set(FEATURES.map((f) => f.icon)).size, 6, 'each card has its own icon');
  assert.ok(FEATURES.every((f) => f.title && f.text && f.to.startsWith('/')));
  assert.deepEqual(STEPS.map((s) => s.n), ['01', '02', '03']);
});

test('previewText keeps the first paragraphs only', () => {
  assert.equal(previewText('a\n\nb\n\nc', 2), 'a\n\nb');
  assert.equal(previewText(undefined), '');
});

test('bubble sort frames end sorted, never touch the input and only swap neighbours', () => {
  const input = DEMO_ARRAY.slice();
  const frames = bubbleFrames(input);
  assert.deepEqual(input, DEMO_ARRAY);
  const last = frames.at(-1);
  assert.deepEqual(last.arr, DEMO_ARRAY.slice().sort((a, b) => a - b));
  assert.equal(last.done, DEMO_ARRAY.length);
  for (const f of frames.slice(0, -1)) assert.equal(f.b, f.a + 1);
  assert.ok(frames.length < 200);
  assert.deepEqual(bubbleFrames([]).at(-1).arr, []);
  assert.deepEqual(bubbleFrames([1, 2, 3]).at(-1).arr, [1, 2, 3]);
});

test('hint levels are ordered 1 to 3', () => {
  assert.deepEqual(HINT_LEVELS.map((h) => h.level), [1, 2, 3]);
});

test('theme preference: explicit choices win, anything else follows the system', () => {
  assert.equal(resolveTheme('light', true), 'light');
  assert.equal(resolveTheme('dark', false), 'dark');
  assert.equal(resolveTheme('system', true), 'dark');
  assert.equal(resolveTheme(null, false), 'light');
  assert.equal(cleanPref('purple'), 'system');
});

test('the pre-paint script in index.html agrees with the theme module and only runs on the landing page', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes(`getItem('${THEME_KEY}')`));
  assert.ok(html.includes("location.pathname === '/'"));
  for (const colour of Object.values(CANVAS)) assert.ok(html.includes(colour));
});

test('every dark rule is scoped to the landing page', () => {
  const css = readFileSync(new URL('../src/landing.theme.css', import.meta.url), 'utf8').split('dark theme ----------')[1];
  const body = css.slice(css.indexOf('*/') + 2).replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, '').replace(/@media[^{]*\{/g, '');
  for (const [, selector] of body.matchAll(/([^{}]+)\{/g)) assert.match(selector, /data-lp-theme='dark'/, selector.trim());
});

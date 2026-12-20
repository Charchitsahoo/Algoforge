import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aiErrorText } from '../src/lib/ai.js';

test('aiErrorText', () => {
  assert.equal(aiErrorText({ message: 'used up', details: { code: 'quota_user' } }), 'used up');
  assert.match(aiErrorText({ message: 'x', details: { code: 'ai_not_configured' } }), /not switched on/);
  assert.equal(aiErrorText({ message: 'Busy', details: { code: 'ai_busy' } }), 'Busy');
  assert.match(aiErrorText(null), /Something went wrong/);
});

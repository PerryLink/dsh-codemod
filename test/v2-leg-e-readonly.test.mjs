import test from 'node:test';
import assert from 'node:assert/strict';
import { LEG_E_CORRIDOR, scanLegESeamsReadOnly } from '../lib/v2-leg-e-readonly.mjs';

test('scanLegESeamsReadOnly detects 0.2.x -> 0.3.0-rc.3 seams without mutating files', () => {
  const res = scanLegESeamsReadOnly([
    {
      path: 'src/index.ts',
      content: `import x from '@deepseek-ai/dsh-session-data-v2';\nctx.events.on('session:legacy-stream', fn);`,
    },
    {
      path: 'package.json',
      content: `"@deepseek-ai/cordis": "^3.14.0"`,
    },
  ]);

  assert.equal(res.corridor, 'legE');
  assert.equal(res.readonly, true);
  assert.equal(res.findings.length, 3);
  assert.equal(res.applyDelegatedTo, 'dsh-dev migrate --apply');
  assert.equal(LEG_E_CORRIDOR.requiredApplyGuardrails.length, 4);
});

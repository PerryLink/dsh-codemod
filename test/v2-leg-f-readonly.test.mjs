import test from 'node:test';
import assert from 'node:assert/strict';
import { LEG_F_CORRIDOR, scanLegFSeamsReadOnly } from '../lib/v2-leg-f-readonly.mjs';

test('scanLegFSeamsReadOnly detects 0.3.x -> 0.4.0-rc.1 breaking seams without mutating files', () => {
  const res = scanLegFSeamsReadOnly([
    {
      path: 'src/index.ts',
      content: [
        `import type { MessageSourceMap } from '@deepseek-ai/dsh-llm';`,
        `const agent = AgentLoop.create(ctx);`,
        `await rpc.call('session/page', {});`,
        `const snap = ChatSnapshot.legacy;`,
      ].join('\n'),
    },
    {
      path: 'package.json',
      content: [
        `"engines": { "dsh": ">=0.3.0-rc.4 <0.5.0" },`,
        `"peerDependencies": { "cordis": "^4.0.0", "@deepseek-ai/dsh-tool-ralph": "*" }`,
      ].join('\n'),
    },
  ]);

  assert.equal(res.corridor, 'legF');
  assert.equal(res.readonly, true);
  assert.equal(LEG_F_CORRIDOR.to, '0.4.0-rc.1');
  assert.equal(LEG_F_CORRIDOR.cordis, '4.3.0');
  const ruleIds = new Set(res.findings.map((f) => f.ruleId));
  for (const id of ['SEAM-F1', 'SEAM-F2', 'SEAM-F3', 'SEAM-F4', 'SEAM-F5', 'SEAM-F6', 'SEAM-F7']) {
    assert.ok(ruleIds.has(id), `expected ${id} to be detected`);
  }
});

test('SEAM-F7 does not flag properly closed prerelease upper bounds', () => {
  const res = scanLegFSeamsReadOnly([
    {
      path: 'package.json',
      content: `"engines": { "dsh": ">=0.3.0-rc.4 <0.5.0-0 || >=0.4.0-alpha.1 <0.5.0-0" }`,
    },
  ]);
  assert.equal(res.findings.length, 0);
});

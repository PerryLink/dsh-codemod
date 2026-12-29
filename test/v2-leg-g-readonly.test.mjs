import test from 'node:test';
import assert from 'node:assert/strict';
import { LEG_G_CORRIDOR, scanLegGSeamsReadOnly } from '../lib/v2-leg-g-readonly.mjs';

test('scanLegGSeamsReadOnly detects 0.4.0 -> 0.4.1-alpha.1 breaking seams without mutating files', () => {
  const res = scanLegGSeamsReadOnly([
    {
      path: 'src/index.ts',
      content: [
        `await ctx.fs.writeText(target, content);`,
        `await ctx.fs.writeBytes(target, bytes, intent, signal);`,
        `if (err instanceof CordisError && err.code === 'INACTIVE_EFFECT') {}`,
        `if (isBailed(result)) return;`,
        `const count = runtime.fibers.length;`,
        `fiber.assertActive();`,
        `if (fiber.uid === null) return;`,
        `await ctx.agentPresets.recompose(agent.ctx, 'ptc');`,
        `if (msg.includes('Auto review rejected tool')) {}`,
        `const len = content.data.byteLength;`,
        `await ctx.deepseekAccount.resolveRequestCredential(url);`,
        `const pending = snapshot.pendingSubmissions;`,
        `assertServiceableBashConfig(cfg);`,
        `case 'SOURCE_DISPOSAL_FAILED': break;`,
        `type Props = EditProjectDialogInjected;`,
        `import 'presets/cordis.patch.yml';`,
      ].join('\n'),
    },
    {
      path: 'package.json',
      content: `"engines": { "dsh": ">=0.4.0-rc.1 <0.4.1" }`,
    },
  ]);

  assert.equal(res.corridor, 'legG');
  assert.equal(res.readonly, true);
  assert.equal(LEG_G_CORRIDOR.to, '0.4.1-alpha.1');
  const ruleIds = new Set(res.findings.map((f) => f.ruleId));
  for (let i = 1; i <= 15; i += 1) {
    assert.ok(ruleIds.has(`SEAM-G${i}`), `expected SEAM-G${i} to be detected`);
  }
});

test('scanLegGSeamsReadOnly ignores compliant 0.4.1 patterns and clipboard.writeText', () => {
  const res = scanLegGSeamsReadOnly([
    {
      path: 'src/ok.ts',
      content: [
        `await navigator.clipboard.writeText(text);`,
        `await ctx.fs.writeText(target, content, { createMode: 0o644, expected });`,
        `for (const fiber of runtime.fibers) { if (!fiber.isDisposed) {} }`,
      ].join('\n'),
    },
    {
      path: 'package.json',
      content: `"engines": { "dsh": ">=0.4.0-rc.1 <0.4.1-0" }`,
    },
  ]);
  assert.equal(res.findings.length, 0);
});

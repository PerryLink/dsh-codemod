export const LEG_F_CORRIDOR = {
  id: 'legF',
  from: '0.3.x',
  to: '0.4.0-rc.1',
  cordis: '4.3.0',
  commit: 'a27af8b',
  readonly: true,
  applyCommand: 'dsh-dev migrate --apply',
  requiredApplyGuardrails: [
    'clean_git_worktree_check',
    'rollback_patch_generation',
    'post_apply_tsc_no_emit',
    'idempotent_second_pass_zero_diff',
  ],
};

const LEG_F_RULES = [
  {
    id: 'SEAM-F1',
    pattern: /\bAgentLoop\.create\s*\(/,
    message: 'AgentLoop.create() was removed in 0.4.0; migrate to ctx.agents.create().',
  },
  {
    id: 'SEAM-F2',
    pattern: /['"]session\/page['"]/,
    message: 'Legacy session/page RPC was removed in 0.4.0; migrate to sessionSearch or current session APIs.',
  },
  {
    id: 'SEAM-F3',
    pattern: /\b(?:ChatSnapshot\.legacy|ChatSnapshotLegacy)\b/,
    message: 'ChatSnapshot.legacy was removed in 0.4.0; migrate to the current ChatSnapshot structure.',
  },
  {
    id: 'SEAM-F4',
    pattern: /(?:MessageSourceMap[^\n]*from\s+['"]@deepseek-ai\/dsh-llm['"]|declare\s+module\s+['"]@deepseek-ai\/dsh-llm['"])/,
    message: 'MessageSourceMap moved to @deepseek-ai/dsh-llm/types in 0.4.0; import from /types or add dual module augmentation.',
  },
  {
    id: 'SEAM-F5',
    pattern: /"cordis"\s*:/,
    message: 'Public npm "cordis" stops at 4.0.0-rc.16 and lacks ctx.reflect.provide; depend on vendored "@deepseek-ai/cordis" (4.3.0 in 0.4.0-rc.1).',
  },
  {
    id: 'SEAM-F6',
    pattern: /@deepseek-ai\/dsh-tool-(?:workflow|ralph)\b/,
    message: 'Built-in workflow and Ralph tools were removed in 0.4.0; remove hardcoded host tool dependencies.',
  },
  {
    id: 'SEAM-F7',
    pattern: /"dsh"\s*:\s*"[^"]*<0\.[45]\.0(?![-\d])[^"]*"/,
    message: 'Unclosed prerelease upper bound (<0.4.0 or <0.5.0) admits next-gen prereleases under includePrerelease; close with -0 (<0.4.0-0 / <0.5.0-0).',
  },
];

/**
 * Strictly read-only, zero-network scanner for legF (0.3.x -> 0.4.0-rc.1) breaking seams.
 * Never mutates files; directs write migrations to `dsh-dev migrate --apply`.
 * @param {readonly { readonly path: string, readonly content?: string }[]} [files]
 * @returns {{ corridor: string, readonly: boolean, findings: Array<{ corridor: string, ruleId: string, file: string, line: number, message: string }>, applyDelegatedTo: string, requiredGuardrails: readonly string[] }}
 */
export function scanLegFSeamsReadOnly(files) {
  const findings = [];
  for (const file of files || []) {
    const content = String(file.content ?? '');
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      for (const rule of LEG_F_RULES) {
        if (rule.pattern.test(lines[i])) {
          findings.push({
            corridor: LEG_F_CORRIDOR.id,
            ruleId: rule.id,
            file: file.path,
            line: i + 1,
            message: rule.message,
          });
        }
      }
    }
  }
  return {
    corridor: LEG_F_CORRIDOR.id,
    readonly: true,
    findings,
    applyDelegatedTo: LEG_F_CORRIDOR.applyCommand,
    requiredGuardrails: LEG_F_CORRIDOR.requiredApplyGuardrails,
  };
}

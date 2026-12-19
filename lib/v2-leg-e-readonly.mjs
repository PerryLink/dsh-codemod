export const LEG_E_CORRIDOR = {
  id: 'legE',
  from: '0.2.x',
  to: '0.3.0-rc.3',
  readonly: true,
  applyCommand: 'dsh-dev migrate --apply',
  requiredApplyGuardrails: [
    'clean_git_worktree_check',
    'rollback_patch_generation',
    'post_apply_tsc_no_emit',
    'idempotent_second_pass_zero_diff',
  ],
};

const LEG_E_RULES = [
  {
    id: 'SEAM-E1',
    pattern: /@deepseek-ai\/dsh-session-data-v2\b/,
    message: 'Deprecated 0.2.x session data v2 import; migrate to 0.3.0-rc.3 session-data seam.',
  },
  {
    id: 'SEAM-E2',
    pattern: /ctx\.events\.on\(['"]session:legacy-stream['"]/,
    message: 'Removed legacy-stream event hook in 0.3.0-rc.3; use structured event reader.',
  },
  {
    id: 'SEAM-E3',
    pattern: /cordis["']?\s*:\s*["']?\^?3\./,
    message: 'Cordis 3.x peer range incompatible with 0.3.0-rc.3 (requires Cordis 4.2.x).',
  },
];

/**
 * Strictly read-only, zero-network scanner for legE (0.2.x -> 0.3.0-rc.3) breaking seams.
 * Never mutates files; directs write migrations to `dsh-dev migrate --apply`.
 * @param {readonly { readonly path: string, readonly content?: string }[]} [files]
 * @returns {{ corridor: string, readonly: boolean, findings: Array<{ corridor: string, ruleId: string, file: string, line: number, message: string }>, applyDelegatedTo: string, requiredGuardrails: readonly string[] }}
 */
export function scanLegESeamsReadOnly(files) {
  const findings = [];
  for (const file of files || []) {
    const content = String(file.content ?? '');
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      for (const rule of LEG_E_RULES) {
        if (rule.pattern.test(lines[i])) {
          findings.push({
            corridor: LEG_E_CORRIDOR.id,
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
    corridor: LEG_E_CORRIDOR.id,
    readonly: true,
    findings,
    applyDelegatedTo: LEG_E_CORRIDOR.applyCommand,
    requiredGuardrails: LEG_E_CORRIDOR.requiredApplyGuardrails,
  };
}

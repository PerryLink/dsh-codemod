export const LEG_E_CORRIDOR = {
  id: 'legE',
  from: '0.2.x',
  to: '0.3.0-rc.5',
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
    message: 'Deprecated 0.2.x session data v2 import; migrate to 0.3.x session-data seam.',
  },
  {
    id: 'SEAM-E2',
    pattern: /ctx\.events\.on\(['"]session:legacy-stream['"]/,
    message: 'Removed legacy-stream event hook in 0.3.x; use structured event reader.',
  },
  {
    id: 'SEAM-E3',
    pattern: /cordis["']?\s*:\s*["']?\^?3\./,
    message: 'Cordis 3.x peer range incompatible with 0.3.x (requires vendored @deepseek-ai/cordis 4.2.x).',
  },
  {
    id: 'SEAM-E4',
    pattern: /\bctx\.root\b/,
    message: 'ctx.root was removed in 0.2.3-alpha.1; use ctx[Context.root] (or ctx[Symbol.for("cordis.root")]).',
  },
  {
    id: 'SEAM-E5',
    pattern: /\b(?:Service\.config|Service\.resolveConfig|Config\.merge)\b/,
    message: 'Cordis intercept metadata API renamed in 0.2.3-alpha.1; migrate to [Service.metadata] / [Service.resolveIntercept]() / [Service.mergeIntercept]().',
  },
  {
    id: 'SEAM-E6',
    pattern: /\b(?:setExecutor\s*\(|ctx\.tools\.(?:schemas|definitions)\s*\(|ToolExecutor\b)/,
    message: 'ToolExecutor became ToolRegistry in 0.2.3-alpha.3; migrate to ctx.tools.setRoot() and ctx.tools.getAll().',
  },
  {
    id: 'SEAM-E7',
    pattern: /\bctx\.agentLoop\.(?:createAgent|resume|createFromData)\b/,
    message: 'Agent factories moved from ctx.agentLoop to ctx.agents in 0.2.3-alpha.4.',
  },
  {
    id: 'SEAM-E8',
    pattern: /@deepseek-ai\/dsh-tool-office\b|\boffice_(?:render|convert|recalculate)\b/,
    message: 'dsh-tool-office was renamed to @deepseek-ai/dsh-tool-document (document_* tools) in 0.2.3-alpha.2.',
  },
  {
    id: 'SEAM-E9',
    pattern: /@deepseek-ai\/dsh-[a-z0-9-]*environment[a-z0-9-]*\b/,
    message: 'environment packages were renamed to exec-host (@deepseek-ai/dsh-exec-host*) in 0.3.0-alpha.1.',
  },
  {
    id: 'SEAM-E10',
    pattern: /@deepseek-ai\/dsh-cua-bundle\b/,
    message: '@deepseek-ai/dsh-cua-bundle was retired in 0.3.0-rc.1/rc.2; use built-in ui-cua settings.',
  },
];

/**
 * Strictly read-only, zero-network scanner for legE (0.2.x -> 0.3.0-rc.5) breaking seams.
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

export const LEG_G_CORRIDOR = {
  id: 'legG',
  from: '0.4.0-rc.x',
  to: '0.4.1-alpha.1',
  status: 'unreleased-master-preview',
  masterCommit: 'feb0b02701',
  readonly: true,
  applyCommand: 'dsh-dev migrate --apply',
  requiredApplyGuardrails: [
    'wait_for_tagged_rc_before_wide_publish',
    'clean_git_worktree_check',
    'rollback_patch_generation',
    'post_apply_tsc_no_emit',
    'idempotent_second_pass_zero_diff',
  ],
};

const LEG_G_RULES = [
  {
    id: 'SEAM-G1',
    guide: 'file-creation-mode',
    pattern: /\.(?:writeText|writeBytes)\s*\([^,\n]+,[^,\n]+(?:\)|,\s*(?!\s*\{)[^,\n)]+)/,
    message: 'In 0.4.1-alpha.1, writeText/writeBytes require 3rd arg FsWriteOptions { createMode, expected? }; missing or positional 3rd arg throws FS_INVALID_ARGUMENT.',
  },
  {
    id: 'SEAM-G2',
    guide: 'cordis-fiber-error',
    pattern: /\b(?:CordisError|INACTIVE_EFFECT)\b/,
    message: 'CordisError was renamed to FiberError and INACTIVE_EFFECT split into NOT_LIVE / DISPOSED in 0.4.1-alpha.1.',
  },
  {
    id: 'SEAM-G3',
    guide: 'cordis-bail-result',
    pattern: /\bisBailed\b/,
    message: 'isBailed export was removed from @deepseek-ai/cordis in 0.4.1-alpha.1; use !isNullable from @deepseek-ai/cosmokit and note false now bails.',
  },
  {
    id: 'SEAM-G4',
    guide: 'cordis-fiber-liveness',
    pattern: /\bruntime\.fibers\.(?:length|push|pop|splice|map|filter|find)\b|\bruntime\.fibers\[/,
    message: 'runtime.fibers changed from DisposableList<Fiber> to Set<Fiber> in 0.4.1-alpha.1; use .size and iteration.',
  },
  {
    id: 'SEAM-G5',
    guide: 'cordis-fiber-liveness',
    pattern: /\bfiber\.assertActive\s*\(|\bfiber\.uid\s*[!=]==\s*null/,
    message: 'fiber.assertActive() and nullable fiber.uid are deprecated in 0.4.1-alpha.1; use fiber.assertLive() and fiber.isDisposed.',
  },
  {
    id: 'SEAM-G6',
    guide: 'agent-preset-select',
    pattern: /\bagentPresets\.recompose\s*\(/,
    message: 'ctx.agentPresets.recompose() is removed in 0.4.1-alpha.1; use the new lock-aware preset selection API and handle agent-preset/locked.',
  },
  {
    id: 'SEAM-G7',
    guide: 'auto-review-response-review',
    pattern: /Auto review rejected tool/,
    message: 'Auto review error text/codes changed in 0.4.1-alpha.1 (AUTO_REVIEW_STOPPED, AUTO_REVIEW_USER_REJECTED, AUTO_PRESET_UNAVAILABLE); stop matching legacy tool-name text.',
  },
  {
    id: 'SEAM-G8',
    guide: 'browser-binary-results',
    pattern: /\bcontent\.data\.byteLength\b/,
    message: 'Browser Remote binary results and document preview content.data changed from Uint8Array to Blob in 0.4.1-alpha.1; use .size and await .arrayBuffer().',
  },
  {
    id: 'SEAM-G9',
    guide: 'deepseek-credential-sources',
    pattern: /\b(?:resolveRequestCredential|openChatHistoryExport)\b/,
    message: 'Removed from @deepseek-ai/dsh-deepseek-account in 0.4.1-alpha.1; migrate notifications to dsh-deepseek-account-notifications / remote:accountNotifications.',
  },
  {
    id: 'SEAM-G10',
    guide: 'inbox-admitting-projection',
    pattern: /\bpendingSubmissions\b/,
    message: 'SessionSnapshot.pendingSubmissions was replaced by inbox: InboxDisplay (EMPTY_INBOX_DISPLAY) in 0.4.1-alpha.1; ChatFlowOwnerProps requires admittingInputs.',
  },
  {
    id: 'SEAM-G11',
    guide: 'local-shell-providers',
    pattern: /\bassertServiceable(?:Bash|Pwsh)Config\b/,
    message: 'assertServiceableBashConfig / assertServiceablePwshConfig removed in 0.4.1-alpha.1; add @deepseek-ai/dsh-shell-local peer and use ctx.shell.resolve().',
  },
  {
    id: 'SEAM-G12',
    guide: 'schedule-cleanup',
    pattern: /\bSOURCE_DISPOSAL_FAILED\b/,
    message: 'SOURCE_DISPOSAL_FAILED removed from SourceErrorCode union in @deepseek-ai/dsh-schedule (0.4.1-alpha.1).',
  },
  {
    id: 'SEAM-G13',
    guide: 'workspace-installation-directory',
    pattern: /\b(?:IWorkspaces|EditProjectDialogInjected)\b/,
    message: 'IWorkspaces and EditProjectDialogInjected require insideInstallationDirectory(path) in 0.4.1-alpha.1.',
  },
  {
    id: 'SEAM-G14',
    guide: 'session-modes',
    pattern: /presets\/cordis\.patch\.yml|\bpresetCordis(?:Name|Description)\b|\bpresetPtc(?:Name|Description)\b/,
    message: 'Built-in Creator preset (cordis / preset-cordis) is removed in 0.4.1-alpha.1; use presets/ptc.patch.yml and presetAgentName/presetAgentDescription.',
  },
  {
    id: 'SEAM-G15',
    guide: 'engines-gate',
    pattern: /"dsh"\s*:\s*"[^"]*<0\.4\.1(?![-\d])[^"]*"/,
    message: 'Upper bound <0.4.1 without -0 still admits 0.4.1-alpha.1 under includePrerelease: true; use <0.4.1-0 to gate off 0.4.1 prereleases.',
  },
  {
    id: 'SEAM-PTC-01',
    guide: 'session-modes',
    pattern: /\bctx\.tools\.get\s*\(/,
    message: 'Under DSH 0.4.1-alpha.1 default Agent Mode (ptc), root ctx.tools.get() only exposes run_code and returns undefined for other tools; use a scoped fallback lookup helper.',
  },
  {
    id: 'SEAM-PTC-02',
    guide: 'ptc-strict-schema',
    pattern: /additionalProperties\s*:\s*true\b/,
    message: 'additionalProperties: true degrades PTC tools:sdk TypeScript stubs to Record<string, unknown>; declare explicit fields with additionalProperties: false.',
  },
  {
    id: 'SEAM-PTC-03',
    guide: 'cordis-fiber-signal',
    pattern: /\bAbortSignal\.any\s*\(/,
    message: 'Avoid calling AbortSignal.any() directly on long-lived fiber.signal (listener leak & legacy WebView hazard); use a scoped AbortController helper.',
  },
  {
    id: 'SEAM-PTC-04',
    guide: 'ptc-concurrency',
    pattern: /\bisConcurrencySafe\s*:\s*async\b/,
    message: 'isConcurrencySafe must be a synchronous pure function returning a strict boolean; async functions silently degrade to exclusive execution in 0.4.1-alpha.1.',
  },
  {
    id: 'SEAM-PTC-05',
    guide: 'auxiliary-model-safety',
    pattern: /\bdefaultModel\s*:\s*['"](?:automatic|auxiliary)['"]/,
    message: 'AuxiliaryModel.bindSlot defaultModel should be "primary" (not "automatic"/"auxiliary") to prevent silent deepseek-flash routing and unbilled log uploads (#16784).',
  },
];

/**
 * Strictly read-only, zero-network scanner for legG (0.4.0-rc.x -> unreleased 0.4.1-alpha.1).
 * Never mutates files. Note: clipboard.writeText() is intentionally ignored.
 * @param {readonly { readonly path: string, readonly content?: string }[]} [files]
 */
export function scanLegGSeamsReadOnly(files) {
  const findings = [];
  for (const file of files || []) {
    const content = String(file.content ?? '');
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      for (const rule of LEG_G_RULES) {
        if (rule.id === 'SEAM-G1' && /\bclipboard\.writeText\b/.test(line)) continue;
        if (rule.pattern.test(line)) {
          findings.push({
            corridor: LEG_G_CORRIDOR.id,
            ruleId: rule.id,
            guide: rule.guide,
            file: file.path,
            line: i + 1,
            message: rule.message,
          });
        }
      }
    }
  }
  return {
    corridor: LEG_G_CORRIDOR.id,
    readonly: true,
    status: LEG_G_CORRIDOR.status,
    findings,
    applyDelegatedTo: LEG_G_CORRIDOR.applyCommand,
    requiredGuardrails: LEG_G_CORRIDOR.requiredApplyGuardrails,
  };
}

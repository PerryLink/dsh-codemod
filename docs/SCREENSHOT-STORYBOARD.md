# dsh-codemod Screenshot Storyboard

## Existing Visual Assets (Preserved)

1. `docs/assets/dsh-codemod-hero-en-dark.png` — Real terminal screenshot of `pnpm test` verifying migration corridor scanner and skill cards.
2. `docs/assets/dsh-codemod-flow.svg` — Corridor routing and seam scanning workflow diagram.
3. `docs/assets/dsh-codemod-demo.gif` & legacy `dsh-plugin-upgrade-*` visuals.

## Planned Supplementary Captures (Optional Future Refresh)

| Shot | Scene | Key Callouts | Target File |
|---|---|---|---|
| Shot 1 | `npx dsh-codemod --repo ../sample-plugin` routing to `legD` with `file:line` hits | Auto-detected peer band, seam IDs (`D1`–`D5`), exit code | `docs/assets/dsh-codemod-scan-real.png` |
| Shot 2 | `plugin-upgrade` skill invoked in DSH Web UI | On-demand corridor card loading and fix/rollback checklist | `docs/assets/dsh-codemod-skill-real.png` |
| Shot 3 | `--json` CI report summary | Machine-readable seam counts and severity breakdown | `docs/assets/dsh-codemod-json-real.png` |

## Capture Guidelines

- Resolution: `1440x900` light theme, sanitized local paths, no credentials.
- Preserve all existing files in `docs/assets/` untouched.

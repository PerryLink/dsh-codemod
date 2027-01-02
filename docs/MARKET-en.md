# dsh-codemod — Plugin Upgrade Skill & Zero-Dependency Seam Scanner

> Plugin-author upgrade skill and zero-dependency seam scanner for DeepSeek Harness—one corridor index routing three closed migration corridors from `0.1.x` through `0.2.x`.

## Quick Install

```sh
dsh plugin --profile web add dsh-codemod
```

> Toolchain Notice: This CLI is also bundled into `dsh-dev` (`npx dsh-dev codemod` recommended for new projects); this package remains as a compatible entry point. Do not mount alongside the retired `dsh-plugin-upgrade` package.

## Who It Is For

- Maintainers upgrading `0.1.x` / `0.2.x` DSH plugins who need to catch silent breakages (`M1`, `S3`, `C1`, `E1`, `E2`) missed by typecheck and unit tests.
- Teams adding a zero-dependency CI seam scanner (`exit 1` on `error`-level hits) or loading the on-demand `plugin-upgrade` skill during guided migrations.

## Highlights

- **Self-Routing Closed Corridors (`lib/route.mjs`)**: Reads `engines.dsh` and `@deepseek-ai/dsh*` peer ranges to route to `legAB` (20 seams), `legC` (5 seams), or `legD` (5 scanned seams) without mixing checklists.
- **Strictly Read-Only**: Declares `filesystem:read` only; never modifies target source files and makes zero network requests.
- **Skill + CLI Dual Form**: Loads `plugin-upgrade` on demand without bloating system prompts; supports `--json` CI reports.

## Getting Started

1. Install: `dsh plugin --profile web add dsh-codemod`.
2. Scan a plugin repo offline: `npx dsh-codemod --repo ../my-plugin`.
3. For `0.3.x`/`0.4.0-rc.x` -> `0.4.1-alpha.1` upgrades, pair with `dsh-primer`, `dsh-clinic`, and `dshdev`.

## Visual Preview & Flow

- ![dsh-codemod test output screenshot](assets/dsh-codemod-hero-en-dark.png)
- ![dsh-codemod workflow diagram](assets/dsh-codemod-flow.svg)

## Compatibility & License

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Zero runtime dependencies · License `Apache-2.0`
- Full documentation is available in `README-en.md` and `docs/configuration.md`.

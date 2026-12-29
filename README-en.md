# dsh-codemod

**Plugin-author upgrade skill and zero-dependency seam scanner for DeepSeek Harness—one corridor index routing `0.1.x` through `0.2.x` migration seams.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · **English** · [Français](README-fr.md) · [Русский](README-ru.md) · [Español](README-es.md) · [Português](README-pt.md) · [Deutsch](README-de.md) · [日本語](README-ja.md) · [हिन्दी](README-hi.md) · [Quick Start](#quick-start) · [Configuration](#configuration) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> Toolchain consolidation notice: this CLI is consolidated into the unified developer CLI `dsh-dev` (prefer `npx dsh-dev codemod` for new workflows); this package remains available for backward compatibility.

![dsh-codemod real terminal output of pnpm test](docs/assets/dsh-codemod-hero-en-dark.png)

*Real capture: terminal output of `pnpm test` verifying the `dsh-codemod` corridor scanner and skill cards.*

## Overview

`dsh-codemod` (formerly `dsh-plugin-upgrade`) ships a bundled agent skill (`plugin-upgrade`) and a zero-dependency CLI scanner (`dsh-codemod` / `dsh-plugin-upgrade-scan`) that detects a target plugin's declared DSH peer band and routes it to one of three closed, evidence-bound migration corridors: `legAB` (`0.1.3-alpha.1` → `0.1.5-rc.1`, 20 seams), `legC` (`0.1.5-rc.2` → `0.1.6-alpha.2`, 5 seams), and `legD` (`0.1.6-alpha.2` / `0.1.7` → `0.2.x`, 5 scanned seams plus advisory notes).

## Quick Start

1. Install `dsh-codemod` as a DSH profile bundle skill (or run the CLI directly with `npx`):

```sh
dsh plugin --profile web add dsh-codemod
```

2. Verify the mounted row:

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-plugin-upgrade' -Context 0,3
```

3. Scan a plugin repository from the terminal:

```sh
npx dsh-codemod --repo ../my-plugin
```

## Core Capabilities

- **Self-routing corridor index (`lib/route.mjs`)**: Reads the target repository's `engines.dsh` and `@deepseek-ai/dsh*` peer ranges (or accepts `--span legAB|legC|legD`) without merging unrelated catalogs.
- **Silent-breakage detection**: Catches breakage that passes `typecheck` and unit tests—stale type lines (`M1`), missing V3 `assistant/message.stream` (`S3`), deleted bare `conversation` client slot (`C1`), serial `agent/created` listeners (`E1`), and async `apply()` registration order (`E2`).
- **Dual delivery (Skill + zero-dep CLI)**: Mounts the `plugin-upgrade` agent skill with zero system-prompt bloat and provides a CI-friendly CLI exiting `1` on any `error`-severity hit.

## How It Works

![dsh-codemod workflow diagram](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` inspects `package.json` and `tsconfig*.json` to select the closed corridor (`legAB`, `legC`, or `legD`), scans source files for that corridor's exact seam catalog, and reports `file:line` hits alongside the corresponding migration card and rollback steps.

## Commands, Tools & UI

| Entry | Kind | Description |
| :--- | :--- | :--- |
| `plugin-upgrade` | Agent skill | Corridor routing table, hard rules, and fix-and-verify loop loaded on demand |
| `dsh-codemod` | CLI binary | Zero-dependency seam scanner (`--repo`, `--span`, `--json`, `--seams`, `--quiet`) |
| `dsh-plugin-upgrade-scan` | Legacy CLI alias | Backward-compatible alias pointing to the same scanner entrypoint |

## Configuration

Full profile patch options and CLI flags are documented in [docs/configuration.md](docs/configuration.md).

| Key | Default | Description |
| :--- | :--- | :--- |
| `enabled` | `true` | Register the packaged `plugin-upgrade` skill |
| `skillName` | `plugin-upgrade` | Subdirectory under `skillsRoot` to register in the skill catalog |
| `skillsRoot` | `./skills` | Root directory containing `<skillName>/SKILL.md` |
| `userInvocable` | `true` | Allow direct human invocation in addition to model invocation |

## Security Boundaries, Permissions & Known Limitations

- **Read-only filesystem scan**: Declared permission `filesystem:read`; never mutates target repositories automatically and never makes network requests.
- **Closed corridor scope**: Covers `legAB`, `legC`, and `legD` (`D1`–`D5` scanned; remaining 0.2 changes listed as advisory). A clean scan is necessary but not sufficient—final sign-off still requires a real-host smoke test.
- **Not an official certification**: Community companion tool aligned with [dsh-standards](https://github.com/PerryLink/dsh-standards); never mount the retired `dsh-plugin-upgrade` alongside `dsh-codemod` in the same profile.

## Compatibility

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Zero runtime dependencies · Last verified on `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,043**（2026-11-01 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## Extensions & Advanced Usage

- Emit machine-readable CI artifacts with `npx dsh-codemod --repo . --json scan-report.json --quiet`.
- Point `skillsRoot` at a custom directory in your profile patch to reuse the loud-mount skill loader with your own internal migration cards.

## FAQ

- **What exit codes does the CLI return?** `0` for no error-severity hits, `1` if any error-severity seam matches, and `2` for usage or scan errors.
- **Does it upgrade my DSH host installation?** No; it scans and guides upgrades of *plugin source code*.
- **Why shouldn't I keep `dsh-plugin-upgrade` installed too?** Both register the `plugin-upgrade` skill name, causing a collision; `dsh-codemod` supersedes it.

## Ecosystem & Interoperability

`dsh-codemod` is part of the PerryLink DSH plugin family and pairs with `dsh-clinic` and `dsh-test-drive` for end-to-end plugin upgrades. See [docs/family.md](docs/family.md) for the full 99-plugin catalog.

## Development & License

```sh
pnpm install
npm run verify
```

License: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->

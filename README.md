# dsh-codemod

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 插件作者的升级技能与零依赖接缝扫描器——一个索引路由 `0.1.x` 到 `0.2.x` 的三条封闭迁移走廊。**

[快速上手](#快速上手) · [配置](#配置) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> 工具链收敛提示：本 CLI 已并入统一开发工具 `dsh-dev`（新项目推荐使用 `npx dsh-dev codemod`）；本包保留为历史兼容入口。

![dsh-codemod 运行 pnpm test 的真实终端输出截图](docs/assets/dsh-codemod-hero-en-dark.png)

*真实截图：`pnpm test` 校验 `dsh-codemod` 迁移走廊扫描器与技能卡片通过的终端输出。*


### 装完后第一句试试

> 运行 `npx dsh-codemod --repo ../my-plugin` 扫描目标插件仓库所属的 `0.1.x → 0.2.x` 迁移走廊，或唤醒 `plugin-upgrade` 技能按接缝清单逐条修复。

## 简介

`dsh-codemod`（原名 `dsh-plugin-upgrade`）同时提供打包的 Agent Skill（`plugin-upgrade`）与零依赖命令行扫描器（`dsh-codemod` / `dsh-plugin-upgrade-scan`）：自动识别目标插件声明的 DSH peer 版本带，路由至三条封闭且有实测证据的迁移走廊——`legAB`（`0.1.3-alpha.1` → `0.1.5-rc.1`，20 条接缝）、`legC`（`0.1.5-rc.2` → `0.1.6-alpha.2`，5 条接缝）与 `legD`（`0.1.6-alpha.2` / `0.1.7` → `0.2.x`，5 条扫描接缝及建议项）。

## 快速上手

1. 将 `dsh-codemod` 作为技能包安装到 DSH profile（也可直接通过 `npx` 运行 CLI）：

```sh
dsh plugin --profile web add dsh-codemod
```

2. 核对挂载状态：

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-plugin-upgrade' -Context 0,3
```

3. 扫描待升级的插件仓库：

```sh
npx dsh-codemod --repo ../my-plugin
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **自路由走廊索引（`lib/route.mjs`）**：读取目标仓库的 `engines.dsh` 与 `@deepseek-ai/dsh*` peer 范围自动选择对应走廊（也支持 `--span legAB|legC|legD` 手动指定），绝不混并不同版本的检查清单。
- **静默破坏检测**：专抓 `typecheck` 和单测容易漏过的静默故障——陈旧类型线（`M1`）、V3 缺失 `assistant/message.stream`（`S3`）、已删除裸 `conversation` 客户端槽位（`C1`）、串行 `agent/created` 监听阻塞（`E1`）以及异步 `apply()` 注册时序错误（`E2`）。
- **技能 + 零依赖 CLI 双形态**：按需加载 `plugin-upgrade` 技能而不膨胀系统提示词；CLI 命中任意 `error` 级接缝即以退出码 `1` 失败，可直接接入 CI。

## 工作原理

![dsh-codemod 工作流示意图](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` 先解析目标仓库的 `package.json` 与 `tsconfig*.json` 锁定封闭走廊，再按该走廊的接缝目录扫描源码，输出精确的 `file:line` 命中位置以及对应修复卡片和回滚路径。

## 命令、工具与界面

| 入口 | 类型 | 说明 |
| :--- | :--- | :--- |
| `plugin-upgrade` | Agent 技能 | 按需加载的走廊路由表、硬规则与修复验证闭环 |
| `dsh-codemod` | CLI 命令 | 零依赖接缝扫描器（支持 `--repo`、`--span`、`--json`、`--seams`、`--quiet`） |
| `dsh-plugin-upgrade-scan` | 兼容别名 | 指向同一扫描器入口的历史命令别名 |

## 配置

完整 profile patch 配置与 CLI 参数说明见 [docs/configuration.md](docs/configuration.md)。

| 配置键 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `enabled` | `true` | 是否注册内置的 `plugin-upgrade` 技能 |
| `skillName` | `plugin-upgrade` | `skillsRoot` 下待注册的技能目录与目录显示名 |
| `skillsRoot` | `./skills` | 存放 `<skillName>/SKILL.md` 的根目录，可指向自定义卡片 |
| `userInvocable` | `true` | 是否允许用户直接按名称调用该技能 |

## 安全边界、权限与已知限制

- **只读文件系统扫描**：声明权限仅 `filesystem:read`，不自动改写目标仓库代码，也不发起外部网络请求。
- **封闭走廊边界**：内置离线扫描器覆盖 `legAB`、`legC` 与 `legD`（`0.1.3` → `0.2.x`，含 `D1`–`D5`）；若需从 `0.3.x` / `0.4.0-rc.x` 升级至 **`0.4.1-alpha.1`**（PTC 默认模式、移除 `presets/cordis.patch.yml`、`Node ^24.22.3 || >=26.13.1`），请配合 [`dsh-primer`](https://github.com/PerryLink/dsh-primer)、[`dsh-clinic`](https://github.com/PerryLink/dsh-clinic) 与 [`dshdev`](https://github.com/PerryLink/dshdev) 完成校验与冒烟验证。
- **非官方认证**：属于社区规范工具家族（参考 [dsh-standards](https://github.com/PerryLink/dsh-standards)）；请勿在同一 profile 同时挂载已退役的 `dsh-plugin-upgrade`，以免技能名冲突。

## 兼容性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（插件本体已对齐 `0.4.1-alpha.1` 与 fiber disposed 守卫）· Node `^24.22.3 || >=26.13.1` · 零运行时依赖 · 最近核验 `dsh-v0.4.1-alpha.1`（2026-12-29）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,043**（2026-11-01 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 扩展与进阶

- 在 CI 中结合 `npx dsh-codemod --repo . --json scan-report.json --quiet` 产出机器可读报告。
- 在 profile patch 中自定义 `skillsRoot`，即可复用其强校验技能挂载器加载团队内部迁移卡片。

## FAQ

- **CLI 退出码代表什么？** `0` 表示无 `error` 级命中，`1` 表示至少命中 1 条 `error` 级接缝，`2` 表示参数错误或扫描异常。
- **它能升级本机 DSH 宿主本身吗？** 不能，它只面向*插件源码*迁移。
- **能否与旧包 `dsh-plugin-upgrade` 共存？** 不能，两者均注册 `plugin-upgrade` 技能名，请卸载旧包并统一使用 `dsh-codemod`。

## 生态与互操作

`dsh-codemod` 属于 PerryLink DSH 插件家族，与 `dsh-clinic`、`dsh-test-drive` 配合完成插件版本升级与冒烟验收；全家族 99 款插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
npm run verify
```

许可证：[Apache-2.0](LICENSE)。

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->

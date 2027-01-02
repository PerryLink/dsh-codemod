# dsh-codemod — DSH 插件升级技能与零依赖接缝扫描器

> 面向 DeepSeek Harness 插件作者的升级技能与零依赖接缝扫描器——一个索引路由 `0.1.x` 到 `0.2.x` 的三条封闭迁移走廊。

## 一句话安装

```sh
dsh plugin --profile web add dsh-codemod
```

> 工具链收敛提示：本 CLI 已并入统一开发工具 `dsh-dev`（新项目推荐 `npx dsh-dev codemod`）；本包保留为历史兼容入口。请勿与已退役旧包 `dsh-plugin-upgrade` 同时挂载。

## 适用场景

- 维护早期 `0.1.x` / `0.2.x` DSH 插件，需要快速识别 `typecheck` 与单测容易漏过的静默破坏点（如 `M1`/`S3`/`C1`/`E1`/`E2`）。
- 希望在 CI 中以零依赖命令行扫描器阻断 `error` 级接缝，或在会话中按需加载 `plugin-upgrade` 技能逐条修复。

## 核心亮点

- **自路由三条封闭走廊（`lib/route.mjs`）**：读取 `engines.dsh` 与 `@deepseek-ai/dsh*` peer 范围自动选择 `legAB`（20 条接缝）、`legC`（5 条接缝）或 `legD`（5 条扫描接缝），不混并不同版本清单。
- **只读零副作用**：仅声明 `filesystem:read` 权限，不自动改写目标源码，也不发起外部网络请求。
- **技能 + CLI 双形态**：按需加载 `plugin-upgrade` 技能不膨胀系统提示词；CLI 命中任意 `error` 级接缝返回退出码 `1`，支持 `--json` 机器可读输出。

## 快速上手

1. 安装插件：`dsh plugin --profile web add dsh-codemod`。
2. 离线扫描目标插件：`npx dsh-codemod --repo ../my-plugin`。
3. 如需从 `0.3.x`/`0.4.0-rc.x` 升级至 `0.4.1-alpha.1`，配合 `dsh-primer`、`dsh-clinic` 与 `dshdev` 完成校验与冒烟。

## 实拍预览与流程

- ![dsh-codemod 运行测试真实终端截图](assets/dsh-codemod-hero-en-dark.png)
- ![dsh-codemod 工作流示意图](assets/dsh-codemod-flow.svg)

## 兼容性与许可证

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 零运行时依赖 · 许可证 `Apache-2.0`
- 完整文档见 `README.md` 与 `docs/configuration.md`。

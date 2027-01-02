# dsh-codemod

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 外掛作者的升級技能與零相依接縫掃描器——一個索引路由 `0.1.x` 到 `0.2.x` 的三條封閉遷移走廊。**

[快速上手](#快速上手) · [設定](#設定) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> 工具鏈收斂提示：本 CLI 已併入統一開發工具 `dsh-dev`（新專案推薦使用 `npx dsh-dev codemod`）；本套件保留為歷史相容入口。

![dsh-codemod 執行 pnpm test 的真實終端輸出截圖](docs/assets/dsh-codemod-hero-en-dark.png)

*真實截圖：`pnpm test` 校驗 `dsh-codemod` 遷移走廊掃描器與技能卡片通過的終端輸出。*


### 裝完後第一句試試

> 使用 dsh-codemod 對目前工作區執行一次快速檢查並輸出結構化摘要。

## 簡介

`dsh-codemod`（原名 `dsh-plugin-upgrade`）同時提供打包的 Agent Skill（`plugin-upgrade`）與零相依命令列掃描器（`dsh-codemod` / `dsh-plugin-upgrade-scan`）：自動識別目標外掛宣告的 DSH peer 版本帶，路由至三條封閉且有實測證據的遷移走廊——`legAB`（`0.1.3-alpha.1` → `0.1.5-rc.1`，20 條接縫）、`legC`（`0.1.5-rc.2` → `0.1.6-alpha.2`，5 條接縫）與 `legD`（`0.1.6-alpha.2` / `0.1.7` → `0.2.x`，5 條掃描接縫及建議項）。

## 快速上手

1. 將 `dsh-codemod` 作為技能套件安裝到 DSH profile（也可直接透過 `npx` 執行 CLI）：

```sh
dsh plugin --profile web add dsh-codemod
```

2. 核對掛載狀態：

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-plugin-upgrade' -Context 0,3
```

3. 掃描待升級的外掛倉庫：

```sh
npx dsh-codemod --repo ../my-plugin
```


### 從 DSH Desktop 市場安裝

所有 PerryLink 外掛均可在 DSH Desktop 內建市場中瀏覽：**市場 → 來源 → 新增來源 → 貼上** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 選取**。安裝仍須通過市場的 npm 身分校驗與你的確認。

## 核心能力

- **自路由走廊索引（`lib/route.mjs`）**：讀取目標倉庫的 `engines.dsh` 與 `@deepseek-ai/dsh*` peer 範圍自動選擇對應走廊（也支援 `--span legAB|legC|legD` 手動指定），絕不混併不同版本的檢查清單。
- **靜默破壞偵測**：專抓 `typecheck` 與單測容易漏過的靜默故障——陳舊型別線（`M1`）、V3 缺失 `assistant/message.stream`（`S3`）、已刪除裸 `conversation` 用戶端插槽（`C1`）、串行 `agent/created` 監聽阻塞（`E1`）以及非同步 `apply()` 註冊時序錯誤（`E2`）。
- **技能 + 零相依 CLI 雙形態**：按需載入 `plugin-upgrade` 技能而不膨脹系統提示詞；CLI 命中任意 `error` 級接縫即以退出碼 `1` 失敗，可直接接入 CI。

## 工作原理

![dsh-codemod 工作流示意圖](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` 先解析目標倉庫的 `package.json` 與 `tsconfig*.json` 鎖定封閉走廊，再按該走廊的接縫目錄掃描原始碼，輸出精確的 `file:line` 命中位置以及對應修復卡片與回滾路徑。

## 命令、工具與介面

| 入口 | 類型 | 說明 |
| :--- | :--- | :--- |
| `plugin-upgrade` | Agent 技能 | 按需載入的走廊路由表、硬規則與修復驗證閉環 |
| `dsh-codemod` | CLI 命令 | 零相依接縫掃描器（支援 `--repo`、`--span`、`--json`、`--seams`、`--quiet`） |
| `dsh-plugin-upgrade-scan` | 相容別名 | 指向同一掃描器入口的歷史命令別名 |

## 設定

完整 profile patch 設定與 CLI 參數說明見 [docs/configuration.md](docs/configuration.md)。

| 設定鍵 | 預設值 | 說明 |
| :--- | :--- | :--- |
| `enabled` | `true` | 是否註冊內建的 `plugin-upgrade` 技能 |
| `skillName` | `plugin-upgrade` | `skillsRoot` 下待註冊的技能目錄與目錄顯示名 |
| `skillsRoot` | `./skills` | 存放 `<skillName>/SKILL.md` 的根目錄，可指向自訂卡片 |
| `userInvocable` | `true` | 是否允許使用者直接按名稱呼叫該技能 |

## 安全邊界、權限與已知限制

- **唯讀檔案系統掃描**：宣告權限僅 `filesystem:read`，不自動改寫目標倉庫程式碼，也不發起外部網路請求。
- **封閉走廊邊界**：僅覆蓋 `legAB`、`legC` 與 `legD`（掃描 `D1`–`D5`，其餘 0.2 變更列為人工複核建議項）；掃描全綠只是必要條件，仍須在真實宿主進行冒煙驗證。
- **非官方認證**：屬於社群規範工具家族（參考 [dsh-standards](https://github.com/PerryLink/dsh-standards)）；請勿在同一 profile 同時掛載已退役的 `dsh-plugin-upgrade`，以免技能名稱衝突。

## 相容性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · 零執行期相依 · 最近核驗 `dsh-v0.4.0-rc.1`（2026-12-24）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累計下載量：**3,043**（2026-11-01 至 2026-12-21，[官方 API 核驗](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod)；npm 官方口徑，含 CI/鏡像/爬蟲）
<!-- /automd:npm-downloads -->

## 擴充與進階

- 在 CI 中結合 `npx dsh-codemod --repo . --json scan-report.json --quiet` 產出機器可讀報告。
- 在 profile patch 中自訂 `skillsRoot`，即可複用其強校驗技能掛載器載入團隊內部遷移卡片。

## FAQ

- **CLI 退出碼代表什麼？** `0` 表示無 `error` 級命中，`1` 表示至少命中 1 條 `error` 級接縫，`2` 表示參數錯誤或掃描異常。
- **它能升級本機 DSH 宿主本身嗎？** 不能，它僅面向*外掛原始碼*遷移。
- **能否與舊套件 `dsh-plugin-upgrade` 共存？** 不能，兩者均註冊 `plugin-upgrade` 技能名，請解除安裝舊套件並統一使用 `dsh-codemod`。

## 生態與互操作

`dsh-codemod` 屬於 PerryLink DSH 外掛家族，與 `dsh-clinic`、`dsh-test-drive` 配合完成外掛版本升級與冒煙驗收；全家族 99 款外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```sh
pnpm install
npm run verify
```

授權：[Apache-2.0](LICENSE)。

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->

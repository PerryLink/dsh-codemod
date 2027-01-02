# dsh-codemod

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness プラグイン作者向けのアップグレードスキル＆依存関係ゼロの seam スキャナー：`0.1.x` から `0.2.x` への 3 本の閉じた移行コリドーを単一インデックスで自動ルーティング。**

[クイックスタート](#クイックスタート) · [設定](#設定) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> ツールチェーン統合のお知らせ：本 CLI は統合開発ツール `dsh-dev` に統合されました（新規ワークフローでは `npx dsh-dev codemod` を推奨）。本パッケージは後方互換のために維持されます。

![dsh-codemod で pnpm test を実行した実ターミナル出力スクリーンショット](docs/assets/dsh-codemod-hero-en-dark.png)

*実スクリーンショット：`dsh-codemod` の移行コリドースキャナーとスキルカードの検証が通過した `pnpm test` の出力。*


### 導入後にまず試す一言

> dsh-codemod を使って現在のワークスペースを簡易チェックし、構造化サマリーを出力して。

## 概要

`dsh-codemod`（旧名 `dsh-plugin-upgrade`）は、同梱 Agent Skill（`plugin-upgrade`）と依存関係ゼロの CLI スキャナー（`dsh-codemod` / `dsh-plugin-upgrade-scan`）を提供します。対象プラグインの DSH peer バージョン帯を自動判定し、実測根拠のある 3 本の閉じた移行コリドー——`legAB`（`0.1.3-alpha.1` → `0.1.5-rc.1`、20 件）、`legC`（`0.1.5-rc.2` → `0.1.6-alpha.2`、5 件）、`legD`（`0.1.6-alpha.2` / `0.1.7` → `0.2.x`、5 件のスキャン項目＋助言）——へルーティングします。

## クイックスタート

1. `dsh-codemod` をスキルパッケージとして DSH プロファイルへ導入する（`npx` で CLI のみ直接実行も可）：

```sh
dsh plugin --profile web add dsh-codemod
```

2. マウント状態を確認する：

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-plugin-upgrade' -Context 0,3
```

3. 移行対象のプラグインリポジトリをスキャンする：

```sh
npx dsh-codemod --repo ../my-plugin
```


### DSH Desktop マーケットプレイスから導入

すべての PerryLink プラグインは DSH Desktop 内蔵マーケットプレイスから閲覧できます：**マーケット → ソース → ソースを追加 → 貼り付け** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 選択**。インストール時は引き続きマーケットの npm 本人確認とユーザー承認が必要です。

## 主な機能

- **自動ルーティング型コリドー索引（`lib/route.mjs`）**：対象リポジトリの `engines.dsh` と `@deepseek-ai/dsh*` peer 範囲から該当コリドーを自動選択（`--span legAB|legC|legD` による手動指定も可）し、異なるバージョンのチェックリストを混在させません。
- **サイレント破壊の検出**：`typecheck` や単体テストをすり抜ける静かな不具合——古い型ライン（`M1`）、V3 での `assistant/message.stream` 欠落（`S3`）、削除済みの素の `conversation` クライアントスロット（`C1`）、直列 `agent/created` リスナーによる詰まり（`E1`）、非同期 `apply()` の登録タイミング誤り（`E2`）——をピンポイントで検出します。
- **スキル＋依存ゼロ CLI の二形態**：`plugin-upgrade` はオンデマンド読込でシステムプロンプトを圧迫せず、CLI は `error` 級ヒットがあれば終了コード `1` で終了するため CI にそのまま組み込めます。

## 動作の仕組み

![dsh-codemod のワークフロー図](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` はまず対象リポジトリの `package.json` と `tsconfig*.json` を解析して閉じたコリドーを確定し、該当カタログに沿ってソースを走査して正確な `file:line`、修正カード、ロールバック手順を出力します。

## コマンド・ツール・インターフェース

| エントリ | 種別 | 説明 |
| :--- | :--- | :--- |
| `plugin-upgrade` | Agent スキル | オンデマンド読込のコリドールーティング表・厳格ルール・検証ループ |
| `dsh-codemod` | CLI コマンド | 依存関係ゼロの seam スキャナー（`--repo` / `--span` / `--json` / `--seams` / `--quiet`） |
| `dsh-plugin-upgrade-scan` | 互換エイリアス | 同一スキャナーを指す旧コマンド名 |

## 設定

プロファイルパッチ設定と CLI 引数の詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

| 設定キー | デフォルト値 | 説明 |
| :--- | :--- | :--- |
| `enabled` | `true` | 同梱 `plugin-upgrade` スキルを登録するか |
| `skillName` | `plugin-upgrade` | `skillsRoot` 配下で登録するスキルディレクトリ名と表示名 |
| `skillsRoot` | `./skills` | `<skillName>/SKILL.md` を格納するルートディレクトリ（独自カード指定可） |
| `userInvocable` | `true` | ユーザーが名前指定で直接スキルを呼び出せるか |

## セキュリティ境界・権限・既知の制限

- **読み取り専用スキャン**：宣言権限は `filesystem:read` のみ。対象コードの自動書き換えや外部通信は行いません。
- **閉じたコリドーの適用範囲**：`legAB`・`legC`・`legD`（`D1`〜`D5` をスキャン、他の 0.2 変更は手動確認項目）を対象とします。全緑は必要条件であり、実ホストでのスモーク検証は引き続き必須です。
- **公式認証ではない**：コミュニティ標準ツール群の一部です（[dsh-standards](https://github.com/PerryLink/dsh-standards) 参照）。スキル名衝突を防ぐため、退役済みの `dsh-plugin-upgrade` と同一プロファイルで併用しないでください。

## 互換性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · ランタイム依存ゼロ · 最終検証 `dsh-v0.4.0-rc.1`（2026-12-24）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累計ダウンロード数：**3,043**（2026-11-01〜2026-12-21、[公式 API 検証](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod)；CI・ミラー・クローラを含む npm 公式集計）
<!-- /automd:npm-downloads -->

## 応用と発展

- CI で `npx dsh-codemod --repo . --json scan-report.json --quiet` を実行し、機械可読レポートを出力できます。
- プロファイルパッチで `skillsRoot` を差し替えると、チーム独自の移行カードを厳格検証付きローダーで読み込めます。

## FAQ

- **CLI 終了コードの意味は？** `0` は `error` 級ヒットなし、`1` は 1 件以上の `error` 級ヒット、`2` は引数誤りまたはスキャン異常です。
- **ローカルの DSH ホスト本体も更新できますか？** いいえ、*プラグインソースコード*の移行専用です。
- **旧パッケージ `dsh-plugin-upgrade` と共存できますか？** できません。双方が `plugin-upgrade` スキル名を登録するため、旧パッケージを削除して `dsh-codemod` へ統一してください。

## エコシステムと相互運用

`dsh-codemod` は PerryLink DSH プラグインファミリーに属し、`dsh-clinic`・`dsh-test-drive` と連携してアップグレードとスモーク検収を担います。全 99 プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```sh
pnpm install
npm run verify
```

ライセンス：[Apache-2.0](LICENSE)。

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->

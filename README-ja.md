# dsh-sop-sync-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · オフライン読み取り専用ローカルプラグイン

## 概要

`dsh-sop-sync-check` は、製造業の作業標準書（SOP）台帳と参照先 PFMEA・コントロールプランの整合性を検査する DeepSeek Harness オフライン読み取り専用プラグインです。`sop_sync_check` ツールにより、バージョン管理された YAML ルールセット（`SS-001`–`SS-007`）を用いて SOP 番号、文書間バージョン同期、工程パラメータ公差、工程番号の一意性、製品ヘッダー、改訂日を検証します。

![dsh-sop-sync-check ツールカード](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **規格および監査境界に関する声明**：同梱ルールは IATF 16949 および自動車業界コアツール（APQP、PFMEA、コントロールプラン）の一般原則から導出されています。規格の逐語条文を同梱していないため、各ルールの `excerpt` に不足を明記し、重大度上限を `warn` とします。本プラグインは機械的な整合性チェックのみを行い、工程パラメータの妥当性や PFMEA・コントロールプランの網羅性は判定しません。

## クイックスタート

1. プラグインをインストールします。

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. リポジトリルートで同梱の最小サンプルを実行します。

```bash
node samples/quickstart/run.mjs --json
```

3. `samples/quickstart/input/SS-001-unsafe.json` の期待結果は `issueCount: 2`（`warn: 2`）、`skippedCount: 1` です。

![クイックスタート実行結果](docs/assets/quickstart.png)

## 主な機能

- **SOP・参照文書チェック（`SS-001`、`SS-002`）**：各工程行に SOP 番号（`sopNo`）と PFMEA またはコントロールプラン参照があるか確認します。
- **文書間バージョン同期（`SS-003`）**：参照版と現行版を比較します。文書番号末尾の数字を誤認しないよう、明示的な接頭辞（`V` / `VER` / `REV` / `版本` / `版次`）を要求します。
- **公差ペアリングと工程番号の一意性（`SS-004`、`SS-005`）**：工程パラメータがある行の公差記載および同一 SOP 内の工程番号重複を検査します。
- **製品ヘッダーと改訂日検証（`SS-006`、`SS-007`）**：ヘッダーの `productNo` / `productName` と、改訂日が解析可能かつ未来日でないことを確認します。

## 動作の仕組み

![dsh-sop-sync-check ワークフロー](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. `file` パスまたはインライン `material` の JSON 台帳と YAML ルールファイルを読み込みます。
2. 7 つのルールを行単位で評価し、行位置・項目名・根拠・`excerpt` 欠落宣言を記録します。
3. `issueCount`、`summary`（`error`/`warn`/`info`）、`skippedCount` を返却します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツールを 1 つ登録します（CLI サブコマンドや Web UI はありません）：

| ツール名 | 用途 | 主なパラメータ |
| :--- | :--- | :--- |
| `sop_sync_check` | SOP 台帳と PFMEA/コントロールプランの整合性監査 | `file` または `material`（いずれか必須）、任意 `rulesFile`、`only` |

## 設定

`plugin.config` で `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（既定 `120000`）を設定できます。全オプションと 7 ルール詳細は [設定・ルールリファレンス](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・制限事項

- **オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []`。外部通信や元台帳の書き換えは一切行いません。
- **機械的整合性のみ**：すべての既定ルールは `warn` 上限であり、品質工学レビューの代替にはなりません。
- **バージョン表記の境界**：`SS-003` は明示的接頭辞（`V` / `VER` / `REV` / `版本` / `版次`）に依存します。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`

## 拡張と応用

- **カスタム列名への対応**：`rules/sop-sync-check.yaml` を複製して `SS-003` や `SS-004` のフィールド名を上書きし、`rulesFile` で指定します。
- **リリース前の重点監査**：`only: ["SS-003", "SS-005"]` を渡してバージョン同期と工程番号一意性のみを検査できます。

## FAQ

**なぜ `SS-003` は `V` や `REV` のような接頭辞を必須とするのですか？**
文書番号末尾の連番や年号を誤ってバージョン番号と解釈する誤検知を防ぐためです。

**サンプル実行で `skippedCount: 1` になるのはなぜですか？**
ルールが必要とする任意の比較列が台帳に存在しない場合、静かに無視せず `skipped` として明示記録するためです。

## エコシステムと相互運用

PerryLink の DeepSeek Harness 品質監査プラグイン群に属し、`dsh-fmea-table-check` や `dsh-ppap-check` と連携できます。一覧は [プラグインファミリーカタログ](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスで公開されています。

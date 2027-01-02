# dsh-sop-sync-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 軸1 執行隔離：Plugin Local-Only · 軸2 端到端資料邊界：`Egress: Unknown (Host-Managed)`

## 簡介

`dsh-sop-sync-check` 是面向製造業作業規程（SOP）台帳的 DeepSeek Harness 純離線核對外掛，透過 `sop_sync_check` 工具按版本化 YAML 規則庫檢查作業規程與所引 PFMEA、控制計畫的版本號、工藝參數公差、工程序號唯一性及修訂日期，並輸出可定位的結構化差異清單。

![dsh-sop-sync-check 工具卡片](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **標準與審核邊界聲明**：本外掛規則依據 IATF 16949 及汽車行業核心工具手冊（APQP、PFMEA、控制計畫）通行原則推導；因未取得標準逐字條文，每條規則的 `excerpt` 均如實聲明缺口且嚴重度封頂為 `warn`。外掛僅做編號、版本與欄位完備性的機械一致性比對，不判斷工藝參數是否合理、控制計畫是否涵蓋全部失效模式或 PFMEA 分析是否充分。

## 快速上手

1. 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. 在倉庫根目錄執行自帶最小範例腳本：

```bash
node samples/quickstart/run.mjs --json
```

3. 預設範例讀取 `samples/quickstart/input/SS-001-unsafe.json`，預期彙總為 `issueCount: 2`（`warn: 2`）、`skippedCount: 1`。

![快速上手執行效果](docs/assets/quickstart.png)

## 核心能力

- **規程與關聯檔案引證檢查（`SS-001`、`SS-002`）**：核對每道工序是否填寫作業規程編號（`sopNo`），以及是否關聯對應的 PFMEA 或控制計畫。
- **跨檔案版本一致性比對（`SS-003`）**：核對所引版本與現行版本是否一致，要求版本標識帶 `V`/`VER`/`REV`/`版本`/`版次` 前綴，避免把檔案號末尾數字誤作版本號。
- **工藝參數公差與工程序號唯一性（`SS-004`、`SS-005`）**：對已填寫工藝參數的工序檢查是否補充參數公差，並校驗同一作業規程內的工程序號無重複。
- **產品表頭與修訂日期校驗（`SS-006`、`SS-007`）**：檢查表頭是否聲明產品編號或名稱（`productNo`/`productName`），並驗證修訂日期可解析且不在未來。

## 工作原理

![dsh-sop-sync-check 工作流程圖](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. 接收 `file` 路徑或內聯 `material` JSON 台帳，並載入預設或自訂 YAML 規則檔案。
2. 逐條執行 7 項規則，記錄問題所在行號、欄位、規則依據與 `excerpt` 缺口聲明。
3. 彙總 `issueCount`、`summary`（按 `error`/`warn`/`info` 分類）及 `skippedCount` 回傳呼叫方。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具，無 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心參數 |
| :--- | :--- | :--- |
| `sop_sync_check` | 按規則庫核對作業規程台帳與 PFMEA/控制計畫一致性 | `file` 或 `material`（二選一），可選 `rulesFile`、`only` |

## 配置

透過 `plugin.config` 可自訂規則檔案路徑、停用或限定規則子集及呼叫逾時時間。常用設定鍵：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（預設 `120000`）。

完整設定項與全部 7 條規則參數見 [配置與規則參考](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **零外聯與唯讀執行**：`network: false`、`writes: []`、`external: []`，全部解析與比對均在本地記憶體完成，不外傳工藝檔案，不改動源台帳。
- **僅作機械一致性核對**：全部出廠規則封頂 `warn`，不替代品質工程評審，不判定工藝參數設定或失效模式涵蓋是否充分。
- **版本提取格式邊界**：`SS-003` 依賴顯式版本提示詞（`V`/`VER`/`REV`/`版本`/`版次`）；未按該約定書寫的版本號可能觸發跳過或人工覆核提示。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`

## 擴展與進階

- **適配企業自訂欄名**：複製 `rules/sop-sync-check.yaml`，調整 `SS-003` 的 `referenceField`、`actualVersionField`、`sameVersionField` 或 `SS-004` 的 `conditionField`、`requiredFields`，並透過 `rulesFile` 指定自訂規則檔案。
- **發布前定向核對**：呼叫時傳入 `only: ["SS-003", "SS-005"]`，僅檢查跨檔案版本同步與工程序號唯一性。

## FAQ

**為什麼 `SS-003` 要求版本號必須帶 `V`/`REV`/`版本` 等前綴？**
工程檔案編號末尾常帶有流水號或年份數字，若直接提取末尾數字易造成誤比對，因此規則強制辨識明確的版本提示詞以降低誤報。

**範例執行結果裡為什麼會出現 `skippedCount: 1`？**
當台帳中未提供某條規則依賴的可選比對欄位（例如未填寫現行版本欄）時，外掛會將該條規則記為 `skipped` 並在報告中留痕，避免靜默漏檢。

## 生態與互操作

`dsh-sop-sync-check` 屬於 PerryLink 維護的 DeepSeek Harness 行業核對外掛家族，可與 `dsh-fmea-table-check`、`dsh-ppap-check` 等製造品質類外掛協同使用。完整清單見 [外掛家族目錄](docs/family.md)。

## 開發與授權條款

本地全量驗證（型別檢查、單元測試、引文校驗、README 校驗、自包含校驗與鎖檔案校驗）：

```bash
pnpm run check
```

本專案基於 [Apache-2.0](LICENSE) 授權條款開源。

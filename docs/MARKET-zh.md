# 规程同步核对（dsh-sop-sync-check）

面向制造业作业规程（SOP）台账的 DeepSeek Harness 纯离线只读核对插件。通过 `sop_sync_check` 工具按版本化 YAML 规则库（`SS-001`–`SS-007`）核对作业规程与所引 PFMEA、控制计划的版本号、工艺参数公差、工序号唯一性、产品表头及修订日期，输出可定位的结构化差异清单。

## 核心亮点

- **规程与关联文件引证（`SS-001`、`SS-002`）**：核对每道工序是否填写作业规程编号（`sopNo`）并关联 PFMEA 或控制计划。
- **跨文件版本同步（`SS-003`）**：比对所引版本与现行版本，强制要求带 `V`/`VER`/`REV`/`版本`/`版次` 前缀，避免把文件号末尾数字误作版本号。
- **公差配对、工序号唯一性与表头日期（`SS-004`–`SS-007`）**：检查工艺参数公差配对、同一规程内工序号不重复、产品表头（`productNo`/`productName`）完整以及修订日期可解析且不在未来。

## 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

默认样例 `samples/quickstart/input/SS-001-unsafe.json` 预期返回 `issueCount: 2`（`warn: 2`）与 `skippedCount: 1`。

## 安装与配置

```sh
dsh plugin --profile <name> add dsh-sop-sync-check
```

常用配置键：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（默认 `120000`）。详见 `docs/configuration.md`。

## 标准与安全边界声明

- **纯离线只读**：`network: false`、`writes: []`、`external: []`，本地内存完成解析与比对，不外传工艺文件，不改动源台账。
- **原则推导与 `warn` 封顶**：本插件规则依据 IATF 16949 及汽车行业核心工具手册（APQP、PFMEA、控制计划）通行原则推导；因未取得标准逐字条文，每条规则的 `excerpt` 均如实声明缺口且严重度封顶为 `warn`。插件仅做编号、版本与字段完备性的机械一致性比对，不判断工艺参数是否合理或 PFMEA/控制计划覆盖是否充分。

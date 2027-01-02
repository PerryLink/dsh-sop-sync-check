# dsh-sop-sync-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,154**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-sop-sync-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-sop-sync-check` 是面向制造业作业规程（SOP）台账的 DeepSeek Harness 纯离线核对插件，通过 `sop_sync_check` 工具按版本化 YAML 规则库检查作业规程与所引 PFMEA、控制计划的版本号、工艺参数公差、工序号唯一性及修订日期，并输出可定位的结构化差异清单。

![dsh-sop-sync-check 工具卡片](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **标准与审核边界声明**：本插件规则依据 IATF 16949 及汽车行业核心工具手册（APQP、PFMEA、控制计划）通行原则推导；因未取得标准逐字条文，每条规则的 `excerpt` 均如实声明缺口且严重度封顶为 `warn`。插件仅做编号、版本与字段完备性的机械一致性比对，不判断工艺参数是否合理、控制计划是否覆盖全部失效模式或 PFMEA 分析是否充分。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/SS-001-unsafe.json`，零准备直接可测)*


2. 在仓库根目录运行自带的最小样例脚本：

```bash
node samples/quickstart/run.mjs --json
```

3. 默认样例读取 `samples/quickstart/input/SS-001-unsafe.json`，预期汇总为 `issueCount: 2`（`warn: 2`）、`skippedCount: 1`。

**首跑对话示例**：*「用 `dsh-sop-sync-check` 核验 `samples/quickstart/input/SS-001-unsafe.json`，检查作业规程与 PFMEA/控制计划的跨文件版本一致性与公差配对。」*

![快速上手运行效果](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **规程与关联文件引证检查（`SS-001`、`SS-002`）**：核对每道工序是否填写作业规程编号（`sopNo`），以及是否关联对应的 PFMEA 或控制计划。
- **跨文件版本一致性比对（`SS-003`）**：核对所引版本与现行版本是否一致，要求版本标识带 `V`/`VER`/`REV`/`版本`/`版次` 前缀，避免把文件号末尾数字误作版本号。
- **工艺参数公差与工序号唯一性（`SS-004`、`SS-005`）**：对已填写工艺参数的工序检查是否补充参数公差，并校验同一作业规程内的工序号无重复。
- **产品表头与修订日期校验（`SS-006`、`SS-007`）**：检查表头是否声明产品编号或名称（`productNo`/`productName`），并验证修订日期可解析且不在未来。

## 工作原理

![dsh-sop-sync-check 工作流程图](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. 接收 `file` 路径或内联 `material` JSON 台账，并加载默认或自定义 YAML 规则文件。
2. 逐条执行 7 项规则，记录问题所在行号、字段、规则依据与 `excerpt` 缺口声明。
3. 汇总 `issueCount`、`summary`（按 `error`/`warn`/`info` 分类）及 `skippedCount` 返回调用方。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，无 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心参数 |
| :--- | :--- | :--- |
| `sop_sync_check` | 按规则库核对作业规程台账与 PFMEA/控制计划一致性 | `file` 或 `material`（二选一），可选 `rulesFile`、`only` |

## 配置

通过 `plugin.config` 可定制规则文件路径、停用或限定规则子集及调用超时时间。常用配置键：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（默认 `120000`）。

完整配置项与全部 7 条规则参数见 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **零外联与只读执行**：`network: false`、`writes: []`、`external: []`，全部解析与比对均在本地内存完成，不外传工艺文件，不改动源台账。
- **仅作机械一致性核对**：全部出厂规则封顶 `warn`，不替代质量工程评审，不判定工艺参数设定或失效模式覆盖是否充分。
- **版本提取格式边界**：`SS-003` 依赖显式版本提示词（`V`/`VER`/`REV`/`版本`/`版次`）；未按该约定书写的版本号可能触发跳过或人工复核提示。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.7.0`

## 扩展与进阶

- **适配企业自定义列名**：复制 `rules/sop-sync-check.yaml`，调整 `SS-003` 的 `referenceField`、`actualVersionField`、`sameVersionField` 或 `SS-004` 的 `conditionField`、`requiredFields`，并通过 `rulesFile` 指定自定义规则文件。
- **发布前定向核对**：调用时传入 `only: ["SS-003", "SS-005"]`，仅检查跨文件版本同步与工序号唯一性。

## FAQ

**为什么 `SS-003` 要求版本号必须带 `V`/`REV`/`版本` 等前缀？**
工程文件编号末尾常带有流水号或年份数字，若直接提取末尾数字易造成误匹配，因此规则强制识别明确的版本提示词以降低误报。

**样例运行结果里为什么会出现 `skippedCount: 1`？**
当台账中未提供某条规则依赖的可选比对字段（例如未填写现行版本栏）时，插件会将该条规则记为 `skipped` 并在报告中留痕，避免静默漏检。

## 生态与互操作

`dsh-sop-sync-check` 属于 PerryLink 维护的 DeepSeek Harness 行业核对插件家族，可与 `dsh-fmea-table-check`、`dsh-ppap-check` 等制造质量类插件协同使用。完整 99 个插件列表见 [插件家族目录](docs/family.md)。

## 开发与许可证

本地全量验证（类型检查、单元测试、引文校验、README 校验、自包含校验与锁文件校验）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->

# dsh-sop-sync-check 配置与规则参考

本文件收录 `dsh-sop-sync-check` 的完整配置项、工具输入参数与出厂规则清单（`rules/sop-sync-check.yaml`）。

## 插件配置（`plugin.config`）

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `rulesFile` | `string` | `rules/sop-sync-check.yaml` | 自定义规则文件（YAML）的相对或绝对路径，用于覆盖出厂规则或补充本机构规则。 |
| `disabledRules` | `string[]` | `[]` | 按规则 ID 停用指定出厂规则（例如 `["SS-007"]`）。 |
| `onlyRules` | `string[]` | `[]` | 仅运行列表内的规则 ID；为空数组时运行全部未停用规则。 |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过或停用的规则附加人工说明，原样透传到结构化报告中。 |
| `timeoutMs` | `number` | `120000` | 单次工具调用的超时上限（毫秒）。 |

## 工具参数（`sop_sync_check`）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `file` | `string` | 与 `material` 二选一 | 待核对的作业规程台账 JSON 文件路径。 |
| `material` | `object \| string` | 与 `file` 二选一 | 直接内联传入的台账 JSON 对象或 JSON 字符串。 |
| `rulesFile` | `string` | 否 | 单次调用临时指定的规则文件路径，优先级高于 `plugin.config.rulesFile`。 |
| `only` | `string[]` | 否 | 单次调用仅执行的规则 ID 子集。 |

## 出厂规则清单（`rules/sop-sync-check.yaml`）

全部 7 条出厂规则均为 `warn` 级别、`derived-from-principle`（依据 IATF 16949 与汽车行业核心工具手册原则推导，未取得逐字条文，每条 `excerpt` 如实声明缺口）。

| 规则 ID | 级别 | 依据来源 | 核对要点与关键参数 |
| :--- | :--- | :--- | :--- |
| `SS-001` | `warn` | IATF 16949 / 核心工具手册 | 核对每道工序是否声明作业规程编号（`sopNo`）。 |
| `SS-002` | `warn` | IATF 16949 / 核心工具手册 | 核对每道工序是否引用对应的 PFMEA 或控制计划编号。 |
| `SS-003` | `warn` | IATF 16949 / 核心工具手册 | 核对引用版本与现行版本是否一致；需带 `V`/`VER`/`REV`/`版本`/`版次` 明确前缀以防误将文件号末尾数字识别为版本号；支持参数 `referenceField`、`actualVersionField`、`sameVersionField`。 |
| `SS-004` | `warn` | IATF 16949 / 核心工具手册 | 核对已填写工艺参数的行是否同时填写参数公差；支持参数 `conditionField`、`requiredFields`。 |
| `SS-005` | `warn` | IATF 16949 / 核心工具手册 | 核对同一作业规程内的工序号是否唯一。 |
| `SS-006` | `warn` | IATF 16949 / 核心工具手册 | 核对台账表头是否写明产品标识（`productNo` 或 `productName`）。 |
| `SS-007` | `warn` | IATF 16949 / 核心工具手册 | 核对修订日期是否可解析且不晚于当前日期。 |

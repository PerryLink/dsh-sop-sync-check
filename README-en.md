# dsh-sop-sync-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Offline local read-only plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,154** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-sop-sync-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-sop-sync-check` is an offline, read-only DeepSeek Harness plugin for checking standard operating procedure (SOP) ledgers against referenced PFMEA and Control Plan records. Through the `sop_sync_check` tool, it validates SOP identifiers, cross-document version alignment, process parameter tolerances, operation number uniqueness, product headers, and revision dates against a versioned YAML rule set.

![dsh-sop-sync-check tool card](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **Standards & Audit Boundary Notice**: Bundled rules are derived from general principles of IATF 16949 and automotive core tools manuals (APQP, PFMEA, Control Plan). Because verbatim standard clauses are not bundled, every rule's `excerpt` explicitly declares the gap and caps severity at `warn`. This plugin performs mechanical consistency checks only and never judges whether process parameters are engineering-sound, whether a control plan covers all failure modes, or whether a PFMEA analysis is sufficient.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/SS-001-unsafe.json`)*


2. Run the bundled minimal sample script from the repository root:

```bash
node samples/quickstart/run.mjs --json
```

3. Using `samples/quickstart/input/SS-001-unsafe.json`, the expected output reports `issueCount: 2` (`warn: 2`) and `skippedCount: 1`.

**First-run chat prompt:** *"Run `dsh-sop-sync-check` on `samples/quickstart/input/SS-001-unsafe.json` to verify SOP vs. PFMEA/Control Plan version sync and tolerance pairings."*

![Quickstart output](docs/assets/quickstart.png)

## Core Capabilities

- **SOP & cross-reference completeness (`SS-001`, `SS-002`)**: Checks that each operation row declares an SOP number (`sopNo`) and references a PFMEA or Control Plan.
- **Version synchronization check (`SS-003`)**: Compares referenced versions against active versions using explicit prefixes (`V`, `VER`, `REV`, `版本`, `版次`) so trailing digits in document IDs are not mistaken for version numbers.
- **Tolerance pairing & operation uniqueness (`SS-004`, `SS-005`)**: Ensures rows with process parameters also specify parameter tolerances, and checks that operation numbers are unique within each SOP.
- **Product header & revision date validation (`SS-006`, `SS-007`)**: Verifies `productNo` or `productName` in the ledger header and checks that revision dates parse cleanly and do not lie in the future.

## How It Works

![dsh-sop-sync-check workflow](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. Accepts a JSON ledger via `file` path or inline `material`, along with the default or custom YAML rule file.
2. Evaluates all 7 rules row by row, recording row locations, field names, rule references, and `excerpt` gap notices.
3. Returns structured counts (`issueCount`, `summary`, `skippedCount`) and itemized findings.

## Commands, Tools & UI

This plugin registers one read-only tool in DeepSeek Harness and provides no CLI subcommands or web UI:

| Tool | Purpose | Key Parameters |
| :--- | :--- | :--- |
| `sop_sync_check` | Audits SOP ledger alignment with referenced PFMEA and Control Plan versions | `file` or `material` (one required); optional `rulesFile`, `only` |

## Configuration

Customize rule paths, rule filters, skip notes, and timeouts via `plugin.config` using `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` (default `120000`).

See [Configuration & Rules Reference](docs/configuration.md) for the full option matrix and all 7 rule definitions.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`. All checks run locally in memory with no network traffic and no file mutations.
- **Mechanical checks only**: All bundled rules cap at `warn` and do not replace quality engineering review or certify PFMEA/Control Plan adequacy.
- **Version token convention**: `SS-003` requires explicit version prefixes (`V`, `VER`, `REV`, `版本`, `版次`); unmarked version strings may be skipped or flagged for manual review.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Package manager**: `pnpm@11.7.0`

## Extensions & Advanced Usage

- **Map custom column names**: Copy `rules/sop-sync-check.yaml`, override `referenceField`, `actualVersionField`, `sameVersionField` on `SS-003` or `conditionField`, `requiredFields` on `SS-004`, and point `rulesFile` to your custom file.
- **Pre-release spot checks**: Pass `only: ["SS-003", "SS-005"]` to focus exclusively on version sync and operation number uniqueness.

## FAQ

**Why does `SS-003` require explicit prefixes like `V` or `REV`?**
Document numbers often end in sequence numbers or years; requiring an explicit version marker prevents trailing document digits from being misread as revision numbers.

**Why does the sample run report `skippedCount: 1`?**
When a ledger omits an optional comparison column required by a rule, the plugin records that rule under `skipped` instead of silently ignoring it.

## Ecosystem & Interoperability

`dsh-sop-sync-check` belongs to the PerryLink DeepSeek Harness plugin family and pairs naturally with sibling manufacturing quality plugins such as `dsh-fmea-table-check` and `dsh-ppap-check`. See the full 99-plugin catalog in [Plugin Family Catalog](docs/family.md).

## Development & License

Run the full local verification suite (typecheck, tests, citation checks, README checks, self-contained check, and lockfile check):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->

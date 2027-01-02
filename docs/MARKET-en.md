# SOP Sync Check (`dsh-sop-sync-check`)

An offline, read-only DeepSeek Harness plugin for checking standard operating procedure (SOP) ledgers against referenced PFMEA and Control Plan records. Through `sop_sync_check`, it applies 7 versioned YAML rules (`SS-001`–`SS-007`) to validate SOP identifiers, cross-document version alignment, process parameter tolerances, operation number uniqueness, product headers, and revision dates.

## Highlights

- **SOP & cross-reference completeness (`SS-001`, `SS-002`)**: Verifies each operation row declares an SOP number (`sopNo`) and links to a PFMEA or Control Plan.
- **Explicit-prefix version sync (`SS-003`)**: Compares referenced versions against active versions using explicit prefixes (`V`, `VER`, `REV`, `版本`, `版次`) so trailing document ID digits are never mistaken for revisions.
- **Tolerances, operation uniqueness & metadata (`SS-004`–`SS-007`)**: Checks parameter-tolerance pairing, unique operation numbers per SOP, product headers (`productNo`/`productName`), and parseable non-future revision dates.

## Try This First After Install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

The bundled sample `samples/quickstart/input/SS-001-unsafe.json` outputs `issueCount: 2` (`warn: 2`) and `skippedCount: 1`.

## Install & Configure

```sh
dsh plugin --profile <name> add dsh-sop-sync-check
```

Key options: `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` (default `120000`). See `docs/configuration.md` for all 7 rules and column mapping parameters.

## Standards & Security Boundaries

- **Offline & read-only**: Declares `network: false`, `writes: []`, `external: []` with zero network traffic and zero source file mutations.
- **Derived-from-principle & `warn` cap**: Derived from general principles of IATF 16949 and automotive core tools manuals (APQP, PFMEA, Control Plan). Because verbatim standard clauses are not bundled, every rule's `excerpt` declares the gap and caps severity at `warn`. Performs mechanical consistency checks only and never substitutes for quality engineering review.

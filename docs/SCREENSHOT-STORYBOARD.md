# Screenshot Storyboard — `dsh-sop-sync-check`

## Existing Verified Assets (Preserve Untouched)

- `docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png`: Tool card output for `sop_sync_check`.
- `docs/assets/quickstart.png`: Quickstart sample output against `samples/quickstart/input/SS-001-unsafe.json`.
- `docs/assets/dsh-sop-sync-check-flow-v5-light.svg`: SOP vs. PFMEA / Control Plan sync audit workflow diagram.

## Capture Plan for Future Refresh (1440x900, Sanitized)

1. **Quickstart Tool Card (`1440x900`)**: Run `sop_sync_check` on `samples/quickstart/input/SS-001-unsafe.json`; show `issueCount: 2` (`warn: 2`), `skippedCount: 1`, and row/column locators.
2. **Version Prefix Sync (`SS-003`)**: Show a sanitized operation row referencing `PFMEA-2026-01 V2.0` against active `V2.1`, highlighting explicit version prefix extraction (`V`/`REV`/`版本`).
3. **Targeted Pre-Release Audit**: Show calling `sop_sync_check` with `only: ["SS-003", "SS-005"]` for rapid version-sync and duplicate-operation checks.

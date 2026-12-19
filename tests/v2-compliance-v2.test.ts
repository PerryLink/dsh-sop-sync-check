import { describe, it, expect } from 'vitest';
import {
  evaluateSopSync,
  checkRuleFreshness,
  SOP_SYNC_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-sop-sync-check v2 compliance module', () => {
  it('passes synced SOP version within review cycle', () => {
    const res = evaluateSopSync(
      {
        sopCode: 'SOP-QA-014',
        masterVersion: 'V3.2',
        siteVersion: 'V3.2',
        nextReviewDate: '2027-06-01',
        trainingSignoffCompleted: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags version drift and overdue review', () => {
    const res = evaluateSopSync(
      {
        sopCode: 'SOP-QA-014',
        masterVersion: 'V3.2',
        siteVersion: 'V3.1',
        nextReviewDate: '2026-10-01',
        trainingSignoffCompleted: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error')).toHaveLength(2);
    expect(res.findings.some((f) => f.severity === 'warning')).toBe(true);
  });

  it('flags stale low-volatility rules beyond 365 days', () => {
    const warnings = checkRuleFreshness(SOP_SYNC_RULES, new Date('2028-01-10T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('365');
  });
});

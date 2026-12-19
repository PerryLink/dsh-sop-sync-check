export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface SopSyncPayload {
  sopCode?: string;
  masterVersion?: string;
  siteVersion?: string;
  nextReviewDate?: string;
  trainingSignoffCompleted?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-sop-sync-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const SOP_SYNC_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'SOP-001',
    title: '受控主版本与现场执行副本版本一致性校验',
    severity: 'error',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
  {
    ruleId: 'SOP-002',
    title: 'SOP 定期评审时效与修订后培训宣贯闭环校验',
    severity: 'error',
    volatility: 'low',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-01',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluateSopSync(
  payload: SopSyncPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (!payload.masterVersion || !payload.siteVersion || payload.masterVersion !== payload.siteVersion) {
    findings.push({
      ruleId: 'SOP-001',
      title: '受控主版本与现场执行副本版本一致性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'siteVersion',
      message: `现场版本（${payload.siteVersion ?? '缺失'}）与受控主版本（${payload.masterVersion ?? '缺失'}）不一致，存在执行作废文件风险。`,
    });
  }

  if (payload.nextReviewDate) {
    const nextMs = Date.parse(payload.nextReviewDate);
    if (!Number.isNaN(nextMs) && nextMs < now.getTime()) {
      findings.push({
        ruleId: 'SOP-002',
        title: 'SOP 定期评审时效与修订后培训宣贯闭环校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: 'nextReviewDate',
        message: `SOP 定期评审已超期（应审日期 ${payload.nextReviewDate}）。`,
      });
    }
  }

  if (payload.trainingSignoffCompleted === false) {
    findings.push({
      ruleId: 'SOP-002',
      title: 'SOP 定期评审时效与修订后培训宣贯闭环校验',
      severity: 'warning',
      source: 'deterministic_rule',
      field: 'trainingSignoffCompleted',
      message: '新版 SOP 尚未完成岗位人员培训签收。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-sop-sync-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(SOP_SYNC_RULES, now),
    findings,
    disclaimer: '本结果仅为受控作业指导书版本同步预检参考，不替代质量体系内审/外审正式结论。',
  };
}

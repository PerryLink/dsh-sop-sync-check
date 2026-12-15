import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'

const root = new URL('../', import.meta.url)
const ruleset = loadRuleset(readFileSync(new URL('rules/sop-sync-check.yaml', root), 'utf8'))
const options = { plugin: 'dsh-sop-sync-check', checkedAt: '2026-12-14T00:00:00.000Z', disabledRules: [], onlyRules: ['SS-005'] }
function issues(material: unknown) {
  const report = runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, options)
  return report.issues.filter((issue) => issue.ruleId === 'SS-005')
}

describe('SS-005 process number uniqueness within one SOP', () => {
  it('allows the same process number in different SOPs', () => {
    const material = {
      rows: [
        { 规程编号: 'WI-1', 工序号: 'OP10', 工序名称: '车' },
        { 规程编号: 'WI-2', 工序号: 'OP10', 工序名称: '铣' },
      ],
    }
    expect(issues(material)).toHaveLength(0)
  })
  it('reports the same process number twice in one SOP', () => {
    const material = {
      rows: [
        { 规程编号: 'WI-1', 工序号: 'OP10', 工序名称: '车' },
        { 规程编号: 'WI-1', 工序号: 'OP10', 工序名称: '铣' },
      ],
    }
    expect(issues(material)).toHaveLength(1)
  })
})

import { mockTableData, type MockTableRow } from '@/models/schema/mockData'
import type { QueryAST, SelectItem, JoinNode, WhereItem } from '@/models/query/ast'

export interface QueryResult {
  columns: string[]
  rows: MockTableRow[]
  rowCount: number
  executionTime: number
}

function resolveColumnValue(row: Record<string, unknown>, column: string): unknown {
  if (column in row) return row[column]
  for (const key of Object.keys(row)) {
    if (key.endsWith('.' + column) || key === column) return row[key]
  }
  const idx = column.indexOf('.')
  if (idx !== -1) {
    const short = column.slice(idx + 1)
    if (short in row) return row[short]
  }
  return undefined
}

function compareValues(a: unknown, b: unknown, op: string): boolean {
  if (a === null || a === undefined) {
    if (op === 'IS NULL') return true
    if (op === 'IS NOT NULL') return false
    return false
  }
  if (op === 'IS NULL') return false
  if (op === 'IS NOT NULL') return true
  const bNum = Number(b)
  const aNum = Number(a)
  const useNum = !isNaN(aNum) && !isNaN(bNum) && b !== ''
  const av = useNum ? aNum : String(a)
  const bv = useNum ? bNum : String(b)
  switch (op) {
    case '=':
      return av == bv
    case '!=':
      return av != bv
    case '>':
      return av > bv
    case '<':
      return av < bv
    case '>=':
      return av >= bv
    case '<=':
      return av <= bv
    case 'LIKE':
      const pattern = String(b).replace(/%/g, '.*').replace(/_/g, '.')
      return new RegExp('^' + pattern + '$', 'i').test(String(a))
    case 'NOT LIKE':
      const pattern2 = String(b).replace(/%/g, '.*').replace(/_/g, '.')
      return !new RegExp('^' + pattern2 + '$', 'i').test(String(a))
    default:
      return false
  }
}

function evaluateWhereItem(row: Record<string, unknown>, item: WhereItem): boolean {
  const val = resolveColumnValue(row, item.column)
  switch (item.operator) {
    case 'IS NULL':
      return val === null || val === undefined
    case 'IS NOT NULL':
      return val !== null && val !== undefined
    case 'IN': {
      const list = (item.value ?? '').split(',').map((v) => v.trim())
      return list.some((v) => compareValues(val, v, '='))
    }
    case 'NOT IN': {
      const list = (item.value ?? '').split(',').map((v) => v.trim())
      return !list.some((v) => compareValues(val, v, '='))
    }
    case 'BETWEEN': {
      return compareValues(val, item.value, '>=') && compareValues(val, item.value2, '<=')
    }
    default:
      return compareValues(val, item.value, item.operator)
  }
}

function evaluateWhere(row: Record<string, unknown>, ast: QueryAST): boolean {
  if (ast.where.items.length === 0) return true
  const logic = ast.where.logic
  for (const item of ast.where.items) {
    const res = evaluateWhereItem(row, item)
    if (logic === 'AND' && !res) return false
    if (logic === 'OR' && res) return true
  }
  return logic === 'AND'
}

function getTableRows(tableName: string): Record<string, unknown>[] {
  const data = mockTableData[tableName]
  if (!data) return []
  return data.map((row) => {
    const newRow: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(row)) {
      newRow[tableName + '.' + k] = v
      newRow[k] = v
    }
    return newRow
  })
}

function joinRows(left: Record<string, unknown>, right: Record<string, unknown>): Record<string, unknown> {
  return { ...left, ...right }
}

function evaluateJoinCondition(left: Record<string, unknown>, right: Record<string, unknown>, join: JoinNode): boolean {
  if (!join.on) return true
  const lv = resolveColumnValue(left, join.on.leftColumn) ?? resolveColumnValue(right, join.on.leftColumn)
  const rv = resolveColumnValue(right, join.on.rightColumn) ?? resolveColumnValue(left, join.on.rightColumn)
  return compareValues(lv, rv, join.on.operator)
}

function applyJoins(baseRows: Record<string, unknown>[], joins: JoinNode[]): Record<string, unknown>[] {
  let result = baseRows
  for (const join of joins) {
    const rightRows = getTableRows(join.table)
    const newResult: Record<string, unknown>[] = []
    for (const left of result) {
      let matched = false
      for (const right of rightRows) {
        if (evaluateJoinCondition(left, right, join)) {
          matched = true
          newResult.push(joinRows(left, right))
        }
      }
      if (!matched && (join.joinType === 'LEFT' || join.joinType === 'FULL')) {
        newResult.push({ ...left })
      }
    }
    if (join.joinType === 'RIGHT' || join.joinType === 'FULL') {
      for (const right of rightRows) {
        const hasMatch = result.some((left) => evaluateJoinCondition(left, right, join))
        if (!hasMatch) newResult.push({ ...right })
      }
    }
    result = newResult
  }
  return result
}

function applyAggregate(rows: Record<string, unknown>[], item: SelectItem, groupByCols: string[]): unknown {
  const col = item.expression
  const values = rows.map((r) => resolveColumnValue(r, col))
  switch (item.aggregate) {
    case 'COUNT':
      if (col === '*') return rows.length
      return values.filter((v) => v !== null && v !== undefined).length
    case 'SUM': {
      let sum = 0
      for (const v of values) if (v !== null && v !== undefined) sum += Number(v) || 0
      return sum
    }
    case 'AVG': {
      let sum = 0
      let cnt = 0
      for (const v of values) {
        if (v !== null && v !== undefined) {
          sum += Number(v) || 0
          cnt++
        }
      }
      return cnt === 0 ? null : sum / cnt
    }
    case 'MIN': {
      let min: unknown = undefined
      for (const v of values) {
        if (v !== null && v !== undefined) {
          if (min === undefined || (v as number) < (min as number)) min = v
        }
      }
      return min
    }
    case 'MAX': {
      let max: unknown = undefined
      for (const v of values) {
        if (v !== null && v !== undefined) {
          if (max === undefined || (v as number) > (max as number)) max = v
        }
      }
      return max
    }
    default:
      return values[0]
  }
}

function groupRows(rows: Record<string, unknown>[], groupBy: string[]): Record<string, unknown>[][] {
  if (groupBy.length === 0) return [rows]
  const groups = new Map<string, Record<string, unknown>[]>()
  for (const row of rows) {
    const key = groupBy.map((g) => String(resolveColumnValue(row, g))).join('||')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(row)
  }
  return Array.from(groups.values())
}

function projectRow(rows: Record<string, unknown>[], items: SelectItem[], groupBy: string[]): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  const hasAggregate = items.some((i) => i.aggregate) || groupBy.length > 0
  if (items.length === 0) {
    return { ...rows[0] }
  }
  for (const item of items) {
    const label = item.alias || (item.aggregate ? `${item.aggregate}(${item.expression})` : item.expression)
    if (hasAggregate && item.aggregate) {
      result[label] = applyAggregate(rows, item, groupBy)
    } else if (hasAggregate) {
      result[label] = resolveColumnValue(rows[0], item.expression)
    } else {
      result[label] = resolveColumnValue(rows[0], item.expression)
    }
  }
  return result
}

export function executeMockQuery(ast: QueryAST): QueryResult {
  const start = performance.now()
  try {
    let rows: Record<string, unknown>[] = []
    if (ast.from) {
      rows = getTableRows(ast.from.table)
      rows = applyJoins(rows, ast.joins)
    }
    rows = rows.filter((r) => evaluateWhere(r, ast))
    const groups = groupRows(rows, ast.groupBy.map((g) => g.column))
    let projected: Record<string, unknown>[] = []
    for (const grp of groups) {
      projected.push(projectRow(grp, ast.select.items, ast.groupBy.map((g) => g.column)))
    }
    if (ast.orderBy.length > 0) {
      projected.sort((a, b) => {
        for (const ob of ast.orderBy) {
          const av = resolveColumnValue(a, ob.column)
          const bv = resolveColumnValue(b, ob.column)
          let cmp = 0
          if (av === null || av === undefined) cmp = 1
          else if (bv === null || bv === undefined) cmp = -1
          else if (typeof av === 'number' && typeof bv === 'number') cmp = av - bv
          else cmp = String(av).localeCompare(String(bv))
          if (cmp !== 0) return ob.direction === 'ASC' ? cmp : -cmp
        }
        return 0
      })
    }
    const total = projected.length
    if (ast.limit !== null && ast.limit !== undefined) {
      const startIdx = ast.offset ?? 0
      projected = projected.slice(startIdx, startIdx + ast.limit)
    }
    let columns: string[] = []
    if (ast.select.items.length === 0) {
      columns = projected.length > 0 ? Object.keys(projected[0]).filter((k) => !k.includes('.')) : []
    } else {
      columns = ast.select.items.map((i) => i.alias || (i.aggregate ? `${i.aggregate}(${i.expression})` : i.expression))
    }
    const end = performance.now()
    return {
      columns,
      rows: projected as MockTableRow[],
      rowCount: total,
      executionTime: end - start,
    }
  } catch (e) {
    return {
      columns: [],
      rows: [{ error: (e as Error).message }],
      rowCount: 0,
      executionTime: performance.now() - start,
    }
  }
}

export function exportToCSV(columns: string[], rows: MockTableRow[]): string {
  const escape = (v: unknown): string => {
    if (v === null || v === undefined) return ''
    const s = String(v)
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return '"' + s.replace(/"/g, '""') + '"'
    }
    return s
  }
  const header = columns.map(escape).join(',')
  const body = rows.map((r) => columns.map((c) => escape(r[c])).join(',')).join('\n')
  return header + '\n' + body
}

export function downloadCSV(filename: string, csv: string): void {
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

import { format } from 'sql-formatter'
import type { QueryAST, SelectItem, JoinNode, WhereGroup, WhereItem, OrderByItem, GroupByItem } from '@/models/query/ast'

function quoteIdentifier(identifier: string): string {
  if (identifier.includes('.') || identifier.includes('(') || identifier.includes(' ') || identifier === '*') {
    return identifier
  }
  return `\`${identifier}\``
}

function formatValue(value: string | undefined): string {
  if (value === undefined || value === '') return 'NULL'
  const trimmed = value.trim()
  if (trimmed.toUpperCase() === 'NULL') return 'NULL'
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) return trimmed
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) return trimmed
  if (!isNaN(Number(trimmed)) && trimmed !== '') return trimmed
  if (trimmed.startsWith('(') && trimmed.endsWith(')')) return trimmed
  return `'${trimmed.replace(/'/g, "''")}'`
}

function renderSelectItem(item: SelectItem): string {
  let expr = item.expression.trim()
  if (expr === '*') {
    return item.alias ? `* AS ${quoteIdentifier(item.alias)}` : '*'
  }
  if (item.aggregate) {
    if (expr.toUpperCase() === 'ALL' || expr === '') {
      expr = '*'
    }
    expr = `${item.aggregate}(${expr === '*' ? '*' : quoteIdentifier(expr)})`
  } else {
    expr = quoteIdentifier(expr)
  }
  return item.alias ? `${expr} AS ${quoteIdentifier(item.alias)}` : expr
}

function renderSelect(ast: QueryAST): string {
  const parts: string[] = ['SELECT']
  if (ast.select.distinct) parts.push('DISTINCT')
  if (ast.select.items.length === 0) {
    parts.push('*')
  } else {
    parts.push(ast.select.items.map(renderSelectItem).join(', '))
  }
  return parts.join(' ')
}

function renderFrom(ast: QueryAST): string {
  if (!ast.from) return ''
  let sql = `FROM ${quoteIdentifier(ast.from.table)}`
  if (ast.from.alias) sql += ` AS ${quoteIdentifier(ast.from.alias)}`
  return sql
}

function renderJoin(join: JoinNode): string {
  let sql = `${join.joinType} JOIN ${quoteIdentifier(join.table)}`
  if (join.alias) sql += ` AS ${quoteIdentifier(join.alias)}`
  if (join.on) {
    sql += ` ON ${quoteIdentifier(join.on.leftColumn)} ${join.on.operator} ${quoteIdentifier(join.on.rightColumn)}`
  }
  return sql
}

function renderWhereItem(item: WhereItem): string {
  const col = quoteIdentifier(item.column)
  switch (item.operator) {
    case 'IS NULL':
    case 'IS NOT NULL':
      return `${col} ${item.operator}`
    case 'IN':
    case 'NOT IN': {
      const values = (item.value ?? '')
        .split(',')
        .map((v) => formatValue(v.trim()))
        .join(', ')
      return `${col} ${item.operator} (${values})`
    }
    case 'BETWEEN':
      return `${col} BETWEEN ${formatValue(item.value)} AND ${formatValue(item.value2)}`
    default:
      return `${col} ${item.operator} ${formatValue(item.value)}`
  }
}

function renderWhereGroup(group: WhereGroup, isRoot = false): string {
  if (group.items.length === 0) return ''
  const inner = group.items.map(renderWhereItem).join(` ${group.logic} `)
  return isRoot ? inner : `(${inner})`
}

function renderWhere(ast: QueryAST): string {
  const w = renderWhereGroup(ast.where, true)
  return w ? `WHERE ${w}` : ''
}

function renderGroupBy(items: GroupByItem[]): string {
  if (items.length === 0) return ''
  return `GROUP BY ${items.map((i) => quoteIdentifier(i.column)).join(', ')}`
}

function renderHaving(ast: QueryAST): string {
  const h = renderWhereGroup(ast.having, true)
  return h ? `HAVING ${h}` : ''
}

function renderOrderBy(items: OrderByItem[]): string {
  if (items.length === 0) return ''
  return `ORDER BY ${items.map((i) => `${quoteIdentifier(i.column)} ${i.direction}`).join(', ')}`
}

export function generateSQL(ast: QueryAST): string {
  const clauses: string[] = []
  clauses.push(renderSelect(ast))
  const from = renderFrom(ast)
  if (from) clauses.push(from)
  for (const j of ast.joins) clauses.push(renderJoin(j))
  const where = renderWhere(ast)
  if (where) clauses.push(where)
  const groupBy = renderGroupBy(ast.groupBy)
  if (groupBy) clauses.push(groupBy)
  const having = renderHaving(ast)
  if (having) clauses.push(having)
  const orderBy = renderOrderBy(ast.orderBy)
  if (orderBy) clauses.push(orderBy)
  if (ast.limit !== null && ast.limit !== undefined) clauses.push(`LIMIT ${ast.limit}`)
  if (ast.offset !== null && ast.offset !== undefined) clauses.push(`OFFSET ${ast.offset}`)
  return clauses.join(' ')
}

export function formatSQL(sql: string, dialect = 'sqlite'): string {
  try {
    return format(sql, { language: dialect as never, keywordCase: 'upper', tabWidth: 2 })
  } catch {
    return sql
  }
}

export interface TemplateParam {
  name: string
  label: string
  defaultValue?: string
  type: 'text' | 'number' | 'date'
}

export interface QueryTemplate {
  id: string
  name: string
  description: string
  sqlTemplate: string
  params: TemplateParam[]
}

export function applyTemplateParams(sql: string, params: Record<string, string>): string {
  let result = sql
  for (const [key, value] of Object.entries(params)) {
    const re = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g')
    result = result.replace(re, formatValue(value))
  }
  return result
}

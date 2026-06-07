import type { QueryAST, SelectItem, JoinNode, WhereItem, WhereGroup, OrderByItem, GroupByItem, JoinCondition, FromItem } from '@/models/query/ast'
import { createEmptyQueryAST, generateId, type JoinType, type WhereOperator, type WhereLogic, type OrderDirection } from '@/models/query/ast'

function stripBackticks(s: string): string {
  return s.replace(/`/g, '').replace(/"/g, '')
}

function splitTopLevel(sql: string, delimiter: string): string[] {
  const parts: string[] = []
  let depth = 0
  let inStr = false
  let strChar = ''
  let current = ''
  const upper = sql.toUpperCase()
  const delimUpper = delimiter.toUpperCase()
  let i = 0
  while (i < sql.length) {
    const ch = sql[i]
    if (inStr) {
      current += ch
      if (ch === strChar && sql[i - 1] !== '\\') inStr = false
      i++
      continue
    }
    if (ch === "'" || ch === '"') {
      inStr = true
      strChar = ch
      current += ch
      i++
      continue
    }
    if (ch === '(') {
      depth++
      current += ch
      i++
      continue
    }
    if (ch === ')') {
      depth--
      current += ch
      i++
      continue
    }
    if (depth === 0 && upper.slice(i, i + delimUpper.length) === delimUpper) {
      if (current.trim()) parts.push(current.trim())
      current = ''
      i += delimUpper.length
    } else {
      current += ch
      i++
    }
  }
  if (current.trim()) parts.push(current.trim())
  return parts
}

function findClauseIndex(sql: string, keywords: string[]): number {
  const upper = sql.toUpperCase()
  let depth = 0
  let inStr = false
  let strChar = ''
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i]
    if (inStr) {
      if (ch === strChar && sql[i - 1] !== '\\') inStr = false
      continue
    }
    if (ch === "'" || ch === '"') {
      inStr = true
      strChar = ch
      continue
    }
    if (ch === '(') {
      depth++
      continue
    }
    if (ch === ')') {
      depth--
      continue
    }
    if (depth === 0) {
      for (const kw of keywords) {
        if (upper.slice(i, i + kw.length) === kw) {
          const before = i === 0 ? ' ' : sql[i - 1]
          const after = i + kw.length >= sql.length ? ' ' : sql[i + kw.length]
          if (/[\s;(]/.test(before) && /[\s,)]/.test(after)) {
            return i
          }
        }
      }
    }
  }
  return -1
}

function extractClause(sql: string, keywords: string[]): { clause: string; remaining: string } | null {
  const idx = findClauseIndex(sql, keywords)
  if (idx === -1) return null
  const kw = keywords.find((k) => sql.toUpperCase().slice(idx, idx + k.length) === k)!
  const afterKw = sql.slice(idx + kw.length)
  const endKeywords = ['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET', 'JOIN', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'CROSS JOIN']
  let endIdx = sql.length
  const upper = afterKw.toUpperCase()
  for (const ekw of endKeywords) {
    const innerIdx = findClauseIndex(afterKw, [ekw])
    if (innerIdx !== -1 && (idx + kw.length + innerIdx) < endIdx) {
      endIdx = idx + kw.length + innerIdx
    }
  }
  const clause = sql.slice(idx + kw.length, endIdx).trim()
  const remaining = (sql.slice(0, idx) + sql.slice(endIdx)).trim()
  return { clause, remaining }
}

function parseSelect(ast: QueryAST, clause: string): void {
  let remaining = clause
  if (remaining.toUpperCase().startsWith('DISTINCT')) {
    ast.select.distinct = true
    remaining = remaining.slice(8).trim()
  }
  const items = splitTopLevel(remaining, ',')
  ast.select.items = items.map((item) => {
    let expr = item.trim()
    let alias: string | undefined
    const asMatch = expr.match(/^(.*?)\s+AS\s+([\w`"]+)$/i)
    if (asMatch) {
      expr = asMatch[1].trim()
      alias = stripBackticks(asMatch[2])
    } else {
      const spaceMatch = expr.match(/^(.*\S)\s+([\w`"]+)$/)
      if (spaceMatch && !spaceMatch[1].includes(' ') && spaceMatch[1].includes('.')) {
        // alias with simple col.table form
      } else if (spaceMatch && !spaceMatch[1].includes('(') && !spaceMatch[1].includes(',') && spaceMatch[1].trim().split(/\s+/).length <= 2) {
        expr = spaceMatch[1].trim()
        alias = stripBackticks(spaceMatch[2])
      }
    }
    let aggregate: SelectItem['aggregate'] = null
    const aggMatch = expr.match(/^(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*(.*?)\s*\)$/i)
    if (aggMatch) {
      aggregate = aggMatch[1].toUpperCase() as SelectItem['aggregate']
      expr = aggMatch[2].trim() === '*' ? '*' : stripBackticks(aggMatch[2])
    } else {
      expr = stripBackticks(expr)
    }
    return {
      id: generateId(),
      expression: expr,
      alias,
      aggregate,
    }
  })
}

function parseFrom(ast: QueryAST, clause: string): void {
  const items = splitTopLevel(clause, ',')
  if (items.length === 0) return
  const first = items[0].trim()
  const parts = first.split(/\s+/)
  const fromItem: FromItem = { table: stripBackticks(parts[0]) }
  if (parts.length >= 2) {
    fromItem.alias = stripBackticks(parts[parts.length - 1])
    if (parts.length >= 3 && parts[parts.length - 2].toUpperCase() === 'AS') {
      // okay
    } else if (parts.length === 2) {
      fromItem.alias = stripBackticks(parts[1])
    }
    if (fromItem.alias === fromItem.table) fromItem.alias = undefined
  }
  ast.from = fromItem
}

function parseJoins(ast: QueryAST, sql: string): string {
  const joinTypes: { type: JoinType; kw: string }[] = [
    { type: 'INNER', kw: 'INNER JOIN' },
    { type: 'LEFT', kw: 'LEFT JOIN' },
    { type: 'RIGHT', kw: 'RIGHT JOIN' },
    { type: 'FULL', kw: 'FULL JOIN' },
    { type: 'CROSS', kw: 'CROSS JOIN' },
    { type: 'INNER', kw: 'JOIN' },
  ]
  let result = sql
  let found = true
  while (found) {
    found = false
    for (const jt of joinTypes) {
      const idx = findClauseIndex(result, [jt.kw])
      if (idx !== -1) {
        found = true
        const after = result.slice(idx + jt.kw.length)
        const endIdx = findNextTopLevelKeyword(after)
        const joinClause = after.slice(0, endIdx).trim()
        result = (result.slice(0, idx) + after.slice(endIdx)).trim()
        ast.joins.push(parseJoin(joinClause, jt.type))
        break
      }
    }
  }
  return result
}

function findNextTopLevelKeyword(sql: string): number {
  const kws = ['WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'CROSS JOIN', 'JOIN']
  let min = sql.length
  for (const kw of kws) {
    const idx = findClauseIndex(sql, [kw])
    if (idx !== -1 && idx < min) min = idx
  }
  return min
}

function parseJoin(clause: string, joinType: JoinType): JoinNode {
  const node: JoinNode = {
    id: generateId(),
    joinType,
    table: '',
    alias: undefined,
    on: null,
  }
  const onIdx = clause.search(/\bON\b/i)
  let tablePart = clause
  let onPart = ''
  if (onIdx !== -1) {
    tablePart = clause.slice(0, onIdx).trim()
    onPart = clause.slice(onIdx + 2).trim()
  }
  const parts = tablePart.split(/\s+/)
  node.table = stripBackticks(parts[0])
  if (parts.length >= 2) {
    node.alias = stripBackticks(parts[parts.length - 1])
    if (node.alias === node.table) node.alias = undefined
  }
  if (onPart) {
    const m = onPart.match(/([\w`.]+)\s*(=|!=|>|<|>=|<=)\s*([\w`.]+)/)
    if (m) {
      const cond: JoinCondition = {
        leftColumn: stripBackticks(m[1]),
        operator: m[2] as JoinCondition['operator'],
        rightColumn: stripBackticks(m[3]),
      }
      node.on = cond
    }
  }
  return node
}

function parseWhereGroup(clause: string, logic: WhereLogic = 'AND'): WhereGroup {
  const items = splitTopLevel(clause, ' ' + logic + ' ')
  const whereItems: WhereItem[] = []
  for (const item of items) {
    const wi = parseWhereItem(item.trim())
    if (wi) whereItems.push(wi)
  }
  if (whereItems.length === 0) {
    // try OR
    const orItems = splitTopLevel(clause, ' OR ')
    if (orItems.length > 1) {
      return parseWhereGroup(clause, 'OR')
    }
  }
  return {
    id: generateId(),
    logic,
    items: whereItems,
  }
}

function parseWhereItem(item: string): WhereItem | null {
  const trimmed = item.trim()
  const nullMatch = trimmed.match(/^([\w`.]+)\s+(IS\s+NULL|IS\s+NOT\s+NULL)$/i)
  if (nullMatch) {
    return {
      id: generateId(),
      column: stripBackticks(nullMatch[1]),
      operator: nullMatch[2].toUpperCase().replace(/\s+/g, ' ') as WhereOperator,
    }
  }
  const betweenMatch = trimmed.match(/^([\w`.]+)\s+BETWEEN\s+(.+?)\s+AND\s+(.+?)$/i)
  if (betweenMatch) {
    return {
      id: generateId(),
      column: stripBackticks(betweenMatch[1]),
      operator: 'BETWEEN',
      value: stripQuotes(betweenMatch[2].trim()),
      value2: stripQuotes(betweenMatch[3].trim()),
    }
  }
  const inMatch = trimmed.match(/^([\w`.]+)\s+(NOT\s+IN|IN)\s*\((.+)\)$/i)
  if (inMatch) {
    return {
      id: generateId(),
      column: stripBackticks(inMatch[1]),
      operator: inMatch[2].toUpperCase().replace(/\s+/g, ' ') as WhereOperator,
      value: inMatch[3]
        .split(',')
        .map((v) => stripQuotes(v.trim()))
        .join(', '),
    }
  }
  const likeMatch = trimmed.match(/^([\w`.]+)\s+(NOT\s+LIKE|LIKE)\s+(.+)$/i)
  if (likeMatch) {
    return {
      id: generateId(),
      column: stripBackticks(likeMatch[1]),
      operator: likeMatch[2].toUpperCase().replace(/\s+/g, ' ') as WhereOperator,
      value: stripQuotes(likeMatch[3].trim()),
    }
  }
  const opMatch = trimmed.match(/^([\w`.]+)\s*(=|!=|>=|<=|>|<)\s*(.+)$/)
  if (opMatch) {
    return {
      id: generateId(),
      column: stripBackticks(opMatch[1]),
      operator: opMatch[2] as WhereOperator,
      value: stripQuotes(opMatch[3].trim()),
    }
  }
  return null
}

function stripQuotes(s: string): string {
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    return s.slice(1, -1)
  }
  return s
}

function parseGroupBy(ast: QueryAST, clause: string): void {
  const cols = clause.split(',').map((c) => c.trim())
  ast.groupBy = cols
    .filter((c) => c)
    .map((c) => ({
      id: generateId(),
      column: stripBackticks(c),
    }))
}

function parseOrderBy(ast: QueryAST, clause: string): void {
  const items = clause.split(',').map((c) => c.trim())
  ast.orderBy = items
    .filter((c) => c)
    .map((c) => {
      const m = c.match(/^([\w`".]+)\s*(ASC|DESC)?$/i)
      if (m) {
        return {
          id: generateId(),
          column: stripBackticks(m[1]),
          direction: (m[2]?.toUpperCase() ?? 'ASC') as OrderDirection,
        }
      }
      return { id: generateId(), column: stripBackticks(c), direction: 'ASC' as OrderDirection }
    })
}

export function parseSQLToAST(sql: string): { ast: QueryAST; errors: string[] } {
  const ast = createEmptyQueryAST()
  const errors: string[] = []
  let working = sql.trim().replace(/;$/, '')
  try {
    const selectRes = extractClause(working, ['SELECT'])
    if (selectRes) {
      parseSelect(ast, selectRes.clause)
      working = selectRes.remaining
    }
    working = parseJoins(ast, working)
    const fromRes = extractClause(working, ['FROM'])
    if (fromRes) {
      parseFrom(ast, fromRes.clause)
      working = fromRes.remaining
    }
    working = parseJoins(ast, working)
    const whereRes = extractClause(working, ['WHERE'])
    if (whereRes) {
      ast.where = parseWhereGroup(whereRes.clause)
      working = whereRes.remaining
    }
    const groupRes = extractClause(working, ['GROUP BY'])
    if (groupRes) {
      parseGroupBy(ast, groupRes.clause)
      working = groupRes.remaining
    }
    const havingRes = extractClause(working, ['HAVING'])
    if (havingRes) {
      ast.having = parseWhereGroup(havingRes.clause)
      working = havingRes.remaining
    }
    const orderRes = extractClause(working, ['ORDER BY'])
    if (orderRes) {
      parseOrderBy(ast, orderRes.clause)
      working = orderRes.remaining
    }
    const limitRes = extractClause(working, ['LIMIT'])
    if (limitRes) {
      const n = parseInt(limitRes.clause, 10)
      if (!isNaN(n)) ast.limit = n
      working = limitRes.remaining
    }
    const offsetRes = extractClause(working, ['OFFSET'])
    if (offsetRes) {
      const n = parseInt(offsetRes.clause, 10)
      if (!isNaN(n)) ast.offset = n
    }
  } catch (e) {
    errors.push((e as Error).message)
  }
  return { ast, errors }
}

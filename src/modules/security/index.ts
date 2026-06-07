export const DANGEROUS_KEYWORDS = [
  'DROP',
  'DELETE',
  'UPDATE',
  'INSERT',
  'ALTER',
  'CREATE',
  'TRUNCATE',
  'REPLACE',
  'RENAME',
  'GRANT',
  'REVOKE',
] as const

export interface SecurityCheckResult {
  safe: boolean
  dangerousKeywords: string[]
  message?: string
}

export function checkDangerousSQL(sql: string): SecurityCheckResult {
  const upper = sql.toUpperCase().trim()
  const found: string[] = []
  for (const kw of DANGEROUS_KEYWORDS) {
    const re = new RegExp(`(^|[\\s;(])${kw}([\\s(]|$)`)
    if (re.test(upper)) {
      found.push(kw)
    }
  }
  if (found.length > 0) {
    return {
      safe: false,
      dangerousKeywords: found,
      message: `检测到危险语句关键字: ${found.join(', ')}。这些操作可能修改或删除数据。`,
    }
  }
  return { safe: true, dangerousKeywords: [] }
}

export function isReadOnly(sql: string): boolean {
  const upper = sql.toUpperCase().trim()
  return upper.startsWith('SELECT') || upper.startsWith('WITH') || upper.startsWith('PRAGMA') || upper.startsWith('EXPLAIN')
}

export function validateSQLSyntax(sql: string): { valid: boolean; error?: string } {
  if (!sql.trim()) {
    return { valid: false, error: 'SQL 语句不能为空' }
  }
  const trimmed = sql.trim()
  const openParens = (trimmed.match(/\(/g) || []).length
  const closeParens = (trimmed.match(/\)/g) || []).length
  if (openParens !== closeParens) {
    return { valid: false, error: `括号不匹配: 左括号 ${openParens} 个, 右括号 ${closeParens} 个` }
  }
  const quotes = (trimmed.match(/'/g) || []).length
  if (quotes % 2 !== 0) {
    return { valid: false, error: '引号不匹配' }
  }
  return { valid: true }
}

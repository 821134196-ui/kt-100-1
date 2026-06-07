export interface ColumnSchema {
  name: string
  type: string
  isPrimaryKey: boolean
  isNullable: boolean
  isForeignKey: boolean
  defaultValue?: string
  comment?: string
}

export interface ForeignKey {
  columnName: string
  refTableName: string
  refColumnName: string
}

export interface TableSchema {
  name: string
  comment?: string
  columns: ColumnSchema[]
  foreignKeys: ForeignKey[]
}

export interface DatabaseSchema {
  name: string
  tables: TableSchema[]
}

export type ColumnTypeCategory =
  | 'integer'
  | 'text'
  | 'real'
  | 'blob'
  | 'datetime'
  | 'boolean'
  | 'other'

export function getColumnTypeCategory(type: string): ColumnTypeCategory {
  const t = type.toLowerCase()
  if (t.includes('int')) return 'integer'
  if (t.includes('char') || t.includes('text') || t.includes('clob')) return 'text'
  if (t.includes('real') || t.includes('float') || t.includes('double') || t.includes('decimal') || t.includes('numeric')) return 'real'
  if (t.includes('blob') || t.includes('binary')) return 'blob'
  if (t.includes('date') || t.includes('time')) return 'datetime'
  if (t.includes('bool')) return 'boolean'
  return 'other'
}

export type JoinType = 'INNER' | 'LEFT' | 'RIGHT' | 'FULL' | 'CROSS'

export interface SelectItem {
  id: string
  expression: string
  alias?: string
  aggregate?: 'COUNT' | 'SUM' | 'AVG' | 'MIN' | 'MAX' | null
}

export interface FromItem {
  table: string
  alias?: string
}

export interface JoinCondition {
  leftColumn: string
  operator: '=' | '!=' | '>' | '<' | '>=' | '<='
  rightColumn: string
}

export interface JoinNode {
  id: string
  joinType: JoinType
  table: string
  alias?: string
  on: JoinCondition | null
}

export type WhereOperator =
  | '='
  | '!='
  | '>'
  | '<'
  | '>='
  | '<='
  | 'LIKE'
  | 'NOT LIKE'
  | 'IN'
  | 'NOT IN'
  | 'IS NULL'
  | 'IS NOT NULL'
  | 'BETWEEN'

export type WhereLogic = 'AND' | 'OR'

export interface WhereItem {
  id: string
  column: string
  operator: WhereOperator
  value?: string
  value2?: string
}

export interface WhereGroup {
  id: string
  logic: WhereLogic
  items: WhereItem[]
}

export interface GroupByItem {
  id: string
  column: string
}

export type OrderDirection = 'ASC' | 'DESC'

export interface OrderByItem {
  id: string
  column: string
  direction: OrderDirection
}

export interface QueryAST {
  select: {
    distinct: boolean
    items: SelectItem[]
  }
  from: FromItem | null
  joins: JoinNode[]
  where: WhereGroup
  groupBy: GroupByItem[]
  having: WhereGroup
  orderBy: OrderByItem[]
  limit: number | null
  offset: number | null
}

export function createEmptyQueryAST(): QueryAST {
  return {
    select: {
      distinct: false,
      items: [],
    },
    from: null,
    joins: [],
    where: {
      id: 'root-where',
      logic: 'AND',
      items: [],
    },
    groupBy: [],
    having: {
      id: 'root-having',
      logic: 'AND',
      items: [],
    },
    orderBy: [],
    limit: null,
    offset: null,
  }
}

export function generateId(): string {
  return Math.random().toString(36).slice(2, 10)
}

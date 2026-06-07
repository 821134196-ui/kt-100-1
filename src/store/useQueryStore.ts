import { create } from 'zustand'
import type {
  QueryAST,
  SelectItem,
  JoinNode,
  WhereItem,
  GroupByItem,
  OrderByItem,
  WhereGroup,
} from '@/models/query/ast'
import {
  createEmptyQueryAST,
  generateId,
} from '@/models/query/ast'
import { generateSQL } from '@/modules/sqlGenerator'
import { parseSQLToAST } from '@/modules/sqlParser'
import { mockDatabaseSchema } from '@/models/schema/mockData'
import type { DatabaseSchema, TableSchema } from '@/models/schema/types'
import { executeMockQuery, type QueryResult } from '@/modules/engine/mockEngine'
import { checkDangerousSQL, validateSQLSyntax, type SecurityCheckResult } from '@/modules/security'

export type BuilderTab = 'select' | 'from' | 'join' | 'where' | 'groupBy' | 'orderBy' | 'limit'

export interface QueryState {
  ast: QueryAST
  sql: string
  schema: DatabaseSchema
  result: QueryResult | null
  isExecuting: boolean
  executionError: string | null
  activeBuilderTab: BuilderTab
  readOnlyMode: boolean
  showDangerModal: boolean
  lastSecurityCheck: SecurityCheckResult | null
  parserErrors: string[]
  sqlSource: 'builder' | 'editor'

  setActiveBuilderTab: (tab: BuilderTab) => void
  toggleReadOnlyMode: () => void

  setFromTable: (tableName: string, alias?: string) => void
  addSelectItem: (item?: Partial<SelectItem>) => void
  updateSelectItem: (id: string, patch: Partial<SelectItem>) => void
  removeSelectItem: (id: string) => void
  toggleDistinct: () => void

  addJoin: (join?: Partial<JoinNode>) => void
  updateJoin: (id: string, patch: Partial<JoinNode>) => void
  removeJoin: (id: string) => void

  addWhereItem: (item?: Partial<WhereItem>) => void
  updateWhereItem: (id: string, patch: Partial<WhereItem>) => void
  removeWhereItem: (id: string) => void
  setWhereLogic: (logic: WhereGroup['logic']) => void

  addGroupBy: (item?: Partial<GroupByItem>) => void
  updateGroupBy: (id: string, patch: Partial<GroupByItem>) => void
  removeGroupBy: (id: string) => void

  addOrderBy: (item?: Partial<OrderByItem>) => void
  updateOrderBy: (id: string, patch: Partial<OrderByItem>) => void
  removeOrderBy: (id: string) => void

  setLimit: (limit: number | null) => void
  setOffset: (offset: number | null) => void

  setSQL: (sql: string, syncAST?: boolean) => void
  syncASTFromSQL: () => void
  syncSQLFromAST: () => void
  formatSQL: () => void

  executeQuery: (force?: boolean) => void
  clearResult: () => void
  dismissDangerModal: () => void

  resetQuery: () => void
  loadTableQuick: (table: TableSchema) => void
}

export const useQueryStore = create<QueryState>((set, get) => ({
  ast: createEmptyQueryAST(),
  sql: 'SELECT *\nFROM users\nLIMIT 100',
  schema: mockDatabaseSchema,
  result: null,
  isExecuting: false,
  executionError: null,
  activeBuilderTab: 'select',
  readOnlyMode: true,
  showDangerModal: false,
  lastSecurityCheck: null,
  parserErrors: [],
  sqlSource: 'editor',

  setActiveBuilderTab: (tab) => set({ activeBuilderTab: tab }),
  toggleReadOnlyMode: () => set({ readOnlyMode: !get().readOnlyMode }),

  setFromTable: (tableName, alias) => {
    set((s) => ({ ast: { ...s.ast, from: { table: tableName, alias } } }))
    get().syncSQLFromAST()
  },

  addSelectItem: (item) => {
    const newItem: SelectItem = {
      id: generateId(),
      expression: item?.expression ?? '',
      alias: item?.alias,
      aggregate: item?.aggregate ?? null,
    }
    set((s) => ({ ast: { ...s.ast, select: { ...s.ast.select, items: [...s.ast.select.items, newItem] } } }))
    get().syncSQLFromAST()
  },
  updateSelectItem: (id, patch) => {
    set((s) => ({
      ast: {
        ...s.ast,
        select: {
          ...s.ast.select,
          items: s.ast.select.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
        },
      },
    }))
    get().syncSQLFromAST()
  },
  removeSelectItem: (id) => {
    set((s) => ({
      ast: { ...s.ast, select: { ...s.ast.select, items: s.ast.select.items.filter((it) => it.id !== id) } },
    }))
    get().syncSQLFromAST()
  },
  toggleDistinct: () => {
    set((s) => ({ ast: { ...s.ast, select: { ...s.ast.select, distinct: !s.ast.select.distinct } } }))
    get().syncSQLFromAST()
  },

  addJoin: (join) => {
    const newJoin: JoinNode = {
      id: generateId(),
      joinType: join?.joinType ?? 'INNER',
      table: join?.table ?? '',
      alias: join?.alias,
      on: join?.on ?? null,
    }
    set((s) => ({ ast: { ...s.ast, joins: [...s.ast.joins, newJoin] } }))
    get().syncSQLFromAST()
  },
  updateJoin: (id, patch) => {
    set((s) => ({
      ast: { ...s.ast, joins: s.ast.joins.map((j) => (j.id === id ? { ...j, ...patch } : j)) },
    }))
    get().syncSQLFromAST()
  },
  removeJoin: (id) => {
    set((s) => ({ ast: { ...s.ast, joins: s.ast.joins.filter((j) => j.id !== id) } }))
    get().syncSQLFromAST()
  },

  addWhereItem: (item) => {
    const newItem: WhereItem = {
      id: generateId(),
      column: item?.column ?? '',
      operator: item?.operator ?? '=',
      value: item?.value ?? '',
      value2: item?.value2,
    }
    set((s) => ({
      ast: { ...s.ast, where: { ...s.ast.where, items: [...s.ast.where.items, newItem] } },
    }))
    get().syncSQLFromAST()
  },
  updateWhereItem: (id, patch) => {
    set((s) => ({
      ast: {
        ...s.ast,
        where: {
          ...s.ast.where,
          items: s.ast.where.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
        },
      },
    }))
    get().syncSQLFromAST()
  },
  removeWhereItem: (id) => {
    set((s) => ({
      ast: { ...s.ast, where: { ...s.ast.where, items: s.ast.where.items.filter((it) => it.id !== id) } },
    }))
    get().syncSQLFromAST()
  },
  setWhereLogic: (logic) => {
    set((s) => ({ ast: { ...s.ast, where: { ...s.ast.where, logic } } }))
    get().syncSQLFromAST()
  },

  addGroupBy: (item) => {
    const newItem: GroupByItem = { id: generateId(), column: item?.column ?? '' }
    set((s) => ({ ast: { ...s.ast, groupBy: [...s.ast.groupBy, newItem] } }))
    get().syncSQLFromAST()
  },
  updateGroupBy: (id, patch) => {
    set((s) => ({
      ast: { ...s.ast, groupBy: s.ast.groupBy.map((g) => (g.id === id ? { ...g, ...patch } : g)) },
    }))
    get().syncSQLFromAST()
  },
  removeGroupBy: (id) => {
    set((s) => ({ ast: { ...s.ast, groupBy: s.ast.groupBy.filter((g) => g.id !== id) } }))
    get().syncSQLFromAST()
  },

  addOrderBy: (item) => {
    const newItem: OrderByItem = {
      id: generateId(),
      column: item?.column ?? '',
      direction: item?.direction ?? 'ASC',
    }
    set((s) => ({ ast: { ...s.ast, orderBy: [...s.ast.orderBy, newItem] } }))
    get().syncSQLFromAST()
  },
  updateOrderBy: (id, patch) => {
    set((s) => ({
      ast: { ...s.ast, orderBy: s.ast.orderBy.map((o) => (o.id === id ? { ...o, ...patch } : o)) },
    }))
    get().syncSQLFromAST()
  },
  removeOrderBy: (id) => {
    set((s) => ({ ast: { ...s.ast, orderBy: s.ast.orderBy.filter((o) => o.id !== id) } }))
    get().syncSQLFromAST()
  },

  setLimit: (limit) => {
    set((s) => ({ ast: { ...s.ast, limit } }))
    get().syncSQLFromAST()
  },
  setOffset: (offset) => {
    set((s) => ({ ast: { ...s.ast, offset } }))
    get().syncSQLFromAST()
  },

  setSQL: (sql, syncAST = false) => {
    set({ sql, sqlSource: 'editor' })
    if (syncAST) {
      get().syncASTFromSQL()
    }
  },
  syncASTFromSQL: () => {
    const { sql } = get()
    const { ast, errors } = parseSQLToAST(sql)
    set({ ast, parserErrors: errors })
  },
  syncSQLFromAST: () => {
    const { ast, sqlSource } = get()
    if (sqlSource === 'builder') {
      set({ sql: generateSQL(ast), parserErrors: [] })
    } else {
      set({ sql: generateSQL(ast), parserErrors: [], sqlSource: 'builder' })
    }
  },
  formatSQL: () => {
    // format handled in UI using formatSQL util, just sync
    const sql = get().sql
    set({ sql })
  },

  executeQuery: (force = false) => {
    const { sql, readOnlyMode, ast } = get()
    const syntax = validateSQLSyntax(sql)
    if (!syntax.valid) {
      set({ executionError: syntax.error ?? '语法错误', result: null })
      return
    }
    const security = checkDangerousSQL(sql)
    set({ lastSecurityCheck: security })
    if (!security.safe && !force) {
      set({ showDangerModal: true })
      return
    }
    if (readOnlyMode && !sql.trim().toUpperCase().startsWith('SELECT') && !sql.trim().toUpperCase().startsWith('WITH')) {
      set({ executionError: '只读模式下仅允许执行 SELECT 查询' })
      return
    }
    set({ isExecuting: true, executionError: null, showDangerModal: false })
    try {
      let queryAst = ast
      if (get().sqlSource === 'editor') {
        const parsed = parseSQLToAST(sql)
        queryAst = parsed.ast
      }
      const result = executeMockQuery(queryAst)
      set({ result, isExecuting: false })
    } catch (e) {
      set({ executionError: (e as Error).message, isExecuting: false, result: null })
    }
  },
  clearResult: () => set({ result: null, executionError: null }),
  dismissDangerModal: () => set({ showDangerModal: false }),

  resetQuery: () => {
    set({
      ast: createEmptyQueryAST(),
      sql: '',
      result: null,
      executionError: null,
      parserErrors: [],
      sqlSource: 'builder',
    })
  },
  loadTableQuick: (table) => {
    const newAst = createEmptyQueryAST()
    newAst.from = { table: table.name }
    newAst.select.items = table.columns.map((c) => ({
      id: generateId(),
      expression: c.name,
      aggregate: null,
    }))
    newAst.limit = 100
    set({ ast: newAst, sqlSource: 'builder' })
    get().syncSQLFromAST()
  },
}))

import { useState } from 'react'
import { ChevronRight, ChevronDown, Table2, Key, Link2, Hash, Type, Clock, CircleDot } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'
import type { TableSchema, ColumnSchema } from '@/models/schema/types'
import { getColumnTypeCategory } from '@/models/schema/types'

const typeColorMap: Record<string, string> = {
  integer: 'text-orange-400 bg-orange-400/10',
  text: 'text-emerald-400 bg-emerald-400/10',
  real: 'text-sky-400 bg-sky-400/10',
  blob: 'text-fuchsia-400 bg-fuchsia-400/10',
  datetime: 'text-amber-400 bg-amber-400/10',
  boolean: 'text-rose-400 bg-rose-400/10',
  other: 'text-slate-400 bg-slate-400/10',
}

function TypeBadge({ type }: { type: string }) {
  const category = getColumnTypeCategory(type)
  const cls = typeColorMap[category] ?? typeColorMap.other
  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono ${cls}`}>
      <Hash className="w-3 h-3" />
      {type}
    </span>
  )
}

function ColumnRow({ column, table }: { column: ColumnSchema; table: TableSchema }) {
  const addSelectItem = useQueryStore((s) => s.addSelectItem)
  const handleClick = () => {
    addSelectItem({ expression: `${table.name}.${column.name}` })
  }
  return (
    <div
      onClick={handleClick}
      className="group flex items-center gap-2 py-1 px-2 ml-4 hover:bg-slate-700/50 cursor-pointer rounded transition-colors"
    >
      {column.isPrimaryKey ? (
        <Key className="w-3 h-3 text-amber-400 shrink-0" />
      ) : column.isForeignKey ? (
        <Link2 className="w-3 h-3 text-sky-400 shrink-0" />
      ) : (
        <CircleDot className="w-3 h-3 text-slate-500 shrink-0" />
      )}
      <span className="text-sm text-slate-200 font-mono flex-1 truncate">{column.name}</span>
      <TypeBadge type={column.type} />
      {!column.isNullable && !column.isPrimaryKey && (
        <span className="text-[9px] text-rose-400 font-mono">NOT NULL</span>
      )}
    </div>
  )
}

function TableNode({ table }: { table: TableSchema }) {
  const [expanded, setExpanded] = useState(true)
  const loadTableQuick = useQueryStore((s) => s.loadTableQuick)
  const setFromTable = useQueryStore((s) => s.setFromTable)
  return (
    <div className="mb-1">
      <div className="flex items-center gap-1.5 py-1.5 px-2 hover:bg-slate-700/50 rounded transition-colors group">
        <button
          onClick={() => setExpanded(!expanded)}
          className="p-0.5 hover:bg-slate-600/50 rounded"
        >
          {expanded ? (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-400" />
          )}
        </button>
        <Table2 className="w-4 h-4 text-emerald-400" />
        <span
          className="font-mono text-sm text-slate-100 cursor-pointer hover:text-emerald-400 transition-colors"
          onClick={() => setFromTable(table.name)}
          title="设为 FROM 表"
        >
          {table.name}
        </span>
        <button
          onClick={() => loadTableQuick(table)}
          className="ml-auto text-[10px] text-slate-400 hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-all px-1.5 py-0.5 rounded border border-slate-600 hover:border-emerald-500"
          title="快速查询"
        >
          SELECT *
        </button>
      </div>
      {expanded && (
        <div className="mt-0.5">
          {table.columns.map((col) => (
            <ColumnRow key={col.name} column={col} table={table} />
          ))}
        </div>
      )}
    </div>
  )
}

export function SchemaTree() {
  const schema = useQueryStore((s) => s.schema)
  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-slate-700/50 flex items-center gap-2">
        <Clock className="w-4 h-4 text-slate-400" />
        <span className="text-sm font-semibold text-slate-200">Schema</span>
        <span className="ml-auto text-xs text-slate-500 font-mono">{schema.name}</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        <div className="text-xs text-slate-500 uppercase tracking-wider px-2 py-1">
          {schema.tables.length} tables
        </div>
        {schema.tables.map((table) => (
          <TableNode key={table.name} table={table} />
        ))}
      </div>
    </div>
  )
}

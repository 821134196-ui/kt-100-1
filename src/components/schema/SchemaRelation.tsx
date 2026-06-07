import { useMemo } from 'react'
import { useQueryStore } from '@/store/useQueryStore'
import type { TableSchema } from '@/models/schema/types'

interface TablePosition {
  x: number
  y: number
}

export function SchemaRelation() {
  const schema = useQueryStore((s) => s.schema)

  const positions = useMemo<Record<string, TablePosition>>(() => {
    const result: Record<string, TablePosition> = {}
    const cols = 3
    schema.tables.forEach((t, i) => {
      result[t.name] = {
        x: 20 + (i % cols) * 220,
        y: 20 + Math.floor(i / cols) * 180,
      }
    })
    return result
  }, [schema.tables])

  const relations = useMemo(() => {
    const rels: { from: string; to: string; col: string; refCol: string; fromTable: TableSchema; toTable: TableSchema }[] = []
    for (const table of schema.tables) {
      for (const fk of table.foreignKeys) {
        const refTable = schema.tables.find((t) => t.name === fk.refTableName)
        if (refTable) {
          rels.push({
            from: table.name,
            to: fk.refTableName,
            col: fk.columnName,
            refCol: fk.refColumnName,
            fromTable: table,
            toTable: refTable,
          })
        }
      }
    }
    return rels
  }, [schema])

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-slate-700/50 flex items-center gap-2">
        <span className="text-sm font-semibold text-slate-200">关系图</span>
      </div>
      <div className="flex-1 overflow-auto p-4 bg-slate-950/50">
        <svg width="720" height="500" className="min-w-full">
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
            </marker>
          </defs>
          {relations.map((r, i) => {
            const from = positions[r.from]
            const to = positions[r.to]
            if (!from || !to) return null
            const x1 = from.x + 180
            const y1 = from.y + 60
            const x2 = to.x
            const y2 = to.y + 60
            const mx = (x1 + x2) / 2
            return (
              <g key={i}>
                <path
                  d={`M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`}
                  stroke="#475569"
                  strokeWidth="1.5"
                  fill="none"
                  markerEnd="url(#arrow)"
                />
                <text
                  x={mx}
                  y={(y1 + y2) / 2 - 4}
                  fill="#64748b"
                  fontSize="9"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {r.col} → {r.refCol}
                </text>
              </g>
            )
          })}
          {schema.tables.map((table) => {
            const pos = positions[table.name]
            if (!pos) return null
            return (
              <g key={table.name} transform={`translate(${pos.x}, ${pos.y})`}>
                <rect
                  x="0"
                  y="0"
                  width="180"
                  height={30 + table.columns.length * 18}
                  rx="6"
                  fill="#1e293b"
                  stroke="#334155"
                  strokeWidth="1"
                />
                <rect x="0" y="0" width="180" height="26" rx="6" fill="#0f172a" />
                <text
                  x="10"
                  y="18"
                  fill="#10b981"
                  fontSize="12"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {table.name}
                </text>
                {table.columns.map((col, ci) => (
                  <g key={col.name} transform={`translate(10, ${32 + ci * 18})`}>
                    <text
                      x="0"
                      y="0"
                      fill={col.isPrimaryKey ? '#f59e0b' : col.isForeignKey ? '#38bdf8' : '#e2e8f0'}
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {col.isPrimaryKey && '🔑 '}
                      {col.isForeignKey && '🔗 '}
                      {col.name}
                    </text>
                    <text x="110" y="0" fill="#64748b" fontSize="9" fontFamily="monospace">
                      {col.type}
                    </text>
                  </g>
                ))}
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

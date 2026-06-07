import { Plus, Trash2, ArrowUpDown } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'
import type { OrderDirection } from '@/models/query/ast'

export function OrderByPanel() {
  const ast = useQueryStore((s) => s.ast)
  const schema = useQueryStore((s) => s.schema)
  const addOrderBy = useQueryStore((s) => s.addOrderBy)
  const updateOrderBy = useQueryStore((s) => s.updateOrderBy)
  const removeOrderBy = useQueryStore((s) => s.removeOrderBy)

  const allColumns: string[] = []
  for (const t of schema.tables) {
    for (const c of t.columns) {
      allColumns.push(`${t.name}.${c.name}`)
      allColumns.push(c.name)
    }
  }

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-400">
          ORDER BY 对查询结果进行排序
        </span>
        <button
          onClick={() => addOrderBy()}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
          添加排序
        </button>
      </div>

      {ast.orderBy.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-slate-500 border border-dashed border-slate-700 rounded">
          <ArrowUpDown className="w-8 h-8 mb-2" />
          <p className="text-sm">暂未配置 ORDER BY</p>
          <p className="text-xs text-slate-600">结果顺序将不保证</p>
        </div>
      ) : (
        <div className="space-y-2">
          {ast.orderBy.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-2 p-2 bg-slate-800/50 rounded border border-slate-700/50">
              <span className="text-xs text-slate-500 font-mono w-5">{idx + 1}</span>
              <input
                list={`ob-col-${item.id}`}
                value={item.column}
                onChange={(e) => updateOrderBy(item.id, { column: e.target.value })}
                placeholder="排序列名"
                className="flex-1 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
              <datalist id={`ob-col-${item.id}`}>
                {allColumns.map((c) => <option key={c} value={c} />)}
              </datalist>
              <div className="flex bg-slate-900 rounded border border-slate-700 overflow-hidden">
                {(['ASC', 'DESC'] as OrderDirection[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => updateOrderBy(item.id, { direction: d })}
                    className={`px-3 py-1 text-sm font-mono transition-colors ${
                      item.direction === d
                        ? d === 'ASC' ? 'bg-sky-600 text-white' : 'bg-amber-600 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <button
                onClick={() => removeOrderBy(item.id)}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

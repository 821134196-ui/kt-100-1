import { Plus, Trash2, Layers } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'

export function GroupByPanel() {
  const ast = useQueryStore((s) => s.ast)
  const schema = useQueryStore((s) => s.schema)
  const addGroupBy = useQueryStore((s) => s.addGroupBy)
  const updateGroupBy = useQueryStore((s) => s.updateGroupBy)
  const removeGroupBy = useQueryStore((s) => s.removeGroupBy)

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
          GROUP BY 对聚合函数（如 COUNT、SUM）的结果进行分组
        </span>
        <button
          onClick={() => addGroupBy()}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
          添加分组
        </button>
      </div>

      {ast.groupBy.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-slate-500 border border-dashed border-slate-700 rounded">
          <Layers className="w-8 h-8 mb-2" />
          <p className="text-sm">暂未配置 GROUP BY</p>
        </div>
      ) : (
        <div className="space-y-2">
          {ast.groupBy.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-2 p-2 bg-slate-800/50 rounded border border-slate-700/50">
              <span className="text-xs text-slate-500 font-mono w-5">{idx + 1}</span>
              <input
                list={`gb-col-${item.id}`}
                value={item.column}
                onChange={(e) => updateGroupBy(item.id, { column: e.target.value })}
                placeholder="分组列名"
                className="flex-1 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
              <datalist id={`gb-col-${item.id}`}>
                {allColumns.map((c) => <option key={c} value={c} />)}
              </datalist>
              <button
                onClick={() => removeGroupBy(item.id)}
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

import { Plus, Trash2, Columns3 } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'

const aggregates = [null, 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX'] as const

export function SelectPanel() {
  const ast = useQueryStore((s) => s.ast)
  const schema = useQueryStore((s) => s.schema)
  const addSelectItem = useQueryStore((s) => s.addSelectItem)
  const updateSelectItem = useQueryStore((s) => s.updateSelectItem)
  const removeSelectItem = useQueryStore((s) => s.removeSelectItem)
  const toggleDistinct = useQueryStore((s) => s.toggleDistinct)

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
        <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={ast.select.distinct}
            onChange={toggleDistinct}
            className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-emerald-500 focus:ring-emerald-500"
          />
          DISTINCT
        </label>
        <button
          onClick={() => addSelectItem()}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
          添加字段
        </button>
      </div>

      {ast.select.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-slate-500 border border-dashed border-slate-700 rounded">
          <Columns3 className="w-8 h-8 mb-2" />
          <p className="text-sm">点击「添加字段」或从左侧 Schema 树点击列名</p>
          <p className="text-xs text-slate-600">留空将生成 SELECT *</p>
        </div>
      ) : (
        <div className="space-y-2">
          {ast.select.items.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-2 p-2 bg-slate-800/50 rounded border border-slate-700/50">
              <span className="text-xs text-slate-500 font-mono w-5">{idx + 1}</span>
              <select
                value={item.aggregate ?? ''}
                onChange={(e) =>
                  updateSelectItem(item.id, {
                    aggregate: (e.target.value || null) as typeof item.aggregate,
                  })
                }
                className="px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
              >
                <option value="">(无)</option>
                {aggregates.filter(Boolean).map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
              <input
                list={`col-list-${item.id}`}
                value={item.expression}
                onChange={(e) => updateSelectItem(item.id, { expression: e.target.value })}
                placeholder="列名或表达式"
                className="flex-1 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
              <datalist id={`col-list-${item.id}`}>
                {allColumns.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <span className="text-slate-500 text-sm">AS</span>
              <input
                value={item.alias ?? ''}
                onChange={(e) => updateSelectItem(item.id, { alias: e.target.value || undefined })}
                placeholder="别名"
                className="w-28 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={() => removeSelectItem(item.id)}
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

import { Plus, Trash2, Filter } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'
import type { WhereOperator, WhereLogic } from '@/models/query/ast'

const operators: WhereOperator[] = [
  '=', '!=', '>', '<', '>=', '<=',
  'LIKE', 'NOT LIKE', 'IN', 'NOT IN',
  'IS NULL', 'IS NOT NULL', 'BETWEEN',
]

const noValueOps: WhereOperator[] = ['IS NULL', 'IS NOT NULL']
const twoValueOps: WhereOperator[] = ['BETWEEN']

export function WherePanel() {
  const ast = useQueryStore((s) => s.ast)
  const schema = useQueryStore((s) => s.schema)
  const addWhereItem = useQueryStore((s) => s.addWhereItem)
  const updateWhereItem = useQueryStore((s) => s.updateWhereItem)
  const removeWhereItem = useQueryStore((s) => s.removeWhereItem)
  const setWhereLogic = useQueryStore((s) => s.setWhereLogic)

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
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <span>条件逻辑:</span>
          <div className="flex bg-slate-900 rounded border border-slate-700 overflow-hidden">
            {(['AND', 'OR'] as WhereLogic[]).map((l) => (
              <button
                key={l}
                onClick={() => setWhereLogic(l)}
                className={`px-3 py-1 text-sm font-mono transition-colors ${
                  ast.where.logic === l
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={() => addWhereItem()}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
          添加条件
        </button>
      </div>

      {ast.where.items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-slate-500 border border-dashed border-slate-700 rounded">
          <Filter className="w-8 h-8 mb-2" />
          <p className="text-sm">暂未配置 WHERE 条件</p>
          <p className="text-xs text-slate-600">所有行将被返回</p>
        </div>
      ) : (
        <div className="space-y-2">
          {ast.where.items.map((item, idx) => (
            <div key={item.id} className="flex items-center gap-2 p-2 bg-slate-800/50 rounded border border-slate-700/50">
              {idx > 0 && (
                <span className="text-xs text-amber-400 font-mono font-bold w-10 text-center">
                  {ast.where.logic}
                </span>
              )}
              {idx === 0 && <span className="w-10" />}
              <input
                list={`wcol-${item.id}`}
                value={item.column}
                onChange={(e) => updateWhereItem(item.id, { column: e.target.value })}
                placeholder="列名"
                className="flex-1 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
              <datalist id={`wcol-${item.id}`}>
                {allColumns.map((c) => <option key={c} value={c} />)}
              </datalist>
              <select
                value={item.operator}
                onChange={(e) => updateWhereItem(item.id, { operator: e.target.value as WhereOperator })}
                className="px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
              >
                {operators.map((op) => <option key={op} value={op}>{op}</option>)}
              </select>
              {!noValueOps.includes(item.operator) && (
                <input
                  value={item.value ?? ''}
                  onChange={(e) => updateWhereItem(item.id, { value: e.target.value })}
                  placeholder={item.operator === 'IN' || item.operator === 'NOT IN' ? 'a, b, c' : '值'}
                  className="flex-1 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                />
              )}
              {twoValueOps.includes(item.operator) && (
                <>
                  <span className="text-xs text-slate-500">AND</span>
                  <input
                    value={item.value2 ?? ''}
                    onChange={(e) => updateWhereItem(item.id, { value2: e.target.value })}
                    placeholder="上限值"
                    className="flex-1 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                  />
                </>
              )}
              <button
                onClick={() => removeWhereItem(item.id)}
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

import { Plus, Trash2, GitMerge } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'
import type { JoinType } from '@/models/query/ast'

const joinTypes: JoinType[] = ['INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS']
const operators = ['=', '!=', '>', '<', '>=', '<='] as const

export function JoinPanel() {
  const ast = useQueryStore((s) => s.ast)
  const schema = useQueryStore((s) => s.schema)
  const addJoin = useQueryStore((s) => s.addJoin)
  const updateJoin = useQueryStore((s) => s.updateJoin)
  const removeJoin = useQueryStore((s) => s.removeJoin)
  const setFromTable = useQueryStore((s) => s.setFromTable)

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
        <div className="flex items-center gap-2 flex-1">
          <span className="text-sm text-slate-400 font-semibold">FROM</span>
          <select
            value={ast.from?.table ?? ''}
            onChange={(e) => setFromTable(e.target.value)}
            className="px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500 min-w-[150px]"
          >
            <option value="">选择表...</option>
            {schema.tables.map((t) => (
              <option key={t.name} value={t.name}>{t.name}</option>
            ))}
          </select>
          {ast.from && (
            <>
              <span className="text-slate-500 text-sm">AS</span>
              <input
                value={ast.from.alias ?? ''}
                onChange={(e) => setFromTable(ast.from!.table, e.target.value || undefined)}
                placeholder="别名"
                className="w-24 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
              />
            </>
          )}
        </div>
        <button
          onClick={() => addJoin()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-500 text-white rounded transition-colors"
        >
          <Plus className="w-4 h-4" />
          添加 JOIN
        </button>
      </div>

      {ast.joins.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-slate-500 border border-dashed border-slate-700 rounded">
          <GitMerge className="w-8 h-8 mb-2" />
          <p className="text-sm">暂未配置 JOIN，点击上方按钮添加</p>
        </div>
      ) : (
        <div className="space-y-2">
          {ast.joins.map((join) => (
            <div key={join.id} className="p-3 bg-slate-800/50 rounded border border-slate-700/50 space-y-2">
              <div className="flex items-center gap-2">
                <select
                  value={join.joinType}
                  onChange={(e) => updateJoin(join.id, { joinType: e.target.value as JoinType })}
                  className="px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
                >
                  {joinTypes.map((jt) => (
                    <option key={jt} value={jt}>{jt} JOIN</option>
                  ))}
                </select>
                <select
                  value={join.table}
                  onChange={(e) => updateJoin(join.id, { table: e.target.value })}
                  className="px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500 min-w-[150px]"
                >
                  <option value="">选择表...</option>
                  {schema.tables.map((t) => (
                    <option key={t.name} value={t.name}>{t.name}</option>
                  ))}
                </select>
                <span className="text-slate-500 text-sm">AS</span>
                <input
                  value={join.alias ?? ''}
                  onChange={(e) => updateJoin(join.id, { alias: e.target.value || undefined })}
                  placeholder="别名"
                  className="w-24 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={() => removeJoin(join.id)}
                  className="ml-auto p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {join.joinType !== 'CROSS' && (
                <div className="flex items-center gap-2 pl-2">
                  <span className="text-xs text-slate-500">ON</span>
                  <input
                    list={`jleft-${join.id}`}
                    value={join.on?.leftColumn ?? ''}
                    onChange={(e) =>
                      updateJoin(join.id, {
                        on: {
                          leftColumn: e.target.value,
                          operator: join.on?.operator ?? '=',
                          rightColumn: join.on?.rightColumn ?? '',
                        },
                      })
                    }
                    placeholder="左表列"
                    className="flex-1 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                  />
                  <datalist id={`jleft-${join.id}`}>
                    {allColumns.map((c) => <option key={c} value={c} />)}
                  </datalist>
                  <select
                    value={join.on?.operator ?? '='}
                    onChange={(e) =>
                      updateJoin(join.id, {
                        on: {
                          leftColumn: join.on?.leftColumn ?? '',
                          operator: e.target.value as typeof operators[number],
                          rightColumn: join.on?.rightColumn ?? '',
                        },
                      })
                    }
                    className="px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
                  >
                    {operators.map((op) => <option key={op} value={op}>{op}</option>)}
                  </select>
                  <input
                    list={`jright-${join.id}`}
                    value={join.on?.rightColumn ?? ''}
                    onChange={(e) =>
                      updateJoin(join.id, {
                        on: {
                          leftColumn: join.on?.leftColumn ?? '',
                          operator: join.on?.operator ?? '=',
                          rightColumn: e.target.value,
                        },
                      })
                    }
                    placeholder="右表列"
                    className="flex-1 px-2 py-1 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                  />
                  <datalist id={`jright-${join.id}`}>
                    {allColumns.map((c) => <option key={c} value={c} />)}
                  </datalist>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

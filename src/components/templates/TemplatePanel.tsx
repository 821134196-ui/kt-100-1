import { useState } from 'react'
import { BookOpen, X, ChevronRight, Loader2 } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'
import { queryTemplates } from './templates'
import { applyTemplateParams, type QueryTemplate } from '@/modules/sqlGenerator'
import { parseSQLToAST } from '@/modules/sqlParser'

export function TemplatePanel() {
  const setSQL = useQueryStore((s) => s.setSQL)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [paramValues, setParamValues] = useState<Record<string, string>>({})
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const handleApply = (template: QueryTemplate) => {
    setLoadingId(template.id)
    const params: Record<string, string> = {}
    for (const p of template.params) {
      params[p.name] = paramValues[`${template.id}-${p.name}`] ?? p.defaultValue ?? ''
    }
    const sql = applyTemplateParams(template.sqlTemplate, params)
    const { ast } = parseSQLToAST(sql)
    setTimeout(() => {
      setSQL(sql, false)
      useQueryStore.setState({ ast, sqlSource: 'editor' })
      setLoadingId(null)
      setExpandedId(null)
    }, 200)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-slate-700/50 flex items-center gap-2">
        <BookOpen className="w-4 h-4 text-slate-400" />
        <span className="text-sm font-semibold text-slate-200">查询模板</span>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
        {queryTemplates.map((tpl) => {
          const expanded = expandedId === tpl.id
          const loading = loadingId === tpl.id
          return (
            <div
              key={tpl.id}
              className="rounded border border-slate-700/50 bg-slate-800/30 overflow-hidden"
            >
              <button
                onClick={() => setExpandedId(expanded ? null : tpl.id)}
                className="w-full flex items-center gap-2 p-2 hover:bg-slate-700/30 transition-colors text-left"
              >
                <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${expanded ? 'rotate-90' : ''}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-slate-200 font-medium truncate">{tpl.name}</div>
                  <div className="text-xs text-slate-500 truncate">{tpl.description}</div>
                </div>
              </button>
              {expanded && (
                <div className="border-t border-slate-700/50 p-3 space-y-3">
                  {tpl.params.map((p) => (
                    <div key={p.name}>
                      <label className="block text-xs text-slate-400 mb-1">{p.label}</label>
                      <input
                        type={p.type === 'number' ? 'number' : 'text'}
                        value={paramValues[`${tpl.id}-${p.name}`] ?? p.defaultValue ?? ''}
                        onChange={(e) =>
                          setParamValues((prev) => ({
                            ...prev,
                            [`${tpl.id}-${p.name}`]: e.target.value,
                          }))
                        }
                        className="w-full px-2 py-1.5 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  ))}
                  <div className="pt-2">
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">SQL 预览</div>
                    <pre className="text-xs text-slate-400 font-mono bg-slate-900/60 p-2 rounded overflow-x-auto leading-relaxed">
                      {tpl.sqlTemplate}
                    </pre>
                  </div>
                  <button
                    onClick={() => handleApply(tpl)}
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white rounded transition-colors"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    应用模板
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

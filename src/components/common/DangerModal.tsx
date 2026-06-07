import { AlertTriangle, X, ShieldAlert } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'

export function DangerModal() {
  const show = useQueryStore((s) => s.showDangerModal)
  const check = useQueryStore((s) => s.lastSecurityCheck)
  const dismiss = useQueryStore((s) => s.dismissDangerModal)
  const executeQuery = useQueryStore((s) => s.executeQuery)

  if (!show) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-lg border border-amber-500/30 bg-slate-900 shadow-2xl shadow-amber-500/10 overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex items-center gap-3 px-4 py-3 bg-amber-500/10 border-b border-amber-500/20">
          <div className="flex items-center justify-center w-9 h-9 rounded-full bg-amber-500/20">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-amber-300">检测到危险语句</h3>
            <p className="text-xs text-amber-400/70">以下操作可能修改或删除数据</p>
          </div>
          <button
            onClick={dismiss}
            className="p-1 text-slate-500 hover:text-slate-200 rounded hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-start gap-2 text-sm text-slate-300">
            <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
            <p>{check?.message ?? '该 SQL 语句包含可能修改或删除数据的关键字。'}</p>
          </div>

          {check && check.dangerousKeywords.length > 0 && (
            <div>
              <div className="text-xs text-slate-500 mb-1.5">检测到的关键字：</div>
              <div className="flex flex-wrap gap-1.5">
                {check.dangerousKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 text-xs font-mono bg-rose-500/15 text-rose-400 rounded border border-rose-500/30"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rounded border border-slate-700 bg-slate-950/60 p-3">
            <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">待执行 SQL</div>
            <pre className="text-xs text-slate-400 font-mono whitespace-pre-wrap break-words leading-relaxed max-h-32 overflow-auto">
              {useQueryStore.getState().sql}
            </pre>
          </div>

          <p className="text-xs text-slate-500">
            请确认你了解此操作的后果，数据修改后可能无法恢复。
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 px-4 py-3 border-t border-slate-800 bg-slate-900/60">
          <button
            onClick={dismiss}
            className="px-3 py-1.5 text-sm text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors"
          >
            取消
          </button>
          <button
            onClick={() => {
              executeQuery(true)
            }}
            className="px-3 py-1.5 text-sm text-white bg-rose-600 hover:bg-rose-500 rounded transition-colors font-medium"
          >
            仍然执行
          </button>
        </div>
      </div>
    </div>
  )
}

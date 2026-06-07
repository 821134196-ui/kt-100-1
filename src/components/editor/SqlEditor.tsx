import { useMemo } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { sql as sqlLang } from '@codemirror/lang-sql'
import { Wand2, Play, RotateCcw, CheckCircle2, AlertCircle, AlertTriangle } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'
import { formatSQL } from '@/modules/sqlGenerator'
import { validateSQLSyntax, checkDangerousSQL } from '@/modules/security'

export function SqlEditor() {
  const sql = useQueryStore((s) => s.sql)
  const setSQL = useQueryStore((s) => s.setSQL)
  const syncASTFromSQL = useQueryStore((s) => s.syncASTFromSQL)
  const executeQuery = useQueryStore((s) => s.executeQuery)
  const isExecuting = useQueryStore((s) => s.isExecuting)
  const parserErrors = useQueryStore((s) => s.parserErrors)
  const sqlSource = useQueryStore((s) => s.sqlSource)

  const diagnostics = useMemo(() => {
    const syntax = validateSQLSyntax(sql)
    const security = checkDangerousSQL(sql)
    return { syntax, security }
  }, [sql])

  const handleFormat = () => {
    setSQL(formatSQL(sql))
  }

  const handleSync = () => {
    syncASTFromSQL()
  }

  return (
    <div className="flex flex-col h-full bg-slate-950">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-800">
        <span className="text-sm font-semibold text-slate-200">SQL</span>
        <span className={`text-[10px] px-1.5 py-0.5 rounded ${
          sqlSource === 'builder' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-sky-500/20 text-sky-400'
        }`}>
          {sqlSource === 'builder' ? '构建器生成' : '手动编辑'}
        </span>

        <div className="ml-auto flex items-center gap-2">
          {diagnostics.syntax.valid ? (
            <span className="flex items-center gap-1 text-xs text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              语法 OK
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs text-rose-400" title={diagnostics.syntax.error}>
              <AlertCircle className="w-3.5 h-3.5" />
              {diagnostics.syntax.error}
            </span>
          )}
          {!diagnostics.security.safe && (
            <span className="flex items-center gap-1 text-xs text-amber-400" title={diagnostics.security.message}>
              <AlertTriangle className="w-3.5 h-3.5" />
              危险: {diagnostics.security.dangerousKeywords.join(', ')}
            </span>
          )}
          {parserErrors.length > 0 && (
            <span className="text-xs text-amber-400">
              解析警告: {parserErrors.length}
            </span>
          )}

          <div className="h-5 w-px bg-slate-700 mx-1" />

          <button
            onClick={handleFormat}
            className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors"
            title="格式化 SQL"
          >
            <Wand2 className="w-3.5 h-3.5" />
            格式化
          </button>
          <button
            onClick={handleSync}
            className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors"
            title="解析 SQL 到可视化构建器"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            同步
          </button>
          <button
            onClick={() => executeQuery()}
            disabled={isExecuting || !diagnostics.syntax.valid}
            className="flex items-center gap-1 px-3 py-1 text-xs text-white bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:text-slate-500 rounded transition-colors font-medium"
          >
            <Play className="w-3.5 h-3.5" />
            {isExecuting ? '执行中...' : '执行'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <CodeMirror
          value={sql}
          height="100%"
          extensions={[sqlLang()]}
          onChange={(v) => setSQL(v)}
          theme="dark"
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            foldGutter: true,
            highlightActiveLine: true,
          }}
          className="h-full text-sm"
        />
      </div>
    </div>
  )
}

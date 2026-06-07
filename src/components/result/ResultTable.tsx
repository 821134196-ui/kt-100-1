import { useState, useMemo } from 'react'
import { Download, Table2, AlertCircle, Loader2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'
import { exportToCSV, downloadCSV } from '@/modules/engine/mockEngine'

const PAGE_SIZE = 20

export function ResultTable() {
  const result = useQueryStore((s) => s.result)
  const isExecuting = useQueryStore((s) => s.isExecuting)
  const executionError = useQueryStore((s) => s.executionError)
  const clearResult = useQueryStore((s) => s.clearResult)
  const sql = useQueryStore((s) => s.sql)

  const [page, setPage] = useState(1)

  const totalPages = useMemo(() => {
    if (!result) return 0
    return Math.max(1, Math.ceil(result.rows.length / PAGE_SIZE))
  }, [result])

  const pagedRows = useMemo(() => {
    if (!result) return []
    const start = (page - 1) * PAGE_SIZE
    return result.rows.slice(start, start + PAGE_SIZE)
  }, [result, page])

  const handleExport = () => {
    if (!result) return
    const csv = exportToCSV(result.columns, result.rows)
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
    downloadCSV(`query-result-${ts}.csv`, csv)
  }

  if (isExecuting) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin mb-2 text-emerald-400" />
        <p className="text-sm">正在执行查询...</p>
      </div>
    )
  }

  if (executionError) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-4">
        <AlertCircle className="w-8 h-8 text-rose-400 mb-2" />
        <p className="text-sm font-semibold text-rose-400">执行错误</p>
        <p className="text-xs text-slate-500 mt-1 max-w-md text-center font-mono">{executionError}</p>
      </div>
    )
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-500">
        <Table2 className="w-10 h-10 mb-2 text-slate-600" />
        <p className="text-sm">点击「执行」按钮查看查询结果</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-slate-900">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-700/50">
        <Table2 className="w-4 h-4 text-slate-400" />
        <span className="text-sm font-semibold text-slate-200">查询结果</span>
        <span className="text-xs text-slate-500 font-mono">
          {result.rowCount} 行 · {result.columns.length} 列 · {result.executionTime.toFixed(1)}ms
        </span>

        <button
          onClick={clearResult}
          className="ml-auto p-1 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded transition-colors"
          title="清空结果"
        >
          <X className="w-4 h-4" />
        </button>
        <button
          onClick={handleExport}
          disabled={result.rows.length === 0}
          className="flex items-center gap-1 px-2.5 py-1 text-xs text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 disabled:opacity-50 rounded transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          导出 CSV
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm border-collapse">
          <thead className="sticky top-0 bg-slate-800 z-10">
            <tr>
              <th className="px-3 py-2 text-left text-xs text-slate-400 font-mono border-b border-slate-700 w-12">
                #
              </th>
              {result.columns.map((col) => (
                <th
                  key={col}
                  className="px-3 py-2 text-left text-xs text-slate-300 font-mono border-b border-slate-700 whitespace-nowrap"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagedRows.length === 0 ? (
              <tr>
                <td
                  colSpan={result.columns.length + 1}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  查询返回空结果
                </td>
              </tr>
            ) : (
              pagedRows.map((row, ri) => (
                <tr
                  key={ri}
                  className={`${ri % 2 === 0 ? 'bg-slate-900' : 'bg-slate-900/50'} hover:bg-slate-800/50 transition-colors`}
                >
                  <td className="px-3 py-1.5 text-xs text-slate-500 font-mono border-b border-slate-800/50">
                    {(page - 1) * PAGE_SIZE + ri + 1}
                  </td>
                  {result.columns.map((col) => {
                    const val = row[col]
                    let display: string
                    if (val === null || val === undefined) display = 'NULL'
                    else display = String(val)
                    return (
                      <td
                        key={col}
                        className={`px-3 py-1.5 text-xs font-mono border-b border-slate-800/50 whitespace-nowrap ${
                          val === null || val === undefined ? 'text-slate-600 italic' : 'text-slate-200'
                        }`}
                      >
                        {display}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {result.rows.length > PAGE_SIZE && (
        <div className="flex items-center justify-end gap-1 px-3 py-2 border-t border-slate-700/50">
          <span className="text-xs text-slate-500 mr-2">
            第 {page} / {totalPages} 页
          </span>
          <button
            onClick={() => setPage(1)}
            disabled={page === 1}
            className="p-1 text-slate-400 hover:text-white disabled:text-slate-600 disabled:cursor-not-allowed rounded hover:bg-slate-800 transition-colors"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-1 text-slate-400 hover:text-white disabled:text-slate-600 disabled:cursor-not-allowed rounded hover:bg-slate-800 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-1 text-slate-400 hover:text-white disabled:text-slate-600 disabled:cursor-not-allowed rounded hover:bg-slate-800 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setPage(totalPages)}
            disabled={page === totalPages}
            className="p-1 text-slate-400 hover:text-white disabled:text-slate-600 disabled:cursor-not-allowed rounded hover:bg-slate-800 transition-colors"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}

import { ListEnd } from 'lucide-react'
import { useQueryStore } from '@/store/useQueryStore'

export function LimitPanel() {
  const ast = useQueryStore((s) => s.ast)
  const setLimit = useQueryStore((s) => s.setLimit)
  const setOffset = useQueryStore((s) => s.setOffset)

  return (
    <div className="flex flex-col gap-3 p-3">
      <div className="flex items-center gap-3">
        <ListEnd className="w-5 h-5 text-slate-400" />
        <span className="text-sm text-slate-400">限制返回行数（LIMIT / OFFSET）</span>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-md">
        <div>
          <label className="block text-xs text-slate-500 mb-1">LIMIT</label>
          <input
            type="number"
            value={ast.limit ?? ''}
            onChange={(e) => {
              const v = e.target.value
              setLimit(v === '' ? null : parseInt(v, 10))
            }}
            placeholder="返回行数"
            min="0"
            className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
          />
          <p className="text-xs text-slate-600 mt-1">限制返回的最大行数</p>
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">OFFSET</label>
          <input
            type="number"
            value={ast.offset ?? ''}
            onChange={(e) => {
              const v = e.target.value
              setOffset(v === '' ? null : parseInt(v, 10))
            }}
            placeholder="跳过行数"
            min="0"
            className="w-full px-3 py-2 text-sm bg-slate-900 border border-slate-700 rounded text-slate-100 font-mono focus:outline-none focus:border-emerald-500"
          />
          <p className="text-xs text-slate-600 mt-1">跳过的起始行数</p>
        </div>
      </div>

      <div className="text-xs text-slate-500 bg-slate-800/50 rounded p-3 border border-slate-700/50">
        <p className="font-semibold text-slate-400 mb-1">提示</p>
        <p>使用 LIMIT 可以避免返回过多数据导致性能问题。通常建议在开发和测试时设置 LIMIT 100。</p>
      </div>
    </div>
  )
}

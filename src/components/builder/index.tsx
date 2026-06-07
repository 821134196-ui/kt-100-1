import { Columns3, GitMerge, Filter, Layers, ArrowUpDown, ListEnd, Table } from 'lucide-react'
import { useQueryStore, type BuilderTab } from '@/store/useQueryStore'
import { SelectPanel } from './SelectPanel'
import { JoinPanel } from './JoinPanel'
import { WherePanel } from './WherePanel'
import { GroupByPanel } from './GroupByPanel'
import { OrderByPanel } from './OrderByPanel'
import { LimitPanel } from './LimitPanel'

const tabs: { key: BuilderTab; label: string; icon: typeof Columns3 }[] = [
  { key: 'select', label: 'SELECT', icon: Columns3 },
  { key: 'from', label: 'FROM/JOIN', icon: GitMerge },
  { key: 'where', label: 'WHERE', icon: Filter },
  { key: 'groupBy', label: 'GROUP BY', icon: Layers },
  { key: 'orderBy', label: 'ORDER BY', icon: ArrowUpDown },
  { key: 'limit', label: 'LIMIT', icon: ListEnd },
]

export function QueryBuilder() {
  const activeTab = useQueryStore((s) => s.activeBuilderTab)
  const setActiveBuilderTab = useQueryStore((s) => s.setActiveBuilderTab)
  const ast = useQueryStore((s) => s.ast)

  const badgeCount: Record<BuilderTab, number> = {
    select: ast.select.items.length,
    from: ast.joins.length + (ast.from ? 1 : 0),
    join: ast.joins.length,
    where: ast.where.items.length,
    groupBy: ast.groupBy.length,
    orderBy: ast.orderBy.length,
    limit: ast.limit ? 1 : 0,
  }

  return (
    <div className="flex flex-col h-full bg-slate-900 border-b border-slate-700/50">
      <div className="flex items-center gap-0.5 px-2 pt-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const active = activeTab === tab.key
          const count = badgeCount[tab.key]
          return (
            <button
              key={tab.key}
              onClick={() => setActiveBuilderTab(tab.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-t text-sm font-medium transition-colors whitespace-nowrap border-b-2 ${
                active
                  ? 'bg-slate-800 text-emerald-400 border-emerald-500'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {count > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-4 px-1 text-[10px] font-mono rounded-full bg-emerald-500/20 text-emerald-400">
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'select' && <SelectPanel />}
        {activeTab === 'from' && <JoinPanel />}
        {activeTab === 'where' && <WherePanel />}
        {activeTab === 'groupBy' && <GroupByPanel />}
        {activeTab === 'orderBy' && <OrderByPanel />}
        {activeTab === 'limit' && <LimitPanel />}
      </div>
    </div>
  )
}

export { Table }

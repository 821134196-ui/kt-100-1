import { useState } from 'react'
import { Database, Shield, ShieldOff, RefreshCw, Eye, EyeOff, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Network } from 'lucide-react'
import { SchemaTree, SchemaRelation } from './components/schema'
import { QueryBuilder } from './components/builder'
import { SqlEditor } from './components/editor'
import { ResultTable } from './components/result'
import { TemplatePanel } from './components/templates/TemplatePanel'
import { DangerModal } from './components/common/DangerModal'
import { useQueryStore } from './store/useQueryStore'

export default function App() {
  const readOnlyMode = useQueryStore((s) => s.readOnlyMode)
  const toggleReadOnlyMode = useQueryStore((s) => s.toggleReadOnlyMode)
  const resetQuery = useQueryStore((s) => s.resetQuery)

  const [leftOpen, setLeftOpen] = useState(true)
  const [rightOpen, setRightOpen] = useState(true)
  const [leftTab, setLeftTab] = useState<'schema' | 'relation'>('schema')
  const [resultCollapsed, setResultCollapsed] = useState(false)

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      <header className="flex items-center gap-3 px-4 py-2 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded bg-emerald-500/20">
            <Database className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-100 leading-none">SQL Visual Builder</h1>
            <p className="text-[10px] text-slate-500 leading-none mt-0.5">可视化 SQL 查询构建器</p>
          </div>
        </div>

        <div className="mx-2 h-6 w-px bg-slate-700" />

        <div className="flex items-center gap-1">
          <button
            onClick={() => setLeftOpen(!leftOpen)}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
            title={leftOpen ? '隐藏左侧面板' : '显示左侧面板'}
          >
            {leftOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setRightOpen(!rightOpen)}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
            title={rightOpen ? '隐藏右侧面板' : '显示右侧面板'}
          >
            {rightOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
          </button>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={resetQuery}
            className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            重置
          </button>

          <button
            onClick={toggleReadOnlyMode}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded transition-colors ${
              readOnlyMode
                ? 'text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 hover:bg-emerald-500/25'
                : 'text-amber-300 bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25'
            }`}
            title={readOnlyMode ? '只读模式：仅允许 SELECT 查询' : '读写模式：允许所有操作'}
          >
            {readOnlyMode ? <Shield className="w-3.5 h-3.5" /> : <ShieldOff className="w-3.5 h-3.5" />}
            {readOnlyMode ? '只读' : '读写'}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden min-h-0">
        {leftOpen && (
          <aside className="w-64 border-r border-slate-800 bg-slate-900/50 flex flex-col shrink-0">
            <div className="flex border-b border-slate-800">
              <button
                onClick={() => setLeftTab('schema')}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs transition-colors ${
                  leftTab === 'schema'
                    ? 'text-emerald-400 border-b-2 border-emerald-500 bg-slate-800/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                Schema
              </button>
              <button
                onClick={() => setLeftTab('relation')}
                className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs transition-colors ${
                  leftTab === 'relation'
                    ? 'text-emerald-400 border-b-2 border-emerald-500 bg-slate-800/50'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                关系图
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-hidden">
              {leftTab === 'schema' && <SchemaTree />}
              {leftTab === 'relation' && <SchemaRelation />}
            </div>
          </aside>
        )}

        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <div className="h-[38%] min-h-[220px] border-b border-slate-800 flex flex-col overflow-hidden">
            <QueryBuilder />
          </div>

          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className={`${resultCollapsed ? 'h-[38px]' : 'h-[42%]'} min-h-[100px] border-b border-slate-800 flex flex-col overflow-hidden transition-all`}>
              <SqlEditor />
            </div>

            <div className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
              {!resultCollapsed && <ResultTable />}
              <button
                onClick={() => setResultCollapsed(!resultCollapsed)}
                className="absolute top-1 right-1 z-20 p-1 text-slate-400 hover:text-white bg-slate-900/80 border border-slate-700 rounded hover:bg-slate-800 transition-colors"
                title={resultCollapsed ? '展开结果' : '折叠结果'}
              >
                {resultCollapsed ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </main>

        {rightOpen && (
          <aside className="w-64 border-l border-slate-800 bg-slate-900/50 flex flex-col shrink-0">
            <TemplatePanel />
          </aside>
        )}
      </div>

      <DangerModal />
    </div>
  )
}

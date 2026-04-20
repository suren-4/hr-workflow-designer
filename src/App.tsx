import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WorkflowCanvas } from './components/WorkflowCanvas';
import { Sidebar } from './components/sidebar/Sidebar';
import { PropertyPanel } from './components/forms/PropertyPanel';
import { SandboxPanel } from './components/sandbox/SandboxPanel';
import { TemplateGallery } from './components/TemplateGallery';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { ShortcutsPanel } from './components/ShortcutsPanel';
import { useWorkflowStore } from './store/workflowStore';
import { Network, Bell, HelpCircle, ChevronDown, BarChart2, Keyboard } from 'lucide-react';

function App() {
  const showSandbox      = useWorkflowStore((s) => s.showSandbox);
  const nodes            = useWorkflowStore((s) => s.nodes);
  const edges            = useWorkflowStore((s) => s.edges);

  // Modal visibility state
  const [showTemplates,  setShowTemplates]  = useState(false);
  const [showAnalytics,  setShowAnalytics]  = useState(false);
  const [showShortcuts,  setShowShortcuts]  = useState(false);

  const openTemplates  = useCallback(() => setShowTemplates(true),  []);
  const openAnalytics  = useCallback(() => setShowAnalytics(true),  []);
  const openShortcuts  = useCallback(() => setShowShortcuts(true),  []);

  useEffect(() => {
    document.title = 'HR Workflow Designer · Tredence';
  }, []);

  // Global `?` shortcut → shortcuts panel
  // Ctrl+Shift+A → analytics
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        setShowShortcuts((v) => !v);
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'A') {
        e.preventDefault();
        setShowAnalytics((v) => !v);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // Show template gallery on first load if canvas is empty
  useEffect(() => {
    const timer = setTimeout(() => {
      if (nodes.length === 0) setShowTemplates(true);
    }, 600);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col h-screen w-full bg-canvas overflow-hidden font-sans antialiased">

      {/* ── Top Navigation Bar ── */}
      <header className="h-13 bg-white/90 backdrop-blur-md border-b border-border flex items-center justify-between px-5 z-30 shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          {/* Logo mark */}
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-purple flex items-center justify-center shadow-glow-brand">
              <Network className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white animate-pulse-ring-green" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[13px] font-black text-text-main tracking-tight leading-none">
                HR Workflow Designer
              </h1>
              <span className="badge badge-blue">Beta</span>
            </div>
            <p className="text-[10px] text-text-light mt-0.5 leading-none font-medium">Tredence Analytics · Visual Process Builder</p>
          </div>
        </div>

        {/* Center — workflow breadcrumb */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-border rounded-xl text-xs text-text-muted">
          <span className="text-text-light">Untitled Workflow</span>
          <ChevronDown className="w-3 h-3" />
          <div className="w-px h-3 bg-border mx-1" />
          <span className="font-mono text-[10px] text-text-xlight">
            {nodes.length}N · {edges.length}E
          </span>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          {/* Analytics */}
          <button
            onClick={openAnalytics}
            className="btn-icon relative"
            title="Analytics Dashboard (Ctrl+Shift+A)"
          >
            <BarChart2 className="w-4 h-4" />
          </button>
          {/* Keyboard shortcuts */}
          <button
            onClick={openShortcuts}
            className="btn-icon relative"
            title="Keyboard Shortcuts (?)"
          >
            <Keyboard className="w-4 h-4" />
          </button>
          <button className="btn-icon relative" title="Help">
            <HelpCircle className="w-4 h-4" />
          </button>
          <button className="btn-icon relative" title="Notifications">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full" />
          </button>
          <div className="w-px h-5 bg-border mx-2" />
          <button className="flex items-center gap-2 pl-1 pr-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-brand-400 to-accent-purple flex items-center justify-center text-white text-[10px] font-black shadow-sm">
              AD
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-semibold text-text-main leading-none">Admin</div>
              <div className="text-[9px] text-text-light">HR Workspace</div>
            </div>
          </button>
        </div>
      </header>

      {/* ── Main Area ── */}
      <main className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar />

        {/* Canvas */}
        <div className="flex-1 relative overflow-hidden">
          <WorkflowCanvas onOpenTemplates={openTemplates} />
        </div>

        {/* Right Property Panel */}
        <div className="w-[300px] bg-white border-l border-border flex-col hidden lg:flex overflow-hidden shadow-[-2px_0_12px_rgba(0,0,0,0.04)]">
          <PropertyPanel />
        </div>
      </main>

      {/* ── Sandbox Overlay ── */}
      <AnimatePresence>
        {showSandbox && (
          <motion.div
            className="fixed inset-0 z-50 flex justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {/* Scrim */}
            <motion.div
              className="absolute inset-0 bg-slate-900/20 backdrop-blur-[2px]"
              onClick={() => useWorkflowStore.getState().setShowSandbox(false)}
            />
            {/* Panel */}
            <motion.div
              className="relative w-full max-w-[420px] h-full bg-white border-l border-border shadow-floating flex flex-col z-10"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            >
              <SandboxPanel />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Template Gallery Modal ── */}
      <AnimatePresence>
        {showTemplates && <TemplateGallery onClose={() => setShowTemplates(false)} />}
      </AnimatePresence>

      {/* ── Analytics Dashboard Modal ── */}
      <AnimatePresence>
        {showAnalytics && <AnalyticsDashboard onClose={() => setShowAnalytics(false)} />}
      </AnimatePresence>

      {/* ── Keyboard Shortcuts Modal ── */}
      <AnimatePresence>
        {showShortcuts && <ShortcutsPanel onClose={() => setShowShortcuts(false)} />}
      </AnimatePresence>
    </div>
  );
}

export default App;

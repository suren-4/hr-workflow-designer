import { motion, AnimatePresence } from 'framer-motion';
import { useWorkflowStore } from '../../store/workflowStore';
import {
  X, Play, CheckCircle2, AlertCircle, Loader2,
  TerminalSquare, Clock, ChevronRight, Zap, RotateCcw
} from 'lucide-react';
import clsx from 'clsx';

const nodeTypeLabel: Record<string, string> = {
  startNode:         'Start',
  taskNode:          'Task',
  approvalNode:      'Approval',
  automatedStepNode: 'Automation',
  endNode:           'End',
};

const nodeTypeColor: Record<string, string> = {
  startNode:         'bg-emerald-100 text-emerald-700',
  taskNode:          'bg-brand-100 text-brand-700',
  approvalNode:      'bg-amber-100 text-amber-700',
  automatedStepNode: 'bg-violet-100 text-violet-700',
  endNode:           'bg-slate-100 text-slate-700',
};

export const SandboxPanel = () => {
  const {
    setShowSandbox, simulationResult, isSimulating,
    clearSimulation, runSimulation,
  } = useWorkflowStore();

  const steps = simulationResult?.steps ?? [];

  return (
    <div className="flex flex-col h-full">

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-slate-50 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-white border border-border shadow-sm flex items-center justify-center">
            <TerminalSquare className="w-4 h-4 text-brand-600" />
          </div>
          <div>
            <h2 className="text-[13px] font-black text-text-main leading-none">Execution Sandbox</h2>
            <p className="text-[10px] text-text-muted mt-0.5 flex items-center gap-1">
              <Zap className="w-2.5 h-2.5 text-amber-400" />
              MSW mock engine · Real-time BFS traversal
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {simulationResult && (
            <button
              onClick={() => { clearSimulation(); }}
              className="btn-icon"
              title="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={() => { setShowSandbox(false); clearSimulation(); }}
            className="btn-icon"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex-1 overflow-y-auto">

        {/* Loading state */}
        <AnimatePresence>
          {isSimulating && steps.length === 0 && (
            <motion.div
              className="flex flex-col items-center justify-center h-48 gap-4 p-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
                </div>
                <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-amber-400 rounded-full animate-ping opacity-75" />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-text-main">Initializing Simulation</p>
                <p className="text-xs text-text-muted mt-1">BFS traversal in progress…</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty / uninitialized */}
        {!simulationResult && !isSimulating && (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center gap-5">
            <motion.div
              className="w-16 h-16 rounded-3xl bg-brand-50 border border-brand-100 flex items-center justify-center animate-float shadow-card"
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
            >
              <Play className="w-7 h-7 text-brand-400 ml-1" />
            </motion.div>
            <div>
              <p className="text-sm font-bold text-text-main">Ready to Simulate</p>
              <p className="text-xs text-text-muted mt-1 max-w-[220px]">
                Serializes your full graph, sends to the <code className="font-mono text-brand-600 text-[10px]">/simulate</code> endpoint, and plays back results step-by-step.
              </p>
            </div>
            <button onClick={runSimulation} className="btn btn-primary gap-2 shadow-glow-brand">
              <Play className="w-3.5 h-3.5" /> Initialize Sequence
            </button>
          </div>
        )}

        {/* Result summary */}
        <AnimatePresence>
          {simulationResult && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4"
            >
              {/* Status card */}
              <div className={clsx(
                'rounded-2xl p-4 flex items-start gap-3 mb-5 border',
                simulationResult.success
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              )}>
                {simulationResult.success ? (
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-8 h-8 text-rose-500 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={clsx(
                    'text-sm font-black leading-tight',
                    simulationResult.success ? 'text-emerald-700' : 'text-rose-700'
                  )}>
                    {simulationResult.success ? 'Execution Complete' : 'Execution Failed'}
                  </p>
                  <p className={clsx(
                    'text-[11px] mt-1 font-medium',
                    simulationResult.success ? 'text-emerald-600' : 'text-rose-600'
                  )}>
                    {simulationResult.summary}
                  </p>
                  {simulationResult.error && (
                    <p className="mt-2 text-[10px] font-mono text-rose-700 bg-rose-100 rounded-lg px-2 py-1 border border-rose-200">
                      {simulationResult.error}
                    </p>
                  )}
                </div>
              </div>

              {/* Steps count */}
              {steps.length > 0 && (
                <div className="flex items-center gap-2 mb-4">
                  <span className="badge badge-blue">{steps.length} steps</span>
                  <div className="flex-1 h-px bg-border" />
                  <div className="flex items-center gap-1 text-[10px] text-text-light">
                    <Clock className="w-3 h-3" />
                    <span className="font-mono">
                      {new Date(steps[steps.length - 1]?.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div className="relative">
                {/* Vertical line */}
                {steps.length > 1 && (
                  <div className="absolute left-[19px] top-2 bottom-2 w-px bg-slate-200" />
                )}

                <div className="space-y-3">
                  <AnimatePresence>
                    {steps.map((step, i) => (
                      <motion.div
                        key={`${step.nodeId}-${i}`}
                        className="relative flex gap-3 sim-entry"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                      >
                        {/* Timeline dot */}
                        <div className="relative z-10 flex-shrink-0">
                          <div className={clsx(
                            'w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-black border-2 border-white shadow-sm',
                            i === steps.length - 1 && simulationResult.success
                              ? 'bg-emerald-400 text-white shadow-glow-emerald'
                              : 'bg-white border-slate-200 text-text-muted'
                          )}>
                            {i === steps.length - 1 && simulationResult.success
                              ? <CheckCircle2 className="w-4 h-4" />
                              : <span className="font-mono">{i + 1}</span>
                            }
                          </div>
                        </div>

                        {/* Step card */}
                        <div className="flex-1 bg-white border border-border rounded-xl p-3 shadow-card min-w-0 hover:shadow-card-hover transition-shadow">
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <p className="text-[12px] font-bold text-text-main leading-tight truncate">{step.label}</p>
                            <span className={clsx(
                              'badge flex-shrink-0 text-[9px]',
                              nodeTypeColor[step.nodeType] || 'badge-slate'
                            )}>
                              {nodeTypeLabel[step.nodeType] || step.nodeType}
                            </span>
                          </div>
                          <p className="text-[11px] text-text-muted">{step.message}</p>
                          <div className="flex items-center gap-3 mt-2 pt-2 border-t border-slate-100">
                            <div className="flex items-center gap-1 text-[9px] text-text-light font-mono">
                              <ChevronRight className="w-2.5 h-2.5" />
                              {step.nodeId.substring(0, 12)}…
                            </div>
                            <div className="flex items-center gap-1 text-[9px] text-text-light">
                              <Clock className="w-2.5 h-2.5" />
                              {new Date(step.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Footer ── */}
      {simulationResult && (
        <div className="shrink-0 p-4 border-t border-border bg-slate-50">
          <button onClick={runSimulation} className="btn btn-secondary w-full justify-center gap-2">
            <Play className="w-3.5 h-3.5 text-brand-500" />
            Re-run Simulation
          </button>
        </div>
      )}
    </div>
  );
};

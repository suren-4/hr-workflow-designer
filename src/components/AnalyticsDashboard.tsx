import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BarChart2, Users, Cpu, ShieldCheck, Clock, TrendingUp, Zap } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import clsx from 'clsx';

// ─── Mini animated bar ──────────────────────────────────────────────────────
const BarSegment = ({ label, value, max, color }: { label: string; value: number; max: number; color: string }) => (
  <div className="flex items-center gap-2">
    <span className="text-[10px] text-text-muted w-24 truncate flex-shrink-0">{label}</span>
    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
      <motion.div
        className={`h-full rounded-full ${color}`}
        initial={{ width: 0 }}
        animate={{ width: `${(value / Math.max(max, 1)) * 100}%` }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      />
    </div>
    <span className="text-[10px] font-mono font-bold text-text-sub w-4 text-right">{value}</span>
  </div>
);

// ─── Stat card ──────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, accent }:
  { icon: React.ElementType; label: string; value: string | number; sub?: string; accent: string }) => (
  <motion.div
    className="bg-white border border-border rounded-2xl p-4 flex items-center gap-3"
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
  >
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${accent}`}>
      <Icon className="w-4 h-4" />
    </div>
    <div>
      <p className="text-[11px] text-text-muted font-medium">{label}</p>
      <p className="text-[18px] font-black text-text-main leading-tight">{value}</p>
      {sub && <p className="text-[9px] text-text-light">{sub}</p>}
    </div>
  </motion.div>
);

// ─── Main Component ─────────────────────────────────────────────────────────
interface AnalyticsDashboardProps {
  onClose: () => void;
}

export const AnalyticsDashboard = ({ onClose }: AnalyticsDashboardProps) => {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);

  const stats = useMemo(() => {
    const taskNodes = nodes.filter((n) => n.type === 'taskNode');
    const approvalNodes = nodes.filter((n) => n.type === 'approvalNode');
    const autoNodes = nodes.filter((n) => n.type === 'automatedStepNode');
    const decisionNodes = nodes.filter((n) => n.type === 'decisionNode');
    const totalActive = taskNodes.length + approvalNodes.length + autoNodes.length + decisionNodes.length;

    const automationCoverage = totalActive > 0
      ? Math.round((autoNodes.length / totalActive) * 100)
      : 0;

    // Assignee breakdown
    const assigneeCounts: Record<string, number> = {};
    taskNodes.forEach((n) => {
      const assignee = (n.data as any).assignee || 'Unassigned';
      assigneeCounts[assignee] = (assigneeCounts[assignee] || 0) + 1;
    });

    // Bottleneck: approval node with highest threshold
    const bottleneck = approvalNodes.reduce<{ label: string; threshold: number } | null>((acc, n) => {
      const t = (n.data as any).autoApproveThreshold ?? 0;
      if (!acc || t > acc.threshold) return { label: (n.data as any).label || 'Approval', threshold: t };
      return acc;
    }, null);

    // Estimated duration (sum of days from today to each task's dueDate)
    let estimatedDays = 0;
    const today = new Date();
    taskNodes.forEach((n) => {
      const due = (n.data as any).dueDate;
      if (due) {
        const diff = Math.ceil((new Date(due).getTime() - today.getTime()) / 86400000);
        if (diff > 0) estimatedDays += diff;
      }
    });

    return {
      totalNodes: nodes.length,
      totalEdges: edges.length,
      taskCount: taskNodes.length,
      approvalCount: approvalNodes.length,
      autoCount: autoNodes.length,
      decisionCount: decisionNodes.length,
      automationCoverage,
      assigneeCounts,
      bottleneck,
      estimatedDays,
    };
  }, [nodes, edges]);

  const assigneeEntries = Object.entries(stats.assigneeCounts).sort((a, b) => b[1] - a[1]);
  const maxAssignee = assigneeEntries[0]?.[1] ?? 1;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />

        <motion.div
          className="relative w-full max-w-2xl bg-white rounded-3xl shadow-floating overflow-hidden z-10"
          initial={{ scale: 0.94, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 340, damping: 28 }}
        >
          {/* Header */}
          <div className="relative overflow-hidden px-6 pt-6 pb-4 border-b border-border">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-blue-50/50" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-glow-brand">
                  <BarChart2 className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-text-main">Workflow Analytics</h2>
                  <p className="text-[10px] text-text-muted">Real-time insights from your canvas</p>
                </div>
              </div>
              <button onClick={onClose} className="btn-icon">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-5 max-h-[72vh] overflow-y-auto">
            {nodes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center">
                  <BarChart2 className="w-7 h-7 text-slate-300" />
                </div>
                <p className="text-sm font-bold text-text-muted">No workflow data yet</p>
                <p className="text-xs text-text-light max-w-[200px]">Add nodes to your canvas to see analytics</p>
              </div>
            ) : (
              <>
                {/* Top stat cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <StatCard icon={BarChart2} label="Total Nodes" value={stats.totalNodes} sub={`${stats.totalEdges} edges`} accent="bg-brand-50 text-brand-600" />
                  <StatCard icon={Users} label="Human Tasks" value={stats.taskCount} sub="manual steps" accent="bg-violet-50 text-violet-600" />
                  <StatCard icon={ShieldCheck} label="Approvals" value={stats.approvalCount} sub="governance gates" accent="bg-amber-50 text-amber-600" />
                  <StatCard icon={Cpu} label="Automations" value={stats.autoCount} sub="system actions" accent="bg-emerald-50 text-emerald-600" />
                </div>

                {/* Automation coverage + estimated duration */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Coverage meter */}
                  <div className="bg-gradient-to-br from-brand-50 to-blue-50 border border-brand-100 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="w-3.5 h-3.5 text-brand-500" />
                      <span className="text-[11px] font-bold text-brand-700 uppercase tracking-wide">Automation Coverage</span>
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-3xl font-black text-brand-600">{stats.automationCoverage}%</span>
                      <span className="text-[10px] text-brand-400 mb-1">of active nodes</span>
                    </div>
                    <div className="mt-2 h-2 bg-brand-100 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${stats.automationCoverage}%` }}
                        transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
                      />
                    </div>
                    <p className="text-[9px] text-brand-500 mt-1.5">
                      Higher = less manual effort
                    </p>
                  </div>

                  {/* Estimated timeline */}
                  <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wide">Est. Duration</span>
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-3xl font-black text-amber-600">
                        {stats.estimatedDays > 0 ? stats.estimatedDays : '–'}
                      </span>
                      <span className="text-[10px] text-amber-400 mb-1">
                        {stats.estimatedDays > 0 ? 'days total' : 'Set due dates'}
                      </span>
                    </div>
                    {stats.bottleneck && (
                      <div className="mt-2 px-2 py-1.5 bg-amber-100 rounded-lg">
                        <p className="text-[9px] text-amber-700 font-medium">
                          ⚠️ Bottleneck: <span className="font-bold">{stats.bottleneck.label}</span>
                          {' '}({stats.bottleneck.threshold}% threshold)
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Assignee workload */}
                {assigneeEntries.length > 0 && (
                  <div className="bg-white border border-border rounded-2xl p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp className="w-3.5 h-3.5 text-violet-500" />
                      <span className="text-[11px] font-bold text-text-sub uppercase tracking-wide">Assignee Workload</span>
                      <span className="ml-auto text-[9px] text-text-light">{assigneeEntries.length} assignee{assigneeEntries.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="space-y-2.5">
                      {assigneeEntries.map(([name, count]) => (
                        <BarSegment
                          key={name}
                          label={name}
                          value={count}
                          max={maxAssignee}
                          color={
                            count === maxAssignee
                              ? 'bg-gradient-to-r from-brand-400 to-brand-500'
                              : 'bg-gradient-to-r from-slate-300 to-slate-400'
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Node type breakdown */}
                <div className="bg-white border border-border rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart2 className="w-3.5 h-3.5 text-text-muted" />
                    <span className="text-[11px] font-bold text-text-sub uppercase tracking-wide">Node Composition</span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {[
                      { label: 'Task', count: stats.taskCount, color: 'bg-brand-100 text-brand-700 border border-brand-200' },
                      { label: 'Approval', count: stats.approvalCount, color: 'bg-amber-100 text-amber-700 border border-amber-200' },
                      { label: 'Automation', count: stats.autoCount, color: 'bg-violet-100 text-violet-700 border border-violet-200' },
                      { label: 'Decision', count: stats.decisionCount, color: 'bg-purple-100 text-purple-700 border border-purple-200' },
                    ].filter((x) => x.count > 0).map((item) => (
                      <div key={item.label} className={clsx('flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold', item.color)}>
                        <span>{item.label}</span>
                        <span className="font-black">{item.count}</span>
                      </div>
                    ))}
                    {stats.totalNodes === 0 && (
                      <span className="text-[11px] text-text-light">No nodes added yet</span>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

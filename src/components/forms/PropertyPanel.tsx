import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWorkflowStore } from '../../store/workflowStore';
import {
  Play, ClipboardCheck, ShieldCheck, Cpu, CheckCircle2, GitBranch,
  X, Settings, Trash2, AlertTriangle
} from 'lucide-react';
import type { AutomationAction } from '../../types';

/* ── Animated field wrapper ── */
const Field = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.2 }}
  >
    {children}
  </motion.div>
);

export const PropertyPanel = () => {
  /* ── All hooks at top level ── */
  const selectedNodeId  = useWorkflowStore((s) => s.selectedNodeId);
  const nodes           = useWorkflowStore((s) => s.nodes);
  const setSelectedNodeId = useWorkflowStore((s) => s.setSelectedNodeId);
  const updateData      = useWorkflowStore((s) => s.updateNodeData);
  const deleteNode      = useWorkflowStore((s) => s.deleteNode);

  const [automations, setAutomations]     = useState<AutomationAction[]>([]);
  const [loadingActions, setLoadingActions] = useState(false);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  useEffect(() => {
    if (selectedNode?.type === 'automatedStepNode') {
      setLoadingActions(true);
      fetch('/api/automations')
        .then(r => r.json())
        .then(setAutomations)
        .catch(console.error)
        .finally(() => setLoadingActions(false));
    }
  }, [selectedNode?.type]);

  const update = (key: string, value: unknown) => {
    if (selectedNodeId) updateData(selectedNodeId, { [key]: value } as any);
  };

  /* ── Empty state ── */
  if (!selectedNode) {
    return (
      <div className="flex flex-col h-full">
        {/* Panel header */}
        <div className="px-4 py-3 border-b border-border bg-slate-50/60">
          <h2 className="text-[11px] font-black uppercase tracking-widest text-text-muted">Properties</h2>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <motion.div
            className="w-14 h-14 rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center mb-4 animate-float"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <Settings className="w-5 h-5 text-slate-400" />
          </motion.div>
          <p className="text-xs font-semibold text-text-muted mb-1">No node selected</p>
          <p className="text-[10px] text-text-light max-w-[160px]">
            Click any node on the canvas to configure its properties
          </p>
        </div>
      </div>
    );
  }

  const { type, data } = selectedNode;

  /* ── Node type metadata ── */
  type MetaType = { icon: React.ElementType; label: string; accent: string; accentBg: string; bar: string };
  let meta: MetaType;
  switch (type) {
    case 'startNode':
      meta = { icon: Play, label: 'Start Trigger', accent: 'text-emerald-600', accentBg: 'bg-emerald-50', bar: 'from-emerald-400 to-emerald-500' }; break;
    case 'taskNode':
      meta = { icon: ClipboardCheck, label: 'Human Task', accent: 'text-brand-600', accentBg: 'bg-brand-50', bar: 'from-brand-400 to-brand-600' }; break;
    case 'approvalNode':
      meta = { icon: ShieldCheck, label: 'Approval Gate', accent: 'text-amber-600', accentBg: 'bg-amber-50', bar: 'from-amber-400 to-amber-500' }; break;
    case 'automatedStepNode':
      meta = { icon: Cpu, label: 'System Action', accent: 'text-violet-600', accentBg: 'bg-violet-50', bar: 'from-violet-400 to-violet-600' }; break;
    case 'decisionNode':
      meta = { icon: GitBranch, label: 'Decision Branch', accent: 'text-purple-600', accentBg: 'bg-purple-50', bar: 'from-purple-400 to-purple-600' }; break;
    case 'endNode':
      meta = { icon: CheckCircle2, label: 'Terminal State', accent: 'text-slate-700', accentBg: 'bg-slate-100', bar: 'from-slate-500 to-slate-700' }; break;
    default:
      return null;
  }
  const Icon = meta.icon;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={selectedNodeId}
        className="flex flex-col h-full bg-white"
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 10 }}
        transition={{ duration: 0.18 }}
      >
        {/* Header */}
        <div className="border-b border-border shrink-0">
          <div className={`h-0.5 bg-gradient-to-r ${meta.bar}`} />
          <div className="px-4 py-3.5 flex items-center gap-3">
            <div className={`${meta.accentBg} p-2 rounded-xl border border-slate-100`}>
              <Icon className={`w-4 h-4 ${meta.accent}`} />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-[13px] font-black text-text-main truncate">{meta.label}</h2>
              <p className="text-[9px] font-mono text-text-light mt-0.5 truncate">{selectedNode.id}</p>
            </div>
            <button onClick={() => setSelectedNodeId(null)} className="btn-icon">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Form body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-0.5">
          {type === 'startNode' && (
            <>
              <Field delay={0}>
                <div className="form-group">
                  <label className="form-label">Trigger Label</label>
                  <input className="form-input" value={data.label as string}
                    onChange={e => update('label', e.target.value)} placeholder="Workflow entry label" />
                </div>
              </Field>
              <Field delay={0.05}>
                <p className="text-[10px] text-text-light italic p-2 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                  Metadata key-value pairs can be added in future iterations.
                </p>
              </Field>
            </>
          )}

          {type === 'taskNode' && (
            <>
              <Field delay={0}>
                <div className="form-group">
                  <label className="form-label">Title <span className="text-rose-500">*</span></label>
                  <input className="form-input" value={data.label as string}
                    onChange={e => update('label', e.target.value)} placeholder="e.g. Upload Identity Documents" />
                </div>
              </Field>
              <Field delay={0.04}>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-textarea" value={data.description as string}
                    onChange={e => update('description', e.target.value)}
                    placeholder="Describe the task in detail…" />
                </div>
              </Field>
              <Field delay={0.08}>
                <div className="grid grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="form-label">Assignee</label>
                    <input className="form-input" value={data.assignee as string}
                      onChange={e => update('assignee', e.target.value)} placeholder="uid or name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Due Date</label>
                    <input type="date" className="form-input text-xs" value={data.dueDate as string}
                      onChange={e => update('dueDate', e.target.value)} />
                  </div>
                </div>
              </Field>
            </>
          )}

          {type === 'approvalNode' && (
            <>
              <Field delay={0}>
                <div className="form-group">
                  <label className="form-label">Gate Title</label>
                  <input className="form-input" value={data.label as string}
                    onChange={e => update('label', e.target.value)} />
                </div>
              </Field>
              <Field delay={0.04}>
                <div className="form-group">
                  <label className="form-label">Required Role</label>
                  <select className="form-select" value={data.approverRole as string}
                    onChange={e => update('approverRole', e.target.value)}>
                    <option value="Manager">Line Manager</option>
                    <option value="HRBP">HR Business Partner</option>
                    <option value="Director">Regional Director</option>
                    <option value="VP">Vice President</option>
                    <option value="CEO">CEO</option>
                  </select>
                </div>
              </Field>
              <Field delay={0.08}>
                <div className="form-group">
                  <label className="form-label">
                    Auto-Approve Threshold
                    <span className="ml-2 font-mono text-amber-600 normal-case">{data.autoApproveThreshold as number}%</span>
                  </label>
                  <input type="range" min="0" max="100"
                    value={data.autoApproveThreshold as number}
                    onChange={e => update('autoApproveThreshold', Number(e.target.value))}
                    className="w-full accent-amber-500 mt-1"
                  />
                  <p className="text-[10px] text-text-light mt-1.5">
                    Requests scoring above this threshold skip manual review.
                  </p>
                </div>
              </Field>
            </>
          )}

          {type === 'automatedStepNode' && (
            <>
              <Field delay={0}>
                <div className="form-group">
                  <label className="form-label">Step Label</label>
                  <input className="form-input" value={data.label as string}
                    onChange={e => update('label', e.target.value)} />
                </div>
              </Field>
              <div className="my-3 border-t border-dashed border-slate-200" />
              <Field delay={0.04}>
                <div className="form-group">
                  <label className="form-label">API Integration</label>
                  {loadingActions ? (
                    <div className="flex items-center gap-2 text-[11px] text-text-muted animate-pulse p-2">
                      <span className="w-3 h-3 rounded-full border-2 border-violet-300 border-t-violet-600 animate-spin block" />
                      Fetching integrations…
                    </div>
                  ) : (
                    <select className="form-select"
                      value={data.actionId as string}
                      onChange={e => {
                        const id = e.target.value;
                        const action = automations.find(a => a.id === id);
                        const params: Record<string, string> = {};
                        action?.params.forEach(p => { params[p] = ''; });
                        updateData(selectedNodeId!, { actionId: id, actionParams: params } as any);
                      }}>
                      <option value="">Select integration…</option>
                      {automations.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
                    </select>
                  )}
                </div>
              </Field>

              <AnimatePresence>
                {!!data.actionId && !!data.actionParams && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-slate-900 rounded-xl p-3 mt-1 space-y-2">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Settings className="w-3 h-3" /> Payload Config
                      </p>
                      {Object.keys(data.actionParams as Record<string, string>).map((key, i) => (
                        <motion.div key={key}
                          initial={{ opacity: 0, x: -5 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex flex-col gap-1"
                        >
                          <label className="text-[9px] font-mono text-violet-400">{key}</label>
                          <input
                            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-200 font-mono focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all placeholder-slate-600"
                            placeholder={`value for ${key}`}
                            value={(data.actionParams as Record<string, string>)[key]}
                            onChange={e => {
                              const p = { ...(data.actionParams as Record<string, string>), [key]: e.target.value };
                              update('actionParams', p);
                            }}
                          />
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          {type === 'decisionNode' && (
            <>
              <Field delay={0}>
                <div className="form-group">
                  <label className="form-label">Decision Label</label>
                  <input className="form-input" value={data.label as string}
                    onChange={e => update('label', e.target.value)} placeholder="e.g. Approval Granted?" />
                </div>
              </Field>
              <Field delay={0.04}>
                <div className="form-group">
                  <label className="form-label">Condition Expression</label>
                  <input className="form-input font-mono text-xs" value={data.condition as string}
                    onChange={e => update('condition', e.target.value)}
                    placeholder="e.g. approvalScore >= 80" />
                  <p className="text-[10px] text-text-light mt-1.5">Used in simulation to determine path</p>
                </div>
              </Field>
              <Field delay={0.08}>
                <div className="grid grid-cols-2 gap-3">
                  <div className="form-group">
                    <label className="form-label text-emerald-600">✅ True Path Label</label>
                    <input className="form-input" value={data.trueLabel as string}
                      onChange={e => update('trueLabel', e.target.value)} placeholder="Yes" />
                  </div>
                  <div className="form-group">
                    <label className="form-label text-rose-500">❌ False Path Label</label>
                    <input className="form-input" value={data.falseLabel as string}
                      onChange={e => update('falseLabel', e.target.value)} placeholder="No" />
                  </div>
                </div>
              </Field>
              <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl">
                <p className="text-[10px] text-purple-700 font-medium">💡 Connect the <span className="font-bold">left handle</span> (Yes/True) and <span className="font-bold">right handle</span> (No/False) to their respective branches.</p>
              </div>
            </>
          )}

          {type === 'endNode' && (
            <>
              <Field delay={0}>
                <div className="form-group">
                  <label className="form-label">Terminal Label</label>
                  <input className="form-input" value={data.label as string}
                    onChange={e => update('label', e.target.value)} />
                </div>
              </Field>
              <Field delay={0.04}>
                <div className="form-group">
                  <label className="form-label">Completion Message</label>
                  <textarea className="form-textarea !min-h-[64px]"
                    value={data.endMessage as string}
                    onChange={e => update('endMessage', e.target.value)} />
                </div>
              </Field>
              <Field delay={0.08}>
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-border rounded-xl">
                  <div>
                    <div className="text-[11px] font-bold text-text-main">Generate Summary PDF</div>
                    <div className="text-[9px] text-text-muted mt-0.5">Auto-export on workflow completion</div>
                  </div>
                  <label className="relative cursor-pointer">
                    <input type="checkbox" className="sr-only peer"
                      checked={data.showSummary as boolean}
                      onChange={e => update('showSummary', e.target.checked)} />
                    <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:bg-brand-500 transition-colors duration-200 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4 after:shadow-sm" />
                  </label>
                </div>
              </Field>
            </>
          )}

          {/* Validation error inline */}
          {data.hasError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 flex items-start gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-rose-600 font-medium">
                {(data.errorMessage as string) || 'Fix this node to run simulation'}
              </p>
            </motion.div>
          )}
        </div>

        {/* Delete footer */}
        <div className="shrink-0 p-3 border-t border-border bg-slate-50/50">
          <button
            onClick={() => deleteNode(selectedNodeId!)}
            className="btn btn-danger w-full justify-center"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove Node
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

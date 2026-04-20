import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, BarChart2, LogOut, Zap, GitBranch, ArrowRight } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';

// ─── Template Definitions ──────────────────────────────────────────────────

const TEMPLATES = [
  {
    id: 'onboarding',
    title: 'Employee Onboarding',
    description: 'Full hire-to-active flow: welcome kit → docs → IT provisioning → HRMS update',
    icon: Users,
    color: 'from-emerald-400 to-teal-500',
    badge: 'Most Used',
    badgeColor: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    stats: { nodes: 11, edges: 11, approvals: 2, automations: 4 },
    file: '/example-workflows/employee-onboarding.json',
  },
  {
    id: 'performance',
    title: 'Performance Review',
    description: 'End-to-end Q1 cycle: self-assessment → manager review → calibration → HRMS',
    icon: BarChart2,
    color: 'from-brand-400 to-blue-600',
    badge: 'Recommended',
    badgeColor: 'bg-brand-50 text-brand-700 border border-brand-200',
    stats: { nodes: 9, edges: 8, approvals: 2, automations: 2 },
    file: '/example-workflows/performance-review.json',
  },
  {
    id: 'offboarding',
    title: 'Employee Offboarding',
    description: 'Resignation → exit interview → access revoke → settlement → alumni status',
    icon: LogOut,
    color: 'from-amber-400 to-orange-500',
    badge: 'Compliance Ready',
    badgeColor: 'bg-amber-50 text-amber-700 border border-amber-200',
    stats: { nodes: 10, edges: 10, approvals: 1, automations: 4 },
    file: '/example-workflows/employee-offboarding.json',
  },
  {
    id: 'blank',
    title: 'Start from Scratch',
    description: 'Begin with an empty canvas. Drag nodes from the sidebar to build your workflow.',
    icon: Zap,
    color: 'from-slate-300 to-slate-400',
    badge: 'Blank Canvas',
    badgeColor: 'bg-slate-100 text-slate-600 border border-slate-200',
    stats: null,
    file: null,
  },
] as const;

// ─── Component ─────────────────────────────────────────────────────────────

interface TemplateGalleryProps {
  onClose: () => void;
}

export const TemplateGallery = ({ onClose }: TemplateGalleryProps) => {
  const importWorkflow = useWorkflowStore((s) => s.importWorkflow);

  const handleSelect = async (template: typeof TEMPLATES[number]) => {
    if (!template.file) {
      onClose();
      return;
    }

    try {
      const res = await fetch(template.file);
      const text = await res.text();
      importWorkflow(text);
      onClose();
    } catch {
      // Fallback: try to load from example-workflows dir
      try {
        const mod = await import(`../../../example-workflows/${template.id === 'onboarding' ? 'employee-onboarding' : template.id === 'performance' ? 'performance-review' : 'employee-offboarding'}.json`);
        importWorkflow(JSON.stringify(mod.default));
      } catch {
        alert('Failed to load template. Please import the JSON manually from example-workflows/');
      }
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-3xl bg-white rounded-3xl shadow-floating overflow-hidden z-10"
          initial={{ scale: 0.94, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 8 }}
          transition={{ type: 'spring', stiffness: 340, damping: 28 }}
        >
          {/* Header */}
          <div className="relative overflow-hidden px-7 pt-7 pb-5 border-b border-border">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-50/80 via-white to-purple-50/50" />
            <div className="relative flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-500 to-accent-purple flex items-center justify-center shadow-glow-brand">
                    <GitBranch className="w-4 h-4 text-white" />
                  </div>
                  <h2 className="text-xl font-black text-text-main">Workflow Templates</h2>
                </div>
                <p className="text-sm text-text-muted">
                  Pick a pre-built HR workflow or start fresh. You can customize everything.
                </p>
              </div>
              <button onClick={onClose} className="btn-icon flex-shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Template Grid */}
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[520px] overflow-y-auto">
            {TEMPLATES.map((template, i) => {
              const Icon = template.icon;
              return (
                <motion.button
                  key={template.id}
                  onClick={() => handleSelect(template)}
                  className="group text-left p-5 rounded-2xl border border-border bg-white hover:border-brand-300 hover:shadow-card-hover transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-400/40 relative overflow-hidden"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Top gradient bar */}
                  <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${template.color} opacity-0 group-hover:opacity-100 transition-opacity`} />

                  <div className="flex items-start gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${template.color} flex items-center justify-center shadow-sm flex-shrink-0`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-[13px] font-black text-text-main">{template.title}</h3>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${template.badgeColor}`}>
                          {template.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-text-muted mt-0.5 leading-relaxed">{template.description}</p>
                    </div>
                  </div>

                  {/* Stats row */}
                  {template.stats && (
                    <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
                      <span className="text-[10px] text-text-light font-mono">{template.stats.nodes} nodes</span>
                      <span className="w-1 h-1 rounded-full bg-slate-200" />
                      <span className="text-[10px] text-text-light font-mono">{template.stats.approvals} approvals</span>
                      <span className="w-1 h-1 rounded-full bg-slate-200" />
                      <span className="text-[10px] text-text-light font-mono">{template.stats.automations} automations</span>
                      <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRight className="w-3.5 h-3.5 text-brand-500" />
                      </div>
                    </div>
                  )}

                  {!template.stats && (
                    <div className="pt-3 border-t border-slate-100">
                      <span className="text-[10px] text-text-light">Empty canvas — drag nodes to build</span>
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="px-7 py-4 bg-slate-50 border-t border-border flex items-center justify-between">
            <p className="text-[11px] text-text-light">
              Templates load instantly. You can import/export custom JSONs from the sidebar.
            </p>
            <button onClick={onClose} className="btn btn-ghost btn-sm">
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard } from 'lucide-react';

const shortcuts = [
  {
    section: 'Canvas',
    items: [
      { keys: ['Ctrl', 'Z'], desc: 'Undo last action' },
      { keys: ['Ctrl', 'Y'], desc: 'Redo last action' },
      { keys: ['Ctrl', 'S'], desc: 'Export workflow as JSON' },
      { keys: ['Delete'], desc: 'Remove selected node' },
      { keys: ['Escape'], desc: 'Deselect / close panels' },
    ],
  },
  {
    section: 'Workflow',
    items: [
      { keys: ['Ctrl', 'Shift', 'L'], desc: 'Apply Dagre auto-layout' },
      { keys: ['Ctrl', 'Enter'], desc: 'Run simulation' },
      { keys: ['Ctrl', 'Shift', 'V'], desc: 'Validate workflow' },
      { keys: ['Ctrl', 'T'], desc: 'Open template gallery' },
    ],
  },
  {
    section: 'View',
    items: [
      { keys: ['Ctrl', 'Shift', 'A'], desc: 'Open analytics dashboard' },
      { keys: ['Ctrl', 'Shift', 'E'], desc: 'Export canvas as PNG' },
      { keys: ['?'], desc: 'Show / hide this shortcuts panel' },
    ],
  },
] as const;

const Kbd = ({ children }: { children: string }) => (
  <kbd className="inline-flex items-center justify-center min-w-[24px] h-6 px-1.5 bg-white border border-slate-200 rounded-md text-[10px] font-mono font-semibold text-text-sub shadow-sm">
    {children}
  </kbd>
);

interface ShortcutsPanelProps {
  onClose: () => void;
}

export const ShortcutsPanel = ({ onClose }: ShortcutsPanelProps) => {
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
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-floating overflow-hidden z-10"
          initial={{ scale: 0.93, opacity: 0, y: 12 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 340, damping: 28 }}
        >
          {/* Header */}
          <div className="relative overflow-hidden px-6 pt-6 pb-4 border-b border-border">
            <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-brand-50/40" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center shadow-sm">
                  <Keyboard className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-text-main">Keyboard Shortcuts</h2>
                  <p className="text-[10px] text-text-muted">Power-user reference sheet</p>
                </div>
              </div>
              <button onClick={onClose} className="btn-icon">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Shortcut groups */}
          <div className="p-5 space-y-5 max-h-[68vh] overflow-y-auto">
            {shortcuts.map((group, gi) => (
              <motion.div
                key={group.section}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: gi * 0.07 }}
              >
                <p className="text-[9px] font-black uppercase tracking-[0.14em] text-text-light mb-2.5 flex items-center gap-2">
                  {group.section}
                  <span className="flex-1 h-px bg-border" />
                </p>
                <div className="space-y-1">
                  {group.items.map((item, ii) => (
                    <motion.div
                      key={ii}
                      className="flex items-center justify-between px-3 py-2.5 bg-slate-50 hover:bg-brand-50 rounded-xl transition-colors duration-150 group"
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: gi * 0.07 + ii * 0.04 }}
                    >
                      <span className="text-[12px] text-text-sub group-hover:text-text-main transition-colors font-medium">
                        {item.desc}
                      </span>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {item.keys.map((key, ki) => (
                          <span key={ki} className="flex items-center gap-1">
                            <Kbd>{key}</Kbd>
                            {ki < item.keys.length - 1 && (
                              <span className="text-[9px] text-text-light font-mono">+</span>
                            )}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Footer tip */}
          <div className="px-6 py-3.5 bg-slate-50 border-t border-border flex items-center justify-between">
            <p className="text-[10px] text-text-light">
              Press <Kbd>?</Kbd> anytime to toggle this panel
            </p>
            <button onClick={onClose} className="btn btn-ghost btn-sm">Done</button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

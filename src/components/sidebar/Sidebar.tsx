import { motion } from 'framer-motion';
import { useWorkflowStore } from '../../store/workflowStore';
import {
  Play, ClipboardCheck, ShieldCheck, Cpu, CheckCircle2, GitBranch,
  Download, Upload, Undo2, Redo2, Layers, Sparkles, Info
} from 'lucide-react';
import type { NodeType } from '../../types';

/* ── Draggable palette item ── */
interface PaletteItemProps {
  type: NodeType;
  label: string;
  desc: string;
  icon: React.ReactNode;
  accent: string;          // tailwind bg color for the icon bg
  iconColor: string;       // tailwind text color for the icon
  dotColor: string;        // left border accent
}

const PaletteItem = ({ type, label, desc, icon, accent, iconColor, dotColor }: PaletteItemProps) => {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/reactflow', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <motion.div
      drag={false}
      draggable
      onDragStartCapture={handleDragStart as any}
      className="palette-item group relative overflow-hidden"
      whileHover={{ x: 3 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {/* Left accent stripe */}
      <div className={`absolute left-0 top-0 bottom-0 w-0.5 rounded-r ${dotColor}`} />

      <div className={`${accent} p-2 rounded-xl flex-shrink-0 shadow-sm`}>
        <div className={iconColor}>{icon}</div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[12px] font-bold text-text-sub group-hover:text-brand-600 transition-colors truncate">
          {label}
        </div>
        <div className="text-[10px] text-text-muted mt-0.5 truncate">{desc}</div>
      </div>
      {/* Drag hint */}
      <div className="opacity-0 group-hover:opacity-100 transition-opacity">
        <Layers className="w-3 h-3 text-text-xlight" />
      </div>
    </motion.div>
  );
};

/* ── Sidebar ── */
export const Sidebar = () => {
  const { exportWorkflow, importWorkflow, undo, redo, historyIndex, history } = useWorkflowStore();

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => importWorkflow(ev.target?.result as string);
      reader.readAsText(file);
    };
    input.click();
  };

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  return (
    <motion.aside
      className="w-[252px] bg-white border-r border-border flex flex-col shrink-0 hidden md:flex overflow-hidden"
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 24, stiffness: 200 }}
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-black uppercase tracking-widest text-text-muted">
            Component Library
          </h2>
          <div className="badge badge-slate">6 types</div>
        </div>
        <p className="text-[10px] text-text-light mt-1">Drag nodes onto the canvas</p>
      </div>

      {/* Palette */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {/* --- Flow Control --- */}
        <div className="section-label mt-1">Flow Control</div>
        <PaletteItem
          type="startNode"
          label="Start Trigger"
          desc="Workflow entry point"
          icon={<Play className="w-4 h-4" />}
          accent="bg-emerald-50"
          iconColor="text-emerald-600"
          dotColor="bg-emerald-400"
        />
        <PaletteItem
          type="endNode"
          label="Terminal State"
          desc="Process completion"
          icon={<CheckCircle2 className="w-4 h-4" />}
          accent="bg-slate-100"
          iconColor="text-slate-700"
          dotColor="bg-slate-500"
        />

        {/* --- Actions --- */}
        <div className="section-label mt-4">Action Nodes</div>
        <PaletteItem
          type="taskNode"
          label="Human Task"
          desc="Manual assignment & SLA"
          icon={<ClipboardCheck className="w-4 h-4" />}
          accent="bg-brand-50"
          iconColor="text-brand-600"
          dotColor="bg-brand-500"
        />
        <PaletteItem
          type="approvalNode"
          label="Approval Gate"
          desc="Role-based governance"
          icon={<ShieldCheck className="w-4 h-4" />}
          accent="bg-amber-50"
          iconColor="text-amber-600"
          dotColor="bg-amber-500"
        />
        <PaletteItem
          type="automatedStepNode"
          label="System Action"
          desc="API integration payload"
          icon={<Cpu className="w-4 h-4" />}
          accent="bg-violet-50"
          iconColor="text-violet-600"
          dotColor="bg-violet-500"
        />
        <PaletteItem
          type="decisionNode"
          label="Decision Branch"
          desc="Yes / No conditional fork"
          icon={<GitBranch className="w-4 h-4" />}
          accent="bg-purple-50"
          iconColor="text-purple-600"
          dotColor="bg-purple-500"
        />

        {/* Hint card */}
        <motion.div
          className="mt-4 p-3 bg-brand-50 border border-brand-100 rounded-xl flex gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Info className="w-3.5 h-3.5 text-brand-400 shrink-0 mt-0.5" />
          <p className="text-[10px] text-brand-700 leading-snug font-medium">
            Connect nodes by dragging from a handle. Click to configure in the right panel.
          </p>
        </motion.div>
      </div>

      {/* Footer Utilities */}
      <div className="p-3 border-t border-border space-y-2 bg-slate-50/50">
        {/* Undo / Redo */}
        <div className="flex gap-2">
          <button
            onClick={undo}
            disabled={!canUndo}
            className="btn btn-secondary btn-sm flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed"
            title="Undo"
          >
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </button>
          <button
            onClick={redo}
            disabled={!canRedo}
            className="btn btn-secondary btn-sm flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed"
            title="Redo"
          >
            <Redo2 className="w-3.5 h-3.5" /> Redo
          </button>
        </div>

        {/* Export / Import */}
        <button onClick={exportWorkflow} className="btn btn-secondary btn-sm w-full justify-center">
          <Download className="w-3.5 h-3.5 text-brand-500" /> Export JSON
        </button>
        <button onClick={handleImport} className="btn btn-ghost btn-sm w-full justify-center border border-dashed border-border">
          <Upload className="w-3.5 h-3.5" /> Import JSON
        </button>

        {/* Powered-by badge */}
        <div className="flex items-center justify-center gap-1.5 pt-1.5">
          <Sparkles className="w-3 h-3 text-text-xlight" />
          <span className="text-[9px] text-text-xlight font-medium tracking-wider uppercase">React Flow · Dagre · MSW</span>
        </div>
      </div>
    </motion.aside>
  );
};

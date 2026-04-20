import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { motion } from 'framer-motion';
import { ClipboardCheck, User, Calendar, Clock, AlertTriangle } from 'lucide-react';
import type { TaskNodeData } from '../../types';
import { useWorkflowStore } from '../../store/workflowStore';
import clsx from 'clsx';

export const TaskNode = memo(({ id, data, selected }: NodeProps<Node<TaskNodeData>>) => {
  const isActive = useWorkflowStore((s) => s.activeSimulationNodeId === id);

  return (
    <motion.div
      initial={{ scale: 0.75, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className={clsx(
        'w-[260px] rounded-2xl overflow-hidden bg-white border transition-all duration-200',
        isActive
          ? 'border-brand-400 shadow-node-active node-pulse scale-[1.02] z-50'
          : selected
          ? 'border-brand-400 shadow-[0_0_0_3px_rgba(59,130,246,0.15)]'
          : 'border-border shadow-node hover:border-brand-300 hover:shadow-card-hover',
        data.hasError && '!border-rose-400 !shadow-glow-rose'
      )}
    >
      {/* Top accent bar */}
      <div className="h-1 bg-gradient-to-r from-brand-400 to-brand-600" />

      {/* Header */}
      <div className="px-3.5 pt-3 pb-2 flex items-start gap-3">
        <div className={clsx(
          'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5',
          isActive ? 'bg-brand-100 animate-pulse' : 'bg-brand-50'
        )}>
          <ClipboardCheck className="w-4 h-4 text-brand-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-bold text-text-main truncate leading-tight">
            {data.label || 'Human Task'}
          </p>
          <p className="text-[10px] text-text-muted mt-0.5 truncate font-medium">
            {(data.description as string) || 'No description'}
          </p>
        </div>
        {isActive && (
          <span className="flex-shrink-0 w-2 h-2 rounded-full bg-brand-400 animate-ping mt-1.5" />
        )}
      </div>

      {/* Divider */}
      <div className="mx-3.5 h-px bg-slate-100" />

      {/* Metrics */}
      <div className="px-3.5 py-2 grid grid-cols-2 gap-2">
        <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg px-2 py-1.5">
          <User className="w-3 h-3 text-brand-400 flex-shrink-0" />
          <span className="text-[10px] font-semibold text-text-sub truncate">
            {(data.assignee as string) || 'Unassigned'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-50 rounded-lg px-2 py-1.5">
          <Calendar className="w-3 h-3 text-text-light flex-shrink-0" />
          <span className="text-[10px] text-text-muted truncate">
            {(data.dueDate as string) || '—'}
          </span>
        </div>
      </div>

      {/* SLA progress */}
      <div className="px-3.5 pb-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-1 text-[9px] text-text-light">
            <Clock className="w-2.5 h-2.5" />
            <span className="uppercase tracking-wider font-medium">SLA</span>
          </div>
          <span className="text-[9px] font-mono font-bold text-brand-500">24h</span>
        </div>
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-500"
            initial={{ width: 0 }}
            animate={{ width: isActive ? '65%' : '0%' }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
          />
        </div>
      </div>

      {data.hasError && (
        <div className="border-t border-rose-100 bg-rose-50 px-3.5 py-1.5 flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3 text-rose-500 flex-shrink-0" />
          <p className="text-[9px] text-rose-600 font-medium truncate">{data.errorMessage as string}</p>
        </div>
      )}

      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !border-2 !border-brand-400 !bg-white" />
      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !border-2 !border-brand-400 !bg-white" />
    </motion.div>
  );
});
TaskNode.displayName = 'TaskNode';

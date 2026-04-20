import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { motion } from 'framer-motion';
import { ShieldCheck, Users, BarChart2, AlertTriangle } from 'lucide-react';
import type { ApprovalNodeData } from '../../types';
import { useWorkflowStore } from '../../store/workflowStore';
import clsx from 'clsx';

export const ApprovalNode = memo(({ id, data, selected }: NodeProps<Node<ApprovalNodeData>>) => {
  const isActive = useWorkflowStore((s) => s.activeSimulationNodeId === id);
  const threshold = (data.autoApproveThreshold as number) ?? 0;

  return (
    <motion.div
      initial={{ scale: 0.75, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className={clsx(
        'w-[260px] rounded-2xl overflow-hidden bg-white border transition-all duration-200',
        isActive
          ? 'border-amber-400 shadow-glow-amber node-pulse scale-[1.02] z-50'
          : selected
          ? 'border-amber-400 shadow-[0_0_0_3px_rgba(245,158,11,0.15)]'
          : 'border-border shadow-node hover:border-amber-300 hover:shadow-card-hover',
        data.hasError && '!border-rose-400 !shadow-glow-rose'
      )}
    >
      <div className="h-1 bg-gradient-to-r from-amber-400 to-amber-500" />

      <div className="px-3.5 pt-3 pb-2 flex items-start gap-3">
        <div className={clsx(
          'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5',
          isActive ? 'bg-amber-100 animate-pulse' : 'bg-amber-50'
        )}>
          <ShieldCheck className="w-4 h-4 text-amber-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-bold text-text-main truncate">{data.label || 'Approval Gate'}</p>
          <p className="text-[10px] text-text-muted mt-0.5 font-medium">Governance checkpoint</p>
        </div>
        {isActive && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping mt-1.5 flex-shrink-0" />}
      </div>

      <div className="mx-3.5 h-px bg-slate-100" />

      <div className="px-3.5 py-2 space-y-2">
        {/* Role pill */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10px] text-text-muted">
            <Users className="w-3 h-3" />
            <span className="font-medium uppercase tracking-wider text-[9px]">Required Role</span>
          </div>
          <span className="badge badge-amber">{(data.approverRole as string) || 'Manager'}</span>
        </div>

        {/* Threshold bar */}
        <div className="flex items-center gap-2 mt-1">
          <BarChart2 className="w-3 h-3 text-text-light flex-shrink-0" />
          <div className="flex-1">
            <div className="flex justify-between text-[9px] mb-1">
              <span className="text-text-light uppercase tracking-wider font-medium">Auto-approve at</span>
              <span className="font-mono font-bold text-amber-600">{threshold}%</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-amber-300 to-amber-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${threshold}%` }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
            </div>
          </div>
        </div>

        {/* Faux stat */}
        <div className="flex items-center justify-between text-[9px] pt-1 border-t border-slate-50">
          <span className="text-text-light font-medium">Historical approval rate</span>
          <span className="font-mono font-bold text-emerald-500">92.4%</span>
        </div>
      </div>

      {data.hasError && (
        <div className="border-t border-rose-100 bg-rose-50 px-3.5 py-1.5 flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3 text-rose-500 flex-shrink-0" />
          <p className="text-[9px] text-rose-600 font-medium truncate">{data.errorMessage as string}</p>
        </div>
      )}

      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !border-2 !border-amber-400 !bg-white" />
      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !border-2 !border-amber-400 !bg-white" />
    </motion.div>
  );
});
ApprovalNode.displayName = 'ApprovalNode';

import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { motion } from 'framer-motion';
import { Play, Zap } from 'lucide-react';
import type { StartNodeData } from '../../types';
import { useWorkflowStore } from '../../store/workflowStore';
import clsx from 'clsx';

export const StartNode = memo(({ id, data, selected }: NodeProps<Node<StartNodeData>>) => {
  const isActive = useWorkflowStore((s) => s.activeSimulationNodeId === id);

  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={clsx(
        'w-[180px] rounded-2xl overflow-hidden bg-white border transition-all duration-200',
        isActive
          ? 'border-emerald-400 shadow-glow-emerald node-pulse scale-105 z-50'
          : selected
          ? 'border-emerald-400 shadow-[0_0_0_3px_rgba(16,185,129,0.2)]'
          : 'border-border shadow-node hover:border-emerald-300 hover:shadow-card-hover',
        data.hasError && 'border-rose-400 shadow-glow-rose'
      )}
    >
      {/* Gradient top banner */}
      <div className="h-1 bg-gradient-to-r from-emerald-400 to-emerald-500" />

      <div className="px-3 py-2.5 flex items-center gap-2.5">
        <div className="relative flex-shrink-0">
          <div className={clsx(
            'w-8 h-8 rounded-xl flex items-center justify-center',
            isActive ? 'bg-emerald-100 animate-pulse' : 'bg-emerald-50'
          )}>
            <Play className="w-4 h-4 text-emerald-600" fill="currentColor" />
          </div>
          {isActive && (
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-white animate-ping" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold text-text-main truncate">{data.label || 'Start'}</p>
          <div className="flex items-center gap-1 mt-0.5">
            <Zap className="w-2.5 h-2.5 text-emerald-400" />
            <span className="text-[9px] font-mono text-text-muted uppercase">Entry Point</span>
          </div>
        </div>
      </div>

      {data.hasError && (
        <div className="bg-rose-50 border-t border-rose-100 px-3 py-1">
          <p className="text-[9px] text-rose-600 font-medium truncate">{data.errorMessage as string}</p>
        </div>
      )}

      <Handle type="source" position={Position.Bottom}
        className="!w-3 !h-3 !border-2 !border-emerald-400 !bg-white"
      />
    </motion.div>
  );
});
StartNode.displayName = 'StartNode';

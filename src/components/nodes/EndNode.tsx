import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { motion } from 'framer-motion';
import { CheckCircle2, FileText } from 'lucide-react';
import type { EndNodeData } from '../../types';
import { useWorkflowStore } from '../../store/workflowStore';
import clsx from 'clsx';

export const EndNode = memo(({ id, data, selected }: NodeProps<Node<EndNodeData>>) => {
  const isActive = useWorkflowStore((s) => s.activeSimulationNodeId === id);

  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={clsx(
        'w-[180px] rounded-2xl overflow-hidden bg-white border transition-all duration-200',
        isActive
          ? 'border-slate-700 shadow-floating node-pulse scale-105 z-50'
          : selected
          ? 'border-slate-500 shadow-[0_0_0_3px_rgba(30,41,59,0.1)]'
          : 'border-border shadow-node hover:border-slate-400 hover:shadow-card-hover',
        data.hasError && 'border-rose-400 shadow-glow-rose'
      )}
    >
      <div className="h-1 bg-gradient-to-r from-slate-600 to-slate-800" />

      <div className="px-3 py-2.5 flex items-center gap-2.5">
        <div className={clsx(
          'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0',
          isActive ? 'bg-slate-200 animate-pulse' : 'bg-slate-100'
        )}>
          <CheckCircle2 className="w-4 h-4 text-slate-700" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold text-text-main truncate">{data.label || 'End'}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-[9px] font-mono text-text-muted uppercase">Terminal</span>
            {data.showSummary && (
              <span className="badge badge-slate" style={{ fontSize: '8px', padding: '1px 5px' }}>
                <FileText className="w-2 h-2" /> PDF
              </span>
            )}
          </div>
        </div>
      </div>

      {data.hasError && (
        <div className="bg-rose-50 border-t border-rose-100 px-3 py-1">
          <p className="text-[9px] text-rose-600 font-medium truncate">{data.errorMessage as string}</p>
        </div>
      )}

      <Handle type="target" position={Position.Top}
        className="!w-3 !h-3 !border-2 !border-slate-500 !bg-white"
      />
    </motion.div>
  );
});
EndNode.displayName = 'EndNode';

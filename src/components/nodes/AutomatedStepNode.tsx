import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { motion } from 'framer-motion';
import { Cpu, Code2, Link2, AlertTriangle } from 'lucide-react';
import type { AutomatedStepNodeData } from '../../types';
import { useWorkflowStore } from '../../store/workflowStore';
import clsx from 'clsx';

export const AutomatedStepNode = memo(({ id, data, selected }: NodeProps<Node<AutomatedStepNodeData>>) => {
  const isActive = useWorkflowStore((s) => s.activeSimulationNodeId === id);
  const paramKeys = Object.keys((data.actionParams as Record<string, string>) || {});

  return (
    <motion.div
      initial={{ scale: 0.75, opacity: 0, y: 10 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className={clsx(
        'w-[260px] rounded-2xl overflow-hidden bg-white border transition-all duration-200',
        isActive
          ? 'border-violet-400 shadow-glow-indigo node-pulse scale-[1.02] z-50'
          : selected
          ? 'border-violet-400 shadow-[0_0_0_3px_rgba(139,92,246,0.15)]'
          : 'border-border shadow-node hover:border-violet-300 hover:shadow-card-hover',
        data.hasError && '!border-rose-400 !shadow-glow-rose'
      )}
    >
      {/* Dark system header */}
      <div className="bg-slate-800 px-3.5 py-2.5 flex items-center gap-2.5">
        <div className={clsx(
          'w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0',
          isActive ? 'bg-violet-500/30 animate-pulse' : 'bg-slate-700'
        )}>
          <Cpu className="w-3.5 h-3.5 text-violet-300" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-bold text-white truncate">{data.label || 'System Action'}</p>
          <p className="text-[9px] font-mono text-slate-400 truncate">
            {data.actionId ? `POST /${data.actionId}` : 'NO_ENDPOINT_SELECTED'}
          </p>
        </div>
        {isActive && <span className="w-2 h-2 rounded-full bg-violet-400 animate-ping flex-shrink-0" />}
      </div>

      {/* Payload area */}
      <div className="p-3.5 bg-white">
        <div className="flex items-center gap-1.5 mb-2">
          <Code2 className="w-3 h-3 text-text-light" />
          <span className="text-[9px] font-bold text-text-light uppercase tracking-wider">Payload</span>
        </div>

        {paramKeys.length > 0 ? (
          <div className="bg-slate-900 rounded-xl p-2.5 overflow-hidden font-mono">
            <div className="text-[10px] text-slate-400 mb-1.5">{'{'}</div>
            {paramKeys.slice(0, 3).map((k, i) => (
              <motion.div
                key={k}
                className="flex gap-1 pl-3 text-[9px] leading-tight"
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <span className="text-violet-400">"{k}"</span>
                <span className="text-slate-500">:</span>
                <span className="text-emerald-400 truncate">
                  "{(data.actionParams as Record<string, string>)[k] || '...'}"
                </span>
              </motion.div>
            ))}
            {paramKeys.length > 3 && (
              <div className="pl-3 text-[9px] text-slate-600 italic">… +{paramKeys.length - 3} more</div>
            )}
            <div className="text-[10px] text-slate-400 mt-1">{'}'}</div>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-1.5 py-3 border border-dashed border-slate-200 rounded-xl bg-slate-50">
            <Link2 className="w-3 h-3 text-text-xlight" />
            <span className="text-[10px] text-text-light italic">No integration configured</span>
          </div>
        )}
      </div>

      {data.hasError && (
        <div className="border-t border-rose-100 bg-rose-50 px-3.5 py-1.5 flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3 text-rose-500 flex-shrink-0" />
          <p className="text-[9px] text-rose-600 font-medium truncate">{data.errorMessage as string}</p>
        </div>
      )}

      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !border-2 !border-violet-400 !bg-white" />
      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !border-2 !border-violet-400 !bg-white" />
    </motion.div>
  );
});
AutomatedStepNode.displayName = 'AutomatedStepNode';

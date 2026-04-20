import { memo } from 'react';
import { Handle, Position, type NodeProps, type Node } from '@xyflow/react';
import { motion } from 'framer-motion';
import { GitBranch, AlertTriangle } from 'lucide-react';
import type { DecisionNodeData } from '../../types';
import { useWorkflowStore } from '../../store/workflowStore';
import clsx from 'clsx';

export const DecisionNode = memo(({ id, data, selected }: NodeProps<Node<DecisionNodeData>>) => {
  const isActive = useWorkflowStore((s) => s.activeSimulationNodeId === id);

  return (
    <motion.div
      initial={{ scale: 0.75, opacity: 0, rotate: -5 }}
      animate={{ scale: 1, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className={clsx(
        'relative flex flex-col items-center',
        isActive && 'z-50'
      )}
      style={{ width: 220 }}
    >
      {/* Diamond shape */}
      <div
        className={clsx(
          'relative w-[180px] h-[80px] flex items-center justify-center',
          'transition-all duration-200'
        )}
        style={{ perspective: 800 }}
      >
        {/* Diamond SVG background */}
        <svg
          viewBox="0 0 180 80"
          className="absolute inset-0 w-full h-full"
          style={{ overflow: 'visible' }}
        >
          <polygon
            points="90,4 176,40 90,76 4,40"
            fill="white"
            stroke={
              isActive ? '#a855f7' :
              selected ? '#8b5cf6' :
              data.hasError ? '#f43f5e' : '#e2e8f0'
            }
            strokeWidth={isActive || selected ? 2 : 1.5}
            style={{
              filter: isActive
                ? 'drop-shadow(0 0 12px rgba(168,85,247,0.5))'
                : selected
                ? 'drop-shadow(0 0 6px rgba(139,92,246,0.25))'
                : 'drop-shadow(0 4px 6px rgba(0,0,0,0.06))',
            }}
          />
          {/* Gradient fill overlay */}
          <defs>
            <linearGradient id={`decision-grad-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isActive ? '#f3e8ff' : '#fdf4ff'} />
              <stop offset="100%" stopColor={isActive ? '#ede9fe' : '#f5f3ff'} />
            </linearGradient>
          </defs>
          <polygon
            points="90,5 175,40 90,75 5,40"
            fill={`url(#decision-grad-${id})`}
          />
        </svg>

        {/* Center content */}
        <div className="relative z-10 flex flex-col items-center gap-1 px-10">
          <div className={clsx(
            'w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0',
            isActive ? 'bg-purple-200 animate-pulse' : 'bg-purple-100'
          )}>
            <GitBranch className="w-3.5 h-3.5 text-purple-600" />
          </div>
          <p className="text-[11px] font-black text-text-main truncate max-w-[120px] text-center leading-tight">
            {data.label || 'Decision'}
          </p>
        </div>

        {isActive && (
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-purple-400 animate-ping" />
        )}
      </div>

      {/* Condition label */}
      {data.condition && (
        <div className="mt-1 px-2 py-0.5 bg-purple-50 border border-purple-100 rounded-lg text-[9px] text-purple-700 font-mono max-w-[180px] truncate text-center">
          {data.condition}
        </div>
      )}

      {/* YES / NO branch labels */}
      <div className="flex justify-between w-[200px] mt-1 px-2">
        <div className="flex items-center gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-[9px] font-bold text-emerald-600">{data.trueLabel || 'Yes'}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[9px] font-bold text-rose-500">{data.falseLabel || 'No'}</span>
          <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />
        </div>
      </div>

      {data.hasError && (
        <div className="mt-1 flex items-center gap-1 px-2 py-1 bg-rose-50 border border-rose-200 rounded-lg">
          <AlertTriangle className="w-3 h-3 text-rose-500 flex-shrink-0" />
          <p className="text-[9px] text-rose-600 font-medium truncate max-w-[160px]">
            {data.errorMessage as string}
          </p>
        </div>
      )}

      {/* Handles */}
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !border-2 !border-purple-400 !bg-white !-top-[44px]" />
      {/* Left = Yes (true path) */}
      <Handle
        type="source"
        position={Position.Left}
        id="yes"
        className="!w-3 !h-3 !border-2 !border-emerald-400 !bg-white !-left-[20px] !top-[50%]"
      />
      {/* Right = No (false path) */}
      <Handle
        type="source"
        position={Position.Right}
        id="no"
        className="!w-3 !h-3 !border-2 !border-rose-400 !bg-white !-right-[20px] !top-[50%]"
      />
    </motion.div>
  );
});
DecisionNode.displayName = 'DecisionNode';

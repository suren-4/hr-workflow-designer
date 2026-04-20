import { useCallback, useRef, useState, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Panel,
  type Node,
  type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng } from 'html-to-image';
import { useWorkflowStore } from '../store/workflowStore';
import { StartNode } from './nodes/StartNode';
import { TaskNode } from './nodes/TaskNode';
import { ApprovalNode } from './nodes/ApprovalNode';
import { AutomatedStepNode } from './nodes/AutomatedStepNode';
import { DecisionNode } from './nodes/DecisionNode';
import { EndNode } from './nodes/EndNode';
import {
  Play, Wand2, Layers, AlertTriangle, Loader2,
  CheckCircle2, Download, LayoutTemplate,
} from 'lucide-react';
import type { NodeType, WorkflowNodeData } from '../types';

const nodeTypes: NodeTypes = {
  startNode: StartNode as any,
  taskNode: TaskNode as any,
  approvalNode: ApprovalNode as any,
  automatedStepNode: AutomatedStepNode as any,
  decisionNode: DecisionNode as any,
  endNode: EndNode as any,
};

interface WorkflowCanvasProps {
  onOpenTemplates: () => void;
}

export const WorkflowCanvas = ({ onOpenTemplates }: WorkflowCanvasProps) => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [justDropped, setJustDropped] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const {
    nodes, edges,
    onNodesChange, onEdgesChange, onConnect,
    addNode, setSelectedNodeId,
    validationErrors, setShowSandbox, validate, applyLayout,
    isSimulating, runSimulation, exportWorkflow, undo, redo,
  } = useWorkflowStore();

  const onInit = useCallback((instance: any) => {
    instance.fitView({ padding: 0.15 });
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback(() => setIsDragOver(false), []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const type = e.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type || !reactFlowWrapper.current) return;

      const bounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = {
        x: e.clientX - bounds.left - 130,
        y: e.clientY - bounds.top - 60,
      };

      addNode({
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: getDefaultData(type),
      } as Node<WorkflowNodeData>);

      setJustDropped(true);
      setTimeout(() => setJustDropped(false), 800);
    },
    [addNode]
  );

  const onNodeClick = useCallback((_: unknown, node: Node) => {
    setSelectedNodeId(node.id);
  }, [setSelectedNodeId]);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  const handleRun = () => {
    const errors = validate();
    if (errors.filter(e => e.severity === 'error').length === 0) {
      setShowSandbox(true);
      runSimulation();
    } else {
      setShowSandbox(true);
    }
  };

  // ─── Export to PNG ──────────────────────────────────────────────────────
  const handleExportPng = useCallback(async () => {
    if (!reactFlowWrapper.current || isExporting) return;
    setIsExporting(true);
    try {
      const dataUrl = await toPng(reactFlowWrapper.current, {
        backgroundColor: '#f0f2f7',
        pixelRatio: 2,
        filter: (el) => {
          // Exclude the toolbar panels from the export
          if (el instanceof HTMLElement && el.classList.contains('react-flow__panel')) return false;
          return true;
        },
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `workflow-${Date.now()}.png`;
      a.click();
    } catch (err) {
      console.error('PNG export failed:', err);
    } finally {
      setIsExporting(false);
    }
  }, [isExporting]);

  // ─── Keyboard Shortcut Handler ──────────────────────────────────────────
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const ctrl = e.ctrlKey || e.metaKey;

      if (ctrl && e.key === 'z') { e.preventDefault(); undo(); }
      if (ctrl && e.key === 'y') { e.preventDefault(); redo(); }
      if (ctrl && e.key === 's') { e.preventDefault(); exportWorkflow(); }
      if (ctrl && e.shiftKey && e.key === 'L') { e.preventDefault(); applyLayout(); }
      if (ctrl && e.key === 'Enter') { e.preventDefault(); handleRun(); }
      if (ctrl && e.shiftKey && e.key === 'V') { e.preventDefault(); validate(); }
      if (ctrl && e.key === 't') { e.preventDefault(); onOpenTemplates(); }
      if (ctrl && e.shiftKey && e.key === 'E') { e.preventDefault(); handleExportPng(); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [undo, redo, exportWorkflow, applyLayout, validate, onOpenTemplates, handleExportPng]);

  const errorCount = validationErrors.filter(e => e.severity === 'error').length;
  const warnCount  = validationErrors.filter(e => e.severity === 'warning').length;

  return (
    <div
      ref={reactFlowWrapper}
      className={`w-full h-full relative transition-all duration-200 ${isDragOver ? 'drop-highlight' : ''}`}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={onInit}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        fitView
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: '#94a3b8', strokeWidth: 1.75 },
        }}
      >
        <Background />
        <Controls position="bottom-right" />
        <MiniMap
          position="bottom-right"
          style={{ bottom: '120px' }}
          zoomable
          pannable
          nodeStrokeWidth={3}
        />

        {/* ── Top-right Floating Toolbar ── */}
        <Panel position="top-right">
          <motion.div
            className="flex items-center gap-2 bg-white/90 backdrop-blur-md border border-border rounded-2xl px-3 py-2 shadow-panel"
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 300 }}
          >
            {/* Template Gallery */}
            <button
              onClick={onOpenTemplates}
              className="btn btn-ghost btn-sm gap-1.5"
              title="Template Gallery (Ctrl+T)"
            >
              <LayoutTemplate className="w-3.5 h-3.5 text-brand-500" />
              <span className="hidden sm:inline">Templates</span>
            </button>

            <div className="w-px h-5 bg-border" />

            <button
              onClick={applyLayout}
              className="btn btn-ghost btn-sm gap-1.5"
              title="Magic Auto-Layout (Ctrl+Shift+L)"
            >
              <Wand2 className="w-3.5 h-3.5 text-violet-500" />
              <span className="hidden sm:inline">Auto-Layout</span>
            </button>

            <div className="w-px h-5 bg-border" />

            {/* Export PNG */}
            <button
              onClick={handleExportPng}
              disabled={isExporting || nodes.length === 0}
              className="btn btn-ghost btn-sm gap-1.5 disabled:opacity-40"
              title="Export as PNG (Ctrl+Shift+E)"
            >
              {isExporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-text-muted" />
              ) : (
                <Download className="w-3.5 h-3.5 text-emerald-500" />
              )}
              <span className="hidden sm:inline">Export PNG</span>
            </button>

            <div className="w-px h-5 bg-border" />

            <button
              onClick={handleRun}
              disabled={isSimulating}
              className="btn btn-primary btn-sm gap-2 min-w-[120px] justify-center"
            >
              {isSimulating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Simulating…</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Run Simulation</span>
                </>
              )}
            </button>
          </motion.div>
        </Panel>

        {/* ── Validation Notice ── */}
        <AnimatePresence>
          {validationErrors.length > 0 && (
            <Panel position="bottom-center">
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 6, opacity: 0 }}
                className="mb-4 flex items-center gap-3 bg-white/95 backdrop-blur-md border border-rose-200 px-4 py-2.5 rounded-2xl shadow-panel"
              >
                <div className="w-6 h-6 rounded-lg bg-rose-50 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-text-main">
                    {errorCount > 0 ? `${errorCount} error${errorCount > 1 ? 's' : ''}` : ''}
                    {errorCount > 0 && warnCount > 0 ? ' · ' : ''}
                    {warnCount > 0 ? `${warnCount} warning${warnCount > 1 ? 's' : ''}` : ''}
                  </p>
                  <p className="text-[10px] text-text-muted">Fix to enable simulation</p>
                </div>
              </motion.div>
            </Panel>
          )}
        </AnimatePresence>

        {/* ── Node/Edge counter ── */}
        <Panel position="bottom-left">
          <motion.div
            className="mb-4 ml-1 flex items-center gap-2 px-3 py-1.5 bg-white/80 backdrop-blur-sm border border-border rounded-xl text-text-light shadow-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="text-[10px] font-mono">
              {nodes.length} nodes · {edges.length} edges
            </span>
          </motion.div>
        </Panel>

        {/* ── Empty state ── */}
        <AnimatePresence>
          {nodes.length === 0 && !isDragOver && (
            <Panel position="top-center" className="pointer-events-none select-none">
              <motion.div
                className="mt-24 flex flex-col items-center gap-3 text-center"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 0.4 }}
              >
                <div className="w-16 h-16 rounded-3xl bg-white/80 border border-dashed border-slate-300 backdrop-blur-sm flex items-center justify-center shadow-card animate-float">
                  <Layers className="w-7 h-7 text-slate-300" />
                </div>
                <div>
                  <p className="text-sm font-bold text-text-sub">Your canvas is empty</p>
                  <p className="text-xs text-text-muted mt-1">
                    Use <span className="font-semibold text-brand-500">Templates</span> to start quickly, or drag nodes from the sidebar
                  </p>
                </div>
              </motion.div>
            </Panel>
          )}
        </AnimatePresence>

        {/* Drop success flash */}
        <AnimatePresence>
          {justDropped && (
            <Panel position="top-center">
              <motion.div
                className="mt-4 flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-xl shadow-glow-emerald text-xs font-semibold"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Node added to canvas
              </motion.div>
            </Panel>
          )}
        </AnimatePresence>
      </ReactFlow>
    </div>
  );
};

/* ── Default node data factory ── */
function getDefaultData(type: NodeType): WorkflowNodeData {
  switch (type) {
    case 'startNode':    return { label: 'Start Workflow', metadata: [] };
    case 'taskNode':     return { label: 'Human Task', description: '', assignee: 'unassigned', dueDate: new Date().toISOString().split('T')[0], customFields: [] };
    case 'approvalNode': return { label: 'Review Step', approverRole: 'Manager', autoApproveThreshold: 80 };
    case 'automatedStepNode': return { label: 'Automation', actionId: '', actionParams: {} };
    case 'decisionNode': return { label: 'Decision Point', condition: 'condition === true', trueLabel: 'Yes', falseLabel: 'No' };
    case 'endNode':      return { label: 'End Process', endMessage: 'Workflow completed.', showSummary: true };
    default:             return { label: 'New Node' } as any;
  }
}

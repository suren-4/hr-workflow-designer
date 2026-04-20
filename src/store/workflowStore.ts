import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react';
import type {
  WorkflowNodeData,
  ValidationError,
  SimulateResponse,
} from '../types';
import { simulate } from '../api/mockApi';

interface WorkflowState {
  nodes: Node<WorkflowNodeData>[];
  edges: Edge[];
  selectedNodeId: string | null;
  validationErrors: ValidationError[];
  simulationResult: SimulateResponse | null;
  isSimulating: boolean;
  activeSimulationNodeId: string | null;
  showSandbox: boolean;
  history: { nodes: Node<WorkflowNodeData>[]; edges: Edge[] }[];
  historyIndex: number;

  // Actions
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: Node<WorkflowNodeData>) => void;
  updateNodeData: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (nodeId: string) => void;
  setSelectedNodeId: (id: string | null) => void;
  validate: () => ValidationError[];
  runSimulation: () => Promise<void>;
  setShowSandbox: (show: boolean) => void;
  clearSimulation: () => void;
  applyLayout: () => void;
  exportWorkflow: () => void;
  importWorkflow: (json: string) => void;
  undo: () => void;
  redo: () => void;
  _pushHistory: () => void;
}

const INITIAL_NODES: Node<WorkflowNodeData>[] = [];
const INITIAL_EDGES: Edge[] = [];

export const useWorkflowStore = create<WorkflowState>()(
  immer((set, get) => ({
    nodes: INITIAL_NODES,
    edges: INITIAL_EDGES,
    selectedNodeId: null,
    validationErrors: [],
    simulationResult: null,
    isSimulating: false,
    activeSimulationNodeId: null,
    showSandbox: false,
    history: [{ nodes: INITIAL_NODES, edges: INITIAL_EDGES }],
    historyIndex: 0,

    onNodesChange: (changes) => {
      set((state) => {
        state.nodes = applyNodeChanges(changes, state.nodes) as Node<WorkflowNodeData>[];
      });
    },

    onEdgesChange: (changes) => {
      set((state) => {
        state.edges = applyEdgeChanges(changes, state.edges);
      });
    },

    onConnect: (connection) => {
      set((state) => {
        state.edges = addEdge(
          { ...connection, animated: true, style: { stroke: '#5a78e7', strokeWidth: 2 } } as any,
          state.edges
        );
      });
      get()._pushHistory();
    },

    addNode: (node) => {
      set((state) => {
        state.nodes.push(node);
      });
      get()._pushHistory();
    },

    updateNodeData: (nodeId, data) => {
      set((state) => {
        const node = state.nodes.find((n: Node<WorkflowNodeData>) => n.id === nodeId);
        if (node) {
          Object.assign(node.data, data);
        }
      });
      // Clear errors for updated node
      set((state) => {
        state.validationErrors = state.validationErrors.filter(
          (e: ValidationError) => e.nodeId !== nodeId
        );
      });
    },

    deleteNode: (nodeId) => {
      set((state) => {
        state.nodes = state.nodes.filter((n: Node<WorkflowNodeData>) => n.id !== nodeId);
        state.edges = state.edges.filter(
          (e: Edge) => e.source !== nodeId && e.target !== nodeId
        );
        if (state.selectedNodeId === nodeId) state.selectedNodeId = null;
      });
      get()._pushHistory();
    },

    setSelectedNodeId: (id) => {
      set({ selectedNodeId: id });
    },

    validate: () => {
      const { nodes, edges } = get();
      const errors: ValidationError[] = [];

      const startNodes = nodes.filter((n: Node<WorkflowNodeData>) => n.type === 'startNode');
      const endNodes = nodes.filter((n: Node<WorkflowNodeData>) => n.type === 'endNode');

      if (startNodes.length === 0) {
        errors.push({ message: 'Workflow must have exactly one Start Node', severity: 'error' });
      }
      if (startNodes.length > 1) {
        startNodes.forEach((n) =>
          errors.push({ nodeId: n.id, message: 'Multiple Start Nodes found', severity: 'error' })
        );
      }
      if (endNodes.length === 0) {
        errors.push({ message: 'Workflow must have at least one End Node', severity: 'error' });
      }

      // Check for disconnected nodes
      const connectedIds = new Set<string>();
      edges.forEach((e: Edge) => {
        connectedIds.add(e.source);
        connectedIds.add(e.target);
      });
      nodes.forEach((n: Node<WorkflowNodeData>) => {
        if (nodes.length > 1 && !connectedIds.has(n.id)) {
          errors.push({
            nodeId: n.id,
            message: `Node "${(n.data as any).label || n.type}" is not connected`,
            severity: 'warning',
          });
        }
      });

      // Mark nodes with errors
      set((state) => {
        state.validationErrors = errors;
        state.nodes = state.nodes.map((n: Node<WorkflowNodeData>) => {
          const nodeErrors = errors.filter((e) => e.nodeId === n.id);
          return {
            ...n,
            data: {
              ...n.data,
              hasError: nodeErrors.length > 0,
              errorMessage: nodeErrors.map((e) => e.message).join(', '),
            },
          };
        });
      });

      return errors;
    },

    runSimulation: async () => {
      const errors = get().validate();
      const hardErrors = errors.filter((e) => e.severity === 'error');
      if (hardErrors.length > 0) {
        set({
          simulationResult: {
            success: false,
            steps: [],
            summary: 'Fix errors before simulating',
            error: hardErrors.map((e) => e.message).join('\n'),
          },
        });
        return;
      }

      set({ isSimulating: true, simulationResult: null, activeSimulationNodeId: null });

      const { nodes, edges } = get();
      try {
        const result = await simulate({
          nodes: nodes.map((n: Node<WorkflowNodeData>) => ({ id: n.id, type: n.type || '', data: n.data })),
          edges: edges.map((e: Edge) => ({ id: e.id, source: e.source, target: e.target })),
        });

        if (result.success && result.steps.length > 0) {
          // Visually "step" through the nodes over time instead of all at once
          let index = 0;
          set({ showSandbox: true }); // Make sure sandbox is visible
          
          // Initial empty result to show steps populating
          set({ simulationResult: { ...result, steps: [] } });

          const interval = setInterval(() => {
            if (index < result.steps.length) {
              const currentStep = result.steps[index];
              set((state) => {
                state.activeSimulationNodeId = currentStep.nodeId;
                if (state.simulationResult) {
                  state.simulationResult.steps.push(currentStep);
                }
              });
              index++;
            } else {
              clearInterval(interval);
              set({ isSimulating: false, activeSimulationNodeId: null });
            }
          }, 800); // 800ms per step visual delay
        } else {
           set({ simulationResult: result, isSimulating: false, activeSimulationNodeId: null });
        }
      } catch (error: any) {
        set({ 
          simulationResult: { success: false, steps: [], summary: 'Simulation Error', error: error.message },
          isSimulating: false,
          activeSimulationNodeId: null
        });
      }
    },

    setShowSandbox: (show) => set({ showSandbox: show }),

    clearSimulation: () => set({ simulationResult: null, isSimulating: false, activeSimulationNodeId: null }),

    applyLayout: () => {
      import('../utils/layout').then(({ getLayoutedElements }) => {
        const { nodes, edges } = get();
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(nodes, edges);
        set({ nodes: layoutedNodes as Node<WorkflowNodeData>[], edges: layoutedEdges });
        get()._pushHistory();
      });
    },

    exportWorkflow: () => {
      const { nodes, edges } = get();
      const data = JSON.stringify({ nodes, edges }, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `workflow-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },

    importWorkflow: (json: string) => {
      try {
        const { nodes, edges } = JSON.parse(json);
        set({ nodes, edges, selectedNodeId: null, validationErrors: [], simulationResult: null });
        get()._pushHistory();
      } catch {
        alert('Invalid workflow JSON file');
      }
    },

    undo: () => {
      const { history, historyIndex } = get();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        const snapshot = history[newIndex];
        set({ nodes: snapshot.nodes, edges: snapshot.edges, historyIndex: newIndex });
      }
    },

    redo: () => {
      const { history, historyIndex } = get();
      if (historyIndex < history.length - 1) {
        const newIndex = historyIndex + 1;
        const snapshot = history[newIndex];
        set({ nodes: snapshot.nodes, edges: snapshot.edges, historyIndex: newIndex });
      }
    },

    _pushHistory: () => {
      const { nodes, edges, history, historyIndex } = get();
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push({ nodes: JSON.parse(JSON.stringify(nodes)), edges: [...edges] });
      set({ 
        history: newHistory.slice(-50), 
        historyIndex: newHistory.length - 1 > 49 ? 49 : newHistory.length - 1 
      });
    },

  }))
);

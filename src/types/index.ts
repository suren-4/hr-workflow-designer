// =====================
// Core Workflow Types
// =====================

export type NodeType =
  | 'startNode'
  | 'taskNode'
  | 'approvalNode'
  | 'automatedStepNode'
  | 'decisionNode'
  | 'endNode';

// ─── Start Node ───────────────────────────────────
export interface StartNodeData {
  label: string;
  metadata: MetadataEntry[];
  hasError?: boolean;
  errorMessage?: string;
  [key: string]: unknown;
}

// ─── Task Node ────────────────────────────────────
export interface TaskNodeData {
  label: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: MetadataEntry[];
  hasError?: boolean;
  errorMessage?: string;
  [key: string]: unknown;
}

// ─── Approval Node ────────────────────────────────
export interface ApprovalNodeData {
  label: string;
  approverRole: string;
  autoApproveThreshold: number;
  hasError?: boolean;
  errorMessage?: string;
  [key: string]: unknown;
}

// ─── Automated Step Node ──────────────────────────
export interface AutomatedStepNodeData {
  label: string;
  actionId: string;
  actionParams: Record<string, string>;
  hasError?: boolean;
  errorMessage?: string;
  [key: string]: unknown;
}

// ─── Decision Node ────────────────────────────────
export interface DecisionNodeData {
  label: string;
  condition: string;
  trueLabel: string;
  falseLabel: string;
  hasError?: boolean;
  errorMessage?: string;
  [key: string]: unknown;
}

// ─── End Node ─────────────────────────────────────
export interface EndNodeData {
  label: string;
  endMessage: string;
  showSummary: boolean;
  hasError?: boolean;
  errorMessage?: string;
  [key: string]: unknown;
}

// ─── Union ────────────────────────────────────────
export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedStepNodeData
  | DecisionNodeData
  | EndNodeData;

// ─── Helper Types ─────────────────────────────────
export interface MetadataEntry {
  key: string;
  value: string;
}

// ─── Mock API Types ───────────────────────────────
export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulateRequest {
  nodes: SimNode[];
  edges: SimEdge[];
}

export interface SimNode {
  id: string;
  type: string;
  data: WorkflowNodeData;
}

export interface SimEdge {
  id: string;
  source: string;
  target: string;
}

export interface SimulationStep {
  nodeId: string;
  nodeType: string;
  label: string;
  status: 'pending' | 'running' | 'success' | 'skipped' | 'error';
  message: string;
  timestamp: string;
}

export interface SimulateResponse {
  success: boolean;
  steps: SimulationStep[];
  summary: string;
  error?: string;
}

// ─── Validation Types ─────────────────────────────
export interface ValidationError {
  nodeId?: string;
  message: string;
  severity: 'error' | 'warning';
}

// ─── Sidebar Item ─────────────────────────────────
export interface SidebarNodeTemplate {
  type: NodeType;
  label: string;
  description: string;
  icon: string;
  color: string;
  defaultData: WorkflowNodeData;
}

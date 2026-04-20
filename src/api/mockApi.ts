// ─────────────────────────────────────────────────
// API Layer (Using native fetch connected to MSW)
// Falls back to in-process simulation if MSW is not
// ready or returns a non-JSON response (e.g. Vite 404)
// ─────────────────────────────────────────────────
import type { AutomationAction, SimulateRequest, SimulateResponse, SimulationStep } from '../types';
import { MOCK_AUTOMATIONS } from '../mocks/handlers';

/** GET /api/automations */
export async function getAutomations(): Promise<AutomationAction[]> {
  try {
    const response = await fetch('/api/automations');
    if (!response.ok) return MOCK_AUTOMATIONS;
    const text = await response.text();
    const parsed = JSON.parse(text);
    return parsed;
  } catch {
    // MSW not ready or fetch failed — return local data directly
    return MOCK_AUTOMATIONS;
  }
}

// ─── In-process BFS simulation (no network needed) ───
function runSimulationLocally(request: SimulateRequest): SimulateResponse {
  const { nodes, edges } = request;

  const adjacency: Record<string, string[]> = {};
  for (const node of nodes) adjacency[node.id] = [];
  for (const edge of edges) {
    if (adjacency[edge.source]) adjacency[edge.source].push(edge.target);
  }

  const startNode = nodes.find((n) => n.type === 'startNode');
  if (!startNode) {
    return { success: false, steps: [], summary: 'Cannot simulate', error: 'No Start Node found.' };
  }

  const steps: SimulationStep[] = [];
  const visited = new Set<string>();
  const queue: string[] = [startNode.id];
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

  while (queue.length > 0) {
    const nodeId = queue.shift()!;
    if (visited.has(nodeId)) continue;
    visited.add(nodeId);

    const node = nodeMap[nodeId];
    if (!node) continue;

    const data = node.data as any;
    const label = data.label || node.type;

    let message = `Executing: ${label}`;
    if (node.type === 'startNode') message = `Initializing workflow: ${label}`;
    else if (node.type === 'taskNode') message = `Assigned task to ${data.assignee || 'system'} → "${label}"`;
    else if (node.type === 'approvalNode') message = `Requesting approval from ${data.approverRole || 'Manager'}`;
    else if (node.type === 'automatedStepNode') message = `Triggered system action: ${data.actionId || 'unknown'}`;
    else if (node.type === 'endNode') message = `Workflow finalized: ${data.endMessage || 'Completed.'}`;

    steps.push({ nodeId: node.id, nodeType: node.type, label, status: 'success', message, timestamp: new Date().toISOString() });

    for (const nextId of adjacency[node.id] || []) {
      if (!visited.has(nextId)) queue.push(nextId);
    }
  }

  const endNode = nodes.find((n) => n.type === 'endNode');
  const endData = endNode?.data as any;
  return {
    success: true,
    steps,
    summary: endData?.endMessage || `Workflow executed successfully through ${steps.length} nodes.`,
  };
}

/** POST /api/simulate */
export async function simulate(request: SimulateRequest): Promise<SimulateResponse> {
  try {
    const response = await fetch('/api/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });

    // Read as text first — avoids crash when body is HTML (Vite 404)
    const text = await response.text();
    if (!text || text.trimStart().startsWith('<')) {
      // MSW didn't intercept (service worker not ready) — run locally
      console.warn('[mockApi] MSW not active, running simulation in-process.');
      return runSimulationLocally(request);
    }

    const data = JSON.parse(text);
    if (!response.ok) {
      throw new Error(data?.error || 'Failed to simulate workflow');
    }
    return data as SimulateResponse;
  } catch (err: any) {
    // If it's already our thrown error, rethrow
    if (err?.message && !err.message.includes('fetch')) throw err;
    // Network/MSW error — run locally as fallback
    console.warn('[mockApi] Fetch failed, running simulation in-process.', err);
    return runSimulationLocally(request);
  }
}

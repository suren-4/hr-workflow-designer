import { http, HttpResponse, delay } from 'msw';
import type { AutomationAction, SimulateRequest, SimulateResponse, SimulationStep } from '../types';

export const MOCK_AUTOMATIONS: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'notify_slack', label: 'Notify Slack Channel', params: ['channel', 'message'] },
  { id: 'update_hrms', label: 'Update HRMS Record', params: ['employeeId', 'field', 'value'] },
  { id: 'schedule_meeting', label: 'Schedule Meeting', params: ['attendees', 'duration'] },
  { id: 'assign_badge', label: 'Assign Access Badge', params: ['employeeId', 'accessLevel'] },
];

export const handlers = [
  // Fetch available automated actions
  http.get('/api/automations', async () => {
    await delay(300); // Simulate network latency
    return HttpResponse.json(MOCK_AUTOMATIONS);
  }),

  // Simulate workflow execution logic
  http.post('/api/simulate', async ({ request }) => {
    await delay(500); // Simulate processing time

    const body = (await request.json()) as SimulateRequest;
    const { nodes, edges } = body;

    // Build adjacency list for BFS
    const adjacency: Record<string, string[]> = {};
    for (const node of nodes) adjacency[node.id] = [];
    for (const edge of edges) {
      if (adjacency[edge.source]) adjacency[edge.source].push(edge.target);
    }

    // Identify start node (assumes exactly one start node from pre-validation)
    const startNode = nodes.find((n) => n.type === 'startNode');
    if (!startNode) {
      return HttpResponse.json({
        success: false,
        steps: [],
        summary: 'Cannot simulate',
        error: 'No Start Node found in workflow bounds.',
      }, { status: 400 });
    }

    // BFS generation of steps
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
      else if (node.type === 'taskNode') message = `Assigned task to ${data.assignee || 'system'} -> "${label}"`;
      else if (node.type === 'approvalNode') message = `Requesting approval from ${data.approverRole || 'Manager'}`;
      else if (node.type === 'automatedStepNode') message = `Triggered system action: ${data.actionId || 'unknown'}`;
      else if (node.type === 'endNode') message = `Workflow finalized: ${data.endMessage || 'Completed.'}`;

      steps.push({
        nodeId: node.id,
        nodeType: node.type,
        label,
        status: 'success',
        message,
        timestamp: new Date().toISOString(),
      });

      for (const nextId of adjacency[node.id] || []) {
        if (!visited.has(nextId)) queue.push(nextId);
      }
    }

    const endNode = nodes.find((n) => n.type === 'endNode');
    const endData = endNode?.data as any;

    const response: SimulateResponse = {
      success: true,
      steps,
      summary: endData?.endMessage || `Workflow executed perfectly through ${steps.length} functional nodes.`,
    };

    return HttpResponse.json(response);
  }),
];

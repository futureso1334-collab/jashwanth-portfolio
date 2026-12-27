import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const data = JSON.parse(await readFile(new URL('../data/workflows.json', import.meta.url), 'utf8'));

test('workflow exports have the expected node and edge counts', () => {
  assert.equal(data['Dental Clinic - Website Booking API'].nodes.length, 29);
  assert.equal(data['Dental Clinic - Website Booking API'].edges.length, 33);
  assert.equal(data['Automated Business Analytics MIS Report'].nodes.length, 28);
  assert.equal(data['Automated Business Analytics MIS Report'].edges.length, 29);
});

test('all workflow edges resolve to known nodes', () => {
  for (const graph of Object.values(data)) {
    const names = new Set(graph.nodes.map(node => node.id));
    for (const edge of graph.edges) {
      assert.ok(names.has(edge.from), `unknown source node: ${edge.from}`);
      assert.ok(names.has(edge.to), `unknown target node: ${edge.to}`);
    }
  }
});

test('workflow exports are represented as inactive', () => {
  for (const graph of Object.values(data)) assert.equal(graph.active, false);
});

test('public graph data contains no raw credentials or parameter payloads', async () => {
  const raw = await readFile(new URL('../data/workflows.json', import.meta.url), 'utf8');
  assert.doesNotMatch(raw, /BOT_TOKEN|api[_-]?key|password|credentials|webhookId|chatId|@gmail\.com|ngrok-free/);
  for (const graph of Object.values(data)) {
    for (const node of graph.nodes) assert.deepEqual(Object.keys(node).sort(), ['id','name','type','x','y']);
  }
});

test('documented scenario endpoints exist and are reachable in the directed graph', () => {
  const scenarios = {
    'Dental Clinic - Website Booking API': [
      [['Booking Webhook','Find Free Slots','Respond to Website']],
      [['Booking Webhook','Notify Clinic'],['Booking Webhook','Format Booked','Respond to Website']],
      [['Booking Webhook','Format Slot Busy','Respond to Website']],
      [['Booking Webhook','Mark Cancelled in Sheet'],['Booking Webhook','Notify Cancellation'],['Booking Webhook','Format Cancelled','Respond to Website']],
      [['Booking Webhook','Format Not Found','Respond to Website']],
    ],
    'Automated Business Analytics MIS Report': [
      [['Daily 9AM Trigger','Build AI Prompt','Gemini AI Summary','Build HTML Report','Merge Report + Excel','Prepare Resend Body','Send via Resend'],['Daily 9AM Trigger','Prepare MIS Rows','Create Excel MIS','Merge Report + Excel']],
      [['Manual Test','Build AI Prompt','Gemini AI Summary','Build HTML Report','Merge Report + Excel','Prepare Resend Body','Send via Resend'],['Manual Test','Prepare MIS Rows','Create Excel MIS','Merge Report + Excel']],
      [['Telegram Poll Timer','Poll Telegram Files','Download Telegram File','Standardize Input','File Type?','Extract CSV','Normalize Columns','Append to Sheet','New Data Ready']],
      [['Company Data Webhook','Standardize Input','File Type?','JSON Rows','Normalize Columns','Append to Sheet','New Data Ready']],
      [['Daily 9AM Trigger','Clean & Validate','Quality Low?','Telegram Quality Alert']],
      [['Error Trigger','Telegram Error Alert']],
    ],
  };
  for (const [name, routes] of Object.entries(scenarios)) {
    const graph = data[name];
    const ids = new Set(graph.nodes.map(node => node.id));
    const adjacency = new Map(graph.nodes.map(node => [node.id, []]));
    for (const edge of graph.edges) adjacency.get(edge.from).push(edge.to);
    const reachable = (from, to) => {
      const queue = [from], seen = new Set(queue);
      while (queue.length) {
        const current = queue.shift();
        if (current === to) return true;
        for (const next of adjacency.get(current) || []) if (!seen.has(next)) { seen.add(next); queue.push(next); }
      }
      return false;
    };
    for (const scenario of routes) for (const route of scenario) for (const [index, node] of route.entries()) {
      assert.ok(ids.has(node), `${name}: missing scenario node ${node}`);
      if (index > 0) assert.ok(reachable(route[index - 1], node), `${name}: no directed path ${route[index - 1]} -> ${node}`);
    }
  }
});

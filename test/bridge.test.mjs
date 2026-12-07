// Runs the bridge between an in-memory MCP client and a fake hosted server.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { after, test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import {
  CallToolRequestSchema,
  ElicitRequestSchema,
  ListToolsRequestSchema,
  isInitializeRequest,
} from '@modelcontextprotocol/sdk/types.js';
import { createBridge } from '../dist/bridge.js';
import { VERSION } from '../dist/version.js';

const KEY = 'sk_test_key';
const SNAPSHOT = { instructions: 'snapshot instructions', tools: [{ name: 'snap_tool', inputSchema: { type: 'object' } }] };

function fakeHostedServer() {
  const server = new Server({ name: 'fake-datafor', version: '0.0.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, () => ({
    tools: [
      { name: 'echo', inputSchema: { type: 'object', properties: { text: { type: 'string' } } } },
      { name: 'ask', inputSchema: { type: 'object' } },
    ],
  }));
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === 'echo') {
      return { content: [{ type: 'text', text: `echo:${request.params.arguments?.text}` }] };
    }
    if (!server.getClientCapabilities()?.elicitation) return { content: [{ type: 'text', text: 'no-elicitation' }] };
    const answer = await server.elicitInput({
      message: 'Spend up to 5 credits?',
      requestedSchema: { type: 'object', properties: { approve: { type: 'string', enum: ['yes', 'no'] } }, required: ['approve'] },
    });
    return { content: [{ type: 'text', text: `action:${answer.action}:${answer.content?.approve ?? ''}` }] };
  });
  return server;
}

/** A stateful Streamable HTTP endpoint that, like mcp.datafor.dev, answers 404 for unknown sessions. */
async function startHosted() {
  const sessions = new Map();
  const authHeaders = [];
  const http = createServer(async (req, res) => {
    authHeaders.push(req.headers.authorization);
    if (req.headers.authorization !== `Bearer ${KEY}`) {
      res.writeHead(401, { 'content-type': 'application/json' }).end('{"error":"invalid_token"}');
      return;
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : undefined;
    const sessionId = req.headers['mcp-session-id'];
    if (sessionId) {
      const session = sessions.get(sessionId);
      if (!session) {
        res
          .writeHead(404, { 'content-type': 'application/json' })
          .end('{"jsonrpc":"2.0","error":{"code":-32001,"message":"Session not found"},"id":null}');
        return;
      }
      await session.transport.handleRequest(req, res, body);
      return;
    }
    if (req.method === 'POST' && isInitializeRequest(body)) {
      const server = fakeHostedServer();
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
        onsessioninitialized: (id) => sessions.set(id, { server, transport }),
        onsessionclosed: (id) => sessions.delete(id),
      });
      await server.connect(transport);
      await transport.handleRequest(req, res, body);
      return;
    }
    res.writeHead(400).end();
  });
  await new Promise((resolve) => http.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${http.address().port}/mcp`,
    sessions,
    authHeaders,
    close: () =>
      new Promise((resolve) => {
        http.closeAllConnections();
        http.close(resolve);
      }),
  };
}

async function connectClient(bridge, elicit) {
  const client = new Client({ name: 'test-client', version: '1.0.0' }, { capabilities: elicit ? { elicitation: { form: {} } } : {} });
  if (elicit) client.setRequestHandler(ElicitRequestSchema, elicit);
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await Promise.all([bridge.server.connect(serverSide), client.connect(clientSide)]);
  return client;
}

const text = (result) => result.content.map((part) => part.text).join('\n');
const quiet = () => {};

const hosted = await startHosted();
after(() => hosted.close());

test('without a key: lists the bundled tools and explains how to get a key', async () => {
  const before = hosted.authHeaders.length;
  const bridge = createBridge({ version: VERSION, snapshot: SNAPSHOT, url: hosted.url, log: quiet });
  const client = await connectClient(bridge);
  assert.equal(client.getInstructions(), 'snapshot instructions');
  assert.deepEqual((await client.listTools()).tools.map((tool) => tool.name), ['snap_tool']);
  const result = await client.callTool({ name: 'snap_tool', arguments: {} });
  assert.equal(result.isError, true);
  assert.match(text(result), /DATAFOR_API_KEY/);
  assert.match(text(result), /app\.datafor\.dev\/api-keys/);
  assert.equal(hosted.authHeaders.length, before, 'no request reaches the hosted server');
  await client.close();
});

test('with a key: lists and calls the hosted tools, sending the key as a bearer token', async () => {
  const bridge = createBridge({ version: VERSION, snapshot: SNAPSHOT, url: hosted.url, apiKey: KEY, log: quiet });
  const client = await connectClient(bridge);
  assert.deepEqual((await client.listTools()).tools.map((tool) => tool.name), ['echo', 'ask']);
  assert.equal(text(await client.callTool({ name: 'echo', arguments: { text: 'hi' } })), 'echo:hi');
  assert.ok(hosted.authHeaders.includes(`Bearer ${KEY}`));
  await bridge.close();
  await client.close();
});

test('a rejected key: tools fall back to the bundle and calls say the key was rejected', async () => {
  const logs = [];
  const bridge = createBridge({ version: VERSION, snapshot: SNAPSHOT, url: hosted.url, apiKey: 'wrong', log: (line) => logs.push(line) });
  const client = await connectClient(bridge);
  assert.deepEqual((await client.listTools()).tools.map((tool) => tool.name), ['snap_tool']);
  assert.match(logs.join('\n'), /401/);
  const result = await client.callTool({ name: 'echo', arguments: { text: 'hi' } });
  assert.equal(result.isError, true);
  assert.match(text(result), /rejected DATAFOR_API_KEY \(401\)/);
  await client.close();
});

test('credit approval forms reach clients that can show them', async () => {
  const asked = [];
  const bridge = createBridge({ version: VERSION, snapshot: SNAPSHOT, url: hosted.url, apiKey: KEY, log: quiet });
  const client = await connectClient(bridge, async (request) => {
    asked.push(request.params.message);
    return { action: 'accept', content: { approve: 'yes' } };
  });
  assert.equal(text(await client.callTool({ name: 'ask', arguments: {} })), 'action:accept:yes');
  assert.deepEqual(asked, ['Spend up to 5 credits?']);
  await bridge.close();
  await client.close();

  const plain = createBridge({ version: VERSION, snapshot: SNAPSHOT, url: hosted.url, apiKey: KEY, log: quiet });
  const plainClient = await connectClient(plain);
  assert.equal(text(await plainClient.callTool({ name: 'ask', arguments: {} })), 'no-elicitation');
  await plain.close();
  await plainClient.close();
});

test('opens a new hosted session when the old one is gone', async () => {
  const bridge = createBridge({ version: VERSION, snapshot: SNAPSHOT, url: hosted.url, apiKey: KEY, log: quiet });
  const client = await connectClient(bridge);
  assert.equal(text(await client.callTool({ name: 'echo', arguments: { text: 'one' } })), 'echo:one');
  hosted.sessions.clear();
  assert.equal(text(await client.callTool({ name: 'echo', arguments: { text: 'two' } })), 'echo:two');
  assert.equal(hosted.sessions.size, 1);
  await bridge.close();
  assert.equal(hosted.sessions.size, 0, 'close() ends the hosted session');
  await client.close();
});

test('package.json and the reported version agree', async () => {
  const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.version, VERSION);
});

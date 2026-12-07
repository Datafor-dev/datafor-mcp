#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { API_KEYS_URL, DEFAULT_MCP_URL, createBridge } from './bridge.js';
import { SNAPSHOT } from './snapshot.js';
import { VERSION } from './version.js';

const HELP = `datafor-mcp ${VERSION}: the datafor.dev MCP server for clients that run a command.

Usage (from an MCP client config):
  command: npx
  args:    ["-y", "datafor-mcp"]
  env:     { "DATAFOR_API_KEY": "sk_..." }

Environment:
  DATAFOR_API_KEY   Your secret key from ${API_KEYS_URL}
  DATAFOR_MCP_URL   Hosted endpoint (default ${DEFAULT_MCP_URL})

Clients that support remote servers can connect ${DEFAULT_MCP_URL} directly and sign in instead.
Docs: https://datafor.dev/docs/mcp`;

const arg = process.argv[2];
if (arg === '--help' || arg === '-h') {
  process.stdout.write(`${HELP}\n`);
  process.exit(0);
}
if (arg === '--version' || arg === '-v') {
  process.stdout.write(`${VERSION}\n`);
  process.exit(0);
}

const apiKey = process.env.DATAFOR_API_KEY?.trim() || undefined;
const url = process.env.DATAFOR_MCP_URL?.trim() || undefined;
const log = (message: string) => process.stderr.write(`[datafor-mcp] ${message}\n`);

if (!apiKey) {
  log(`DATAFOR_API_KEY is not set. Tools are listed, but each call returns setup steps. Get a key at ${API_KEYS_URL}.`);
}

const bridge = createBridge({ version: VERSION, snapshot: SNAPSHOT, apiKey, url, log });
await bridge.server.connect(new StdioServerTransport());

let closing = false;
async function shutdown(): Promise<void> {
  if (closing) return;
  closing = true;
  await bridge.close();
  process.exit(0);
}
process.stdin.on('close', () => void shutdown());
process.on('SIGINT', () => void shutdown());
process.on('SIGTERM', () => void shutdown());

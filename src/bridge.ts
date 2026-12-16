/**
 * A local (stdio) MCP server that forwards every request to the hosted
 * datafor.dev MCP server, authenticated with an API key.
 *
 * Why a bridge and not a second implementation: the hosted server owns tool
 * definitions, prices, credit approvals and results, so a local copy could
 * only drift from it. The bridge adds what a remote URL cannot give some
 * clients: a command to run, an API key from the environment instead of an
 * OAuth sign-in, and a tool list that works before a key is set (from the
 * bundled snapshot), which lets directories inspect the server.
 */
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport, StreamableHTTPError } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import {
  CallToolRequestSchema,
  ElicitRequestSchema,
  ElicitResultSchema,
  ListToolsRequestSchema,
  McpError,
  type CallToolResult,
  type Tool,
} from '@modelcontextprotocol/sdk/types.js';

export const DEFAULT_MCP_URL = 'https://mcp.datafor.dev/mcp';
export const API_KEYS_URL = 'https://app.datafor.dev/api-keys';

/** A scraper run plus a credit approval form can take minutes; the hosted server bounds both. */
const CALL_TIMEOUT_MS = 15 * 60_000;
/** The hosted server waits up to 10 minutes for an answer to a credit approval form. */
const ELICIT_TIMEOUT_MS = 10 * 60_000;

/** The hosted server's instructions and tools, captured by scripts/snapshot.mjs. */
export interface Snapshot {
  instructions: string;
  tools: Tool[];
}

export interface BridgeOptions {
  version: string;
  snapshot: Snapshot;
  /** A datafor.dev secret key (sk_…). Without one, tools are listed but calls return setup steps. */
  apiKey?: string;
  /** The hosted MCP endpoint; override only to test against another deployment. */
  url?: string;
  /** Where diagnostics go. stdout belongs to the MCP protocol, so the default is stderr. */
  log?: (message: string) => void;
}

export interface Bridge {
  server: Server;
  /** Ends the hosted session, if one was opened. */
  close(): Promise<void>;
}

export function missingKeyMessage(): string {
  return [
    'datafor.dev needs an API key before it can run this tool.',
    `1. Create a key at ${API_KEYS_URL} (the free plan needs no card).`,
    '2. Set DATAFOR_API_KEY to that key in this MCP server\'s environment (the "env" block of your MCP client config).',
    '3. Restart the MCP server.',
    'Clients that support remote MCP servers can skip the key: connect https://mcp.datafor.dev/mcp and sign in instead.',
  ].join('\n');
}

function errorResult(text: string): CallToolResult {
  return { isError: true, content: [{ type: 'text', text }] };
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** What the user should read when the hosted server cannot be used. */
export function friendlyError(error: unknown, url: string): string {
  if (error instanceof StreamableHTTPError) {
    if (error.code === 401) {
      return `datafor.dev rejected DATAFOR_API_KEY (401). Check that the key is active at ${API_KEYS_URL}, update the MCP server's environment and restart it.`;
    }
    if (error.code === 403) {
      return `This API key is not allowed to use the MCP server (403). Create a new key at ${API_KEYS_URL}.`;
    }
  }
  if (error instanceof McpError) return `datafor.dev returned an error: ${error.message}`;
  return `Could not reach datafor.dev at ${url}: ${describe(error)}`;
}

/** The hosted server ended our session (idle timeout or redeploy): open a new one and try again. */
function sessionGone(error: unknown): boolean {
  return error instanceof StreamableHTTPError && error.code === 404;
}

export function createBridge(options: BridgeOptions): Bridge {
  const url = options.url ?? DEFAULT_MCP_URL;
  const log = options.log ?? ((message: string) => process.stderr.write(`[datafor-mcp] ${message}\n`));

  const server = new Server(
    { name: 'datafor', title: 'datafor.dev', version: options.version, websiteUrl: 'https://datafor.dev' },
    { capabilities: { tools: {} }, instructions: options.snapshot.instructions },
  );

  let remote: Promise<Client> | null = null;

  /**
   * Older clients declare elicitation as {} (form only); newer ones list the modes.
   * The hosted server only sends form requests.
   */
  function clientTakesForms(): boolean {
    const elicitation = server.getClientCapabilities()?.elicitation as Record<string, unknown> | undefined;
    return Boolean(elicitation && (elicitation.form || Object.keys(elicitation).length === 0));
  }

  async function connect(apiKey: string): Promise<Client> {
    // Credit approval forms reach the user only if their client can show them;
    // otherwise the hosted server falls back to asking in the chat.
    const forms = clientTakesForms();
    const client = new Client(
      { name: 'datafor-mcp', version: options.version },
      { capabilities: forms ? { elicitation: { form: {} } } : {} },
    );
    if (forms) {
      client.setRequestHandler(ElicitRequestSchema, (request) =>
        server.request({ method: 'elicitation/create', params: request.params }, ElicitResultSchema, {
          timeout: ELICIT_TIMEOUT_MS,
        }),
      );
    }
    const transport = new StreamableHTTPClientTransport(new URL(url), {
      requestInit: {
        headers: { Authorization: `Bearer ${apiKey}`, 'User-Agent': `datafor-mcp/${options.version}` },
      },
    });
    await client.connect(transport);
    return client;
  }

  function getRemote(apiKey: string): Promise<Client> {
    remote ??= connect(apiKey).catch((error: unknown) => {
      remote = null;
      throw error;
    });
    return remote;
  }

  async function dropRemote(): Promise<void> {
    const previous = remote;
    remote = null;
    if (!previous) return;
    try {
      await (await previous).close();
    } catch {
      // Already gone.
    }
  }

  async function withRemote<T>(apiKey: string, run: (client: Client) => Promise<T>): Promise<T> {
    try {
      return await run(await getRemote(apiKey));
    } catch (error) {
      if (!sessionGone(error)) throw error;
      // A request that hit a missing session never ran, so repeating it cannot spend twice.
      await dropRemote();
      return run(await getRemote(apiKey));
    }
  }

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    if (!options.apiKey) return { tools: options.snapshot.tools };
    try {
      const tools: Tool[] = [];
      let cursor: string | undefined;
      do {
        const page = await withRemote(options.apiKey, (client) => client.listTools(cursor ? { cursor } : undefined));
        tools.push(...page.tools);
        cursor = page.nextCursor;
      } while (cursor);
      return { tools };
    } catch (error) {
      log(`${friendlyError(error, url)} Listing the bundled tools instead.`);
      return { tools: options.snapshot.tools };
    }
  });

  server.setRequestHandler(CallToolRequestSchema, async (request): Promise<CallToolResult> => {
    if (!options.apiKey) return errorResult(missingKeyMessage());
    try {
      const result = await withRemote(options.apiKey, (client) =>
        client.callTool(request.params, undefined, { timeout: CALL_TIMEOUT_MS, resetTimeoutOnProgress: true }),
      );
      return result as CallToolResult;
    } catch (error) {
      return errorResult(friendlyError(error, url));
    }
  });

  return {
    server,
    async close() {
      const previous = remote;
      remote = null;
      if (!previous) return;
      try {
        const client = await previous;
        const transport = client.transport as StreamableHTTPClientTransport | undefined;
        if (transport?.sessionId) await transport.terminateSession();
        await client.close();
      } catch {
        // Closing is best effort: the hosted server also ends idle sessions on its own.
      }
    },
  };
}

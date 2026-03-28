/**
 * MCP server helpers for Partitura plugins.
 *
 * Creates stdio-based MCP servers pre-configured for Partitura's transport.
 * Tools registered via defineTools() get proper bubble text display in the UI.
 *
 * @example
 * ```ts
 * import { createMCPServer, defineTools } from '@partitura/sdk';
 *
 * const server = createMCPServer({ name: 'rpg-tools' });
 *
 * defineTools(server, {
 *   roll_dice: {
 *     description: 'Roll polyhedral dice',
 *     bubbleText: '{agent} rolling dice',
 *     inputSchema: {
 *       type: 'object',
 *       properties: { sides: { type: 'number', default: 20 } },
 *     },
 *     execute: async ({ sides }) => {
 *       const result = Math.floor(Math.random() * (sides ?? 20)) + 1;
 *       return { content: [{ type: 'text', text: `Rolled a ${result}` }] };
 *     },
 *   },
 * });
 *
 * server.start();
 * ```
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

/** Options for creating an MCP server */
export interface MCPServerOptions {
  /** Server name (should match mcpPackages.id in plugin.yaml) */
  name: string;
  /** Server version (default: "1.0.0") */
  version?: string;
}

/** A tool definition for a Partitura plugin */
export interface ToolDefinition {
  /** Short description shown in tool listing */
  description: string;
  /** UI display text with {agent} placeholder (e.g., "{agent} rolling dice") */
  bubbleText?: string;
  /** JSON Schema for tool input */
  inputSchema?: Record<string, unknown>;
  /** Tool execution function */
  execute: ToolHandler;
}

/** Tool handler function */
export type ToolHandler = (input: Record<string, unknown>) => Promise<ToolResult>;

/** Tool execution result */
export interface ToolResult {
  content: Array<{ type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string }>;
  isError?: boolean;
}

/** Wrapped MCP server with Partitura helpers */
export interface PartituraServer {
  /** The underlying MCP SDK server */
  readonly server: Server;
  /** Start serving on stdio */
  start(): Promise<void>;
}

/** Create a new MCP server pre-configured for Partitura */
export function createMCPServer(options: MCPServerOptions): PartituraServer {
  const server = new Server(
    { name: options.name, version: options.version ?? '1.0.0' },
    { capabilities: { tools: {} } },
  );

  return {
    server,
    async start() {
      const transport = new StdioServerTransport();
      await server.connect(transport);
      // Keep process alive
      process.stdin.resume();
    },
  };
}

/** Define tools on a Partitura MCP server */
export function defineTools(
  partituraServer: PartituraServer,
  tools: Record<string, ToolDefinition>,
): void {
  const { server } = partituraServer;

  // Register tools/list handler
  server.setRequestHandler(
    { method: 'tools/list' } as any,
    async () => ({
      tools: Object.entries(tools).map(([name, def]) => ({
        name,
        description: def.description,
        inputSchema: def.inputSchema ?? { type: 'object', properties: {} },
      })),
    }),
  );

  // Register tools/call handler
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (server as any).setRequestHandler(
    { method: 'tools/call' },
    async (request: any) => {
      const toolName = request.params?.name as string;
      const args = (request.params?.arguments ?? {}) as Record<string, unknown>;

      const tool = tools[toolName];
      if (!tool) {
        return {
          content: [{ type: 'text' as const, text: `Unknown tool: ${toolName}` }],
          isError: true,
        };
      }

      try {
        return await tool.execute(args);
      } catch (error) {
        return {
          content: [{ type: 'text' as const, text: `Error: ${error}` }],
          isError: true,
        };
      }
    },
  );
}

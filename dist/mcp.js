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
/** Create a new MCP server pre-configured for Partitura */
export function createMCPServer(options) {
    const server = new Server({ name: options.name, version: options.version ?? '1.0.0' }, { capabilities: { tools: {} } });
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
export function defineTools(partituraServer, tools) {
    const { server } = partituraServer;
    // Register tools/list handler
    server.setRequestHandler({ method: 'tools/list' }, async () => ({
        tools: Object.entries(tools).map(([name, def]) => ({
            name,
            description: def.description,
            inputSchema: def.inputSchema ?? { type: 'object', properties: {} },
        })),
    }));
    // Register tools/call handler
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    server.setRequestHandler({ method: 'tools/call' }, async (request) => {
        const toolName = request.params?.name;
        const args = (request.params?.arguments ?? {});
        const tool = tools[toolName];
        if (!tool) {
            return {
                content: [{ type: 'text', text: `Unknown tool: ${toolName}` }],
                isError: true,
            };
        }
        try {
            return await tool.execute(args);
        }
        catch (error) {
            return {
                content: [{ type: 'text', text: `Error: ${error}` }],
                isError: true,
            };
        }
    });
}
//# sourceMappingURL=mcp.js.map
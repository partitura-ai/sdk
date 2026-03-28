# @partitura/sdk

SDK for building [Partitura](https://www.partitura-ai.com) plugins.

## Install

```bash
npm install @partitura/sdk
```

## Three Entry Points

### 1. MCP Tool Servers (server-side)

Build custom tools that AI agents can use:

```typescript
import { createMCPServer, defineTools, PluginContext } from '@partitura/sdk';

const ctx = new PluginContext();
const server = createMCPServer({ name: 'my-tools' });

defineTools(server, {
  my_tool: {
    description: 'Does something useful',
    bubbleText: '{agent} using my tool',
    inputSchema: {
      type: 'object',
      properties: {
        input: { type: 'string', description: 'The input' },
      },
      required: ['input'],
    },
    execute: async ({ input }) => {
      const apiKey = await ctx.getConfig('api_key');
      // ... your logic
      return { content: [{ type: 'text', text: `Result: ${input}` }] };
    },
  },
});

server.start();
```

### 2. WebView Stages (client-side)

Communicate with Partitura from stage HTML:

```html
<script type="module">
  import { createStage } from '@partitura/sdk/stage';

  const stage = createStage();

  // Receive messages from agents
  stage.onMessage((msg) => {
    console.log('Agent says:', msg.text);
  });

  // Send messages to the active agent
  document.getElementById('btn').onclick = () => {
    stage.sendToAgent('Hello from the stage!');
  };
</script>
```

### 3. Extended API (client-side, v2)

For view replacements and rich plugin WebViews:

```typescript
// Agent management
const agents = await Partitura.api.agents.list();
await Partitura.api.agents.deliverPrompt('maestro', 'Start the task');

// UI control
Partitura.api.ui.toast('Done!', 'success');

// Config
const value = await Partitura.api.config.get('api_key');

// Generic backend proxy
const res = await Partitura.api.fetch('/management/agents');
```

## Type-Safe Plugin Manifests

```typescript
import type { PluginManifest } from '@partitura/sdk/types';

const manifest: PluginManifest = {
  apiVersion: 'partitura.dev/v1',
  kind: 'Plugin',
  metadata: {
    name: 'my-plugin',
    version: '1.0.0',
    displayName: 'My Plugin',
    description: 'Does cool things',
  },
  contributions: {
    mcpPackages: [{
      id: 'my-tools',
      name: 'My Tools',
      transport: 'stdio',
      command: 'node',
      args: ['mcp-servers/index.js'],
    }],
  },
};
```

## All 38 Contribution Types

See the [Plugin Documentation](https://www.partitura-ai.com/docs/plugins) for the full manifest reference.

## License

MIT

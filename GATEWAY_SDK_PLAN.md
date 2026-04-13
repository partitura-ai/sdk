# Partitura Gateway SDK - Design Proposal

## Overview

The `@partitura/sdk` package will be expanded with a new **Gateway** module for accessing Partitura's unified API. Unlike OpenRouter's "JSON parser" approach, this SDK will be **intuitive, type-safe, and feel natural** to use.

## Why a New SDK?

OpenRouter's SDK is essentially:
```ts
// OpenRouter style - DISJOINTED
const response = await openrouter.chat.completions.create({
  model: "anthropic/claude-3-5-sonnet",
  messages: [{ role: "user", content: "Hello" }]
})
```

It exposes raw API parameters without abstractions. A **real SDK** should feel like:
```ts
// Partitura Gateway style - NATURAL
const partitura = new Partitura({ token: "plt_..." })
const agent = partitura.agent({ model: "claude-3-5-sonnet" })

const response = await agent.chat("Hello")
```

## Design Principles

1. **Developer Experience First** - Natural language method names, sensible defaults, helpful errors
2. **Type Safety** - Full TypeScript support with inference
3. **Minimal Boilerplate** - Get started in <30 seconds
4. **Consistent Patterns** - Same API surface across all models
5. **Transparent Credits** - Easy balance checks, usage tracking

## Proposed API

### Quick Start
```ts
import { Partitura } from '@partitura/sdk/gateway'

// Initialize with your API token
const partitura = new Partitura({
  token: process.env.PARTITURA_TOKEN  // plt_xxx
})

// Simple chat (defaults to Claude Sonnet 4)
const response = await partitura.chat("What is the meaning of life?")

// Or use a specific model
const agent = partitura.agent({
  model: "anthropic/claude-3-5-sonnet",
  system: "You are a helpful assistant."
})

const response = await agent.chat("Hello!")
```

### Voice (Real-time)
```ts
const voice = partitura.voice({
  model: "gemini-3.1-flash-live",
  voice: "Charon"
})

voice.on("speaking", (text) => console.log("Agent:", text))
voice.on("user-speech", (text) => console.log("User:", text))

await voice.connect()

// Speak to the agent
await voice.say("Tell me about Partitura")

// Listen
await voice.listen()

// End session
await voice.disconnect()
```

### Streaming
```ts
const stream = await agent.chatStream("Write a story about AI")

for await (const chunk of stream) {
  process.stdout.write(chunk.text)
}
```

### Credits & Usage
```ts
// Check balance
const balance = await partitura.credits()
console.log(`You have ${balance.credits} credits`)

// Monitor usage in real-time
const agent = partitura.agent({ model: "claude-3-5-sonnet" })
agent.on("usage", (usage) => {
  console.log(`Used ${usage.credits} credits`)
})
```

## Package Structure

```
@partitura/sdk
├── package.json
├── src/
│   ├── index.ts           # Main exports
│   ├── gateway/
│   │   ├── client.ts      # Main Partitura class
│   │   ├── agent.ts      # Chat agent abstraction
│   │   ├── voice.ts       # Real-time voice session
│   │   ├── types.ts       # Shared types
│   │   ├── errors.ts      # Custom error classes
│   │   └── utils/
│   │       ├── audio.ts   # Audio processing helpers
│   │       └── credits.ts # Credit utilities
│   └── legacy/            # Existing SDK (MCP, stages)
└── README.md
```

## Key Features

### 1. Smart Model Resolution
```ts
// Instead of "anthropic/claude-3-5-sonnet"
// Just use the model name, SDK handles provider prefix
const agent = partitura.agent({ model: "claude-3-5-sonnet" })
const agent = partitura.agent({ model: "gpt-4o" })
const agent = partitura.agent({ model: "gemini-1.5-pro" })
```

### 2. Conversation Memory
```ts
const agent = partitura.agent({
  model: "claude-3-5-sonnet",
  memory: true  // Automatically manages conversation history
})

await agent.chat("My name is John")
const response = await agent.chat("What's my name?")  // Remembers!
```

### 3. Voice Activity Detection (VAD)
```ts
const voice = partitura.voice({
  model: "gemini-3.1-flash-live",
  vad: {
    enabled: true,
    interruptionThreshold: 0.5  // How aggressively to interrupt
  }
})
```

### 4. Structured Outputs
```ts
const agent = partitura.agent({ model: "claude-3-5-sonnet" })

// Define output schema with Zod
const response = await agent.chat("Give me a recipe", {
  schema: z.object({
    title: z.string(),
    ingredients: z.array(z.string()),
    instructions: z.array(z.string())
  })
})

console.log(response.parsed.title)  // Type-safe!
```

### 5. Tool Use
```ts
const agent = partitura.agent({
  model: "claude-3-5-sonnet",
  tools: [
    {
      name: "calculate",
      description: "Calculate a math expression",
      input_schema: { type: "object", properties: { expr: { type: "string" } } },
      execute: async ({ expr }) => evaluate(expr)
    }
  ]
})

const response = await agent.chat("What is 2 + 2?")
```

## Error Handling

```ts
import { Partitura, RateLimitError, InsufficientCreditsError } from '@partitura/sdk/gateway'

try {
  const response = await agent.chat("Hello")
} catch (error) {
  if (error instanceof InsufficientCreditsError) {
    console.log(`Need ${error.required} credits, have ${error.available}`)
    // Prompt user to buy more
  }
  if (error instanceof RateLimitError) {
    console.log(`Wait ${error.retryAfter}ms`)
  }
}
```

## Authentication Options

```ts
// 1. API Token (recommended for server-side)
const partitura = new Partitura({ token: "plt_xxx" })

// 2. Session (browser - automatic from partitura-ai.com)
const partitura = new Partitura()  // Auto-detects session

// 3. Environment variable
// PARTITURA_TOKEN=plt_xxx
const partitura = new Partitura()
```

## Implementation Notes

### Transport Layer
- Use native `fetch` for simplicity
- Implement automatic retry with exponential backoff
- Stream using `ReadableStream` for universal compatibility

### Audio Processing
- Use `AudioWorklet` for mic capture (low latency)
- Implement audio queue for smooth playback
- Handle WebRTC/websocket connections internally

### Credit Deduction
- Show real-time credit estimates before request
- Final deduction happens server-side (trust the server)
- Client-side tracking for UX only

## Repository Structure

Given that the SDK needs to be published separately but developed alongside the website:

```
partitura-sdk/
├── packages/
│   └── gateway/           # New Gateway SDK
│       ├── src/
│       ├── tests/
│       ├── tsconfig.json
│       └── package.json
└── [existing SDK repo structure]
```

**OR** create a new standalone repo `partitura-gateway-sdk`.

## Next Steps

1. Create `@partitura/gateway` as a new package (or add to existing `@partitura/sdk`)
2. Implement the core `Partitura` client class
3. Build the `Agent` abstraction with chat/stream methods
4. Add voice support with WebRTC
5. Write comprehensive tests
6. Publish to npm with documentation site
7. Add to main docs

## Questions to Resolve

1. Should this be a separate package `@partitura/gateway` or part of `@partitura/sdk`?
2. Do we need a Python SDK as well?
3. Should voice support be separate or integrated?
4. How do we want to handle multi-modal (image upload)?

## Timeline Estimate

- Core client + chat: 1 week
- Streaming + tools: 1 week  
- Voice support: 1 week
- Testing + docs: 1 week
- **Total: ~1 month for MVP**

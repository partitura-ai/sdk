/**
 * Gateway SDK - Agent Class
 *
 * An agent is a configured chat session that can maintain conversation history
 * and provide a natural interface for chat completions.
 */
import { resolveModel } from './client.js';
// ── Agent Class ─────────────────────────────────────────────────────────────
/**
 * A configured chat agent with optional memory and tool use.
 *
 * @example
 * ```typescript
 * const agent = partitura.agent({
 *   model: 'claude-3-5-sonnet',
 *   system: 'You are a helpful assistant.',
 *   memory: true,
 *   tools: [
 *     {
 *       name: 'calculate',
 *       description: 'Calculate a math expression',
 *       inputSchema: { type: 'object', properties: { expr: { type: 'string' } } }
 *     }
 *   ]
 * })
 *
 * const response = await agent.chat('What is 2+2?')
 * console.log(response.text)
 * ```
 */
export class Agent {
    id;
    client;
    model;
    system;
    memory;
    maxTokens;
    temperature;
    topP;
    stopSequences;
    tools;
    schema;
    executeTool;
    /** Conversation messages (if memory is enabled) */
    messages = [];
    /** Event listeners */
    listeners = {};
    constructor(options) {
        this.client = options.client;
        this.id = options.id || generateId();
        this.model = options.model || options.client.getDefaultModel();
        this.system = options.system;
        this.memory = options.memory || false;
        this.maxTokens = options.maxTokens;
        this.temperature = options.temperature;
        this.topP = options.topP;
        this.stopSequences = options.stopSequences;
        this.tools = options.tools;
        this.schema = options.schema;
        this.executeTool = options.executeTool;
        // Add system message if provided
        if (this.system) {
            this.messages.push({ role: 'system', content: this.system });
        }
    }
    /**
     * Send a message and get a response
     *
     * If memory is enabled, the conversation history is maintained automatically.
     */
    async chat(message) {
        // Add user message
        this.messages.push({ role: 'user', content: message });
        // Execute the chat loop (handles tool calls if needed)
        const response = await this.executeChat();
        // Add assistant response to history (if memory enabled)
        if (this.memory) {
            this.messages.push({ role: 'assistant', content: response.text });
        }
        else {
            // Remove the user message we just added
            this.messages.pop();
        }
        return response;
    }
    /**
     * Send a message and get a streaming response
     */
    async chatStream(message) {
        this.messages.push({ role: 'user', content: message });
        const agent = this;
        const stream = this.createStream();
        // Execute and return stream
        this.executeChatStream().catch((error) => {
            // Push error to stream
        });
        return stream;
    }
    /**
     * Get current conversation history
     */
    getHistory() {
        return [...this.messages];
    }
    /**
     * Clear conversation history
     */
    clearHistory() {
        // Keep system message if it exists
        const systemMessages = this.messages.filter((m) => m.role === 'system');
        this.messages = systemMessages;
    }
    /**
     * Set the system prompt
     */
    setSystemPrompt(system) {
        // Remove existing system message
        this.messages = this.messages.filter((m) => m.role !== 'system');
        // Add new system message
        this.messages.unshift({ role: 'system', content: system });
    }
    /**
     * Register an event listener
     */
    on(event, handler) {
        this.listeners[event] = handler;
    }
    /**
     * Remove an event listener
     */
    off(event, handler) {
        delete this.listeners[event];
    }
    /**
     * Emit an event to listeners
     */
    emit(event, ...args) {
        const handler = this.listeners[event];
        if (handler) {
            ;
            handler.apply(this, args);
        }
    }
    // ── Private Methods ────────────────────────────────────────────────────────
    async executeChat() {
        const resolved = resolveModel(this.model);
        const messages = this.messages.map((m) => ({
            role: m.role,
            content: m.content,
        }));
        try {
            const response = await this.client.request('/api/v1/chat/completions', {
                method: 'POST',
                body: {
                    model: resolved.fullName,
                    messages,
                    max_tokens: this.maxTokens,
                    temperature: this.temperature,
                    top_p: this.topP,
                    stop: this.stopSequences,
                    tools: this.tools?.map((t) => ({
                        type: 'function',
                        function: {
                            name: t.name,
                            description: t.description,
                            parameters: t.inputSchema,
                        },
                    })),
                    response_format: this.schema ? { type: 'json_object' } : undefined,
                },
            });
            // Parse response
            const choice = response.choices?.[0];
            if (!choice) {
                throw new Error('No response from API');
            }
            const text = choice.message?.content || '';
            const finishReason = choice.finish_reason || 'stop';
            // Handle tool calls
            let toolCalls;
            if (choice.message?.tool_calls?.length) {
                toolCalls = choice.message.tool_calls.map((tc) => ({
                    id: tc.id,
                    name: tc.function.name,
                    input: JSON.parse(tc.function.arguments),
                }));
                // Execute tools if we have an executor
                if (this.executeTool && this.tools) {
                    const toolResults = [];
                    for (const toolCall of toolCalls) {
                        try {
                            const result = await this.executeTool(toolCall.name, toolCall.input);
                            toolResults.push(result);
                        }
                        catch (error) {
                            toolResults.push({
                                toolCallId: toolCall.id,
                                output: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
                                isError: true,
                            });
                        }
                    }
                    // Add tool results to messages and continue
                    this.messages.push({
                        role: 'assistant',
                        content: text,
                        toolCallId: toolCalls[0]?.id,
                    });
                    for (const result of toolResults) {
                        this.messages.push({
                            role: 'tool',
                            content: result.output,
                            toolCallId: result.toolCallId,
                        });
                    }
                    // Recursive call to continue the conversation
                    return this.executeChat();
                }
            }
            // Emit usage event
            const usage = response.usage || {};
            const credits = this.calculateCredits(usage);
            this.emit('usage', {
                inputTokens: usage.prompt_tokens || 0,
                outputTokens: usage.completion_tokens || 0,
                credits,
            });
            return {
                text,
                finishReason,
                usage: {
                    inputTokens: usage.prompt_tokens || 0,
                    outputTokens: usage.completion_tokens || 0,
                    totalTokens: usage.total_tokens || 0,
                    credits,
                },
                toolCalls,
                raw: response,
            };
        }
        catch (error) {
            this.emit('error', error instanceof Error ? error : new Error(String(error)));
            throw error;
        }
    }
    async executeChatStream() {
        // Streaming implementation would go here
        // For now, fall back to non-streaming
        await this.executeChat();
    }
    createStream() {
        // Simplified - real implementation would use Web Streams
        return {
            [Symbol.asyncIterator]: () => ({
                next: async () => ({ done: true, value: undefined }),
            }),
        };
    }
    calculateCredits(usage) {
        // Rough estimation: $0.50 per million tokens input, $1.50 per million output
        const inputCost = (usage.prompt_tokens || 0) * 0.50 / 1_000_000;
        const outputCost = (usage.completion_tokens || 0) * 1.50 / 1_000_000;
        const totalCost = inputCost + outputCost;
        return Math.ceil(totalCost * 20); // 20 credits per dollar
    }
}
// ── Helper Functions ─────────────────────────────────────────────────────────
function generateId() {
    return `agent_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
//# sourceMappingURL=agent.js.map
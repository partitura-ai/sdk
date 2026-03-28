/**
 * Stage SDK — communication bridge for plugin stage WebViews.
 *
 * This module is for use in stage HTML files loaded by PluginStageWidget.
 * It provides typed access to the Partitura.createStage() bridge that
 * is injected by the Flutter WebView controller.
 *
 * @example
 * ```html
 * <script type="module">
 *   import { createStage } from '@partitura/sdk/stage';
 *
 *   const stage = createStage();
 *
 *   stage.onMessage((msg) => {
 *     console.log('Agent says:', msg.text);
 *   });
 *
 *   stage.onToolResult('roll_dice', (result) => {
 *     animateDice(result);
 *   });
 *
 *   document.getElementById('btn').onclick = () => {
 *     stage.sendToAgent('Hello from the stage!');
 *   };
 * </script>
 * ```
 */
/** A message from an agent */
export interface StageMessage {
    text: string;
    agentId?: string;
    section?: string;
    [key: string]: unknown;
}
/** Tool result forwarded to the stage */
export interface ToolResultMessage {
    toolName: string;
    content: Array<{
        type: string;
        text?: string;
    }>;
    isError?: boolean;
    [key: string]: unknown;
}
/** Stage bridge instance */
export interface Stage {
    /** Listen for messages from agents */
    onMessage(callback: (msg: StageMessage) => void): void;
    /** Listen for results from a specific tool */
    onToolResult(toolName: string, callback: (result: ToolResultMessage) => void): void;
    /** Send a text message to the currently active agent */
    sendToAgent(text: string): void;
    /** Get a plugin config value */
    getConfig(key: string, defaultValue?: string): Promise<string>;
    /** Set a plugin config value */
    setConfig(key: string, value: string): void;
    /** Dispatch a message to registered listeners (called by the bridge) */
    _dispatchMessage(msg: StageMessage): void;
    /** Dispatch a tool result to registered listeners (called by the bridge) */
    _dispatchToolResult(toolName: string, result: ToolResultMessage): void;
}
/**
 * Create a Stage bridge instance.
 *
 * In a browser context (WebView), this wraps the injected Partitura.createStage().
 * In a Node.js context (testing), this returns a mock implementation.
 */
export declare function createStage(): Stage;
//# sourceMappingURL=stage.d.ts.map
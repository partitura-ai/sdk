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
  content: Array<{ type: string; text?: string }>;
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
export function createStage(): Stage {
  // Check if we're in a WebView with the injected bridge
  if (typeof window !== 'undefined' && (window as any).Partitura?.createStage) {
    return (window as any).Partitura.createStage() as Stage;
  }

  // Standalone implementation (for use outside WebView, e.g., testing)
  const messageHandlers: Array<(msg: StageMessage) => void> = [];
  const toolResultHandlers: Record<string, Array<(result: ToolResultMessage) => void>> = {};

  const stage: Stage = {
    onMessage(callback) {
      messageHandlers.push(callback);
    },

    onToolResult(toolName, callback) {
      if (!toolResultHandlers[toolName]) {
        toolResultHandlers[toolName] = [];
      }
      toolResultHandlers[toolName].push(callback);
    },

    sendToAgent(text) {
      // In WebView, this calls the Flutter bridge
      if (typeof window !== 'undefined' && (window as any).flutter_inappwebview) {
        (window as any).flutter_inappwebview.callHandler(
          'PartituraStage',
          JSON.stringify({ type: 'sendToAgent', text }),
        );
      } else {
        console.log('[Stage SDK] sendToAgent:', text);
      }
    },

    async getConfig(key, defaultValue = '') {
      if (typeof window !== 'undefined' && (window as any).flutter_inappwebview) {
        (window as any).flutter_inappwebview.callHandler(
          'PartituraStage',
          JSON.stringify({ type: 'getConfig', key }),
        );
      }
      return defaultValue; // Async response handled by bridge
    },

    setConfig(key, value) {
      if (typeof window !== 'undefined' && (window as any).flutter_inappwebview) {
        (window as any).flutter_inappwebview.callHandler(
          'PartituraStage',
          JSON.stringify({ type: 'setConfig', key, value }),
        );
      }
    },

    _dispatchMessage(msg) {
      messageHandlers.forEach((cb) => cb(msg));
    },

    _dispatchToolResult(toolName, result) {
      (toolResultHandlers[toolName] ?? []).forEach((cb) => cb(result));
    },
  };

  return stage;
}

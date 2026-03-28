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
/**
 * Create a Stage bridge instance.
 *
 * In a browser context (WebView), this wraps the injected Partitura.createStage().
 * In a Node.js context (testing), this returns a mock implementation.
 */
export function createStage() {
    // Check if we're in a WebView with the injected bridge
    if (typeof window !== 'undefined' && window.Partitura?.createStage) {
        return window.Partitura.createStage();
    }
    // Standalone implementation (for use outside WebView, e.g., testing)
    const messageHandlers = [];
    const toolResultHandlers = {};
    const stage = {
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
            if (typeof window !== 'undefined' && window.flutter_inappwebview) {
                window.flutter_inappwebview.callHandler('PartituraStage', JSON.stringify({ type: 'sendToAgent', text }));
            }
            else {
                console.log('[Stage SDK] sendToAgent:', text);
            }
        },
        async getConfig(key, defaultValue = '') {
            if (typeof window !== 'undefined' && window.flutter_inappwebview) {
                window.flutter_inappwebview.callHandler('PartituraStage', JSON.stringify({ type: 'getConfig', key }));
            }
            return defaultValue; // Async response handled by bridge
        },
        setConfig(key, value) {
            if (typeof window !== 'undefined' && window.flutter_inappwebview) {
                window.flutter_inappwebview.callHandler('PartituraStage', JSON.stringify({ type: 'setConfig', key, value }));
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
//# sourceMappingURL=stage.js.map
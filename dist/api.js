/**
 * Partitura API — Extended SDK for view replacements and rich plugin WebViews.
 *
 * Available in all plugin WebViews as `window.Partitura.api`.
 * These types describe the API surface exposed by the injected Stage SDK v2.
 *
 * @example
 * ```ts
 * // In a view replacement WebView:
 * const agents = await Partitura.api.agents.list();
 * await Partitura.api.agents.deliverPrompt('maestro', 'Start the task');
 *
 * Partitura.api.ui.toast('Deployment complete!', 'success');
 *
 * const response = await Partitura.api.fetch('/management/agents', { method: 'GET' });
 * ```
 */
export {};
//# sourceMappingURL=api.js.map
/**
 * Gateway SDK - Custom Error Classes
 *
 * Provides specific error types for common failure scenarios.
 */
export declare class PartituraError extends Error {
    readonly code?: string | undefined;
    readonly statusCode?: number | undefined;
    readonly details?: unknown | undefined;
    constructor(message: string, code?: string | undefined, statusCode?: number | undefined, details?: unknown | undefined);
}
/** Authentication failed - invalid or missing token */
export declare class AuthenticationError extends PartituraError {
    constructor(message?: string);
}
/** Authorization failed - valid token but insufficient permissions */
export declare class AuthorizationError extends PartituraError {
    constructor(message?: string);
}
/** Insufficient credits for the requested operation */
export declare class InsufficientCreditsError extends PartituraError {
    readonly required: number;
    readonly available: number;
    constructor(required: number, available: number, message?: string);
    get creditsNeeded(): number;
}
/** Rate limit exceeded */
export declare class RateLimitError extends PartituraError {
    readonly retryAfterMs: number;
    constructor(retryAfterMs: number, message?: string);
}
/** Model not found or not available */
export declare class ModelNotFoundError extends PartituraError {
    constructor(model: string);
}
/** Invalid request parameters */
export declare class ValidationError extends PartituraError {
    readonly field?: string | undefined;
    constructor(message: string, field?: string | undefined);
}
/** Network error or API unreachable */
export declare class NetworkError extends PartituraError {
    constructor(message?: string);
}
/** Voice session error */
export declare class VoiceError extends PartituraError {
    readonly sessionState?: string | undefined;
    constructor(message: string, sessionState?: string | undefined);
}
/** Tool execution error */
export declare class ToolExecutionError extends PartituraError {
    readonly toolName: string;
    constructor(toolName: string, message: string);
}
/** Timeout error */
export declare class TimeoutError extends PartituraError {
    readonly timeoutMs: number;
    constructor(timeoutMs: number);
}
/**
 * Check if an error is a Partitura-specific error
 */
export declare function isPartituraError(error: unknown): error is PartituraError;
/**
 * Parse error from API response
 */
export declare function parseAPIError(response: {
    error?: {
        message?: string;
        code?: string;
        type?: string;
    };
    status?: number;
}): PartituraError;
//# sourceMappingURL=errors.d.ts.map
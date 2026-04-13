/**
 * Gateway SDK - Custom Error Classes
 *
 * Provides specific error types for common failure scenarios.
 */
export class PartituraError extends Error {
    code;
    statusCode;
    details;
    constructor(message, code, statusCode, details) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'PartituraError';
    }
}
/** Authentication failed - invalid or missing token */
export class AuthenticationError extends PartituraError {
    constructor(message = 'Authentication failed. Check your API token.') {
        super(message, 'AUTHENTICATION_FAILED', 401);
        this.name = 'AuthenticationError';
    }
}
/** Authorization failed - valid token but insufficient permissions */
export class AuthorizationError extends PartituraError {
    constructor(message = 'You do not have permission to perform this action.') {
        super(message, 'AUTHORIZATION_FAILED', 403);
        this.name = 'AuthorizationError';
    }
}
/** Insufficient credits for the requested operation */
export class InsufficientCreditsError extends PartituraError {
    required;
    available;
    constructor(required, available, message) {
        const defaultMsg = `Insufficient credits. Required: ${required}, Available: ${available}`;
        super(message || defaultMsg, 'INSUFFICIENT_CREDITS', 402, { required, available });
        this.required = required;
        this.available = available;
        this.name = 'InsufficientCreditsError';
    }
    get creditsNeeded() {
        return this.required - this.available;
    }
}
/** Rate limit exceeded */
export class RateLimitError extends PartituraError {
    retryAfterMs;
    constructor(retryAfterMs, message) {
        const defaultMsg = `Rate limit exceeded. Retry after ${Math.ceil(retryAfterMs / 1000)}s`;
        super(message || defaultMsg, 'RATE_LIMIT_EXCEEDED', 429, { retryAfterMs });
        this.retryAfterMs = retryAfterMs;
        this.name = 'RateLimitError';
    }
}
/** Model not found or not available */
export class ModelNotFoundError extends PartituraError {
    constructor(model) {
        super(`Model not found: ${model}`, 'MODEL_NOT_FOUND', 400, { model });
        this.name = 'ModelNotFoundError';
    }
}
/** Invalid request parameters */
export class ValidationError extends PartituraError {
    field;
    constructor(message, field) {
        super(message, 'VALIDATION_ERROR', 400, { field });
        this.field = field;
        this.name = 'ValidationError';
    }
}
/** Network error or API unreachable */
export class NetworkError extends PartituraError {
    constructor(message = 'Network error. Please check your connection.') {
        super(message, 'NETWORK_ERROR', 0);
        this.name = 'NetworkError';
    }
}
/** Voice session error */
export class VoiceError extends PartituraError {
    sessionState;
    constructor(message, sessionState) {
        super(message, 'VOICE_ERROR', 500, { sessionState });
        this.sessionState = sessionState;
        this.name = 'VoiceError';
    }
}
/** Tool execution error */
export class ToolExecutionError extends PartituraError {
    toolName;
    constructor(toolName, message) {
        super(message, 'TOOL_EXECUTION_ERROR', 500, { toolName });
        this.toolName = toolName;
        this.name = 'ToolExecutionError';
    }
}
/** Timeout error */
export class TimeoutError extends PartituraError {
    timeoutMs;
    constructor(timeoutMs) {
        super(`Request timed out after ${timeoutMs}ms`, 'TIMEOUT', 408, { timeoutMs });
        this.timeoutMs = timeoutMs;
        this.name = 'TimeoutError';
    }
}
/**
 * Check if an error is a Partitura-specific error
 */
export function isPartituraError(error) {
    return error instanceof PartituraError;
}
/**
 * Parse error from API response
 */
export function parseAPIError(response) {
    const { error, status } = response;
    if (!error) {
        return new PartituraError(`HTTP ${status}: Unknown error`, undefined, status);
    }
    const message = error.message || 'An unknown error occurred';
    const code = error.type || error.code;
    switch (code) {
        case 'authentication_error':
        case 'AUTHENTICATION_FAILED':
            return new AuthenticationError(message);
        case 'insufficient_credits':
        case 'INSUFFICIENT_CREDITS':
            return new InsufficientCreditsError(0, 0, message);
        case 'rate_limit':
        case 'RATE_LIMIT_EXCEEDED':
            return new RateLimitError(60000, message);
        case 'model_not_found':
        case 'MODEL_NOT_FOUND':
            return new ModelNotFoundError(message);
        case 'invalid_request':
        case 'VALIDATION_ERROR':
            return new ValidationError(message);
        default:
            return new PartituraError(message, code, status, error);
    }
}
//# sourceMappingURL=errors.js.map
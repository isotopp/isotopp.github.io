import type { GridRoutingFallbackReason } from './routerInstrumentation.js';
export declare class GridRoutingResourceLimitError extends Error {
    readonly reason: GridRoutingFallbackReason;
    readonly searchStateScope?: "edge" | "invocation" | undefined;
    constructor(reason: GridRoutingFallbackReason, message: string, searchStateScope?: "edge" | "invocation" | undefined);
}

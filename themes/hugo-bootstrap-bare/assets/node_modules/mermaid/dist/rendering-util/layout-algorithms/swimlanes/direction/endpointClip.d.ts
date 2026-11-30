/** How far endpoint clipping keeps a terminal leg from a node's corner. */
export declare const CORNER_CLEARANCE = 4;
export declare function clipEdgeEndpointsToNodeBoundaries(edges: unknown[], nodeByIdMap: Map<string, any>): void;
export declare function prepareEdgeEndpointsForRenderer(edges: unknown[], nodeByIdMap: Map<string, any>): void;

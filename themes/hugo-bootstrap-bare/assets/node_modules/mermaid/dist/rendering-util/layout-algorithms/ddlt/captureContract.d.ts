export declare const DDLT_SIZE_CAPTURE_VERSION = 1;
/** The `.sizes.json` id of an edge's centre label, as `createEdgeLabelNodes` names it. */
export declare function edgeLabelFixtureId(edge: {
    start?: string;
    end?: string;
    id: string;
}): string;
/** The `.sizes.json` id of a subgraph's measured title (its `labelBBox`). */
export declare function groupTitleFixtureId(group: {
    id: string;
}): string;

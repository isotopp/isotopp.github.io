import type { LayoutData } from '../../types.js';
import type { GridRoutingInstrumentation } from './routerInstrumentation.js';
export interface GridEdgeLabelInstrumentation {
    obstacleRectQueries: number;
    obstacleBandQueries: number;
    obstaclePolylineQueries: number;
    obstacleCandidatesVisited: number;
    segmentRectQueries: number;
    segmentBandQueries: number;
    segmentCandidatesVisited: number;
    foreignEdgeLookups: number;
    labelPasses: number;
    frozenReservations: number;
    impactedEdgeReroutes: number;
    preservedAnchors: number;
    rerouteCandidatesEvaluated: number;
    rerouteRejectedBlockedRect: number;
    rerouteRejectedProtectedObstacle: number;
    rerouteRejectedLabelAnchor: number;
    rerouteRejectedDegenerateSpan: number;
    reroutePartialProgressCandidates: number;
    individualLabelRerouteAttempts: number;
    individualLabelRerouteSuccesses: number;
    labelOverlapFallbacks: number;
    labelOverlapReservations: number;
    degenerateLabelRoutesSkipped: number;
    unmeasuredLabelsSkipped: number;
    indexWorkUnits: number;
    indexWorkLimitFallbacks: number;
    placementSearchFallbacks: number;
    rollbacks: number;
    indexCoordinateCount: number;
}
export interface GridEdgeLabelOptions {
    maxIndexWork?: number;
}
export declare function createGridEdgeLabelInstrumentation(): GridEdgeLabelInstrumentation;
export declare function prepareGridLayout(data: LayoutData): void;
export declare function positionGridEdgeLabels(data: LayoutData, instrumentation?: GridEdgeLabelInstrumentation, routingInstrumentation?: GridRoutingInstrumentation, options?: GridEdgeLabelOptions): void;

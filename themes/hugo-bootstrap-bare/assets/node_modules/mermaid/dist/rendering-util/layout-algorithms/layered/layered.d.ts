import { ease } from '../../rendering-elements/routeGeometry.js';
export declare const Kind: {
    readonly Node: 0;
    readonly Dummy: 1;
    readonly Label: 2;
    readonly StartPort: 3;
    readonly EndPort: 4;
};
export type Kind = (typeof Kind)[keyof typeof Kind];
export interface LNode {
    w: number;
    h: number;
    kind: Kind;
    pin: number;
    hint: number;
    key: number;
    span: number;
    x: number;
    y: number;
    rank: number;
}
export interface LEdge {
    tail: number;
    head: number;
    minlen: number;
    labelW: number;
    labelH: number;
    tailDx: number;
    headDx: number;
    tailFixed: boolean;
    headFixed: boolean;
    reversed: boolean;
    points: number[];
    labelX: number;
    labelY: number;
}
export interface LayeredOptions {
    nodeSep: number;
    edgeSep: number;
    rankSep: number;
    portSep: number;
    tracks?: boolean;
    straight?: boolean;
    apart?: boolean;
    headRoom?: number;
    groups?: {
        of: Int32Array;
        parent: Int32Array;
    };
    orderOnly?: boolean;
}
export interface LayeredResult {
    width: number;
    height: number;
    crossings?: number;
    declared?: number;
}
/** The fields of {@link LNode} and {@link LEdge} that `layered` reads. The others are its output. */
export declare const NODE_INPUTS: readonly ["w", "h", "kind", "pin", "hint", "key", "span"];
export declare const EDGE_INPUTS: readonly ["tail", "head", "minlen", "labelW", "labelH", "tailDx", "headDx", "tailFixed", "headFixed"];
/** Every input `layered` reads from `nodes` and `edges`. Equal inputs and options give equal layouts. */
export declare function layoutInputs(nodes: readonly LNode[], edges: readonly LEdge[]): number[];
export declare function lnode(w: number, h: number, kind?: Kind): LNode;
export declare function ledge(tail: number, head: number, minlen?: number, labelW?: number, labelH?: number): LEdge;
export declare function layered(nodes: LNode[], edges: LEdge[], opt: LayeredOptions): LayeredResult;
export declare function orient(nodes: LNode[], edges: LEdge[]): void;
export declare function rank(nodes: LNode[], edges: LEdge[], step: number): void;
export { ease };

import { type LayeredOptions } from './layered.js';
export type Dir = 'TB' | 'BT' | 'LR' | 'RL';
export declare function direction(dir: string | undefined): Dir;
export interface CNode {
    w: number;
    h: number;
    parent: number;
    isGroup: boolean;
    dir: Dir | undefined;
    padX: number;
    padTop: number;
    padBottom: number;
    minW: number;
    seq: number;
    span: number;
    x: number;
    y: number;
}
export interface CEdge {
    src: number;
    dst: number;
    minlen: number;
    labelW: number;
    labelH: number;
    route: number[];
    labelX: number;
    labelY: number;
}
export interface CompoundResult {
    width: number;
    height: number;
}
export declare const Style: {
    readonly Curved: 0;
    readonly Stepped: 1;
    readonly Linear: 2;
};
export type Style = (typeof Style)[keyof typeof Style];
export declare function styleOf(opt: LayeredOptions): Style;
export declare function routeCrossings(nodes: CNode[], edges: CEdge[], style?: Style): number;
export declare function inheritCrossedDirections(nodes: CNode[], ends: Iterable<readonly [number, number]>): void;
export declare function shiftLayout(nodes: CNode[], edges: CEdge[], ox: number, oy: number): void;
export declare function cnode(w: number, h: number, parent?: number): CNode;
export declare function compoundLayout(nodes: CNode[], edges: CEdge[], rootDir: Dir, opt: LayeredOptions): CompoundResult;

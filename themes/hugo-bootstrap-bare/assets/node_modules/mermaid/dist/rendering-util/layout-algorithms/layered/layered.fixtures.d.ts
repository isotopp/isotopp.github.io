import type { LayoutGraph } from './types.js';
export interface LayoutFixture {
    name: string;
    graph: LayoutGraph;
}
export declare function handBuiltFixtures(): LayoutFixture[];

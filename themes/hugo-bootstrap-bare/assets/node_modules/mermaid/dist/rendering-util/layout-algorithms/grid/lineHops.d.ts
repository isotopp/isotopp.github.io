import { applyLineJumpsToSvg } from '../../rendering-elements/lineJump.js';
import type { LayoutData } from '../../types.js';
import type { CommonLayoutPaintContext } from '../common/index.js';
interface EdgePaintGroups {
    groups: {
        edgePaths: Parameters<typeof applyLineJumpsToSvg>[0];
    };
}
export declare function applyGridLineJumps(data: LayoutData, { measure }: CommonLayoutPaintContext<unknown, EdgePaintGroups>): void;
export {};

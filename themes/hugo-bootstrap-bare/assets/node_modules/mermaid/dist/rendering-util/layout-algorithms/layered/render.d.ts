import type { SVG } from '../../../diagram-api/types.js';
import type { InternalHelpers } from '../../../internals.js';
import type { RenderOptions } from '../../render.js';
import type { LayoutData } from '../../types.js';
export { setLayeredThrowsOnFailure } from './failureMode.js';
export declare function render(data4Layout: LayoutData, svg: SVG, helpers?: InternalHelpers, options?: RenderOptions): Promise<void>;

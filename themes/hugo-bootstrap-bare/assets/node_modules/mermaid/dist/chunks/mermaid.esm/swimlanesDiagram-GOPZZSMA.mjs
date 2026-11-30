import {
  createFlowDiagram,
  styles_default
} from "./chunk-LNOVVBXJ.mjs";
import "./chunk-66T3MJCF.mjs";
import "./chunk-SABO3QHY.mjs";
import "./chunk-VZ55BDUP.mjs";
import "./chunk-IOJ6N4AL.mjs";
import "./chunk-5KIEVVVU.mjs";
import "./chunk-CCCEAJ67.mjs";
import "./chunk-KUV5H3GH.mjs";
import "./chunk-PWRRUD3N.mjs";
import "./chunk-BW5T7TNM.mjs";
import "./chunk-236L5HCG.mjs";
import "./chunk-7WTMCWOC.mjs";
import "./chunk-57UP3UTE.mjs";
import "./chunk-46A7OBX7.mjs";
import "./chunk-UIPQR6YN.mjs";
import "./chunk-YMNL5UXF.mjs";
import "./chunk-WJPS3GCF.mjs";
import "./chunk-7CML27B5.mjs";
import "./chunk-DNOZYBWV.mjs";
import "./chunk-VSULCTJ3.mjs";
import "./chunk-L2MXK2W4.mjs";
import "./chunk-2RP5QIEU.mjs";
import {
  __name
} from "./chunk-42YUCIBL.mjs";

// src/diagrams/swimlanes/styles.ts
var getStyles = /* @__PURE__ */ __name((options) => `${styles_default(options)}
  .swimlane.cluster:not([data-color-id]) rect {
    stroke: ${options.clusterBorder} !important;
  }
  [data-look="neo"].cluster rect {
    filter: none;
  }
`, "getStyles");
var styles_default2 = getStyles;

// src/diagrams/swimlanes/swimlanesDiagram.ts
var diagram = createFlowDiagram({ styles: styles_default2 });
export {
  diagram
};

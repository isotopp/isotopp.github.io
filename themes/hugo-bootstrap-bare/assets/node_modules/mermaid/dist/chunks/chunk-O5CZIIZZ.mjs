import{a as u,g as f}from"./chunk-EQLHRG4N.mjs";function m(e,t){return t==="indented"?{text:`treeView-beta
  x
  ${e}
  y
`,nodes:3,at:1}:t==="box-top"?{text:`treeView-beta
${e}
\u2514\u2500\u2500 x
`,nodes:2,at:0}:{text:`treeView-beta
\u251C\u2500\u2500 ${e}
`,nodes:1,at:0}}function p(e,t,r,i,d=!1){let{text:o,nodes:s,at:c}=m(e,i),a=f(o);if(a.diagnostics.length>0||a.model.nodes.length!==s)return!1;let n=a.model.nodes[c];return n!==void 0&&n.name===t&&n.directory===r&&n.markdown===!0===d&&n.depth===0&&n.children.length===(i==="box-top"?1:0)&&n.icon===void 0&&n.cssClass===void 0&&n.description===void 0}function l(e){return e!==""&&!/^\s|\s$|[^\S ]/u.test(e)&&!/^(?:title|acc|treeView)/i.test(e)&&!/:::|icon\(|["'#%&<─━│┃└┗├┣]/u.test(e)}function g(e,t,r,i,d=!1){if(r!==""&&e.includes(r))return;let o=u(e,t);if(r===""&&!d&&l(o))return o;let s=`${r}${o}${r}`;return p(s,e,t,i,d)?s:void 0}export{g as a};

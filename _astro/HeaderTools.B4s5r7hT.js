import{j as n}from"./jsx-runtime.ClP7wGfN.js";import{F as l,j as g,i as j}from"./fa.DBOiJCs0.js";import{r as s}from"./index.DK-fsZOb.js";import{f as d,o as w,s as C}from"./prefs.Y5eBJDIO.js";import{W as E,T as p}from"./Tip.DlFsbefL.js";import"./index.xK5eoQS5.js";import"./react.CUYPPLXQ.js";import"./motion.GBwyd-px.js";/* empty css                       *//**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),L=e=>e.replace(/^([A-Z])|[\s-_]+(\w)/g,(t,o,r)=>r?r.toUpperCase():o.toLowerCase()),h=e=>{const t=L(e);return t.charAt(0).toUpperCase()+t.slice(1)},k=(...e)=>e.filter((t,o,r)=>!!t&&t.trim()!==""&&r.indexOf(t)===o).join(" ").trim(),M=e=>{for(const t in e)if(t.startsWith("aria-")||t==="role"||t==="title")return!0};/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var A={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N=s.forwardRef(({color:e="currentColor",size:t=24,strokeWidth:o=2,absoluteStrokeWidth:r,className:i="",children:a,iconNode:m,...c},u)=>s.createElement("svg",{ref:u,...A,width:t,height:t,stroke:e,strokeWidth:r?Number(o)*24/Number(t):o,className:k("lucide",i),...!a&&!M(c)&&{"aria-hidden":"true"},...c},[...m.map(([y,b])=>s.createElement(y,b)),...Array.isArray(a)?a:[a]]));/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const x=(e,t)=>{const o=s.forwardRef(({className:r,...i},a)=>s.createElement(N,{ref:a,iconNode:t,className:k(`lucide-${v(h(e))}`,`lucide-${e}`,r),...i}));return o.displayName=h(e),o};/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const T=[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",key:"a7tn18"}]],B=x("moon",T);/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const O=[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]],$=x("sun",O);function f(e){return e=="dark"?"light":"dark"}function I(e){return e?"Close menu":"Open menu"}function q(){let[e,t]=s.useState("light"),[o,r]=s.useState(!1),i=s.useRef(null),a=`Switch to ${f(e)} mode`,m=I(o);function c(u){u.key=="Escape"&&(r(!1),i.current?.focus())}return s.useEffect(()=>(t(d()),w(()=>t(d()))),[]),s.useEffect(()=>(document.getElementById("menu")?.classList.toggle("is-open",o),o&&document.addEventListener("keydown",c),()=>document.removeEventListener("keydown",c)),[o]),n.jsx(E,{children:n.jsxs("div",{className:"header-tools",children:[n.jsx(p,{text:a,side:"bottom",children:n.jsxs("button",{id:"themeButton",className:"icon-btn",type:"button","aria-label":a,onClick:()=>C(f(e)),children:[n.jsx($,{className:"theme-sun",size:"1.375rem","aria-hidden":"true"}),n.jsx(B,{className:"theme-moon",size:"1.375rem","aria-hidden":"true"})]})}),n.jsx(p,{text:m,side:"bottom",children:n.jsxs("button",{ref:i,id:"menuButton",className:"icon-btn menu-button",type:"button","aria-label":m,"aria-expanded":o,"aria-controls":"menu",onClick:()=>r(!o),children:[n.jsx(l,{icon:g}),n.jsx(l,{icon:j})]})})]})})}export{q as HeaderTools};

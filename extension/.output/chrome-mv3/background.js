var background=(function(){"use strict";var V_=Object.defineProperty;var F_=(Kr,gr,yr)=>gr in Kr?V_(Kr,gr,{enumerable:!0,configurable:!0,writable:!0,value:yr}):Kr[gr]=yr;var Ut=(Kr,gr,yr)=>F_(Kr,typeof gr!="symbol"?gr+"":gr,yr);var I0;function Kr(e){return e==null||typeof e=="function"?{main:e}:e}function gr(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}var yr={exports:{}},kw=yr.exports,Dl;function Aw(){return Dl||(Dl=1,(function(e,t){(function(r,i){i(e)})(typeof globalThis<"u"?globalThis:typeof self<"u"?self:kw,function(r){if(!(globalThis.chrome&&globalThis.chrome.runtime&&globalThis.chrome.runtime.id))throw new Error("This script should only be loaded in a browser extension.");if(globalThis.browser&&globalThis.browser.runtime&&globalThis.browser.runtime.id)r.exports=globalThis.browser;else{const i="The message port closed before a response was received.",a=s=>{const n={alarms:{clear:{minArgs:0,maxArgs:1},clearAll:{minArgs:0,maxArgs:0},get:{minArgs:0,maxArgs:1},getAll:{minArgs:0,maxArgs:0}},bookmarks:{create:{minArgs:1,maxArgs:1},get:{minArgs:1,maxArgs:1},getChildren:{minArgs:1,maxArgs:1},getRecent:{minArgs:1,maxArgs:1},getSubTree:{minArgs:1,maxArgs:1},getTree:{minArgs:0,maxArgs:0},move:{minArgs:2,maxArgs:2},remove:{minArgs:1,maxArgs:1},removeTree:{minArgs:1,maxArgs:1},search:{minArgs:1,maxArgs:1},update:{minArgs:2,maxArgs:2}},browserAction:{disable:{minArgs:0,maxArgs:1,fallbackToNoCallback:!0},enable:{minArgs:0,maxArgs:1,fallbackToNoCallback:!0},getBadgeBackgroundColor:{minArgs:1,maxArgs:1},getBadgeText:{minArgs:1,maxArgs:1},getPopup:{minArgs:1,maxArgs:1},getTitle:{minArgs:1,maxArgs:1},openPopup:{minArgs:0,maxArgs:0},setBadgeBackgroundColor:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setBadgeText:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setIcon:{minArgs:1,maxArgs:1},setPopup:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setTitle:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0}},browsingData:{remove:{minArgs:2,maxArgs:2},removeCache:{minArgs:1,maxArgs:1},removeCookies:{minArgs:1,maxArgs:1},removeDownloads:{minArgs:1,maxArgs:1},removeFormData:{minArgs:1,maxArgs:1},removeHistory:{minArgs:1,maxArgs:1},removeLocalStorage:{minArgs:1,maxArgs:1},removePasswords:{minArgs:1,maxArgs:1},removePluginData:{minArgs:1,maxArgs:1},settings:{minArgs:0,maxArgs:0}},commands:{getAll:{minArgs:0,maxArgs:0}},contextMenus:{remove:{minArgs:1,maxArgs:1},removeAll:{minArgs:0,maxArgs:0},update:{minArgs:2,maxArgs:2}},cookies:{get:{minArgs:1,maxArgs:1},getAll:{minArgs:1,maxArgs:1},getAllCookieStores:{minArgs:0,maxArgs:0},remove:{minArgs:1,maxArgs:1},set:{minArgs:1,maxArgs:1}},devtools:{inspectedWindow:{eval:{minArgs:1,maxArgs:2,singleCallbackArg:!1}},panels:{create:{minArgs:3,maxArgs:3,singleCallbackArg:!0},elements:{createSidebarPane:{minArgs:1,maxArgs:1}}}},downloads:{cancel:{minArgs:1,maxArgs:1},download:{minArgs:1,maxArgs:1},erase:{minArgs:1,maxArgs:1},getFileIcon:{minArgs:1,maxArgs:2},open:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},pause:{minArgs:1,maxArgs:1},removeFile:{minArgs:1,maxArgs:1},resume:{minArgs:1,maxArgs:1},search:{minArgs:1,maxArgs:1},show:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0}},extension:{isAllowedFileSchemeAccess:{minArgs:0,maxArgs:0},isAllowedIncognitoAccess:{minArgs:0,maxArgs:0}},history:{addUrl:{minArgs:1,maxArgs:1},deleteAll:{minArgs:0,maxArgs:0},deleteRange:{minArgs:1,maxArgs:1},deleteUrl:{minArgs:1,maxArgs:1},getVisits:{minArgs:1,maxArgs:1},search:{minArgs:1,maxArgs:1}},i18n:{detectLanguage:{minArgs:1,maxArgs:1},getAcceptLanguages:{minArgs:0,maxArgs:0}},identity:{launchWebAuthFlow:{minArgs:1,maxArgs:1}},idle:{queryState:{minArgs:1,maxArgs:1}},management:{get:{minArgs:1,maxArgs:1},getAll:{minArgs:0,maxArgs:0},getSelf:{minArgs:0,maxArgs:0},setEnabled:{minArgs:2,maxArgs:2},uninstallSelf:{minArgs:0,maxArgs:1}},notifications:{clear:{minArgs:1,maxArgs:1},create:{minArgs:1,maxArgs:2},getAll:{minArgs:0,maxArgs:0},getPermissionLevel:{minArgs:0,maxArgs:0},update:{minArgs:2,maxArgs:2}},pageAction:{getPopup:{minArgs:1,maxArgs:1},getTitle:{minArgs:1,maxArgs:1},hide:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setIcon:{minArgs:1,maxArgs:1},setPopup:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},setTitle:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0},show:{minArgs:1,maxArgs:1,fallbackToNoCallback:!0}},permissions:{contains:{minArgs:1,maxArgs:1},getAll:{minArgs:0,maxArgs:0},remove:{minArgs:1,maxArgs:1},request:{minArgs:1,maxArgs:1}},runtime:{getBackgroundPage:{minArgs:0,maxArgs:0},getPlatformInfo:{minArgs:0,maxArgs:0},openOptionsPage:{minArgs:0,maxArgs:0},requestUpdateCheck:{minArgs:0,maxArgs:0},sendMessage:{minArgs:1,maxArgs:3},sendNativeMessage:{minArgs:2,maxArgs:2},setUninstallURL:{minArgs:1,maxArgs:1}},sessions:{getDevices:{minArgs:0,maxArgs:1},getRecentlyClosed:{minArgs:0,maxArgs:1},restore:{minArgs:0,maxArgs:1}},storage:{local:{clear:{minArgs:0,maxArgs:0},get:{minArgs:0,maxArgs:1},getBytesInUse:{minArgs:0,maxArgs:1},remove:{minArgs:1,maxArgs:1},set:{minArgs:1,maxArgs:1}},managed:{get:{minArgs:0,maxArgs:1},getBytesInUse:{minArgs:0,maxArgs:1}},sync:{clear:{minArgs:0,maxArgs:0},get:{minArgs:0,maxArgs:1},getBytesInUse:{minArgs:0,maxArgs:1},remove:{minArgs:1,maxArgs:1},set:{minArgs:1,maxArgs:1}}},tabs:{captureVisibleTab:{minArgs:0,maxArgs:2},create:{minArgs:1,maxArgs:1},detectLanguage:{minArgs:0,maxArgs:1},discard:{minArgs:0,maxArgs:1},duplicate:{minArgs:1,maxArgs:1},executeScript:{minArgs:1,maxArgs:2},get:{minArgs:1,maxArgs:1},getCurrent:{minArgs:0,maxArgs:0},getZoom:{minArgs:0,maxArgs:1},getZoomSettings:{minArgs:0,maxArgs:1},goBack:{minArgs:0,maxArgs:1},goForward:{minArgs:0,maxArgs:1},highlight:{minArgs:1,maxArgs:1},insertCSS:{minArgs:1,maxArgs:2},move:{minArgs:2,maxArgs:2},query:{minArgs:1,maxArgs:1},reload:{minArgs:0,maxArgs:2},remove:{minArgs:1,maxArgs:1},removeCSS:{minArgs:1,maxArgs:2},sendMessage:{minArgs:2,maxArgs:3},setZoom:{minArgs:1,maxArgs:2},setZoomSettings:{minArgs:1,maxArgs:2},update:{minArgs:1,maxArgs:2}},topSites:{get:{minArgs:0,maxArgs:0}},webNavigation:{getAllFrames:{minArgs:1,maxArgs:1},getFrame:{minArgs:1,maxArgs:1}},webRequest:{handlerBehaviorChanged:{minArgs:0,maxArgs:0}},windows:{create:{minArgs:0,maxArgs:1},get:{minArgs:1,maxArgs:2},getAll:{minArgs:0,maxArgs:1},getCurrent:{minArgs:0,maxArgs:1},getLastFocused:{minArgs:0,maxArgs:1},remove:{minArgs:1,maxArgs:1},update:{minArgs:2,maxArgs:2}}};if(Object.keys(n).length===0)throw new Error("api-metadata.json has not been included in browser-polyfill");class o extends WeakMap{constructor(I,x=void 0){super(x),this.createItem=I}get(I){return this.has(I)||this.set(I,this.createItem(I)),super.get(I)}}const u=T=>T&&typeof T=="object"&&typeof T.then=="function",d=(T,I)=>(...x)=>{s.runtime.lastError?T.reject(new Error(s.runtime.lastError.message)):I.singleCallbackArg||x.length<=1&&I.singleCallbackArg!==!1?T.resolve(x[0]):T.resolve(x)},f=T=>T==1?"argument":"arguments",c=(T,I)=>function(P,...q){if(q.length<I.minArgs)throw new Error(`Expected at least ${I.minArgs} ${f(I.minArgs)} for ${T}(), got ${q.length}`);if(q.length>I.maxArgs)throw new Error(`Expected at most ${I.maxArgs} ${f(I.maxArgs)} for ${T}(), got ${q.length}`);return new Promise((L,Y)=>{if(I.fallbackToNoCallback)try{P[T](...q,d({resolve:L,reject:Y},I))}catch(j){console.warn(`${T} API method doesn't seem to support the callback parameter, falling back to call it without a callback: `,j),P[T](...q),I.fallbackToNoCallback=!1,I.noCallback=!0,L()}else I.noCallback?(P[T](...q),L()):P[T](...q,d({resolve:L,reject:Y},I))})},h=(T,I,x)=>new Proxy(I,{apply(P,q,L){return x.call(q,T,...L)}});let y=Function.call.bind(Object.prototype.hasOwnProperty);const g=(T,I={},x={})=>{let P=Object.create(null),q={has(Y,j){return j in T||j in P},get(Y,j,U){if(j in P)return P[j];if(!(j in T))return;let K=T[j];if(typeof K=="function")if(typeof I[j]=="function")K=h(T,T[j],I[j]);else if(y(x,j)){let re=c(j,x[j]);K=h(T,T[j],re)}else K=K.bind(T);else if(typeof K=="object"&&K!==null&&(y(I,j)||y(x,j)))K=g(K,I[j],x[j]);else if(y(x,"*"))K=g(K,I[j],x["*"]);else return Object.defineProperty(P,j,{configurable:!0,enumerable:!0,get(){return T[j]},set(re){T[j]=re}}),K;return P[j]=K,K},set(Y,j,U,K){return j in P?P[j]=U:T[j]=U,!0},defineProperty(Y,j,U){return Reflect.defineProperty(P,j,U)},deleteProperty(Y,j){return Reflect.deleteProperty(P,j)}},L=Object.create(T);return new Proxy(L,q)},v=T=>({addListener(I,x,...P){I.addListener(T.get(x),...P)},hasListener(I,x){return I.hasListener(T.get(x))},removeListener(I,x){I.removeListener(T.get(x))}}),A=new o(T=>typeof T!="function"?T:function(x){const P=g(x,{},{getContent:{minArgs:0,maxArgs:0}});T(P)}),$=new o(T=>typeof T!="function"?T:function(x,P,q){let L=!1,Y,j=new Promise(ce=>{Y=function(Z){L=!0,ce(Z)}}),U;try{U=T(x,P,Y)}catch(ce){U=Promise.reject(ce)}const K=U!==!0&&u(U);if(U!==!0&&!K&&!L)return!1;const re=ce=>{ce.then(Z=>{q(Z)},Z=>{let ee;Z&&(Z instanceof Error||typeof Z.message=="string")?ee=Z.message:ee="An unexpected error occurred",q({__mozWebExtensionPolyfillReject__:!0,message:ee})}).catch(Z=>{console.error("Failed to send onMessage rejected reply",Z)})};return re(K?U:j),!0}),_=({reject:T,resolve:I},x)=>{s.runtime.lastError?s.runtime.lastError.message===i?I():T(new Error(s.runtime.lastError.message)):x&&x.__mozWebExtensionPolyfillReject__?T(new Error(x.message)):I(x)},E=(T,I,x,...P)=>{if(P.length<I.minArgs)throw new Error(`Expected at least ${I.minArgs} ${f(I.minArgs)} for ${T}(), got ${P.length}`);if(P.length>I.maxArgs)throw new Error(`Expected at most ${I.maxArgs} ${f(I.maxArgs)} for ${T}(), got ${P.length}`);return new Promise((q,L)=>{const Y=_.bind(null,{resolve:q,reject:L});P.push(Y),x.sendMessage(...P)})},C={devtools:{network:{onRequestFinished:v(A)}},runtime:{onMessage:v($),onMessageExternal:v($),sendMessage:E.bind(null,"sendMessage",{minArgs:1,maxArgs:3})},tabs:{sendMessage:E.bind(null,"sendMessage",{minArgs:2,maxArgs:3})}},M={clear:{minArgs:1,maxArgs:1},get:{minArgs:1,maxArgs:1},set:{minArgs:1,maxArgs:1}};return n.privacy={network:{"*":M},services:{"*":M},websites:{"*":M}},g(s,C,n)};r.exports=a(chrome)}})})(yr)),yr.exports}var Ew=Aw();const oe=gr(Ew);/*!
 * ONNX Runtime Web v1.29.0
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */var ms=Object.defineProperty,Cw=Object.getOwnPropertyDescriptor,Iw=Object.getOwnPropertyNames,Ow=Object.prototype.hasOwnProperty,zw=(e=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(e,{get:(t,r)=>(typeof require<"u"?require:t)[r]}):e)(function(e){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+e+'" is not supported')}),te=(e,t,r)=>()=>{if(r)throw r[0];try{return e&&(t=e(e=0)),t}catch(i){throw r=[i],i}},Ta=(e,t)=>{for(var r in t)ms(e,r,{get:t[r],enumerable:!0})},Rw=(e,t,r,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of Iw(t))!Ow.call(e,a)&&a!==r&&ms(e,a,{get:()=>t[a],enumerable:!(i=Cw(t,a))||i.enumerable});return e},si=e=>Rw(ms({},"__esModule",{value:!0}),e),oi,Cr,Sa,Bl,Nl,Pl=te(()=>{"use strict";oi=new Map,Cr=[],Sa=(e,t,r)=>{if(t&&typeof t.init=="function"&&typeof t.createInferenceSessionHandler=="function"){let i=oi.get(e);if(i===void 0)oi.set(e,{backend:t,priority:r});else{if(i.priority>r)return;if(i.priority===r&&i.backend!==t)throw new Error(`cannot register backend "${e}" using priority ${r}`)}if(r>=0){let a=Cr.indexOf(e);a!==-1&&Cr.splice(a,1);for(let s=0;s<Cr.length;s++)if(oi.get(Cr[s]).priority<=r){Cr.splice(s,0,e);return}Cr.push(e)}return}throw new TypeError("not a valid backend")},Bl=async e=>{let t=oi.get(e);if(!t)return"backend not found.";if(t.initialized)return t.backend;if(t.aborted)return t.error;{let r=!!t.initPromise;try{return r||(t.initPromise=t.backend.init(e)),await t.initPromise,t.initialized=!0,t.backend}catch(i){return r||(t.error=`${i}`,t.aborted=!0),t.error}finally{delete t.initPromise}}},Nl=async e=>{let t=e.executionProviders||[],r=t.map(u=>typeof u=="string"?u:u.name),i=r.length===0?Cr:r,a,s=[],n=new Set;for(let u of i){let d=await Bl(u);typeof d=="string"?s.push({name:u,err:d}):(a||(a=d),a===d&&n.add(u))}if(!a)throw new Error(`no available backend found. ERR: ${s.map(u=>`[${u.name}] ${u.err}`).join(", ")}`);for(let{name:u,err:d}of s)r.includes(u)&&console.warn(`removing requested execution provider "${u}" from session options because it is not available: ${d}`);let o=t.filter(u=>n.has(typeof u=="string"?u:u.name));return[a,new Proxy(e,{get:(u,d)=>d==="executionProviders"?o:Reflect.get(u,d)})]}}),Mw=te(()=>{"use strict";Pl()}),Ul,Dw=te(()=>{"use strict";Ul="1.29.0"}),gs,mt,Ll=te(()=>{"use strict";Dw(),gs="warning",mt={wasm:{},webgl:{},webgpu:{},versions:{common:Ul},set logLevel(e){if(e!==void 0){if(typeof e!="string"||["verbose","info","warning","error","fatal"].indexOf(e)===-1)throw new Error(`Unsupported logging level: ${e}`);gs=e}},get logLevel(){return gs}},Object.defineProperty(mt,"logLevel",{enumerable:!0})}),Ye,Bw=te(()=>{"use strict";Ll(),Ye=mt}),Gl,ql,Nw=te(()=>{"use strict";Gl=(e,t)=>{let r=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);r.width=e.dims[3],r.height=e.dims[2];let i=r.getContext("2d");if(i!=null){let a,s;(t==null?void 0:t.tensorLayout)!==void 0&&t.tensorLayout==="NHWC"?(a=e.dims[2],s=e.dims[3]):(a=e.dims[3],s=e.dims[2]);let n=(t==null?void 0:t.format)!==void 0?t.format:"RGB",o=t==null?void 0:t.norm,u,d;o===void 0||o.mean===void 0?u=[255,255,255,255]:typeof o.mean=="number"?u=[o.mean,o.mean,o.mean,o.mean]:(u=[o.mean[0],o.mean[1],o.mean[2],0],o.mean[3]!==void 0&&(u[3]=o.mean[3])),o===void 0||o.bias===void 0?d=[0,0,0,0]:typeof o.bias=="number"?d=[o.bias,o.bias,o.bias,o.bias]:(d=[o.bias[0],o.bias[1],o.bias[2],0],o.bias[3]!==void 0&&(d[3]=o.bias[3]));let f=s*a,c=0,h=f,y=f*2,g=-1;n==="RGBA"?(c=0,h=f,y=f*2,g=f*3):n==="RGB"?(c=0,h=f,y=f*2):n==="RBG"&&(c=0,y=f,h=f*2);for(let v=0;v<s;v++)for(let A=0;A<a;A++){let $=(e.data[c++]-d[0])*u[0],_=(e.data[h++]-d[1])*u[1],E=(e.data[y++]-d[2])*u[2],C=g===-1?255:(e.data[g++]-d[3])*u[3];i.fillStyle="rgba("+$+","+_+","+E+","+C+")",i.fillRect(A,v,1,1)}if("toDataURL"in r)return r.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},ql=(e,t)=>{let r=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),i;if(r!=null){let a,s,n;(t==null?void 0:t.tensorLayout)!==void 0&&t.tensorLayout==="NHWC"?(a=e.dims[2],s=e.dims[1],n=e.dims[3]):(a=e.dims[3],s=e.dims[2],n=e.dims[1]);let o=t!==void 0&&t.format!==void 0?t.format:"RGB",u=t==null?void 0:t.norm,d,f;u===void 0||u.mean===void 0?d=[255,255,255,255]:typeof u.mean=="number"?d=[u.mean,u.mean,u.mean,u.mean]:(d=[u.mean[0],u.mean[1],u.mean[2],255],u.mean[3]!==void 0&&(d[3]=u.mean[3])),u===void 0||u.bias===void 0?f=[0,0,0,0]:typeof u.bias=="number"?f=[u.bias,u.bias,u.bias,u.bias]:(f=[u.bias[0],u.bias[1],u.bias[2],0],u.bias[3]!==void 0&&(f[3]=u.bias[3]));let c=s*a;if(t!==void 0&&(t.format!==void 0&&n===4&&t.format!=="RGBA"||n===3&&t.format!=="RGB"&&t.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let h=4,y=0,g=1,v=2,A=3,$=0,_=c,E=c*2,C=-1;o==="RGBA"?($=0,_=c,E=c*2,C=c*3):o==="RGB"?($=0,_=c,E=c*2):o==="RBG"&&($=0,E=c,_=c*2),i=r.createImageData(a,s);for(let M=0;M<s*a;y+=h,g+=h,v+=h,A+=h,M++)i.data[y]=(e.data[$++]-f[0])*d[0],i.data[g]=(e.data[_++]-f[1])*d[1],i.data[v]=(e.data[E++]-f[2])*d[2],i.data[A]=C===-1?255:(e.data[C++]-f[3])*d[3]}else throw new Error("Can not access image data");return i}}),Qi,Wl,Vl,Fl,Hl,jl,Pw=te(()=>{"use strict";ws(),Qi=(e,t)=>{if(e===void 0)throw new Error("Image buffer must be defined");if(t.height===void 0||t.width===void 0)throw new Error("Image height and width must be defined");if(t.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:r,width:i}=t,a=t.norm??{mean:255,bias:0},s,n;typeof a.mean=="number"?s=[a.mean,a.mean,a.mean,a.mean]:s=[a.mean[0],a.mean[1],a.mean[2],a.mean[3]??255],typeof a.bias=="number"?n=[a.bias,a.bias,a.bias,a.bias]:n=[a.bias[0],a.bias[1],a.bias[2],a.bias[3]??0];let o=t.format!==void 0?t.format:"RGBA",u=t.tensorFormat!==void 0&&t.tensorFormat!==void 0?t.tensorFormat:"RGB",d=r*i,f=u==="RGBA"?new Float32Array(d*4):new Float32Array(d*3),c=4,h=0,y=1,g=2,v=3,A=0,$=d,_=d*2,E=-1;o==="RGB"&&(c=3,h=0,y=1,g=2,v=-1),u==="RGBA"?E=d*3:u==="RBG"?(A=0,_=d,$=d*2):u==="BGR"&&(_=0,$=d,A=d*2);for(let C=0;C<d;C++,h+=c,g+=c,y+=c,v+=c)f[A++]=(e[h]+n[0])/s[0],f[$++]=(e[y]+n[1])/s[1],f[_++]=(e[g]+n[2])/s[2],E!==-1&&v!==-1&&(f[E++]=(e[v]+n[3])/s[3]);return u==="RGBA"?new It("float32",f,[1,4,r,i]):new It("float32",f,[1,3,r,i])},Wl=async(e,t)=>{let r=typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement,i=typeof ImageData<"u"&&e instanceof ImageData,a=typeof ImageBitmap<"u"&&e instanceof ImageBitmap,s=typeof e=="string",n,o=t??{},u=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},d=f=>typeof HTMLCanvasElement<"u"&&f instanceof HTMLCanvasElement||f instanceof OffscreenCanvas?f.getContext("2d"):null;if(r){let f=u();f.width=e.width,f.height=e.height;let c=d(f);if(c!=null){let h=e.height,y=e.width;if(t!==void 0&&t.resizedHeight!==void 0&&t.resizedWidth!==void 0&&(h=t.resizedHeight,y=t.resizedWidth),t!==void 0){if(o=t,t.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");o.tensorFormat="RGBA",o.height=h,o.width=y}else o.tensorFormat="RGBA",o.height=h,o.width=y;c.drawImage(e,0,0),n=c.getImageData(0,0,y,h).data}else throw new Error("Can not access image data")}else if(i){let f,c;if(t!==void 0&&t.resizedWidth!==void 0&&t.resizedHeight!==void 0?(f=t.resizedHeight,c=t.resizedWidth):(f=e.height,c=e.width),t!==void 0&&(o=t),o.format="RGBA",o.height=f,o.width=c,t!==void 0){let h=u();h.width=c,h.height=f;let y=d(h);if(y!=null)y.putImageData(e,0,0),n=y.getImageData(0,0,c,f).data;else throw new Error("Can not access image data")}else n=e.data}else if(a){if(t===void 0)throw new Error("Please provide image config with format for Imagebitmap");let f=u();f.width=e.width,f.height=e.height;let c=d(f);if(c!=null){let h=e.height,y=e.width;return c.drawImage(e,0,0,y,h),n=c.getImageData(0,0,y,h).data,o.height=h,o.width=y,Qi(n,o)}else throw new Error("Can not access image data")}else{if(s)return new Promise((f,c)=>{let h=u(),y=d(h);if(!e||!y)return c();let g=new Image;g.crossOrigin="Anonymous",g.src=e,g.onload=()=>{h.width=g.width,h.height=g.height,y.drawImage(g,0,0,h.width,h.height);let v=y.getImageData(0,0,h.width,h.height);o.height=h.height,o.width=h.width,f(Qi(v.data,o))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(n!==void 0)return Qi(n,o);throw new Error("Input data provided is not supported - aborted tensor creation")},Vl=(e,t)=>{let{width:r,height:i,download:a,dispose:s}=t,n=[1,i,r,4];return new It({location:"texture",type:"float32",texture:e,dims:n,download:a,dispose:s})},Fl=(e,t)=>{let{dataType:r,dims:i,download:a,dispose:s}=t;return new It({location:"gpu-buffer",type:r??"float32",gpuBuffer:e,dims:i,download:a,dispose:s})},Hl=(e,t)=>{let{dataType:r,dims:i,download:a,dispose:s}=t;return new It({location:"ml-tensor",type:r??"float32",mlTensor:e,dims:i,download:a,dispose:s})},jl=(e,t,r)=>new It({location:"cpu-pinned",type:e,data:t,dims:r??[t.length]})}),Zr,ui,ys,Kl,Uw=te(()=>{"use strict";Zr=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array],["int4",Uint8Array],["uint4",Uint8Array]]),ui=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),ys=!1,Kl=()=>{if(!ys){ys=!0;let e=typeof BigInt64Array<"u"&&BigInt64Array.from,t=typeof BigUint64Array<"u"&&BigUint64Array.from,r=globalThis.Float16Array,i=typeof r<"u"&&r.from;e&&(Zr.set("int64",BigInt64Array),ui.set(BigInt64Array,"int64")),t&&(Zr.set("uint64",BigUint64Array),ui.set(BigUint64Array,"uint64")),i?(Zr.set("float16",r),ui.set(r,"float16")):Zr.set("float16",Uint16Array)}}}),Zl,Yl,Lw=te(()=>{"use strict";ws(),Zl=e=>{let t=1;for(let r=0;r<e.length;r++){let i=e[r];if(typeof i!="number"||!Number.isSafeInteger(i))throw new TypeError(`dims[${r}] must be an integer, got: ${i}`);if(i<0)throw new RangeError(`dims[${r}] must be a non-negative integer, got: ${i}`);t*=i}return t},Yl=(e,t)=>{switch(e.location){case"cpu":return new It(e.type,e.data,t);case"cpu-pinned":return new It({location:"cpu-pinned",data:e.data,type:e.type,dims:t});case"texture":return new It({location:"texture",texture:e.texture,type:e.type,dims:t});case"gpu-buffer":return new It({location:"gpu-buffer",gpuBuffer:e.gpuBuffer,type:e.type,dims:t});case"ml-tensor":return new It({location:"ml-tensor",mlTensor:e.mlTensor,type:e.type,dims:t});default:throw new Error(`tensorReshape: tensor location ${e.location} is not supported`)}}}),It,ws=te(()=>{"use strict";Nw(),Pw(),Uw(),Lw(),It=class{constructor(e,t,r){Kl();let i,a;if(typeof e=="object"&&"location"in e)switch(this.dataLocation=e.location,i=e.type,a=e.dims,e.location){case"cpu-pinned":{let n=Zr.get(i);if(!n)throw new TypeError(`unsupported type "${i}" to create tensor from pinned buffer`);if(!(e.data instanceof n))throw new TypeError(`buffer should be of type ${n.name}`);this.cpuData=e.data;break}case"texture":{if(i!=="float32")throw new TypeError(`unsupported type "${i}" to create tensor from texture`);this.gpuTextureData=e.texture,this.downloader=e.download,this.disposer=e.dispose;break}case"gpu-buffer":{if(i!=="float32"&&i!=="float16"&&i!=="int32"&&i!=="int64"&&i!=="uint32"&&i!=="uint8"&&i!=="bool"&&i!=="uint4"&&i!=="int4")throw new TypeError(`unsupported type "${i}" to create tensor from gpu buffer`);this.gpuBufferData=e.gpuBuffer,this.downloader=e.download,this.disposer=e.dispose;break}case"ml-tensor":{if(i!=="float32"&&i!=="float16"&&i!=="int32"&&i!=="int64"&&i!=="uint32"&&i!=="uint64"&&i!=="int8"&&i!=="uint8"&&i!=="bool"&&i!=="uint4"&&i!=="int4")throw new TypeError(`unsupported type "${i}" to create tensor from MLTensor`);this.mlTensorData=e.mlTensor,this.downloader=e.download,this.disposer=e.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let n,o;if(typeof e=="string")if(i=e,o=r,e==="string"){if(!Array.isArray(t))throw new TypeError("A string tensor's data must be a string array.");n=t}else{let u=Zr.get(e);if(u===void 0)throw new TypeError(`Unsupported tensor type: ${e}.`);if(Array.isArray(t)){if(e==="float16"&&u===Uint16Array||e==="uint4"||e==="int4")throw new TypeError(`Creating a ${e} tensor from number array is not supported. Please use ${u.name} as data.`);e==="uint64"||e==="int64"?n=u.from(t,BigInt):n=u.from(t)}else if(t instanceof u)n=t;else if(t instanceof Uint8ClampedArray)if(e==="uint8")n=Uint8Array.from(t);else throw new TypeError("A Uint8ClampedArray tensor's data must be type of uint8");else if(e==="float16"&&t instanceof Uint16Array&&u!==Uint16Array)n=new globalThis.Float16Array(t.buffer,t.byteOffset,t.length);else throw new TypeError(`A ${i} tensor's data must be type of ${u}`)}else if(o=t,Array.isArray(e)){if(e.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let u=typeof e[0];if(u==="string")i="string",n=e;else if(u==="boolean")i="bool",n=Uint8Array.from(e);else throw new TypeError(`Invalid element type of data array: ${u}.`)}else if(e instanceof Uint8ClampedArray)i="uint8",n=Uint8Array.from(e);else{let u=ui.get(e.constructor);if(u===void 0)throw new TypeError(`Unsupported type for tensor data: ${e.constructor}.`);i=u,n=e}if(o===void 0)o=[n.length];else if(!Array.isArray(o))throw new TypeError("A tensor's dims must be a number array");a=o,this.cpuData=n,this.dataLocation="cpu"}let s=Zl(a);if(this.cpuData&&s!==this.cpuData.length&&!((i==="uint4"||i==="int4")&&Math.ceil(s/2)===this.cpuData.length))throw new Error(`Tensor's size(${s}) does not match data length(${this.cpuData.length}).`);this.type=i,this.dims=a,this.size=s}static async fromImage(e,t){return Wl(e,t)}static fromTexture(e,t){return Vl(e,t)}static fromGpuBuffer(e,t){return Fl(e,t)}static fromMLTensor(e,t){return Hl(e,t)}static fromPinnedBuffer(e,t,r){return jl(e,t,r)}toDataURL(e){return Gl(this,e)}toImageData(e){return ql(this,e)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}get mlTensor(){if(this.ensureValid(),!this.mlTensorData)throw new Error("The data is not stored as a WebNN MLTensor.");return this.mlTensorData}async getData(e){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":case"ml-tensor":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let t=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=t,e&&this.disposer&&(this.disposer(),this.disposer=void 0),t}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.mlTensorData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(e){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return Yl(this,e)}}}),rr,Ql=te(()=>{"use strict";ws(),rr=It}),Xi,bs,ar,Vt,Yr,Qr,Xl=te(()=>{"use strict";Ll(),Xi=(e,t)=>{(typeof mt.trace>"u"?!mt.wasm.trace:!mt.trace)||console.timeStamp(`${e}::ORT::${t}`)},bs=(e,t)=>{var a;let r=((a=new Error().stack)==null?void 0:a.split(/\r\n|\r|\n/g))||[],i=!1;for(let s=0;s<r.length;s++){if(i&&!r[s].includes("TRACE_FUNC")){let n=`FUNC_${e}::${r[s].trim().split(" ")[1]}`;t&&(n+=`::${t}`),Xi("CPU",n);return}r[s].includes("TRACE_FUNC")&&(i=!0)}},ar=e=>{(typeof mt.trace>"u"?!mt.wasm.trace:!mt.trace)||bs("BEGIN",e)},Vt=e=>{(typeof mt.trace>"u"?!mt.wasm.trace:!mt.trace)||bs("END",e)},Yr=e=>{(typeof mt.trace>"u"?!mt.wasm.trace:!mt.trace)||console.time(`ORT::${e}`)},Qr=e=>{(typeof mt.trace>"u"?!mt.wasm.trace:!mt.trace)||console.timeEnd(`ORT::${e}`)}}),Jl,Gw=te(()=>{"use strict";Pl(),Ql(),Xl(),Jl=class xw{constructor(t){this.handler=t}async run(t,r,i){ar(),Yr("InferenceSession.run");let a={},s={};if(typeof t!="object"||t===null||t instanceof rr||Array.isArray(t))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let n=!0;if(typeof r=="object"){if(r===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(r instanceof rr)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(r)){if(r.length===0)throw new TypeError("'fetches' cannot be an empty array.");n=!1;for(let d of r){if(typeof d!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(d)===-1)throw new RangeError(`'fetches' contains invalid output name: ${d}.`);a[d]=null}if(typeof i=="object"&&i!==null)s=i;else if(typeof i<"u")throw new TypeError("'options' must be an object.")}else{let d=!1,f=Object.getOwnPropertyNames(r);for(let c of this.outputNames)if(f.indexOf(c)!==-1){let h=r[c];(h===null||h instanceof rr)&&(d=!0,n=!1,a[c]=h)}if(d){if(typeof i=="object"&&i!==null)s=i;else if(typeof i<"u")throw new TypeError("'options' must be an object.")}else s=r}}else if(typeof r<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let d of this.inputNames)if(typeof t[d]>"u")throw new Error(`input '${d}' is missing in 'feeds'.`);if(n)for(let d of this.outputNames)a[d]=null;let o=await this.handler.run(t,a,s),u={};for(let d in o)if(Object.hasOwnProperty.call(o,d)){let f=o[d];f instanceof rr?u[d]=f:u[d]=new rr(f.type,f.data,f.dims)}return Qr("InferenceSession.run"),Vt(),u}async release(){return this.handler.dispose()}static async create(t,r,i,a){ar(),Yr("InferenceSession.create");let s,n={};if(typeof t=="string"){if(s=t,typeof r=="object"&&r!==null)n=r;else if(typeof r<"u")throw new TypeError("'options' must be an object.")}else if(t instanceof Uint8Array){if(s=t,typeof r=="object"&&r!==null)n=r;else if(typeof r<"u")throw new TypeError("'options' must be an object.")}else if(t instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&t instanceof SharedArrayBuffer){let f=t,c=0,h=t.byteLength;if(typeof r=="object"&&r!==null)n=r;else if(typeof r=="number"){if(c=r,!Number.isSafeInteger(c))throw new RangeError("'byteOffset' must be an integer.");if(c<0||c>=f.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${f.byteLength}).`);if(h=t.byteLength-c,typeof i=="number"){if(h=i,!Number.isSafeInteger(h))throw new RangeError("'byteLength' must be an integer.");if(h<=0||c+h>f.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${f.byteLength-c}].`);if(typeof a=="object"&&a!==null)n=a;else if(typeof a<"u")throw new TypeError("'options' must be an object.")}else if(typeof i<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof r<"u")throw new TypeError("'options' must be an object.");s=new Uint8Array(f,c,h)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[o,u]=await Nl(n),d=await o.createInferenceSessionHandler(s,u);return Qr("InferenceSession.create"),Vt(),new xw(d)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}get inputMetadata(){return this.handler.inputMetadata}get outputMetadata(){return this.handler.outputMetadata}}}),ed,qw=te(()=>{"use strict";Gw(),ed=Jl}),Ww=te(()=>{"use strict"}),Vw=te(()=>{"use strict"}),Fw=te(()=>{"use strict"}),Hw=te(()=>{"use strict"}),jw={};Ta(jw,{InferenceSession:()=>ed,TRACE:()=>Xi,TRACE_EVENT_BEGIN:()=>Yr,TRACE_EVENT_END:()=>Qr,TRACE_FUNC_BEGIN:()=>ar,TRACE_FUNC_END:()=>Vt,Tensor:()=>rr,env:()=>Ye,registerBackend:()=>Sa});var Lt=te(()=>{"use strict";Mw(),Bw(),qw(),Ql(),Ww(),Vw(),Xl(),Fw(),Hw()}),vs=te(()=>{"use strict"}),td={};Ta(td,{default:()=>rd});var _s,$s,rd,Kw=te(()=>{"use strict";var e;jg(),Xr(),Es(),_s="ort-wasm-proxy-worker",$s=((e=globalThis.self)==null?void 0:e.name)===_s,$s&&(self.onmessage=t=>{let{type:r,in:i}=t.data;try{switch(r){case"init-wasm":Os(i.wasm).then(()=>{jo(i).then(()=>{postMessage({type:r})},a=>{postMessage({type:r,err:a})})},a=>{postMessage({type:r,err:a})});break;case"init-ep":{let{epName:a,env:s}=i;Ko(s,a).then(()=>{postMessage({type:r})},n=>{postMessage({type:r,err:n})});break}case"copy-from":{let{buffer:a}=i,s=bn(a);postMessage({type:r,out:s});break}case"create":{let{model:a,options:s}=i;Yo(a,s).then(n=>{postMessage({type:r,out:n})},n=>{postMessage({type:r,err:n})});break}case"release":Qo(i),postMessage({type:r});break;case"run":{let{sessionId:a,inputIndices:s,inputs:n,outputIndices:o,options:u}=i;Jo(a,s,n,o,new Array(o.length).fill(null),u).then(d=>{d.some(f=>f[3]!=="cpu")?postMessage({type:r,err:"Proxy does not support non-cpu tensor location."}):postMessage({type:r,out:d},tu([...n,...d]))},d=>{postMessage({type:r,err:d})});break}case"end-profiling":eu(i),postMessage({type:r});break;default:}}catch(a){postMessage({type:r,err:a})}}),rd=$s?null:t=>new Worker(t??Ot,{type:"module",name:_s})}),ad={};Ta(ad,{default:()=>nd});async function id(e={}){var _w,$w;var t=e,r=!!globalThis.window,i=!!globalThis.WorkerGlobalScope,a=i&&((_w=self.name)==null?void 0:_w.startsWith("em-pthread"));t.mountExternalData=(l,p)=>{l.startsWith("./")&&(l=l.substring(2)),(t.Yc||(t.Yc=new Map)).set(l,p)},t.unmountExternalData=()=>{delete t.Yc,delete t.Zd,delete t.Yd,delete t.$d},globalThis.SharedArrayBuffer??new WebAssembly.Memory({initial:0,maximum:0,shared:!0}).buffer.constructor;let s=l=>async(...p)=>{var b;try{if(t.Xc)throw Error("Session already started");let m=t.Xc={Kd:p[0],errors:[]},k=await l(...p);if(t.Xc!==m)throw Error("Session mismatch");(b=t.dd)==null||b.flush();let R=m.errors;if(0<R.length){let N=await Promise.all(R);if(N=N.filter(F=>F),0<N.length)throw Error(N.join(`
`))}return k}finally{t.Xc=null}};t.jsepInit=(l,p)=>{if(l==="webgpu"){[t.dd,t.Ad,t.Ed,t.ed,t.Dd,t.$b,t.Fd,t.Hd,t.Bd,t.Cd,t.Gd]=p;let b=t.dd;t.jsepRegisterBuffer=(m,k,R,N)=>b.registerBuffer(m,k,R,N),t.jsepGetBuffer=m=>b.getBuffer(m),t.jsepCreateDownloader=(m,k,R)=>b.createDownloader(m,k,R),t.jsepOnCreateSession=m=>{b.onCreateSession(m)},t.jsepOnReleaseSession=m=>{b.onReleaseSession(m)},t.jsepOnRunStart=m=>b.onRunStart(m),t.Id=(m,k)=>{b.upload(m,k)}}else if(l==="webnn"){let b=p[0];[t.Sd,t.sd,t.webnnEnsureTensor,t.td,t.webnnDownloadTensor,t.Rd,t.webnnEnableTraceEvent]=p.slice(1),t.webnnReleaseTensorId=t.sd,t.webnnUploadTensor=t.td,t.webnnRegisterMLContext=t.Rd,t.webnnOnRunStart=m=>b.onRunStart(m),t.webnnOnRunEnd=b.onRunEnd.bind(b),t.webnnOnReleaseSession=m=>{b.onReleaseSession(m)},t.webnnCreateMLTensorDownloader=(m,k)=>b.createMLTensorDownloader(m,k),t.webnnRegisterMLTensor=(m,k,R,N)=>b.registerMLTensor(m,k,R,N),t.webnnCreateMLContext=m=>b.createMLContext(m),t.webnnRegisterGraphInput=b.registerGraphInput.bind(b),t.webnnIsGraphInput=b.isGraphInput.bind(b),t.webnnRegisterGraphOutput=b.registerGraphOutput.bind(b),t.webnnIsGraphOutput=b.isGraphOutput.bind(b),t.webnnCreateTemporaryTensor=b.createTemporaryTensor.bind(b),t.webnnIsGraphInputOutputTypeSupported=b.isGraphInputOutputTypeSupported.bind(b)}};let n=()=>{let l=p=>(...b)=>{let m=qt;return b=p(...b),qt!=m?new Promise((k,R)=>{ri={resolve:k,reject:R}}):b};(()=>{for(let p of["_OrtAppendExecutionProvider","_OrtCreateSession","_OrtRun","_OrtRunWithBinding","_OrtBindInput"])t[p]=l(t[p])})(),s!==void 0&&(t._OrtRun=s(t._OrtRun),t._OrtRunWithBinding=s(t._OrtRunWithBinding)),n=void 0};t.asyncInit=()=>{n==null||n()};var o,u,d=(l,p)=>{throw p},f=self.location.href,c="";if(r||i){try{c=new URL(".",f).href}catch{}i&&(u=l=>{var p=new XMLHttpRequest;return p.open("GET",l,!1),p.responseType="arraybuffer",p.send(null),new Uint8Array(p.response)}),o=async l=>{if(I(l))return new Promise((b,m)=>{var k=new XMLHttpRequest;k.open("GET",l,!0),k.responseType="arraybuffer",k.onload=()=>{k.status==200||k.status==0&&k.response?b(k.response):m(k.status)},k.onerror=m,k.send(null)});var p=await fetch(l,{credentials:"same-origin"});if(p.ok)return p.arrayBuffer();throw Error(p.status+" : "+p.url)}}var h,y,g,v,A,$,_=console.log.bind(console),E=console.error.bind(console),C=_,M=E,T=!1,I=l=>l.startsWith("file://");function x(){wt.buffer!=q.buffer&&se()}if(a){let l=function(p){try{var b=p.data,m=b.Sc;if(m==="load"){let k=[];self.onmessage=R=>k.push(R),$=()=>{postMessage({Sc:"loaded"});for(let R of k)l(R);self.onmessage=l};for(let R of b.xd)t[R]&&!t[R].proxy||(t[R]=(...N)=>{postMessage({Sc:"callHandler",vd:R,args:N})},R=="print"&&(C=t[R]),R=="printErr"&&(M=t[R]));wt=b.Od,se(),y=b.Pd,at(),fs()}else if(m==="run"){(function(k){var R=(x(),K)[k+52>>>2>>>0];k=(x(),K)[k+56>>>2>>>0],O0(R,R-k),Re(R)})(b.Rc),Me(b.Rc,0,0,1,0,0),ga(),Vr(b.Rc),P||(W(),P=!0);try{kt(b.Md,b.bd)}catch(k){if(k!="unwind")throw k}}else b.target!=="setimmediate"&&(m==="checkMailbox"?P&&ei():m&&(M(`worker: received unknown command ${m}`),M(b)))}catch(k){throw ct(),k}};var P=!1;self.onunhandledrejection=p=>{throw p.reason||p},self.onmessage=l}var q,L,Y,j,U,K,re,ce,Z,ee,_e,J=!1;function se(){var l=wt.buffer;t.HEAP8=q=new Int8Array(l),Y=new Int16Array(l),t.HEAPU8=L=new Uint8Array(l),j=new Uint16Array(l),t.HEAP32=U=new Int32Array(l),t.HEAPU32=K=new Uint32Array(l),re=new Float32Array(l),ce=new Float64Array(l),Z=new BigInt64Array(l),ee=new BigUint64Array(l)}function ie(){J=!0,a?$():Er.sb()}function X(l){throw M(l="Aborted("+l+")"),T=!0,l=new WebAssembly.RuntimeError(l+". Build with -sASSERTIONS for more info."),A==null||A(l),l}function Ee(){return{a:{ma:n_,hb:i_,g:Oi,J:tt,f:Wa,o:Va,i:Nn,$:zi,b:_t,S:Fa,Ia:xr,n:Ha,aa:de,Ya:Ae,Ea:Ze,Ga:Je,Za:Be,Wa:bt,Pa:At,Va:Lr,ka:Gr,Fa:qr,Ca:Ka,Xa:Pn,Da:Za,cb:Ku,fa:Zu,xa:Yu,va:qn,ea:Qu,N:Wn,H:Tr,wa:Xu,_:Sr,ya:Di,Sa:Ja,Aa:sl,Ja:Bi,ta:Vn,ga:Fn,Ra:Vr,$a:Hn,Q:qi,r:Wi,c:Ya,ib:Ie,y:Qn,M:Vi,D:Xn,l:Jn,s:Fi,jb:mr,I:ol,R:es,j:ul,u:ll,q:dl,k:cl,Ma:pl,Na:fl,Oa:hl,Ka:is,La:ns,ua:ss,eb:gl,bb:wl,v:bl,ba:vl,ha:_l,ab:yl,V:$l,_a:xl,Ba:Tl,F:ml,T:Sl,la:ni,za:Al,gb:kl,fb:El,Ta:ds,Ua:xa,Ha:ut,U:Zi,ja:Yi,Qa:w,ia:z,lb:G_,na:B_,mb:L_,oa:D_,G:S_,e:l_,t:o_,w:s_,B:b_,nb:z_,Z:O_,x:p_,pa:R_,X:N_,ca:I_,ob:C_,pb:E_,O:v_,qa:A_,qb:k_,L:x_,Y:M_,d:u_,A:c_,m:d_,kb:q_,p:h_,z:m_,C:f_,E:g_,K:__,ra:T_,P:P_,da:$_,W:U_,rb:w_,sa:y_,h:O,a:wt,db:st}}}async function at(){function l(m,k){var R=Er=m.exports;m={};for(let[N,F]of Object.entries(R))typeof F=="function"?(R=jn(F),m[N]=R):m[N]=F;return Er=m,Er=(function(){var N=Er,F=pe=>ke=>pe(ke)>>>0,ue=pe=>()=>pe()>>>0;return(N=Object.assign({},N)).tb=F(N.tb),N.Xb=ue(N.Xb),N.Zb=F(N.Zb),N.lc=F(N.lc),N.mc=ue(N.mc),N.qc=F(N.qc),N})(),lr.push(Er._b),B=(m=Er).tb,W=m.ub,t._OrtInit=m.vb,t._OrtGetLastError=m.wb,t._OrtCreateSessionOptions=m.xb,t._OrtAppendExecutionProvider=m.yb,t._OrtAddFreeDimensionOverride=m.zb,t._OrtAddSessionConfigEntry=m.Ab,t._OrtReleaseSessionOptions=m.Bb,t._OrtCreateSession=m.Cb,t._OrtReleaseSession=m.Db,t._OrtGetInputOutputCount=m.Eb,t._OrtGetInputOutputMetadata=m.Fb,t._OrtFree=m.Gb,t._OrtCreateTensor=m.Hb,t._OrtGetTensorData=m.Ib,t._OrtReleaseTensor=m.Jb,t._OrtCreateRunOptions=m.Kb,t._OrtAddRunConfigEntry=m.Lb,t._OrtReleaseRunOptions=m.Mb,t._OrtCreateBinding=m.Nb,t._OrtBindInput=m.Ob,t._OrtBindOutput=m.Pb,t._OrtClearBoundOutputs=m.Qb,t._OrtReleaseBinding=m.Rb,t._OrtRunWithBinding=m.Sb,t._OrtRun=m.Tb,t._OrtEndProfiling=m.Ub,t._JsepOutput=m.Vb,t._JsepGetNodeName=m.Wb,ne=m.Xb,ge=t._free=m.Yb,Se=t._malloc=m.Zb,Me=m.ac,ct=m.bc,Ct=m.cc,Wt=m.dc,Pt=m.ec,cs=m.fc,ps=m.gc,ze=m.hc,Ar=m.ic,O0=m.jc,Re=m.kc,Cl=m.lc,De=m.mc,z0=m.nc,Il=m.oc,R0=m.pc,M0=m.qc,D0=m.rc,Ol=m.sc,B0=m.tc,N0=m.uc,P0=m.vc,U0=m.wc,L0=m.xc,G0=m.yc,q0=m.zc,W0=m.Ac,V0=m.Bc,F0=m.Cc,H0=m.Dc,j0=m.Ec,K0=m.Fc,Z0=m.Gc,Y0=m.Hc,Q0=m.Ic,X0=m.Jc,J0=m.Kc,ew=m.Lc,tw=m.Mc,rw=m.Nc,aw=m.Pc,iw=m.Qc,nw=m.$c,sw=m.ad,ow=m.fd,uw=m.kd,lw=m.ld,dw=m.md,cw=m.nd,pw=m.od,fw=m.pd,hw=m.qd,mw=m.rd,gw=m.wd,yw=m.Ud,ww=m.Vd,bw=m.Wd,vw=m.Xd,y=k,Er}var p,b=Ee();return t.instantiateWasm?new Promise(m=>{t.instantiateWasm(b,(k,R)=>{m(l(k,R))})}):a?l(new WebAssembly.Instance(y,Ee()),y):(_e??(_e=t.locateFile?t.locateFile?t.locateFile("ort-wasm-simd-threaded.jsep.wasm",c):c+"ort-wasm-simd-threaded.jsep.wasm":new URL("ort-wasm-simd-threaded.jsep.wasm",self.location.href).href),p=await(async function(m){var k=_e;if(!h&&!I(k))try{var R=fetch(k,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(R,m)}catch(N){M(`wasm streaming compile failed: ${N}`),M("falling back to ArrayBuffer instantiation")}return(async function(N,F){try{var ue=await(async function(pe){if(!h)try{var ke=await o(pe);return new Uint8Array(ke)}catch{}if(pe==_e&&h)pe=new Uint8Array(h);else{if(!u)throw"both async and sync fetching of the wasm failed";pe=u(pe)}return pe})(N);return await WebAssembly.instantiate(ue,F)}catch(pe){M(`failed to asynchronously prepare wasm: ${pe}`),X(pe)}})(k,m)})(b),l(p.instance,p.module))}class We{constructor(p){Ut(this,"name","ExitStatus");this.message=`Program terminated with exit(${p})`,this.status=p}}var lt=l=>{l.terminate(),l.onmessage=()=>{}},Ue=[],ve=0,Qe=null,Ve=l=>{Xe.length==0&&(La(),Ce(Xe[0]));var p=Xe.pop();if(!p)return 6;ht.push(p),dt[l.Rc]=p,p.Rc=l.Rc;var b={Sc:"run",Md:l.Ld,bd:l.bd,Rc:l.Rc};return p.postMessage(b,l.jd),0},we=0,he=(l,p,...b)=>{var m,k=16*b.length,R=De(),N=Cl(k),F=N>>>3;for(m of b)typeof m=="bigint"?((x(),Z)[F++>>>0]=1n,(x(),Z)[F++>>>0]=m):((x(),Z)[F++>>>0]=0n,(x(),ce)[F++>>>0]=m);return l=Ct(l,0,k,N,p),Re(R),l};function st(l){if(a)return he(0,1,l);if(g=l,!(0<we)){for(var p of ht)lt(p);for(p of Xe)lt(p);Xe=[],ht=[],dt={},T=!0}d(0,new We(l))}function ae(l){if(a)return he(1,0,l);ut(l)}var ut=l=>{if(g=l,a)throw ae(l),"unwind";st(l)},Xe=[],ht=[],lr=[],dt={},Dt=l=>{var p=l.Rc;delete dt[p],Xe.push(l),ht.splice(ht.indexOf(l),1),l.Rc=0,Wt(p)};function ga(){lr.forEach(l=>l())}var Ce=l=>new Promise(p=>{l.onmessage=k=>{var R=k.data;if(k=R.Sc,R.Zc&&R.Zc!=ne()){var N=dt[R.Zc];N?N.postMessage(R,R.jd):M(`Internal error! Worker sent a message "${k}" to target pthread ${R.Zc}, but that thread no longer exists!`)}else k==="checkMailbox"?ei():k==="spawnThread"?Ve(R):k==="cleanupThread"?wa(()=>{Dt(dt[R.Nd])}):k==="loaded"?(l.loaded=!0,p(l)):R.target==="setimmediate"?l.postMessage(R):k==="uncaughtException"?l.onerror(R.error):k==="callHandler"?t[R.vd](...R.args):k&&M(`worker sent an unknown command ${k}`)},l.onerror=k=>{throw M(`worker sent an error! ${k.filename}:${k.lineno}: ${k.message}`),k};var b,m=[];for(b of[])t.propertyIsEnumerable(b)&&m.push(b);l.postMessage({Sc:"load",xd:m,Od:wt,Pd:y})});function La(){var l=new Worker((()=>{let p=URL;return self.location.href>"file:"&&self.location.href<"file;"?new p("ort.bundle.min.mjs",self.location.href):new URL(self.location.href)})(),{type:"module",workerData:"em-pthread",name:"em-pthread"});Xe.push(l)}var wt,kt=(l,p)=>{we=0,l=Ol(l,p),0<we?g=l:Pt(l)},$r=[],Bt=0;function Oi(l){var p=new Ga(l>>>=0);return(x(),q)[p.Tc+12>>>0]==0&&(Ur(p,!0),Bt--),Jt(p,!1),$r.push(p),M0(l)}var D=0,tt=()=>{ze(0,0);var l=$r.pop();z0(l.cd),D=0};function Ur(l,p){p=p?1:0,(x(),q)[l.Tc+12>>>0]=p}function Jt(l,p){p=p?1:0,(x(),q)[l.Tc+13>>>0]=p}class Ga{constructor(p){this.cd=p,this.Tc=p-24}}var qa=l=>{var p=D;if(!p)return Ar(0),0;var b=new Ga(p);(x(),K)[b.Tc+16>>>2>>>0]=p;var m=(x(),K)[b.Tc+4>>>2>>>0];if(!m)return Ar(0),p;for(var k of l){if(k===0||k===m)break;if(R0(k,m,b.Tc+16))return Ar(k),p}return Ar(m),p};function Wa(){return qa([])}function Va(l){return qa([l>>>0])}function Nn(l,p,b,m){return qa([l>>>0,p>>>0,b>>>0,m>>>0])}var zi=()=>{var l=$r.pop();l||X("no exception to throw");var p=l.cd;throw(x(),q)[l.Tc+13>>>0]==0&&($r.push(l),Jt(l,!0),Ur(l,!1),Bt++),Il(p),D=p};function _t(l,p,b){var m=new Ga(l>>>=0);throw p>>>=0,b>>>=0,(x(),K)[m.Tc+16>>>2>>>0]=0,(x(),K)[m.Tc+4>>>2>>>0]=p,(x(),K)[m.Tc+8>>>2>>>0]=b,Il(l),Bt++,D=l}var Fa=()=>Bt;function dr(l,p,b,m){return a?he(2,1,l,p,b,m):xr(l,p,b,m)}function xr(l,p,b,m){if(l>>>=0,p>>>=0,b>>>=0,m>>>=0,!globalThis.SharedArrayBuffer)return 6;var k=[];return a&&k.length===0?dr(l,p,b,m):(l={Ld:b,Rc:l,bd:m,jd:k},a?(l.Sc="spawnThread",postMessage(l,k),0):Ve(l))}function Ha(l){throw D||(D=l>>>0),D}var cr=globalThis.TextDecoder&&new TextDecoder,ja=(l,p,b,m)=>{if(b=p+b,m)return b;for(;l[p]&&!(p>=b);)++p;return p},G=(l,p=0,b,m)=>{if(16<(b=ja(l,p>>>=0,b,m))-p&&l.buffer&&cr)return cr.decode(l.buffer instanceof ArrayBuffer?l.subarray(p,b):l.slice(p,b));for(m="";p<b;){var k=l[p++];if(128&k){var R=63&l[p++];if((224&k)==192)m+=String.fromCharCode((31&k)<<6|R);else{var N=63&l[p++];65536>(k=(240&k)==224?(15&k)<<12|R<<6|N:(7&k)<<18|R<<12|N<<6|63&l[p++])?m+=String.fromCharCode(k):(k-=65536,m+=String.fromCharCode(55296|k>>10,56320|1023&k))}}else m+=String.fromCharCode(k)}return m},Q=(l,p,b)=>(l>>>=0)?G((x(),L),l,p,b):"";function de(l,p,b){return a?he(3,1,l,p,b):0}function Ae(l,p){if(a)return he(4,1,l,p)}function Ze(l,p){if(a)return he(5,1,l,p)}function Je(l,p,b){if(a)return he(6,1,l,p,b)}function Be(l,p,b){return a?he(7,1,l,p,b):0}function bt(l,p){if(a)return he(8,1,l,p)}function At(l,p,b){if(a)return he(9,1,l,p,b)}function Lr(l,p,b,m){if(a)return he(10,1,l,p,b,m)}function Gr(l,p,b,m){if(a)return he(11,1,l,p,b,m)}function qr(l,p,b,m){if(a)return he(12,1,l,p,b,m)}function Ka(l){if(a)return he(13,1,l)}function Pn(l,p){if(a)return he(14,1,l,p)}function Za(l,p,b){if(a)return he(15,1,l,p,b)}var Ku=()=>X(""),Et=l=>{l>>>=0;for(var p="";;){var b=(x(),L)[l++>>>0];if(!b)return p;p+=String.fromCharCode(b)}},Wr={},Ri={},pr=class extends Error{constructor(l){super(l),this.name="BindingError"}};function er(l,p,b={}){return(function(m,k,R={}){var N=k.name;if(!m)throw new pr(`type "${N}" must have a positive integer typeid pointer`);if(Ri.hasOwnProperty(m)){if(R.yd)return;throw new pr(`Cannot register type '${N}' twice`)}Ri[m]=k,Wr.hasOwnProperty(m)&&(k=Wr[m],delete Wr[m],k.forEach(F=>F()))})(l,p,b)}var Un=(l,p,b)=>{switch(p){case 1:return b?m=>(x(),q)[m>>>0]:m=>(x(),L)[m>>>0];case 2:return b?m=>(x(),Y)[m>>>1>>>0]:m=>(x(),j)[m>>>1>>>0];case 4:return b?m=>(x(),U)[m>>>2>>>0]:m=>(x(),K)[m>>>2>>>0];case 8:return b?m=>(x(),Z)[m>>>3>>>0]:m=>(x(),ee)[m>>>3>>>0];default:throw new TypeError(`invalid integer width (${p}): ${l}`)}};function Zu(l,p,b,m,k){l>>>=0,b>>>=0,p=Et(p>>>0);let R=N=>N;if(m=m===0n){let N=8*b;R=F=>BigInt.asUintN(N,F),k=R(k)}er(l,{name:p,Oc:R,Vc:(N,F)=>(typeof F=="number"&&(F=BigInt(F)),F),Uc:Un(p,b,!m),Wc:null})}function Yu(l,p,b,m){er(l>>>=0,{name:p=Et(p>>>0),Oc:function(k){return!!k},Vc:function(k,R){return R?b:m},Uc:function(k){return this.Oc((x(),L)[k>>>0])},Wc:null})}var Ln=[],fr=[0,1,,1,null,1,!0,1,!1,1];function Ya(l){9<(l>>>=0)&&--fr[l+1]===0&&(fr[l]=void 0,Ln.push(l))}var xt=l=>{if(!l)throw new pr(`Cannot use deleted val. handle = ${l}`);return fr[l]},Nt=l=>{switch(l){case void 0:return 2;case null:return 4;case!0:return 6;case!1:return 8;default:let p=Ln.pop()||fr.length;return fr[p]=l,fr[p+1]=1,p}};function Mi(l){return this.Oc((x(),K)[l>>>2>>>0])}var Gn={name:"emscripten::val",Oc:l=>{var p=xt(l);return Ya(l),p},Vc:(l,p)=>Nt(p),Uc:Mi,Wc:null};function qn(l){return er(l>>>0,Gn)}var ya=(l,p)=>{switch(p){case 4:return function(b){return this.Oc((x(),re)[b>>>2>>>0])};case 8:return function(b){return this.Oc((x(),ce)[b>>>3>>>0])};default:throw new TypeError(`invalid float width (${p}): ${l}`)}};function Qu(l,p,b){b>>>=0,er(l>>>=0,{name:p=Et(p>>>0),Oc:m=>m,Vc:(m,k)=>k,Uc:ya(p,b),Wc:null})}function Wn(l,p,b,m,k){l>>>=0,b>>>=0,p=Et(p>>>0);let R=F=>F;if(m===0){var N=32-8*b;R=F=>F<<N>>>N,k=R(k)}er(l,{name:p,Oc:R,Vc:(F,ue)=>ue,Uc:Un(p,b,m!==0),Wc:null})}function Tr(l,p,b){function m(R){var N=(x(),K)[R>>>2>>>0];return R=(x(),K)[R+4>>>2>>>0],new k((x(),q).buffer,R,N)}var k=[Int8Array,Uint8Array,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array,BigInt64Array,BigUint64Array][p];er(l>>>=0,{name:b=Et(b>>>0),Oc:m,Uc:m},{yd:!0})}var hr=(l,p,b)=>{var m=(x(),L);if(p>>>=0,0<b){var k=p;b=p+b-1;for(var R=0;R<l.length;++R){var N=l.codePointAt(R);if(127>=N){if(p>=b)break;m[p++>>>0]=N}else if(2047>=N){if(p+1>=b)break;m[p++>>>0]=192|N>>6,m[p++>>>0]=128|63&N}else if(65535>=N){if(p+2>=b)break;m[p++>>>0]=224|N>>12,m[p++>>>0]=128|N>>6&63,m[p++>>>0]=128|63&N}else{if(p+3>=b)break;m[p++>>>0]=240|N>>18,m[p++>>>0]=128|N>>12&63,m[p++>>>0]=128|N>>6&63,m[p++>>>0]=128|63&N,R++}}m[p>>>0]=0,l=p-k}else l=0;return l},Qa=l=>{for(var p=0,b=0;b<l.length;++b){var m=l.charCodeAt(b);127>=m?p++:2047>=m?p+=2:55296<=m&&57343>=m?(p+=4,++b):p+=3}return p};function Xu(l,p){er(l>>>=0,{name:p=Et(p>>>0),Oc(b){var m=(x(),K)[b>>>2>>>0];return m=Q(b+4,m,!0),ge(b),m},Vc(b,m){m instanceof ArrayBuffer&&(m=new Uint8Array(m));var k=typeof m=="string";if(!(k||ArrayBuffer.isView(m)&&m.BYTES_PER_ELEMENT==1))throw new pr("Cannot pass non-string to std::string");var R=k?Qa(m):m.length,N=Se(4+R+1),F=N+4;return(x(),K)[N>>>2>>>0]=R,k?hr(m,F,R+1):(x(),L).set(m,F>>>0),b!==null&&b.push(ge,N),N},Uc:Mi,Wc(b){ge(b)}})}var Xa=globalThis.TextDecoder?new TextDecoder("utf-16le"):void 0,Ju=(l,p,b)=>{if(l>>>=1,16<(p=ja((x(),j),l,p/2,b))-l&&Xa)return Xa.decode((x(),j).slice(l,p));for(b="";l<p;++l){var m=(x(),j)[l>>>0];b+=String.fromCharCode(m)}return b},el=(l,p,b)=>{if(b??(b=2147483647),2>b)return 0;var m=p;b=(b-=2)<2*l.length?b/2:l.length;for(var k=0;k<b;++k){var R=l.charCodeAt(k);(x(),Y)[p>>>1>>>0]=R,p+=2}return(x(),Y)[p>>>1>>>0]=0,p-m},tl=l=>2*l.length,rl=(l,p,b)=>{var m="";l>>>=2;for(var k=0;!(k>=p/4);k++){var R=(x(),K)[l+k>>>0];if(!R&&!b)break;m+=String.fromCodePoint(R)}return m},al=(l,p,b)=>{if(p>>>=0,b??(b=2147483647),4>b)return 0;var m=p;b=m+b-4;for(var k=0;k<l.length;++k){var R=l.codePointAt(k);if(65535<R&&k++,(x(),U)[p>>>2>>>0]=R,(p+=4)+4>b)break}return(x(),U)[p>>>2>>>0]=0,p-m},il=l=>{for(var p=0,b=0;b<l.length;++b)65535<l.codePointAt(b)&&b++,p+=4;return p};function Sr(l,p,b){if(l>>>=0,p>>>=0,b=Et(b>>>=0),p===2)var m=Ju,k=el,R=tl;else m=rl,k=al,R=il;er(l,{name:b,Oc:N=>{var F=(x(),K)[N>>>2>>>0];return F=m(N+4,F*p,!0),ge(N),F},Vc:(N,F)=>{if(typeof F!="string")throw new pr(`Cannot pass non-string to C++ string type ${b}`);var ue=R(F),pe=Se(4+ue+p);return(x(),K)[pe>>>2>>>0]=ue/p,k(F,pe+4,ue+p),N!==null&&N.push(ge,pe),pe},Uc:Mi,Wc(N){ge(N)}})}function Di(l,p){er(l>>>=0,{zd:!0,name:p=Et(p>>>0),Oc:()=>{},Vc:()=>{}})}function Ja(l){Me(l>>>0,!i,1,!r,131072,!1),ga()}var wa=l=>{if(!T)try{if(l(),!(0<we))try{a?ne()&&Pt(g):ut(g)}catch(p){p instanceof We||p=="unwind"||d(0,p)}}catch(p){p instanceof We||p=="unwind"||d(0,p)}},nl=!Atomics.waitAsync||(($w=globalThis.navigator)==null?void 0:$w.userAgent)&&91>Number((navigator.userAgent.match(/Chrom(e|ium)\/([0-9]+)\./)||[])[2]);function Vr(l){l>>>=0,nl||(Atomics.waitAsync((x(),U),l>>>2,l).value.then(ei),l+=128,Atomics.store((x(),U),l>>>2,1))}var ei=()=>wa(()=>{var l=ne();l&&(Vr(l),ps())});function sl(l,p){(l>>>=0)==p>>>0?setTimeout(ei):a?postMessage({Zc:l,Sc:"checkMailbox"}):(l=dt[l])&&l.postMessage({Sc:"checkMailbox"})}var ba=[];function Bi(l,p,b,m,k){for(p>>>=0,k>>>=0,ba.length=0,b=k>>>3,m=k+m>>>3;b<m;){var R;R=(x(),Z)[b++>>>0]?(x(),Z)[b++>>>0]:(x(),ce)[b++>>>0],ba.push(R)}return(p?zl[p]:a_[l])(...ba)}var Vn=()=>{we=0};function Fn(l){l>>>=0,a?postMessage({Sc:"cleanupThread",Nd:l}):Dt(dt[l])}function Hn(l){}var va=l=>{try{l()}catch(p){X(p)}};function jn(l){var p=(...b)=>{ti.push(l);try{return l(...b)}finally{T||(ti.pop(),qt&&tr===1&&ti.length===0&&(tr=0,we+=1,va(ww),typeof Fibers<"u"&&Fibers.be()))}};return Ui.set(l,p),p}var tr=0,qt=null,Ni=0,ti=[],Fr=new Map,Pi=new Map,Ui=new Map,Li=0,ri=null,Kn=[],Gi=l=>(function(p){if(!T){if(tr===0){var b=!1,m=!1;p((k=0)=>{if(!T&&(Ni=k,b=!0,m)){tr=2,va(()=>bw(qt)),typeof MainLoop<"u"&&MainLoop.ud&&MainLoop.resume(),k=!1;try{var R=(function(){var ue=(x(),U)[qt+8>>>2>>>0];return ue=Pi.get(ue),ue=Ui.get(ue),--we,ue()})()}catch(ue){R=ue,k=!0}var N=!1;if(!qt){var F=ri;F&&(ri=null,(k?F.reject:F.resolve)(R),N=!0)}if(k&&!N)throw R}}),m=!0,b||(tr=1,qt=(function(){var k=Se(65548),R=k+12;if((x(),K)[k>>>2>>>0]=R,(x(),K)[k+4>>>2>>>0]=R+65536,R=ti[0],!Fr.has(R)){var N=Li++;Fr.set(R,N),Pi.set(N,R)}return R=Fr.get(R),(x(),U)[k+8>>>2>>>0]=R,k})(),typeof MainLoop<"u"&&MainLoop.ud&&MainLoop.pause(),va(()=>yw(qt)))}else tr===2?(tr=0,va(vw),ge(qt),qt=null,Kn.forEach(wa)):X(`invalid state: ${tr}`);return Ni}})(p=>{l().then(p)});function qi(l){return l>>>=0,Gi(async()=>{var p=await xt(l);return Nt(p)})}var ai=[],Zn=l=>{var p=ai.length;return ai.push(l),p},Oe=(l,p)=>{for(var b=Array(l),m=0;m<l;++m){var k=m,R=(x(),K)[p+4*m>>>2>>>0],N=Ri[R];if(N===void 0)throw l=`parameter ${m}`,R=B(R),p=Et(R),ge(R),new pr(`${l} has unknown type ${p}`);b[k]=N}return b},_a=(l,p,b)=>{var m=[];return l=l(m,b),m.length&&((x(),K)[p>>>2>>>0]=Nt(m)),l},Yn={},Te=l=>{var p=Yn[l];return p===void 0?Et(l):p};function Wi(l,p,b){var[m,...k]=Oe(l,p>>>0);p=m.Vc.bind(m);var R=k.map(ue=>ue.Uc.bind(ue));l--;var N={toValue:xt};switch(l=R.map((ue,pe)=>{var ke=`argFromPtr${pe}`;return N[ke]=ue,`${ke}(args${pe?"+"+8*pe:""})`}),b){case 0:var F="toValue(handle)";break;case 2:F="new (toValue(handle))";break;case 3:F="";break;case 1:N.getStringOrSymbol=Te,F="toValue(handle)[getStringOrSymbol(methodName)]"}return F+=`(${l})`,m.zd||(N.toReturnWire=p,N.emval_returnValue=_a,F=`return emval_returnValue(toReturnWire, destructorsRef, ${F})`),F=`return function (handle, methodName, destructorsRef, args) {
  ${F}
  }`,b=new Function(Object.keys(N),F)(...Object.values(N)),F=`methodCaller<(${k.map(ue=>ue.name)}) => ${m.name}>`,Zn(Object.defineProperty(b,"name",{value:F}))}function Ie(l,p){return p>>>=0,(l=xt(l>>>0))==xt(p)}function Qn(l){return(l>>>=0)?(l=Te(l),Nt(globalThis[l])):Nt(globalThis)}function Vi(l){return l=Te(l>>>0),Nt(t[l])}function Xn(l,p){return p>>>=0,l=xt(l>>>0),p=xt(p),Nt(l[p])}function Jn(l){9<(l>>>=0)&&(fr[l+1]+=1)}function Fi(l,p,b,m,k){return ai[l>>>0](p>>>0,b>>>0,m>>>0,k>>>0)}function mr(l,p,b,m,k){return Fi(l>>>0,p>>>0,b>>>0,m>>>0,k>>>0)}function ol(){return Nt([])}function es(l){l=xt(l>>>0);for(var p=Array(l.length),b=0;b<l.length;b++)p[b]=l[b];return Nt(p)}function ul(l){return Nt(Te(l>>>0))}function ll(){return Nt({})}function dl(l){for(var p=xt(l>>>=0);p.length;){var b=p.pop();p.pop()(b)}Ya(l)}function cl(l,p,b){p>>>=0,b>>>=0,l=xt(l>>>0),p=xt(p),b=xt(b),l[p]=b}function pl(l,p){l=-9007199254740992>l||9007199254740992<l?NaN:Number(l),p>>>=0,l=new Date(1e3*l),(x(),U)[p>>>2>>>0]=l.getUTCSeconds(),(x(),U)[p+4>>>2>>>0]=l.getUTCMinutes(),(x(),U)[p+8>>>2>>>0]=l.getUTCHours(),(x(),U)[p+12>>>2>>>0]=l.getUTCDate(),(x(),U)[p+16>>>2>>>0]=l.getUTCMonth(),(x(),U)[p+20>>>2>>>0]=l.getUTCFullYear()-1900,(x(),U)[p+24>>>2>>>0]=l.getUTCDay(),l=(l.getTime()-Date.UTC(l.getUTCFullYear(),0,1,0,0,0,0))/864e5|0,(x(),U)[p+28>>>2>>>0]=l}var ts=l=>l%4==0&&(l%100!=0||l%400==0),rs=[0,31,60,91,121,152,182,213,244,274,305,335],as=[0,31,59,90,120,151,181,212,243,273,304,334];function fl(l,p){l=-9007199254740992>l||9007199254740992<l?NaN:Number(l),p>>>=0,l=new Date(1e3*l),(x(),U)[p>>>2>>>0]=l.getSeconds(),(x(),U)[p+4>>>2>>>0]=l.getMinutes(),(x(),U)[p+8>>>2>>>0]=l.getHours(),(x(),U)[p+12>>>2>>>0]=l.getDate(),(x(),U)[p+16>>>2>>>0]=l.getMonth(),(x(),U)[p+20>>>2>>>0]=l.getFullYear()-1900,(x(),U)[p+24>>>2>>>0]=l.getDay();var b=(ts(l.getFullYear())?rs:as)[l.getMonth()]+l.getDate()-1|0;(x(),U)[p+28>>>2>>>0]=b,(x(),U)[p+36>>>2>>>0]=-60*l.getTimezoneOffset(),b=new Date(l.getFullYear(),6,1).getTimezoneOffset();var m=new Date(l.getFullYear(),0,1).getTimezoneOffset();l=0|(b!=m&&l.getTimezoneOffset()==Math.min(m,b)),(x(),U)[p+32>>>2>>>0]=l}function hl(l){l>>>=0;var p=new Date((x(),U)[l+20>>>2>>>0]+1900,(x(),U)[l+16>>>2>>>0],(x(),U)[l+12>>>2>>>0],(x(),U)[l+8>>>2>>>0],(x(),U)[l+4>>>2>>>0],(x(),U)[l>>>2>>>0],0),b=(x(),U)[l+32>>>2>>>0],m=p.getTimezoneOffset(),k=new Date(p.getFullYear(),6,1).getTimezoneOffset(),R=new Date(p.getFullYear(),0,1).getTimezoneOffset(),N=Math.min(R,k);return 0>b?(x(),U)[l+32>>>2>>>0]=+(k!=R&&N==m):0<b!=(N==m)&&(k=Math.max(R,k),p.setTime(p.getTime()+6e4*((0<b?N:k)-m))),(x(),U)[l+24>>>2>>>0]=p.getDay(),b=(ts(p.getFullYear())?rs:as)[p.getMonth()]+p.getDate()-1|0,(x(),U)[l+28>>>2>>>0]=b,(x(),U)[l>>>2>>>0]=p.getSeconds(),(x(),U)[l+4>>>2>>>0]=p.getMinutes(),(x(),U)[l+8>>>2>>>0]=p.getHours(),(x(),U)[l+12>>>2>>>0]=p.getDate(),(x(),U)[l+16>>>2>>>0]=p.getMonth(),(x(),U)[l+20>>>2>>>0]=p.getYear(),l=p.getTime(),BigInt(isNaN(l)?-1:l/1e3)}function is(l,p,b,m,k,R,N){return a?he(16,1,l,p,b,m,k,R,N):-52}function ns(l,p,b,m,k,R){if(a)return he(17,1,l,p,b,m,k,R)}var $a={},ml=()=>performance.timeOrigin+performance.now();function ss(l,p){if(a)return he(18,1,l,p);if($a[l]&&(clearTimeout($a[l].id),delete $a[l]),!p)return 0;var b=setTimeout(()=>{delete $a[l],wa(()=>cs(l,performance.timeOrigin+performance.now()))},p);return $a[l]={id:b,ae:p},0}function gl(l,p,b,m){l>>>=0,p>>>=0,b>>>=0,m>>>=0;var k=new Date().getFullYear(),R=new Date(k,0,1).getTimezoneOffset();k=new Date(k,6,1).getTimezoneOffset();var N=Math.max(R,k);(x(),K)[l>>>2>>>0]=60*N,(x(),U)[p>>>2>>>0]=+(R!=k),l=(p=F=>{var ue=Math.abs(F);return`UTC${0<=F?"-":"+"}${String(Math.floor(ue/60)).padStart(2,"0")}${String(ue%60).padStart(2,"0")}`})(R),p=p(k),k<R?(hr(l,b,17),hr(p,m,17)):(hr(l,m,17),hr(p,b,17))}var yl=()=>Date.now();function wl(l,p,b){return b>>>=0,0<=l&&3>=l?(l===0?l=Date.now():l=performance.timeOrigin+performance.now(),l=Math.round(1e6*l),(x(),Z)[b>>>3>>>0]=BigInt(l),0):28}var Hi=[],os=(l,p)=>{Hi.length=0;for(var b;b=(x(),L)[l++>>>0];){var m=b!=105;p+=(m&=b!=112)&&p%8?4:0,Hi.push(b==112?(x(),K)[p>>>2>>>0]:b==106?(x(),Z)[p>>>3>>>0]:b==105?(x(),U)[p>>>2>>>0]:(x(),ce)[p>>>3>>>0]),p+=m?8:4}return Hi};function bl(l,p,b){return l>>>=0,p=os(p>>>0,b>>>0),zl[l](...p)}function vl(l,p,b){return l>>>=0,p=os(p>>>0,b>>>0),zl[l](...p)}var _l=()=>{};function $l(l,p){return M(Q(l>>>0,p>>>0))}var xl=()=>{throw we+=1,"unwind"};function Tl(){return 4294901760}var Sl=()=>navigator.hardwareConcurrency,kr={},ii=l=>{var p;return(p=/\bwasm-function\[\d+\]:(0x[0-9a-f]+)/.exec(l))?+p[1]:(p=/:(\d+):\d+(?:\)|$)/.exec(l))?2147483648|+p[1]:0},us=l=>{for(var p of l)(l=ii(p))&&(kr[l]=p)};function kl(){var l=Error().stack.toString().split(`
`);return l[0]=="Error"&&l.shift(),us(l),kr.gd=ii(l[3]),kr.Jd=l,kr.gd}function ni(l){if(!(l=kr[l>>>0]))return 0;var p;if(p=/^\s+at .*\.wasm\.(.*) \(.*\)$/.exec(l))l=p[1];else if(p=/^\s+at (.*) \(.*\)$/.exec(l))l=p[1];else{if(!(p=/^(.+?)@/.exec(l)))return 0;l=p[1]}ge(ni.hd??0),p=Qa(l)+1;var b=Se(p);return b&&hr(l,b,p),ni.hd=b,ni.hd}function Al(l){l>>>=0;var p=(x(),L).length;if(l<=p||4294901760<l)return!1;for(var b=1;4>=b;b*=2){var m=p*(1+.2/b);m=Math.min(m,l+100663296);e:{m=(Math.min(4294901760,65536*Math.ceil(Math.max(l,m)/65536))-wt.buffer.byteLength+65535)/65536|0;try{wt.grow(m),se();var k=1;break e}catch{}k=void 0}if(k)return!0}return!1}function El(l,p,b){if(l>>>=0,p>>>=0,kr.gd==l)var m=kr.Jd;else(m=Error().stack.toString().split(`
`))[0]=="Error"&&m.shift(),us(m);for(var k=3;m[k]&&ii(m[k])!=l;)++k;for(l=0;l<b&&m[l+k];++l)(x(),U)[p+4*l>>>2>>>0]=ii(m[l+k]);return l}var ji,Ki={},ls=()=>{var m;if(!ji){var l,p={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(((m=globalThis.navigator)==null?void 0:m.language)??"C").replace("-","_")+".UTF-8",_:"./this.program"};for(l in Ki)Ki[l]===void 0?delete p[l]:p[l]=Ki[l];var b=[];for(l in p)b.push(`${l}=${p[l]}`);ji=b}return ji};function ds(l,p){if(a)return he(19,1,l,p);l>>>=0,p>>>=0;var b,m=0,k=0;for(b of ls()){var R=p+m;(x(),K)[l+k>>>2>>>0]=R,m+=hr(b,R,1/0)+1,k+=4}return 0}function xa(l,p){if(a)return he(20,1,l,p);l>>>=0,p>>>=0;var b=ls();for(var m of((x(),K)[l>>>2>>>0]=b.length,l=0,b))l+=Qa(m)+1;return(x(),K)[p>>>2>>>0]=l,0}function Zi(l){return a?he(21,1,l):52}function Yi(l,p,b,m){return a?he(22,1,l,p,b,m):52}function w(l,p,b,m){return a?he(23,1,l,p,b,m):70}var S=[null,[],[]];function z(l,p,b,m){if(a)return he(24,1,l,p,b,m);p>>>=0,b>>>=0,m>>>=0;for(var k=0,R=0;R<b;R++){var N=(x(),K)[p>>>2>>>0],F=(x(),K)[p+4>>>2>>>0];p+=8;for(var ue=0;ue<F;ue++){var pe=l,ke=(x(),L)[N+ue>>>0],Le=S[pe];ke===0||ke===10?((pe===1?C:M)(G(Le)),Le.length=0):Le.push(ke)}k+=F}return(x(),K)[m>>>2>>>0]=k,0}function O(l){return l>>>0}a||(function(){for(var l=t.numThreads-1;l--;)La();Ue.push(async()=>{var p=(async function(){if(!a)return Promise.all(Xe.map(Ce))})();ve++,await p,--ve==0&&Qe&&(p=Qe,Qe=null,p())})})(),a||(wt=new WebAssembly.Memory({initial:256,maximum:65536,shared:!0}),se()),t.wasmBinary&&(h=t.wasmBinary),t.stackSave=()=>De(),t.stackRestore=l=>Re(l),t.stackAlloc=l=>Cl(l),t.setValue=function(l,p,b="i8"){switch(b.endsWith("*")&&(b="*"),b){case"i1":case"i8":(x(),q)[l>>>0]=p;break;case"i16":(x(),Y)[l>>>1>>>0]=p;break;case"i32":(x(),U)[l>>>2>>>0]=p;break;case"i64":(x(),Z)[l>>>3>>>0]=BigInt(p);break;case"float":(x(),re)[l>>>2>>>0]=p;break;case"double":(x(),ce)[l>>>3>>>0]=p;break;case"*":(x(),K)[l>>>2>>>0]=p;break;default:X(`invalid type for setValue: ${b}`)}},t.getValue=function(l,p="i8"){switch(p.endsWith("*")&&(p="*"),p){case"i1":case"i8":return(x(),q)[l>>>0];case"i16":return(x(),Y)[l>>>1>>>0];case"i32":return(x(),U)[l>>>2>>>0];case"i64":return(x(),Z)[l>>>3>>>0];case"float":return(x(),re)[l>>>2>>>0];case"double":return(x(),ce)[l>>>3>>>0];case"*":return(x(),K)[l>>>2>>>0];default:X(`invalid type for getValue: ${p}`)}},t.UTF8ToString=Q,t.stringToUTF8=hr,t.lengthBytesUTF8=Qa;var B,W,ne,ge,Se,Me,ct,Ct,Wt,Pt,cs,ps,ze,Ar,O0,Re,Cl,De,z0,Il,R0,M0,D0,Ol,B0,N0,P0,U0,L0,G0,q0,W0,V0,F0,H0,j0,K0,Z0,Y0,Q0,X0,J0,ew,tw,rw,aw,iw,nw,sw,ow,uw,lw,dw,cw,pw,fw,hw,mw,gw,yw,ww,bw,vw,Er,a_=[st,ae,dr,de,Ae,Ze,Je,Be,bt,At,Lr,Gr,qr,Ka,Pn,Za,is,ns,ss,ds,xa,Zi,Yi,w,z],zl={1055492:(l,p,b,m,k)=>{if(t===void 0||!t.Yc)return 1;if((l=Q(Number(l>>>0))).startsWith("./")&&(l=l.substring(2)),!(l=t.Yc.get(l)))return 2;if(p=Number(p>>>0),b=Number(b>>>0),m=Number(m>>>0),p+b>l.byteLength)return 3;try{let R=l.subarray(p,p+b);switch(k){case 0:(x(),L).set(R,m>>>0);break;case 1:t.Qd?t.Qd(m,R):t.Id(m,R);break;default:return 4}return 0}catch{return 4}},1056316:(l,p,b)=>{t.td(l,(x(),L).subarray(p>>>0,p+b>>>0))},1056380:()=>t.Sd(),1056422:l=>{t.sd(l)},1056459:()=>{t.Bd()},1056490:()=>{t.Cd()},1056519:()=>{t.Gd()},1056544:l=>t.Ad(l),1056577:l=>t.Ed(l),1056609:(l,p,b)=>{t.ed(Number(l),Number(p),Number(b),!0)},1056672:(l,p,b)=>{t.ed(Number(l),Number(p),Number(b))},1056729:()=>typeof wasmOffsetConverter<"u",1056786:l=>{t.$b("Abs",l,void 0)},1056837:l=>{t.$b("Neg",l,void 0)},1056888:l=>{t.$b("Floor",l,void 0)},1056941:l=>{t.$b("Ceil",l,void 0)},1056993:l=>{t.$b("Reciprocal",l,void 0)},1057051:l=>{t.$b("Sqrt",l,void 0)},1057103:l=>{t.$b("Exp",l,void 0)},1057154:l=>{t.$b("Erf",l,void 0)},1057205:l=>{t.$b("Sigmoid",l,void 0)},1057260:(l,p,b)=>{t.$b("HardSigmoid",l,{alpha:p,beta:b})},1057339:l=>{t.$b("HardSwish",l,void 0)},1057396:l=>{t.$b("Log",l,void 0)},1057447:l=>{t.$b("Sin",l,void 0)},1057498:l=>{t.$b("Cos",l,void 0)},1057549:l=>{t.$b("Tan",l,void 0)},1057600:l=>{t.$b("Asin",l,void 0)},1057652:l=>{t.$b("Acos",l,void 0)},1057704:l=>{t.$b("Atan",l,void 0)},1057756:l=>{t.$b("Sinh",l,void 0)},1057808:l=>{t.$b("Cosh",l,void 0)},1057860:l=>{t.$b("Asinh",l,void 0)},1057913:l=>{t.$b("Acosh",l,void 0)},1057966:l=>{t.$b("Atanh",l,void 0)},1058019:l=>{t.$b("Tanh",l,void 0)},1058071:l=>{t.$b("Not",l,void 0)},1058122:(l,p,b)=>{t.$b("Clip",l,{min:p,max:b})},1058191:l=>{t.$b("Clip",l,void 0)},1058243:(l,p)=>{t.$b("Elu",l,{alpha:p})},1058301:l=>{t.$b("Gelu",l,void 0)},1058353:l=>{t.$b("Relu",l,void 0)},1058405:(l,p)=>{t.$b("LeakyRelu",l,{alpha:p})},1058469:(l,p)=>{t.$b("ThresholdedRelu",l,{alpha:p})},1058539:(l,p)=>{t.$b("Cast",l,{to:p})},1058597:l=>{t.$b("Add",l,void 0)},1058648:l=>{t.$b("Sub",l,void 0)},1058699:l=>{t.$b("Mul",l,void 0)},1058750:l=>{t.$b("Div",l,void 0)},1058801:l=>{t.$b("Pow",l,void 0)},1058852:l=>{t.$b("Equal",l,void 0)},1058905:l=>{t.$b("Greater",l,void 0)},1058960:l=>{t.$b("GreaterOrEqual",l,void 0)},1059022:l=>{t.$b("Less",l,void 0)},1059074:l=>{t.$b("LessOrEqual",l,void 0)},1059133:(l,p,b,m,k)=>{t.$b("ReduceMean",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1059308:(l,p,b,m,k)=>{t.$b("ReduceMax",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1059482:(l,p,b,m,k)=>{t.$b("ReduceMin",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1059656:(l,p,b,m,k)=>{t.$b("ReduceProd",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1059831:(l,p,b,m,k)=>{t.$b("ReduceSum",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1060005:(l,p,b,m,k)=>{t.$b("ReduceL1",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1060178:(l,p,b,m,k)=>{t.$b("ReduceL2",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1060351:(l,p,b,m,k)=>{t.$b("ReduceLogSum",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1060528:(l,p,b,m,k)=>{t.$b("ReduceSumSquare",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1060708:(l,p,b,m,k)=>{t.$b("ReduceLogSumExp",l,{keepDims:!!p,noopWithEmptyAxes:!!b,axes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1060888:l=>{t.$b("Where",l,void 0)},1060941:(l,p,b)=>{t.$b("Transpose",l,{perm:p?Array.from((x(),U).subarray(Number(p)>>>0,Number(b)>>>0)):[]})},1061065:(l,p,b,m)=>{t.$b("DepthToSpace",l,{blocksize:p,mode:Q(b),format:m?"NHWC":"NCHW"})},1061198:(l,p,b,m)=>{t.$b("DepthToSpace",l,{blocksize:p,mode:Q(b),format:m?"NHWC":"NCHW"})},1061331:(l,p,b,m)=>{t.$b("DFT",l,{axis:p,inverse:b,onesided:m})},1061423:(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et,Hr)=>{t.$b("ConvTranspose",l,{format:ue?"NHWC":"NCHW",autoPad:p,dilations:[b],group:m,kernelShape:[k],pads:[R,N],strides:[F],wIsConst:()=>!!(x(),q)[pe>>>0],outputPadding:ke?Array.from((x(),U).subarray(Number(ke)>>>0,Number(Le)>>>0)):[],outputShape:He?Array.from((x(),U).subarray(Number(He)>>>0,Number(et)>>>0)):[],activation:Q(Hr)})},1061856:(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et)=>{t.$b("ConvTranspose",l,{format:F?"NHWC":"NCHW",autoPad:p,dilations:Array.from((x(),U).subarray(Number(b)>>>0,(Number(b)>>>0)+2>>>0)),group:m,kernelShape:Array.from((x(),U).subarray(Number(k)>>>0,(Number(k)>>>0)+2>>>0)),pads:Array.from((x(),U).subarray(Number(R)>>>0,(Number(R)>>>0)+4>>>0)),strides:Array.from((x(),U).subarray(Number(N)>>>0,(Number(N)>>>0)+2>>>0)),wIsConst:()=>!!(x(),q)[ue>>>0],outputPadding:pe?Array.from((x(),U).subarray(Number(pe)>>>0,Number(ke)>>>0)):[],outputShape:Le?Array.from((x(),U).subarray(Number(Le)>>>0,Number(He)>>>0)):[],activation:Q(et)})},1062517:(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et,Hr)=>{t.$b("ConvTranspose",l,{format:ue?"NHWC":"NCHW",autoPad:p,dilations:[b],group:m,kernelShape:[k],pads:[R,N],strides:[F],wIsConst:()=>!!(x(),q)[pe>>>0],outputPadding:ke?Array.from((x(),U).subarray(Number(ke)>>>0,Number(Le)>>>0)):[],outputShape:He?Array.from((x(),U).subarray(Number(He)>>>0,Number(et)>>>0)):[],activation:Q(Hr)})},1062950:(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et)=>{t.$b("ConvTranspose",l,{format:F?"NHWC":"NCHW",autoPad:p,dilations:Array.from((x(),U).subarray(Number(b)>>>0,(Number(b)>>>0)+2>>>0)),group:m,kernelShape:Array.from((x(),U).subarray(Number(k)>>>0,(Number(k)>>>0)+2>>>0)),pads:Array.from((x(),U).subarray(Number(R)>>>0,(Number(R)>>>0)+4>>>0)),strides:Array.from((x(),U).subarray(Number(N)>>>0,(Number(N)>>>0)+2>>>0)),wIsConst:()=>!!(x(),q)[ue>>>0],outputPadding:pe?Array.from((x(),U).subarray(Number(pe)>>>0,Number(ke)>>>0)):[],outputShape:Le?Array.from((x(),U).subarray(Number(Le)>>>0,Number(He)>>>0)):[],activation:Q(et)})},1063611:(l,p)=>{t.$b("GlobalAveragePool",l,{format:p?"NHWC":"NCHW"})},1063702:(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et)=>{t.$b("AveragePool",l,{format:et?"NHWC":"NCHW",auto_pad:p,ceil_mode:b,count_include_pad:m,storage_order:k,dilations:R?Array.from((x(),U).subarray(Number(R)>>>0,Number(N)>>>0)):[],kernel_shape:F?Array.from((x(),U).subarray(Number(F)>>>0,Number(ue)>>>0)):[],pads:pe?Array.from((x(),U).subarray(Number(pe)>>>0,Number(ke)>>>0)):[],strides:Le?Array.from((x(),U).subarray(Number(Le)>>>0,Number(He)>>>0)):[]})},1064181:(l,p)=>{t.$b("GlobalAveragePool",l,{format:p?"NHWC":"NCHW"})},1064272:(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et)=>{t.$b("AveragePool",l,{format:et?"NHWC":"NCHW",auto_pad:p,ceil_mode:b,count_include_pad:m,storage_order:k,dilations:R?Array.from((x(),U).subarray(Number(R)>>>0,Number(N)>>>0)):[],kernel_shape:F?Array.from((x(),U).subarray(Number(F)>>>0,Number(ue)>>>0)):[],pads:pe?Array.from((x(),U).subarray(Number(pe)>>>0,Number(ke)>>>0)):[],strides:Le?Array.from((x(),U).subarray(Number(Le)>>>0,Number(He)>>>0)):[]})},1064751:(l,p)=>{t.$b("GlobalMaxPool",l,{format:p?"NHWC":"NCHW"})},1064838:(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et)=>{t.$b("MaxPool",l,{format:et?"NHWC":"NCHW",auto_pad:p,ceil_mode:b,count_include_pad:m,storage_order:k,dilations:R?Array.from((x(),U).subarray(Number(R)>>>0,Number(N)>>>0)):[],kernel_shape:F?Array.from((x(),U).subarray(Number(F)>>>0,Number(ue)>>>0)):[],pads:pe?Array.from((x(),U).subarray(Number(pe)>>>0,Number(ke)>>>0)):[],strides:Le?Array.from((x(),U).subarray(Number(Le)>>>0,Number(He)>>>0)):[]})},1065313:(l,p)=>{t.$b("GlobalMaxPool",l,{format:p?"NHWC":"NCHW"})},1065400:(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et)=>{t.$b("MaxPool",l,{format:et?"NHWC":"NCHW",auto_pad:p,ceil_mode:b,count_include_pad:m,storage_order:k,dilations:R?Array.from((x(),U).subarray(Number(R)>>>0,Number(N)>>>0)):[],kernel_shape:F?Array.from((x(),U).subarray(Number(F)>>>0,Number(ue)>>>0)):[],pads:pe?Array.from((x(),U).subarray(Number(pe)>>>0,Number(ke)>>>0)):[],strides:Le?Array.from((x(),U).subarray(Number(Le)>>>0,Number(He)>>>0)):[]})},1065875:(l,p,b,m,k)=>{t.$b("Gemm",l,{alpha:p,beta:b,transA:m,transB:k})},1065979:l=>{t.$b("MatMul",l,void 0)},1066033:(l,p,b,m)=>{t.$b("ArgMax",l,{keepDims:!!p,selectLastIndex:!!b,axis:m})},1066141:(l,p,b,m)=>{t.$b("ArgMin",l,{keepDims:!!p,selectLastIndex:!!b,axis:m})},1066249:(l,p)=>{t.$b("Softmax",l,{axis:p})},1066312:(l,p)=>{t.$b("Concat",l,{axis:p})},1066372:(l,p,b,m,k)=>{t.$b("Split",l,{axis:p,numOutputs:b,splitSizes:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1066528:l=>{t.$b("Expand",l,void 0)},1066582:(l,p)=>{t.$b("Gather",l,{axis:Number(p)})},1066653:(l,p)=>{t.$b("GatherElements",l,{axis:Number(p)})},1066732:(l,p)=>{t.$b("GatherND",l,{batch_dims:Number(p)})},1066811:(l,p,b,m,k,R,N,F,ue,pe,ke)=>{t.$b("Resize",l,{antialias:p,axes:b?Array.from((x(),U).subarray(Number(b)>>>0,Number(m)>>>0)):[],coordinateTransformMode:Q(k),cubicCoeffA:R,excludeOutside:N,extrapolationValue:F,keepAspectRatioPolicy:Q(ue),mode:Q(pe),nearestMode:Q(ke)})},1067173:(l,p,b,m,k,R,N)=>{t.$b("Slice",l,{starts:p?Array.from((x(),U).subarray(Number(p)>>>0,Number(b)>>>0)):[],ends:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[],axes:R?Array.from((x(),U).subarray(Number(R)>>>0,Number(N)>>>0)):[]})},1067437:l=>{t.$b("Tile",l,void 0)},1067489:(l,p,b)=>{t.$b("InstanceNormalization",l,{epsilon:p,format:b?"NHWC":"NCHW"})},1067603:(l,p,b)=>{t.$b("InstanceNormalization",l,{epsilon:p,format:b?"NHWC":"NCHW"})},1067717:l=>{t.$b("Range",l,void 0)},1067770:(l,p)=>{t.$b("Einsum",l,{equation:Q(p)})},1067851:(l,p,b,m,k)=>{t.$b("Pad",l,{mode:p,value:b,pads:m?Array.from((x(),U).subarray(Number(m)>>>0,Number(k)>>>0)):[]})},1067994:(l,p,b,m,k,R)=>{t.$b("BatchNormalization",l,{epsilon:p,momentum:b,spatial:!!k,trainingMode:!!m,format:R?"NHWC":"NCHW"})},1068163:(l,p,b,m,k,R)=>{t.$b("BatchNormalization",l,{epsilon:p,momentum:b,spatial:!!k,trainingMode:!!m,format:R?"NHWC":"NCHW"})},1068332:(l,p,b)=>{t.$b("CumSum",l,{exclusive:Number(p),reverse:Number(b)})},1068429:(l,p,b)=>{t.$b("DequantizeLinear",l,{axis:p,blockSize:b})},1068519:(l,p,b,m,k)=>{t.$b("GridSample",l,{align_corners:p,mode:Q(b),padding_mode:Q(m),format:k?"NHWC":"NCHW"})},1068689:(l,p,b,m,k)=>{t.$b("GridSample",l,{align_corners:p,mode:Q(b),padding_mode:Q(m),format:k?"NHWC":"NCHW"})},1068859:(l,p)=>{t.$b("ScatterND",l,{reduction:Q(p)})},1068944:(l,p,b,m,k,R,N,F,ue)=>{t.$b("Attention",l,{numHeads:p,isUnidirectional:b,maskFilterValue:m,scale:k,doRotary:R,qkvHiddenSizes:N?Array.from((x(),U).subarray(Number(F)>>>0,Number(F)+N>>>0)):[],pastPresentShareBuffer:!!ue})},1069216:l=>{t.$b("BiasAdd",l,void 0)},1069271:l=>{t.$b("BiasSplitGelu",l,void 0)},1069332:l=>{t.$b("FastGelu",l,void 0)},1069388:(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et,Hr,Rl)=>{t.$b("Conv",l,{format:Le?"NHWC":"NCHW",auto_pad:p,dilations:b?Array.from((x(),U).subarray(Number(b)>>>0,Number(m)>>>0)):[],group:k,kernel_shape:R?Array.from((x(),U).subarray(Number(R)>>>0,Number(N)>>>0)):[],pads:F?Array.from((x(),U).subarray(Number(F)>>>0,Number(ue)>>>0)):[],strides:pe?Array.from((x(),U).subarray(Number(pe)>>>0,Number(ke)>>>0)):[],w_is_const:()=>!!(x(),q)[Number(He)>>>0],activation:Q(et),activation_params:Hr?Array.from((x(),re).subarray(Number(Hr)>>>0,Number(Rl)>>>0)):[]})},1069972:l=>{t.$b("Gelu",l,void 0)},1070024:(l,p,b,m,k,R,N,F,ue)=>{t.$b("GroupQueryAttention",l,{numHeads:p,kvNumHeads:b,scale:m,softcap:k,doRotary:R,rotaryInterleaved:N,smoothSoftmax:F,localWindowSize:ue})},1070241:(l,p,b,m)=>{t.$b("LayerNormalization",l,{axis:p,epsilon:b,simplified:!!m})},1070352:(l,p,b,m)=>{t.$b("LayerNormalization",l,{axis:p,epsilon:b,simplified:!!m})},1070463:(l,p,b,m,k,R)=>{t.$b("MatMulNBits",l,{k:p,n:b,accuracyLevel:m,bits:k,blockSize:R})},1070590:(l,p,b,m,k,R)=>{t.$b("MultiHeadAttention",l,{numHeads:p,isUnidirectional:b,maskFilterValue:m,scale:k,doRotary:R})},1070749:(l,p)=>{t.$b("QuickGelu",l,{alpha:p})},1070813:(l,p,b,m,k)=>{t.$b("RotaryEmbedding",l,{interleaved:!!p,numHeads:b,rotaryEmbeddingDim:m,scale:k})},1070952:(l,p,b)=>{t.$b("SkipLayerNormalization",l,{epsilon:p,simplified:!!b})},1071054:(l,p,b)=>{t.$b("SkipLayerNormalization",l,{epsilon:p,simplified:!!b})},1071156:(l,p,b,m)=>{t.$b("GatherBlockQuantized",l,{gatherAxis:p,quantizeAxis:b,blockSize:m})},1071277:l=>{t.Fd(l)},1071311:(l,p)=>t.Hd(Number(l),Number(p),t.Xc.Kd,t.Xc.errors)};function i_(l,p,b){return Gi(async()=>{await t.Dd(Number(l),Number(p),Number(b))})}function n_(){return typeof wasmOffsetConverter<"u"}function s_(l,p,b,m){var k=De();try{return W0(l,p,b,m)}catch(R){if(Re(k),R!==R+0)throw R;ze(1,0)}}function o_(l,p,b){var m=De();try{return U0(l,p,b)}catch(k){if(Re(m),k!==k+0)throw k;ze(1,0)}}function u_(l){var p=De();try{B0(l)}catch(b){if(Re(p),b!==b+0)throw b;ze(1,0)}}function l_(l,p){var b=De();try{return Ol(l,p)}catch(m){if(Re(b),m!==m+0)throw m;ze(1,0)}}function d_(l,p,b){var m=De();try{D0(l,p,b)}catch(k){if(Re(m),k!==k+0)throw k;ze(1,0)}}function c_(l,p){var b=De();try{V0(l,p)}catch(m){if(Re(b),m!==m+0)throw m;ze(1,0)}}function p_(l,p,b,m,k,R,N){var F=De();try{return G0(l,p,b,m,k,R,N)}catch(ue){if(Re(F),ue!==ue+0)throw ue;ze(1,0)}}function f_(l,p,b,m,k,R){var N=De();try{N0(l,p,b,m,k,R)}catch(F){if(Re(N),F!==F+0)throw F;ze(1,0)}}function h_(l,p,b,m){var k=De();try{q0(l,p,b,m)}catch(R){if(Re(k),R!==R+0)throw R;ze(1,0)}}function m_(l,p,b,m,k){var R=De();try{P0(l,p,b,m,k)}catch(N){if(Re(R),N!==N+0)throw N;ze(1,0)}}function g_(l,p,b,m,k,R,N){var F=De();try{H0(l,p,b,m,k,R,N)}catch(ue){if(Re(F),ue!==ue+0)throw ue;ze(1,0)}}function y_(l,p,b,m,k,R,N){var F=De();try{j0(l,p,b,m,k,R,N)}catch(ue){if(Re(F),ue!==ue+0)throw ue;ze(1,0)}}function w_(l,p,b,m,k,R,N,F){var ue=De();try{Q0(l,p,b,m,k,R,N,F)}catch(pe){if(Re(ue),pe!==pe+0)throw pe;ze(1,0)}}function b_(l,p,b,m,k){var R=De();try{return F0(l,p,b,m,k)}catch(N){if(Re(R),N!==N+0)throw N;ze(1,0)}}function v_(l,p,b){var m=De();try{return X0(l,p,b)}catch(k){if(Re(m),k!==k+0)throw k;ze(1,0)}}function __(l,p,b,m,k,R,N,F){var ue=De();try{J0(l,p,b,m,k,R,N,F)}catch(pe){if(Re(ue),pe!==pe+0)throw pe;ze(1,0)}}function $_(l,p,b,m,k,R,N,F,ue,pe,ke,Le){var He=De();try{K0(l,p,b,m,k,R,N,F,ue,pe,ke,Le)}catch(et){if(Re(He),et!==et+0)throw et;ze(1,0)}}function x_(l,p,b){var m=De();try{return ew(l,p,b)}catch(k){if(Re(m),k!==k+0)throw k;return ze(1,0),0n}}function T_(l,p,b,m,k,R,N,F,ue){var pe=De();try{L0(l,p,b,m,k,R,N,F,ue)}catch(ke){if(Re(pe),ke!==ke+0)throw ke;ze(1,0)}}function S_(l){var p=De();try{return tw(l)}catch(b){if(Re(p),b!==b+0)throw b;ze(1,0)}}function k_(l,p){var b=De();try{return gw(l,p)}catch(m){if(Re(b),m!==m+0)throw m;return ze(1,0),0n}}function A_(l){var p=De();try{return rw(l)}catch(b){if(Re(p),b!==b+0)throw b;return ze(1,0),0n}}function E_(l,p,b,m){var k=De();try{return uw(l,p,b,m)}catch(R){if(Re(k),R!==R+0)throw R;ze(1,0)}}function C_(l,p,b,m,k){var R=De();try{return lw(l,p,b,m,k)}catch(N){if(Re(R),N!==N+0)throw N;ze(1,0)}}function I_(l,p,b,m,k,R){var N=De();try{return dw(l,p,b,m,k,R)}catch(F){if(Re(N),F!==F+0)throw F;ze(1,0)}}function O_(l,p,b,m,k,R){var N=De();try{return Z0(l,p,b,m,k,R)}catch(F){if(Re(N),F!==F+0)throw F;ze(1,0)}}function z_(l,p,b,m,k,R){var N=De();try{return cw(l,p,b,m,k,R)}catch(F){if(Re(N),F!==F+0)throw F;ze(1,0)}}function R_(l,p,b,m,k,R,N,F){var ue=De();try{return Y0(l,p,b,m,k,R,N,F)}catch(pe){if(Re(ue),pe!==pe+0)throw pe;ze(1,0)}}function M_(l,p,b,m,k){var R=De();try{return pw(l,p,b,m,k)}catch(N){if(Re(R),N!==N+0)throw N;return ze(1,0),0n}}function D_(l,p,b,m){var k=De();try{return fw(l,p,b,m)}catch(R){if(Re(k),R!==R+0)throw R;ze(1,0)}}function B_(l,p,b,m){var k=De();try{return hw(l,p,b,m)}catch(R){if(Re(k),R!==R+0)throw R;ze(1,0)}}function N_(l,p,b,m,k,R,N,F,ue,pe,ke,Le){var He=De();try{return mw(l,p,b,m,k,R,N,F,ue,pe,ke,Le)}catch(et){if(Re(He),et!==et+0)throw et;ze(1,0)}}function P_(l,p,b,m,k,R,N,F,ue,pe,ke){var Le=De();try{sw(l,p,b,m,k,R,N,F,ue,pe,ke)}catch(He){if(Re(Le),He!==He+0)throw He;ze(1,0)}}function U_(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et,Hr,Rl){var W_=De();try{ow(l,p,b,m,k,R,N,F,ue,pe,ke,Le,He,et,Hr,Rl)}catch(Ml){if(Re(W_),Ml!==Ml+0)throw Ml;ze(1,0)}}function L_(l,p,b){var m=De();try{return aw(l,p,b)}catch(k){if(Re(m),k!==k+0)throw k;ze(1,0)}}function G_(l,p,b){var m=De();try{return iw(l,p,b)}catch(k){if(Re(m),k!==k+0)throw k;ze(1,0)}}function q_(l,p,b,m){var k=De();try{nw(l,p,b,m)}catch(R){if(Re(k),R!==R+0)throw R;ze(1,0)}}function fs(){if(0<ve)Qe=fs;else if(a)v==null||v(t),ie();else{for(var l=Ue;0<l.length;)l.shift()(t);0<ve?Qe=fs:(t.calledRun=!0,T||(ie(),v==null||v(t)))}}return a||(Er=await at(),fs()),t.PTR_SIZE=4,J?t:new Promise((l,p)=>{v=l,A=p})}var nd,sd,Zw=te(()=>{"use strict";var e,t;nd=id,sd=(t=(e=globalThis.self)==null?void 0:e.name)==null?void 0:t.startsWith("em-pthread"),sd&&id()}),xs,Ts,od,Ot,ud,Ji,ld,dd,Ss,cd,ks,pd,As,fd,Es=te(()=>{"use strict";vs(),xs=typeof location>"u"?void 0:location.origin,Ts=self.location.href>"file:"&&self.location.href<"file;",od=()=>{if(Ts){let e=URL;return new URL(new e("ort.bundle.min.mjs",self.location.href).href,xs).href}return self.location.href},Ot=od(),ud=()=>{if(Ot&&!Ot.startsWith("blob:"))return Ot.substring(0,Ot.lastIndexOf("/")+1)},Ji=(e,t)=>{try{let r=t??Ot;return(r?new URL(e,r):new URL(e)).origin===xs}catch{return!1}},ld=(e,t)=>{let r=t??Ot;try{return(r?new URL(e,r):new URL(e)).href}catch{return}},dd=(e,t)=>`${t??"./"}${e}`,Ss=async e=>{let t=await(await fetch(e,{credentials:"same-origin"})).blob();return URL.createObjectURL(t)},cd=async e=>(await import(e)).default,ks=(Kw(),si(td)).default,pd=async()=>{if(!Ot)throw new Error("Failed to load proxy worker: cannot determine the script source URL.");if(Ji(Ot))return[void 0,ks()];let e=await Ss(Ot);return[e,ks(e)]},As=(Zw(),si(ad)).default,fd=async(e,t,r,i)=>{let a=As&&!(e||t);if(a)if(Ot)a=Ji(Ot)||i&&!r;else if(i&&!r)a=!0;else throw new Error("cannot determine the script source URL.");if(a)return[void 0,As];{let s="ort-wasm-simd-threaded.jsep.mjs",n=e??ld(s,t),o=r&&n&&!Ji(n,t),u=o?await Ss(n):n??dd(s,t);return[o?u:void 0,await cd(u)]}}}),Cs,en,li,Is,hd,md,gd,Os,je,Xr=te(()=>{"use strict";Es(),en=!1,li=!1,Is=!1,hd=()=>{if(typeof SharedArrayBuffer>"u")return!1;try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},md=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},gd=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,19,1,17,0,65,1,253,15,65,2,253,15,65,3,253,15,253,147,2,11]))}catch{return!1}},Os=async e=>{if(en)return Promise.resolve();if(li)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(Is)throw new Error("previous call to 'initializeWebAssembly()' failed.");li=!0;let t=e.initTimeout,r=e.numThreads;if(e.simd!==!1){if(e.simd==="relaxed"){if(!gd())throw new Error("Relaxed WebAssembly SIMD is not supported in the current environment.")}else if(!md())throw new Error("WebAssembly SIMD is not supported in the current environment.")}let i=hd();r>1&&!i&&(typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+r+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."),e.numThreads=r=1);let a=e.wasmPaths,s=typeof a=="string"?a:void 0,n=a==null?void 0:a.mjs,o=(n==null?void 0:n.href)??n,u=a==null?void 0:a.wasm,d=(u==null?void 0:u.href)??u,f=e.wasmBinary,[c,h]=await fd(o,s,r>1,!!f||!!d),y=!1,g=[];if(t>0&&g.push(new Promise(v=>{setTimeout(()=>{y=!0,v()},t)})),g.push(new Promise((v,A)=>{let $={numThreads:r};if(f)$.wasmBinary=f,$.locateFile=_=>_;else if(d||s)$.locateFile=_=>d??s+_;else if(o&&o.indexOf("blob:")!==0)$.locateFile=_=>new URL(_,o).href;else if(c){let _=ud();_&&($.locateFile=E=>_+E)}h($).then(_=>{li=!1,en=!0,Cs=_,v(),c&&URL.revokeObjectURL(c)},_=>{li=!1,Is=!0,A(_)})})),await Promise.race(g),y)throw new Error(`WebAssembly backend initializing failed due to timeout: ${t}ms`)},je=()=>{if(en&&Cs)return Cs;throw new Error("WebAssembly is not initialized yet.")}}),Ft,tn,Fe,zs=te(()=>{"use strict";Xr(),Ft=(e,t)=>{let r=je(),i=r.lengthBytesUTF8(e)+1,a=r._malloc(i);return r.stringToUTF8(e,a,i),t.push(a),a},tn=(e,t,r,i)=>{if(typeof e=="object"&&e!==null){if(r.has(e))throw new Error("Circular reference in options");r.add(e)}Object.entries(e).forEach(([a,s])=>{let n=t?t+a:a;if(typeof s=="object")tn(s,n+".",r,i);else if(typeof s=="string"||typeof s=="number")i(n,s.toString());else if(typeof s=="boolean")i(n,s?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof s}`)})},Fe=e=>{let t=je(),r=t.stackSave();try{let i=t.PTR_SIZE,a=t.stackAlloc(2*i);t._OrtGetLastError(a,a+i);let s=Number(t.getValue(a,i===4?"i32":"i64")),n=t.getValue(a+i,"*"),o=n?t.UTF8ToString(n):"";throw new Error(`${e} ERROR_CODE: ${s}, ERROR_MESSAGE: ${o}`)}finally{t.stackRestore(r)}}}),yd,Yw=te(()=>{"use strict";Xr(),zs(),yd=e=>{let t=je(),r=0,i=[],a=e||{};try{if((e==null?void 0:e.logSeverityLevel)===void 0)a.logSeverityLevel=2;else if(typeof e.logSeverityLevel!="number"||!Number.isInteger(e.logSeverityLevel)||e.logSeverityLevel<0||e.logSeverityLevel>4)throw new Error(`log severity level is not valid: ${e.logSeverityLevel}`);if((e==null?void 0:e.logVerbosityLevel)===void 0)a.logVerbosityLevel=0;else if(typeof e.logVerbosityLevel!="number"||!Number.isInteger(e.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${e.logVerbosityLevel}`);(e==null?void 0:e.terminate)===void 0&&(a.terminate=!1);let s=0;return(e==null?void 0:e.tag)!==void 0&&(s=Ft(e.tag,i)),r=t._OrtCreateRunOptions(a.logSeverityLevel,a.logVerbosityLevel,!!a.terminate,s),r===0&&Fe("Can't create run options."),(e==null?void 0:e.extra)!==void 0&&tn(e.extra,"",new WeakSet,(n,o)=>{let u=Ft(n,i),d=Ft(o,i);t._OrtAddRunConfigEntry(r,u,d)!==0&&Fe(`Can't set a run config entry: ${n} - ${o}.`)}),[r,i]}catch(s){throw r!==0&&t._OrtReleaseRunOptions(r),i.forEach(n=>t._free(n)),s}}}),wd,bd,vd,Jr,_d,$d,Qw=te(()=>{"use strict";Xr(),zs(),wd=e=>{switch(e){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"layout":return 3;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${e}`)}},bd=e=>{switch(e){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${e}`)}},vd=e=>{e.extra||(e.extra={}),e.extra.session||(e.extra.session={});let t=e.extra.session;t.use_ort_model_bytes_directly||(t.use_ort_model_bytes_directly="1"),e.executionProviders&&e.executionProviders.some(r=>(typeof r=="string"?r:r.name)==="webgpu")&&(e.enableMemPattern=!1)},Jr=(e,t,r,i)=>{let a=Ft(t,i),s=Ft(r,i);je()._OrtAddSessionConfigEntry(e,a,s)!==0&&Fe(`Can't set a session config entry: ${t} - ${r}.`)},_d=async(e,t,r)=>{let i=t.executionProviders;for(let a of i){let s=typeof a=="string"?a:a.name,n=[];switch(s){case"webnn":if(s="WEBNN",Jr(e,"session.disable_quant_qdq","1",r),Jr(e,"session.disable_qdq_constant_folding","1",r),typeof a!="string"){let c=a==null?void 0:a.deviceType;c&&Jr(e,"deviceType",c,r)}break;case"webgpu":if(s="JS",typeof a!="string"){let c=a;if(c!=null&&c.preferredLayout){if(c.preferredLayout!=="NCHW"&&c.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${c.preferredLayout}`);Jr(e,"preferredLayout",c.preferredLayout,r)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${s}`)}let o=Ft(s,r),u=n.length,d=0,f=0;if(u>0){d=je()._malloc(u*je().PTR_SIZE),r.push(d),f=je()._malloc(u*je().PTR_SIZE),r.push(f);for(let c=0;c<u;c++)je().setValue(d+c*je().PTR_SIZE,n[c][0],"*"),je().setValue(f+c*je().PTR_SIZE,n[c][1],"*")}await je()._OrtAppendExecutionProvider(e,o,d,f,u)!==0&&Fe(`Can't append execution provider: ${s}.`)}},$d=async e=>{let t=je(),r=0,i=[],a=e||{};vd(a);try{let s=wd(a.graphOptimizationLevel??"all"),n=bd(a.executionMode??"sequential"),o=typeof a.logId=="string"?Ft(a.logId,i):0,u=a.logSeverityLevel??2;if(!Number.isInteger(u)||u<0||u>4)throw new Error(`log severity level is not valid: ${u}`);let d=a.logVerbosityLevel??0;if(!Number.isInteger(d)||d<0||d>4)throw new Error(`log verbosity level is not valid: ${d}`);let f=typeof a.optimizedModelFilePath=="string"?Ft(a.optimizedModelFilePath,i):0;if(r=t._OrtCreateSessionOptions(s,!!a.enableCpuMemArena,!!a.enableMemPattern,n,!!a.enableProfiling,0,o,u,d,f),r===0&&Fe("Can't create session options."),a.executionProviders&&await _d(r,a,i),a.enableGraphCapture!==void 0){if(typeof a.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${a.enableGraphCapture}`);Jr(r,"enableGraphCapture",a.enableGraphCapture.toString(),i)}if(a.freeDimensionOverrides)for(let[c,h]of Object.entries(a.freeDimensionOverrides)){if(typeof c!="string")throw new Error(`free dimension override name must be a string: ${c}`);if(typeof h!="number"||!Number.isInteger(h)||h<0)throw new Error(`free dimension override value must be a non-negative integer: ${h}`);let y=Ft(c,i);t._OrtAddFreeDimensionOverride(r,y,h)!==0&&Fe(`Can't set a free dimension override: ${c} - ${h}.`)}return a.extra!==void 0&&tn(a.extra,"",new WeakSet,(c,h)=>{Jr(r,c,h,i)}),[r,i]}catch(s){throw r!==0&&t._OrtReleaseSessionOptions(r)!==0&&Fe("Can't release session options."),i.forEach(n=>t._free(n)),s}}}),ea,wr,ta,rn,an,Rs,Ms,Ds,be=te(()=>{"use strict";ea=e=>{switch(e){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;case"int4":return 22;case"uint4":return 21;default:throw new Error(`unsupported data type: ${e}`)}},wr=e=>{switch(e){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";case 22:return"int4";case 21:return"uint4";default:throw new Error(`unsupported data type: ${e}`)}},ta=(e,t)=>{let r=[-1,4,1,1,2,2,4,8,-1,1,2,8,4,8,-1,-1,-1,-1,-1,-1,-1,.5,.5][e],i=typeof t=="number"?t:t.reduce((a,s)=>a*s,1);return r>0?Math.ceil(i*r):void 0},rn=e=>{switch(e){case"float16":return typeof Float16Array<"u"?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${e}`)}},an=e=>{switch(e){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${e}`)}},Rs=e=>e==="float32"||e==="float16"||e==="int32"||e==="int64"||e==="uint32"||e==="uint8"||e==="bool"||e==="uint4"||e==="int4",Ms=e=>e==="float32"||e==="float16"||e==="int32"||e==="int64"||e==="uint32"||e==="uint64"||e==="int8"||e==="uint8"||e==="bool"||e==="uint4"||e==="int4",Ds=e=>{switch(e){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;case"ml-tensor":return 5;default:throw new Error(`unsupported data location: ${e}`)}}}),Bs,xd=te(()=>{"use strict";vs(),Bs=async e=>{if(typeof e=="string"){let t=await fetch(e);if(!t.ok)throw new Error(`failed to load external data file: ${e}`);let r=t.headers.get("Content-Length"),i=r?parseInt(r,10):0;if(i<1073741824)return new Uint8Array(await t.arrayBuffer());{if(!t.body)throw new Error(`failed to load external data file: ${e}, no response body.`);let a=t.body.getReader(),s;try{s=new ArrayBuffer(i)}catch(o){if(o instanceof RangeError){let u=Math.ceil(i/65536);s=new WebAssembly.Memory({initial:u,maximum:u}).buffer}else throw o}let n=0;for(;;){let{done:o,value:u}=await a.read();if(o)break;let d=u.byteLength;new Uint8Array(s,n,d).set(u),n+=d}return new Uint8Array(s,0,i)}}else return e instanceof Blob?new Uint8Array(await e.arrayBuffer()):e instanceof Uint8Array?e:new Uint8Array(e)}}),Td,Sd,kd,Ad,Ns,Ed,Ne,br=te(()=>{"use strict";be(),Td=["V","I","W","E","F"],Sd=(e,t)=>{console.log(`[${Td[e]},${new Date().toISOString()}]${t}`)},Ns=(e,t)=>{kd=e,Ad=t},Ed=(e,t)=>{let r=an(e),i=an(kd);r>=i&&Sd(r,typeof t=="function"?t():t)},Ne=(...e)=>{Ad&&Ed(...e)}}),Cd,ka,V,nn,Id,Od,zd,$e=te(()=>{"use strict";Cd=class{static calcMatMulShape(e,t){return e[1]!==t[0]?void 0:[e[0],t[1]]}},ka=class{static calcShape(e,t,r=!1){let i=e.length,a=t.length;if(i===0)return t;if(a===0)return e;let s=Math.max(e.length,t.length),n=new Array(s);if(r){if(i<2||a<2)return;let o=Cd.calcMatMulShape([e[i-2],e[i-1]],[t[a-2],t[a-1]]);if(o===void 0)return;[n[s-2],n[s-1]]=o}for(let o=r?3:1;o<=s;o++){let u=i-o<0?1:e[i-o],d=a-o<0?1:t[a-o];if(u!==d&&u>1&&d>1)return;let f=Math.max(u,d);if(u&&d)n[s-o]=Math.max(u,d);else{if(f>1)return;n[s-o]=0}}return n}static isValidBroadcast(e,t){let r=e.length,i=t.length;if(r>i)return!1;for(let a=1;a<=r;a++)if(e[r-a]!==1&&e[r-a]!==t[i-a])return!1;return!0}},V=class hs{static size(t){return hs.getSizeFromDimensionRange(t,0,t.length)}static convertShape(t,r=4){let i=t.length;if(i===0)return[];let a=new Array(i),s=i-1;for(;s>=0;){if(t[s]%r===0){a[s]=t[s]/r;break}if(r%t[s]!==0)throw new Error("cannot convert shape");a[s]=1,r/=t[s],s--}for(s--;s>=0;s--)a[s]=t[s];return a}static sizeFromDimension(t,r){if(r<0||r>t.length)throw new Error(`invalid dimension of ${r} for sizeFromDimension as Tensor has ${t.length} dimensions.`);return hs.getSizeFromDimensionRange(t,r,t.length)}static sizeToDimension(t,r){if(r<0||r>t.length)throw new Error(`invalid dimension of ${r} for sizeToDimension as Tensor has ${t.length} dimensions.`);return hs.getSizeFromDimensionRange(t,0,r)}static getSizeFromDimensionRange(t,r,i){let a=1;for(let s=r;s<i;s++){if(t[s]<0)throw new Error("cannot get valid size from specified dimension range. Most likely the range contains negative values in them.");a*=Number(t[s])}return a}static computeStrides(t){let r=t.length;if(r===0)return[];if(r===1)return[1];let i=new Array(r);i[r-1]=1,i[r-2]=t[r-1];for(let a=r-3;a>=0;--a)i[a]=i[a+1]*t[a+1];return i}static normalizeAxis(t,r){if(t<-r&&t>=r)throw new Error("unsupported axis for this operation.");return t<0?t+r:t}static normalizeAxes(t,r){return t.map(i=>this.normalizeAxis(i,r??t.length))}static sortBasedOnPerm(t,r){return r?r.map(i=>t[i]):t.slice().reverse()}static padShape(t,r){let i=t.length;return t.map((a,s)=>a+r[s]+r[s+i])}static areEqual(t,r){return t.length!==r.length?!1:t.every((i,a)=>i===r[a])}},nn=class jr{static adjustPoolAttributes(t,r,i,a,s,n){if(!t&&i.length!==r.length-2)throw new Error("length of specified kernel shapes should be 2 less than length of input dimensions");if(t)for(let o=0;o<r.length-2;o++)o>=i.length?i.push(r[o+2]):i[o]=r[o+2];for(let o=0;o<i.length;o++)if(o<a.length){if(a[o]<0)throw new Error("strides should be greater than or equal to 1")}else a.push(1);for(let o=0;o<i.length;o++)if(o<s.length){if(s[o]<0)throw new Error("dilations should be greater than or equal to 1")}else s.push(1);for(let o=0;o<i.length*2;o++)if(o<n.length){if(n[o]<0)throw new Error("pad should be greater than or equal to 1")}else n.push(0);for(let o=0;o<i.length;o++){if(i[o]<=0)throw new Error("kernel shapes need to be greater than 0");if(n[o]>=i[o]||n[o+i.length]>=i[o])throw new Error("pads should be smaller than kernel")}}static adjustPadsBasedOnAutoPad(t,r,i,a,s,n,o){if(o){if(s.length!==2*(t.length-2))throw new Error("length of pads should be twice the length of data dimensions");if(r.length!==t.length-2)throw new Error("length of strides should be the length of data dimensions");if(a.length!==t.length-2)throw new Error("length of kernel shapes should be the length of data dimensions");for(let u=0;u<t.length-2;u++)jr.adjustPadAndReturnShape(t[u+(n?1:2)],r[u],i[u],a[u],s,u,u+t.length-2,o)}}static computePoolOutputShape(t,r,i,a,s,n,o,u=0){if(r.length<=0)throw new Error("input shape must be of size greater than 0");let d=[r[0],r[1]];return jr.computeShapeHelper(t,r,d,i,a,s,n,o,u),d}static computeConvOutputShape(t,r,i,a,s,n,o){if(t.length<=0||r.length<=0)throw new Error("invalid input tensor dims or invalid filter tensor dims");let u=[t[0],r[0]];return jr.computeShapeHelper(!1,t,u,i,a,s,n,o),u}static computeShapeHelper(t,r,i,a,s,n,o,u,d=0){if(t)for(let f=0;f<r.length-2;f++)i.push(1);else for(let f=0;f<r.length-2;f++)i.push(jr.adjustPadAndReturnShape(r[f+2],a[f],s[f],n[f],o,f,f+r.length-2,u,d))}static computeOutputSize(t,r,i,a,s){let n=Math.floor(t/r)+1;return s===1&&(n=Math.ceil(t/r)+1,(n-1)*r>=i+a&&(n-=1)),n}static adjustPadAndReturnShape(t,r,i,a,s,n,o,u,d=0){let f=i*(a-1)+1;if(u&&u!=="NOTSET")switch(u){case"VALID":return s[n]=0,s[o]=0,jr.computeOutputSize(t-f,r,t,0,d);case"SAME_LOWER":case"SAME_UPPER":if(i!==1)throw new Error("Dilation not supported for SAME_UPPER or SAME_LOWER");{let c=(Math.floor((t+r-1)/r)-1)*r+a-t;return s[n]=Math.floor(u==="SAME_LOWER"?(c+1)/2:c/2),s[o]=c-s[n],jr.computeOutputSize(t+s[n]+s[o]-f,r,t,s[n],d)}default:throw new Error("Unsupported AutoPad type")}else return jr.computeOutputSize(t+s[n]+s[o]-f,r,t,s[n],d)}},Id=class{static getShapeOfGemmResult(e,t,r,i,a){if(e.length!==2||r.length!==2)throw new Error("shape need to be of size 2");let s,n,o;t?(s=e[1],n=e[0]):(s=e[0],n=e[1]);let u=-1;if(i?(o=r[0],u=1):(o=r[1],u=0),r[u]!==n)throw new Error("dimension mismatch");if(s<=0||o<=0||n<=0)throw new Error("invalid shape specified");if(a&&!ka.isValidBroadcast(a,[s,o]))throw new Error("gemm: invalid bias shape for broadcast");return[s,o,n]}},Od=-34028234663852886e22,zd=34028234663852886e22}),Ps,Rd=te(()=>{"use strict";be(),Ps=(e,t)=>new(rn(t))(e)}),Us,Md,Ls,Dd,Gs,Bd,qs,Ws,Vs,Nd,Pd,Xw=te(()=>{"use strict";be(),br(),Us=new Map([["float32",32],["float16",16],["int32",32],["uint32",32],["int64",64],["uint64",64],["int8",8],["uint8",8],["int4",4],["uint4",4]]),Md=(e,t)=>{if(t==="int32")return e;let r=Us.get(t);if(!r)throw new Error(`WebNN backend does not support data type: ${t}`);let i=r/8;if(e.byteLength%i!==0)throw new Error(`Invalid Uint8Array length - must be a multiple of ${i}.`);let a=e.byteLength/i,s=new(rn(t))(e.buffer,e.byteOffset,a);switch(t){case"int64":case"uint64":{let n=new Int32Array(a);for(let o=0;o<a;o++){let u=s[o];if(u>2147483647n||u<-2147483648n)throw new Error("Can not convert int64 data to int32 - value out of range.");n[o]=Number(u)}return new Uint8Array(n.buffer)}case"int8":case"uint8":case"uint32":{if(t==="uint32"&&s.some(o=>o>2147483647))throw new Error("Can not convert uint32 data to int32 - value out of range.");let n=Int32Array.from(s,Number);return new Uint8Array(n.buffer)}default:throw new Error(`Unsupported data conversion from ${t} to 'int32'`)}},Ls=(e,t)=>{if(t==="int32")return e;if(e.byteLength%4!==0)throw new Error("Invalid Uint8Array length - must be a multiple of 4 (int32).");let r=e.byteLength/4,i=new Int32Array(e.buffer,e.byteOffset,r);switch(t){case"int64":{let a=BigInt64Array.from(i,BigInt);return new Uint8Array(a.buffer)}case"uint64":{if(i.some(s=>s<0))throw new Error("Can not convert int32 data to uin64 - negative value found.");let a=BigUint64Array.from(i,BigInt);return new Uint8Array(a.buffer)}case"int8":{if(i.some(s=>s<-128||s>127))throw new Error("Can not convert int32 data to int8 - value out of range.");let a=Int8Array.from(i,Number);return new Uint8Array(a.buffer)}case"uint8":{if(i.some(a=>a<0||a>255))throw new Error("Can not convert int32 data to uint8 - value out of range.");return Uint8Array.from(i,Number)}case"uint32":{if(i.some(s=>s<0))throw new Error("Can not convert int32 data to uint32 - negative value found.");let a=Uint32Array.from(i,Number);return new Uint8Array(a.buffer)}default:throw new Error(`Unsupported data conversion from 'int32' to ${t}`)}},Dd=1,Gs=()=>Dd++,Bd=new Map([["int8","int32"],["uint8","int32"],["uint32","int32"],["int64","int32"]]),qs=(e,t)=>{let r=Us.get(e);if(!r)throw new Error(`WebNN backend does not support data type: ${e}`);return t.length>0?Math.ceil(t.reduce((i,a)=>i*a)*r/8):0},Ws=class{constructor(e){this.isDataConverted=!1;let{sessionId:t,context:r,tensor:i,dataType:a,shape:s,fallbackDataType:n}=e;this.sessionId=t,this.mlContext=r,this.mlTensor=i,this.dataType=a,this.tensorShape=s,this.fallbackDataType=n}get tensor(){return this.mlTensor}get type(){return this.dataType}get fallbackType(){return this.fallbackDataType}get shape(){return this.tensorShape}get byteLength(){return qs(this.dataType,this.tensorShape)}destroy(){Ne("verbose",()=>"[WebNN] TensorWrapper.destroy"),this.mlTensor.destroy()}write(e){this.mlContext.writeTensor(this.mlTensor,e)}async read(e){if(this.fallbackDataType){let t=await this.mlContext.readTensor(this.mlTensor),r=Ls(new Uint8Array(t),this.dataType);if(e){(e instanceof ArrayBuffer?new Uint8Array(e):new Uint8Array(e.buffer,e.byteOffset,e.byteLength)).set(r);return}else return new Uint8Array(r).buffer}else return e?this.mlContext.readTensor(this.mlTensor,e):this.mlContext.readTensor(this.mlTensor)}canReuseTensor(e,t,r){return this.mlContext===e&&this.dataType===t&&this.tensorShape.length===r.length&&this.tensorShape.every((i,a)=>i===r[a])}setIsDataConverted(e){this.isDataConverted=e}},Vs=class{constructor(e,t){this.tensorManager=e,this.wrapper=t}get tensorWrapper(){return this.wrapper}releaseTensor(){this.tensorWrapper&&(this.tensorManager.releaseTensor(this.tensorWrapper),this.wrapper=void 0)}async ensureTensor(e,t,r,i){let a=this.tensorManager.getMLContext(e),s=this.tensorManager.getMLOpSupportLimits(e),n;if(!(s!=null&&s.input.dataTypes.includes(t))){if(n=Bd.get(t),!n||(s==null?void 0:s.input.dataTypes.includes(n)))throw new Error(`WebNN backend does not support data type: ${t}`);Ne("verbose",()=>`[WebNN] TensorIdTracker.ensureTensor: fallback dataType from ${t} to ${n}`)}if(this.wrapper){if(this.wrapper.canReuseTensor(a,t,r))return this.wrapper.tensor;if(i){if(this.wrapper.byteLength!==qs(t,r))throw new Error("Unable to copy data to tensor with different size.");this.activeUpload=new Uint8Array(await this.wrapper.read())}this.tensorManager.releaseTensor(this.wrapper)}let o=typeof MLTensorUsage>"u"?void 0:MLTensorUsage.READ|MLTensorUsage.WRITE;return this.wrapper=await this.tensorManager.getCachedTensor(e,t,r,o,!0,!0,n),i&&this.activeUpload&&(this.wrapper.write(this.activeUpload),this.activeUpload=void 0),this.wrapper.tensor}upload(e){let t=e;if(this.wrapper){if(this.wrapper.fallbackType)if(this.wrapper.fallbackType==="int32")t=Md(e,this.wrapper.type),this.wrapper.setIsDataConverted(!0);else throw new Error(`Unsupported fallback data type: ${this.wrapper.fallbackType}`);if(e.byteLength===this.wrapper.byteLength){this.wrapper.write(t);return}else Ne("verbose",()=>"Data size does not match tensor size. Releasing tensor."),this.releaseTensor()}this.activeUpload?this.activeUpload.set(t):this.activeUpload=new Uint8Array(t)}async download(e){var t,r;if(this.activeUpload){let i=(t=this.wrapper)!=null&&t.isDataConverted?Ls(this.activeUpload,(r=this.wrapper)==null?void 0:r.type):this.activeUpload;if(e){e instanceof ArrayBuffer?new Uint8Array(e).set(i):new Uint8Array(e.buffer,e.byteOffset,e.byteLength).set(i);return}else return i.buffer}if(!this.wrapper)throw new Error("Tensor has not been created.");return e?this.wrapper.read(e):this.wrapper.read()}},Nd=class{constructor(e){this.backend=e,this.tensorTrackersById=new Map,this.freeTensors=[],this.externalTensors=new Set}getMLContext(e){let t=this.backend.getMLContext(e);if(!t)throw new Error("MLContext not found for session.");return t}getMLOpSupportLimits(e){return this.backend.getMLOpSupportLimits(e)}reserveTensorId(){let e=Gs();return this.tensorTrackersById.set(e,new Vs(this)),e}releaseTensorId(e){let t=this.tensorTrackersById.get(e);t&&(this.tensorTrackersById.delete(e),t.tensorWrapper&&this.releaseTensor(t.tensorWrapper))}async ensureTensor(e,t,r,i,a){Ne("verbose",()=>`[WebNN] TensorManager.ensureTensor {tensorId: ${t}, dataType: ${r}, shape: ${i}, copyOld: ${a}}`);let s=this.tensorTrackersById.get(t);if(!s)throw new Error("Tensor not found.");return s.ensureTensor(e,r,i,a)}upload(e,t){let r=this.tensorTrackersById.get(e);if(!r)throw new Error("Tensor not found.");r.upload(t)}async download(e,t){Ne("verbose",()=>`[WebNN] TensorManager.download {tensorId: ${e}, dstBuffer: ${t==null?void 0:t.byteLength}}`);let r=this.tensorTrackersById.get(e);if(!r)throw new Error("Tensor not found.");return r.download(t)}releaseTensorsForSession(e){for(let t of this.freeTensors)t.sessionId===e&&t.destroy();this.freeTensors=this.freeTensors.filter(t=>t.sessionId!==e)}registerTensor(e,t,r,i){let a=this.getMLContext(e),s=Gs(),n=new Ws({sessionId:e,context:a,tensor:t,dataType:r,shape:i});return this.tensorTrackersById.set(s,new Vs(this,n)),this.externalTensors.add(n),s}async getCachedTensor(e,t,r,i,a,s,n){let o=this.getMLContext(e);for(let[d,f]of this.freeTensors.entries())if(f.canReuseTensor(o,t,r)){Ne("verbose",()=>`[WebNN] Reusing tensor {dataType: ${t}, ${n?`fallbackDataType: ${n},`:""} shape: ${r}`);let c=this.freeTensors.splice(d,1)[0];return c.sessionId=e,c}Ne("verbose",()=>`[WebNN] MLContext.createTensor {dataType: ${t}, ${n?`fallbackDataType: ${n},`:""} shape: ${r}}`);let u=await o.createTensor({dataType:n??t,shape:r,dimensions:r,usage:i,writable:a,readable:s});return new Ws({sessionId:e,context:o,tensor:u,dataType:t,shape:r,fallbackDataType:n})}releaseTensor(e){this.externalTensors.has(e)&&this.externalTensors.delete(e),this.freeTensors.push(e)}},Pd=(...e)=>new Nd(...e)}),di,Ud,Ld,Jw=te(()=>{"use strict";be(),Xr(),Rd(),Xw(),br(),di=new Map([[1,"float32"],[10,"float16"],[6,"int32"],[12,"uint32"],[7,"int64"],[13,"uint64"],[22,"int4"],[21,"uint4"],[3,"int8"],[2,"uint8"],[9,"uint8"]]),Ud=(e,t)=>{if(e===t)return!0;if(e===void 0||t===void 0)return!1;let r=Object.keys(e).sort(),i=Object.keys(t).sort();return r.length===i.length&&r.every((a,s)=>a===i[s]&&e[a]===t[a])},Ld=class{constructor(e){this.tensorManager=Pd(this),this.mlContextBySessionId=new Map,this.sessionIdsByMLContext=new Map,this.mlContextCache=[],this.sessionGraphInputs=new Map,this.sessionGraphOutputs=new Map,this.temporaryGraphInputs=[],this.temporaryGraphOutputs=[],this.temporarySessionTensorIds=new Map,this.mlOpSupportLimitsBySessionId=new Map,Ns(e.logLevel,!!e.debug)}get currentSessionId(){if(this.activeSessionId===void 0)throw new Error("No active session");return this.activeSessionId}onRunStart(e){Ne("verbose",()=>`[WebNN] onRunStart {sessionId: ${e}}`),this.activeSessionId=e}onRunEnd(e){Ne("verbose",()=>`[WebNN] onRunEnd {sessionId: ${e}}`);let t=this.temporarySessionTensorIds.get(e);if(t){for(let r of t)Ne("verbose",()=>`[WebNN] releasing temporary tensor {tensorId: ${r}}`),this.tensorManager.releaseTensorId(r);this.temporarySessionTensorIds.delete(e),this.activeSessionId=void 0}}async createMLContext(e){if(e instanceof GPUDevice){let r=this.mlContextCache.findIndex(i=>i.gpuDevice===e);if(r!==-1)return this.mlContextCache[r].mlContext;{let i=await navigator.ml.createContext(e);return this.mlContextCache.push({gpuDevice:e,mlContext:i}),i}}else if(e===void 0){let r=this.mlContextCache.findIndex(i=>i.options===void 0&&i.gpuDevice===void 0);if(r!==-1)return this.mlContextCache[r].mlContext;{let i=await navigator.ml.createContext();return this.mlContextCache.push({mlContext:i}),i}}let t=this.mlContextCache.findIndex(r=>Ud(r.options,e));if(t!==-1)return this.mlContextCache[t].mlContext;{let r=await navigator.ml.createContext(e);return this.mlContextCache.push({options:e,mlContext:r}),r}}registerMLContext(e,t){this.mlContextBySessionId.set(e,t);let r=this.sessionIdsByMLContext.get(t);r||(r=new Set,this.sessionIdsByMLContext.set(t,r)),r.add(e),this.mlOpSupportLimitsBySessionId.has(e)||this.mlOpSupportLimitsBySessionId.set(e,t.opSupportLimits()),this.temporaryGraphInputs.length>0&&(this.sessionGraphInputs.set(e,this.temporaryGraphInputs),this.temporaryGraphInputs=[]),this.temporaryGraphOutputs.length>0&&(this.sessionGraphOutputs.set(e,this.temporaryGraphOutputs),this.temporaryGraphOutputs=[])}onReleaseSession(e){this.sessionGraphInputs.delete(e),this.sessionGraphOutputs.delete(e);let t=this.mlContextBySessionId.get(e);if(!t)return;this.tensorManager.releaseTensorsForSession(e),this.mlContextBySessionId.delete(e),this.mlOpSupportLimitsBySessionId.delete(e);let r=this.sessionIdsByMLContext.get(t);if(r.delete(e),r.size===0){this.sessionIdsByMLContext.delete(t);let i=this.mlContextCache.findIndex(a=>a.mlContext===t);i!==-1&&this.mlContextCache.splice(i,1)}}getMLContext(e){return this.mlContextBySessionId.get(e)}getMLOpSupportLimits(e){return this.mlOpSupportLimitsBySessionId.get(e)}reserveTensorId(){return this.tensorManager.reserveTensorId()}releaseTensorId(e){Ne("verbose",()=>`[WebNN] releaseTensorId {tensorId: ${e}}`),this.tensorManager.releaseTensorId(e)}async ensureTensor(e,t,r,i,a){let s=di.get(r);if(!s)throw new Error(`Unsupported ONNX data type: ${r}`);return this.tensorManager.ensureTensor(e??this.currentSessionId,t,s,i,a)}async createTemporaryTensor(e,t,r){Ne("verbose",()=>`[WebNN] createTemporaryTensor {onnxDataType: ${t}, shape: ${r}}`);let i=di.get(t);if(!i)throw new Error(`Unsupported ONNX data type: ${t}`);let a=this.tensorManager.reserveTensorId();await this.tensorManager.ensureTensor(e,a,i,r,!1);let s=this.temporarySessionTensorIds.get(e);return s?s.push(a):this.temporarySessionTensorIds.set(e,[a]),a}uploadTensor(e,t){if(!je().shouldTransferToMLTensor)throw new Error("Trying to upload to a MLTensor while shouldTransferToMLTensor is false");Ne("verbose",()=>`[WebNN] uploadTensor {tensorId: ${e}, data: ${t.byteLength}}`),this.tensorManager.upload(e,t)}async downloadTensor(e,t){return this.tensorManager.download(e,t)}createMLTensorDownloader(e,t){return async()=>{let r=await this.tensorManager.download(e);return Ps(r,t)}}registerMLTensor(e,t,r,i){let a=di.get(r);if(!a)throw new Error(`Unsupported ONNX data type: ${r}`);let s=this.tensorManager.registerTensor(e,t,a,i);return Ne("verbose",()=>`[WebNN] registerMLTensor {tensor: ${t}, dataType: ${a}, dimensions: ${i}} -> {tensorId: ${s}}`),s}registerGraphInput(e){this.temporaryGraphInputs.push(e)}registerGraphOutput(e){this.temporaryGraphOutputs.push(e)}isGraphInput(e,t){let r=this.sessionGraphInputs.get(e);return r?r.includes(t):!1}isGraphOutput(e,t){let r=this.sessionGraphOutputs.get(e);return r?r.includes(t):!1}isGraphInputOutputTypeSupported(e,t,r=!0){let i=di.get(ea(t)),a=this.mlOpSupportLimitsBySessionId.get(e);return typeof i>"u"?!1:r?!!(a!=null&&a.input.dataTypes.includes(i)):!!(a!=null&&a.output.dataTypes.includes(i))}flush(){}}}),Fs=te(()=>{"use strict"}),Hs,sn,on,Gd,qd,js,Ks,Wd,Vd,eb=te(()=>{"use strict";br(),Fs(),Hs=new Map([[64,250],[128,200],[256,200],[512,200],[2048,230],[4096,200],[8192,50],[16384,50],[32768,50],[65536,50],[131072,50],[262144,50],[524288,50],[1048576,50],[2097152,30],[4194304,20],[8388608,10],[12582912,10],[16777216,10],[26214400,15],[33554432,22],[44236800,2],[58982400,6],[67108864,6],[134217728,6],[167772160,6]]),sn=[],on=e=>Math.ceil(Number(e)/16)*16,Gd=e=>{for(let t=0;t<sn.length;t++){let r=sn[t];if(e<=r)return r}return Math.ceil(e/16)*16},qd=1,js=()=>qd++,Ks=async(e,t,r,i)=>{let a=on(r),s=e.device.createBuffer({size:a,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ});try{let n=e.getCommandEncoder();e.endComputePass(),n.copyBufferToBuffer(t,0,s,0,a),e.flush(),await s.mapAsync(GPUMapMode.READ);let o=s.getMappedRange();if(i){let u=i();return u.set(new Uint8Array(o,0,r)),u}else return new Uint8Array(o.slice(0,r))}finally{s.destroy()}},Wd=class{constructor(e){this.backend=e,this.storageCache=new Map,this.freeBuffers=new Map,this.freeUniformBuffers=new Map,this.buffersPending=[],this.capturedPendingBuffers=new Map;for(let[t]of Hs)sn.push(t),this.freeBuffers.set(t,[]),this.freeUniformBuffers.set(t,[]);this.sessionCount=0}upload(e,t){let r=t.buffer,i=t.byteOffset,a=t.byteLength,s=on(a),n=this.storageCache.get(e);if(!n)throw new Error("gpu data for uploading does not exist");if(Number(n.originalSize)!==a)throw new Error(`inconsistent data size. gpu data size=${n.originalSize}, data size=${a}`);if(s===a&&i%4===0)this.backend.device.queue.writeBuffer(n.gpuData.buffer,0,r,i,a);else{let o=new Uint8Array(s);o.set(t),this.backend.device.queue.writeBuffer(n.gpuData.buffer,0,o,0,s)}Ne("verbose",()=>`[WebGPU] GpuDataManager.upload(id=${e})`)}memcpy(e,t){let r=this.storageCache.get(e);if(!r)throw new Error("source gpu data for memcpy does not exist");let i=this.storageCache.get(t);if(!i)throw new Error("destination gpu data for memcpy does not exist");if(r.originalSize!==i.originalSize)throw new Error("inconsistent source and destination gpu data size");let a=on(r.originalSize),s=this.backend.getCommandEncoder();this.backend.endComputePass(),s.copyBufferToBuffer(r.gpuData.buffer,0,i.gpuData.buffer,0,a)}registerExternalBuffer(e,t,r){let i;if(r){if(i=r[0],e===r[1])return Ne("verbose",()=>`[WebGPU] GpuDataManager.registerExternalBuffer(size=${t}) => id=${i}, buffer is the same, skip.`),i;if(this.backend.capturedCommandList.has(this.backend.currentSessionId))throw new Error(`Registering a different external buffer under graph capture mode is not supported yet.
             Please use the previous external buffer!`)}else i=js();return this.storageCache.set(i,{gpuData:{id:i,type:0,buffer:e},originalSize:t}),Ne("verbose",()=>`[WebGPU] GpuDataManager.registerExternalBuffer(size=${t}) => id=${i}, registered.`),i}unregisterExternalBuffer(e){e!==void 0&&(this.storageCache.delete(e),Ne("verbose",()=>`[WebGPU] GpuDataManager.unregisterExternalBuffer() => id=${e}`))}create(e,t=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_SRC|GPUBufferUsage.COPY_DST){let r=Gd(e),i,a=(t&GPUBufferUsage.STORAGE)===GPUBufferUsage.STORAGE,s=(t&GPUBufferUsage.UNIFORM)===GPUBufferUsage.UNIFORM;if(a||s){let o=(a?this.freeBuffers:this.freeUniformBuffers).get(r);o?o.length>0?i=o.pop():i=this.backend.device.createBuffer({size:r,usage:t}):i=this.backend.device.createBuffer({size:r,usage:t})}else i=this.backend.device.createBuffer({size:r,usage:t});let n={id:js(),type:0,buffer:i};return this.storageCache.set(n.id,{gpuData:n,originalSize:Number(e)}),Ne("verbose",()=>`[WebGPU] GpuDataManager.create(size=${e}) => id=${n.id}`),n}get(e){var t;return(t=this.storageCache.get(e))==null?void 0:t.gpuData}release(e){let t=typeof e=="bigint"?Number(e):e,r=this.storageCache.get(t);if(!r){if(this.storageCache.size===0)return 0;throw new Error("releasing data does not exist")}return Ne("verbose",()=>`[WebGPU] GpuDataManager.release(id=${t}), gpuDataId=${r.gpuData.id}`),this.storageCache.delete(t),this.buffersPending.push(r.gpuData.buffer),r.originalSize}async download(e,t){let r=this.storageCache.get(Number(e));if(!r)throw new Error("data does not exist");await Ks(this.backend,r.gpuData.buffer,r.originalSize,t)}refreshPendingBuffers(){if(this.buffersPending.length!==0)if(this.backend.sessionStatus==="default"){for(let e of this.buffersPending){let t=Hs.get(e.size);if((e.usage&GPUBufferUsage.STORAGE)===GPUBufferUsage.STORAGE){let r=this.freeBuffers.get(e.size)||[];t===void 0||r.length>=t?e.destroy():r.push(e)}else if((e.usage&GPUBufferUsage.UNIFORM)===GPUBufferUsage.UNIFORM){let r=this.freeUniformBuffers.get(e.size)||[];t===void 0||r.length>=t?e.destroy():r.push(e)}else e.destroy()}this.buffersPending=[]}else{let e=this.capturedPendingBuffers.get(this.backend.currentSessionId);e||(e=[],this.capturedPendingBuffers.set(this.backend.currentSessionId,e));for(let t of this.buffersPending)e.push(t);this.buffersPending=[]}}dispose(){this.freeBuffers.forEach(e=>{e.forEach(t=>{t.destroy()})}),this.freeUniformBuffers.forEach(e=>{e.forEach(t=>{t.destroy()})}),this.storageCache.forEach(e=>{e.gpuData.buffer.destroy()}),this.capturedPendingBuffers.forEach(e=>{e.forEach(t=>{t.destroy()})}),this.storageCache=new Map,this.freeBuffers=new Map,this.freeUniformBuffers=new Map,this.capturedPendingBuffers=new Map}onCreateSession(){this.sessionCount+=1}onReleaseSession(e){let t=this.capturedPendingBuffers.get(e);t&&(t.forEach(r=>{r.destroy()}),this.capturedPendingBuffers.delete(e)),this.sessionCount-=1,this.sessionCount===0&&(Ne("warning",()=>"[WebGPU] Clearing webgpu buffer cache"),this.storageCache.forEach(r=>{r.gpuData.buffer.destroy()}),this.storageCache=new Map)}},Vd=(...e)=>new Wd(...e)}),Fd,Ge,it=te(()=>{"use strict";Fd=class{constructor(e){Object.assign(this,e)}get cacheKey(){return this.key||(this.key=Object.getOwnPropertyNames(this).sort().map(e=>`${this[e]}`).join(";")),this.key}},Ge=e=>new Fd(e)}),Aa,un,pt,ft,ye,nt,Zs,Ea,Ir,me,ci,H,fe,Hd,Ys,jd,Kd,xe=te(()=>{"use strict";be(),$e(),Aa=64,un=(e,t)=>{if(t===3)throw new Error("vec3 has same alignment as vec4, use vec4 instead");switch(Number(e)){case 10:return t>1?`vec${t}<f16>`:"f16";case 1:return t>1?`vec${t}<f32>`:"f32";case 6:return t>1?`vec${t}<i32>`:"i32";case 12:return t>1?`vec${t}<u32>`:"u32";case 7:if(t>1)throw new Error("currently not supported vecX of uint64 yet");return["vec2<u32>","i32"];case 13:if(t>1)throw new Error("currently not supported vecX of uint64 yet");return["vec2<u32>","u32"];case 9:if(t!==4)throw new Error("bool must be vec4");return["u32","vec4<bool>"];case 22:return"i32";case 21:return"u32";default:throw new Error(`Unknown data type: ${e}`)}},pt=(e,t=1)=>{let r=un(e,t);return typeof r=="string"?r:r[0]},ft=(e,t=1)=>{let r=un(e,t);return typeof r=="string"?r:r[1]},ye=(...e)=>{let t=[];return e.forEach(r=>{r.length!==0&&t.push({type:12,data:r},{type:12,data:V.computeStrides(r)})}),t},nt=e=>e%4===0?4:e%2===0?2:1,Zs=(e="f32",t,r="0")=>!t||t===1?`${e}(${r})`:`vec${t}<${e}>(${r})`,Ea=(e,t,r)=>e==="f32"?r:t===1?`f32(${r})`:`vec${t}<f32>(${r})`,Ir=(e,t)=>t===4?`(${e}.x + ${e}.y + ${e}.z + ${e}.w)`:t===2?`(${e}.x + ${e}.y)`:t===3?`(${e}.x + ${e}.y + ${e}.z)`:e,me=(e,t,r,i)=>e.startsWith("uniforms.")&&r>4?typeof t=="string"?i==="f16"?`${e}[(${t}) / 8][(${t}) % 8 / 4][(${t}) % 8 % 4]`:`${e}[(${t}) / 4][(${t}) % 4]`:i==="f16"?`${e}[${Math.floor(t/8)}][${Math.floor(t%8/4)}][${t%8%4}]`:`${e}[${Math.floor(t/4)}][${t%4}]`:r>1?`${e}[${t}]`:e,ci=(e,t,r,i,a)=>{let s=typeof r=="number",n=s?r:r.length,o=[...new Array(n).keys()],u=n<2?"u32":n<=4?`vec${n}<u32>`:`array<u32, ${n}>`,d=un(t,a),f=typeof d=="string"?d:d[1],c=typeof d=="string"?d:d[0],h={indices:u,value:f,storage:c,tensor:t},y=J=>typeof J=="string"?J:`${J}u`,g={offsetToIndices:!1,indicesToOffset:!1,broadcastedIndicesToOffset:!1,set:!1,setByIndices:!1,get:!1,getByIndices:!1},v=s?"uniforms.":"",A=`${v}${e}_shape`,$=`${v}${e}_strides`,_="";for(let J=0;J<n-1;J++)_+=`
    let dim${J} = current / ${me($,J,n)};
    let rest${J} = current % ${me($,J,n)};
    indices[${J}] = dim${J};
    current = rest${J};
    `;_+=`indices[${n-1}] = current;`;let E=n<2?"":`
  fn o2i_${e}(offset: u32) -> ${h.indices} {
    var indices: ${h.indices};
    var current = offset;
    ${_}
    return indices;
  }`,C=J=>(g.offsetToIndices=!0,n<2?J:`o2i_${e}(${J})`),M=[];if(n>=2)for(let J=n-1;J>=0;J--)M.push(`${me($,J,n)} * (indices[${J}])`);let T=n<2?"":`
  fn i2o_${e}(indices: ${h.indices}) -> u32 {
    return ${M.join("+")};
  }`,I=J=>(g.indicesToOffset=!0,n<2?J:`i2o_${e}(${J})`),x=(...J)=>n===0?"0u":`${h.indices}(${J.map(y).join(",")})`,P=(J,se)=>n<2?`${J}`:`${me(J,se,n)}`,q=(J,se,ie)=>n<2?`${J}=${ie};`:`${me(J,se,n)}=${ie};`,L={},Y=(J,se)=>{g.broadcastedIndicesToOffset=!0;let ie=`${se.name}broadcastedIndicesTo${e}Offset`;if(ie in L)return`${ie}(${J})`;let X=[];for(let Ee=n-1;Ee>=0;Ee--){let at=se.indicesGet("outputIndices",Ee+se.rank-n);X.push(`${P($,Ee)} * (${at} % ${P(A,Ee)})`)}return L[ie]=`fn ${ie}(outputIndices: ${se.type.indices}) -> u32 {
             return ${X.length>0?X.join("+"):"0u"};
           }`,`${ie}(${J})`},j=(J,se)=>(()=>{if(h.storage===h.value)return`${e}[${J}]=${se};`;if(h.storage==="vec2<u32>"&&h.value==="i32")return`${e}[${J}]=vec2<u32>(u32(${se}), select(0u, 0xFFFFFFFFu, ${se} < 0));`;if(h.storage==="vec2<u32>"&&h.value==="u32")return`${e}[${J}]=vec2<u32>(u32(${se}), 0u);`;if(h.storage==="u32"&&h.value==="vec4<bool>")return`${e}[${J}]=dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(${se}));`;throw new Error(`not supported combination of storage type ${h.storage} and value type ${h.value} yet`)})(),U=J=>(()=>{if(h.storage===h.value)return`${e}[${J}]`;if(h.storage==="vec2<u32>"&&h.value==="i32")return`i32(${e}[${J}].x)`;if(h.storage==="vec2<u32>"&&h.value==="u32")return`u32(${e}[${J}].x)`;if(h.storage==="u32"&&h.value==="vec4<bool>")return`vec4<bool>(bool(${e}[${J}] & 0xFFu), bool(${e}[${J}] & 0xFF00u), bool(${e}[${J}] & 0xFF0000u), bool(${e}[${J}] & 0xFF000000u))`;throw new Error(`not supported combination of storage type ${h.storage} and value type ${h.value} yet`)})(),K=n<2?"":`
  fn get_${e}ByIndices(indices: ${h.indices}) -> ${f} {
    return ${U(`i2o_${e}(indices)`)};
  }`,re=n<2?"":(()=>{let J=o.map(ie=>`d${ie}: u32`).join(", "),se=o.map(ie=>`d${ie}`).join(", ");return`
  fn get_${e}(${J}) -> ${f} {
    return get_${e}ByIndices(${x(se)});
  }`})(),ce=(...J)=>{if(J.length!==n)throw new Error(`indices length must be ${n}`);let se=J.map(y).join(",");return n===0?U("0u"):n===1?U(se[0]):(g.get=!0,g.getByIndices=!0,g.indicesToOffset=!0,`get_${e}(${se})`)},Z=J=>n<2?U(J):(g.getByIndices=!0,g.indicesToOffset=!0,`get_${e}ByIndices(${J})`),ee=n<2?"":`
  fn set_${e}ByIndices(indices: ${h.indices}, value: ${f}) {
    ${j(`i2o_${e}(indices)`,"value")}
  }`,_e=n<2?"":(()=>{let J=o.map(ie=>`d${ie}: u32`).join(", "),se=o.map(ie=>`d${ie}`).join(", ");return`
  fn set_${e}(${J}, value: ${f}) {
    set_${e}ByIndices(${x(se)}, value);
  }`})();return{impl:()=>{let J=[],se=!1;return g.offsetToIndices&&(J.push(E),se=!0),g.indicesToOffset&&(J.push(T),se=!0),g.broadcastedIndicesToOffset&&(Object.values(L).forEach(ie=>J.push(ie)),se=!0),g.set&&(J.push(_e),se=!0),g.setByIndices&&(J.push(ee),se=!0),g.get&&(J.push(re),se=!0),g.getByIndices&&(J.push(K),se=!0),!s&&se&&J.unshift(`const ${A} = ${h.indices}(${r.join(",")});`,`const ${$} = ${h.indices}(${V.computeStrides(r).join(",")});`),J.join(`
`)},type:h,offsetToIndices:C,indicesToOffset:I,broadcastedIndicesToOffset:Y,indices:x,indicesGet:P,indicesSet:q,set:(...J)=>{if(J.length!==n+1)throw new Error(`indices length must be ${n}`);let se=J[n];if(typeof se!="string")throw new Error("value must be string");let ie=J.slice(0,n).map(y).join(",");return n===0?j("0u",se):n===1?j(ie[0],se):(g.set=!0,g.setByIndices=!0,g.indicesToOffset=!0,`set_${e}(${ie}, ${se})`)},setByOffset:j,setByIndices:(J,se)=>n<2?j(J,se):(g.setByIndices=!0,g.indicesToOffset=!0,`set_${e}ByIndices(${J}, ${se});`),get:ce,getByOffset:U,getByIndices:Z,usage:i,name:e,strides:$,shape:A,rank:n}},H=(e,t,r,i=1)=>ci(e,t,r,"input",i),fe=(e,t,r,i=1)=>ci(e,t,r,"output",i),Hd=(e,t,r)=>ci(e,t,r,"atomicOutput",1),Ys=(e,t,r,i=1)=>ci(e,t,r,"internal",i),jd=class{constructor(e,t){this.normalizedDispatchGroup=e,this.limits=t,this.internalVariables=[],this.variables=[],this.uniforms=[],this.variableIndex=0}guardAgainstOutOfBoundsWorkgroupSizes(e){return`if (global_idx >= ${typeof e=="number"?`${e}u`:e}) { return; }`}mainStart(e=Aa){let t=typeof e=="number"?e:e[0],r=typeof e=="number"?1:e[1],i=typeof e=="number"?1:e[2];if(t>this.limits.maxComputeWorkgroupSizeX||r>this.limits.maxComputeWorkgroupSizeY||i>this.limits.maxComputeWorkgroupSizeZ)throw new Error(`workgroup size [${t}, ${r}, ${i}] exceeds the maximum workgroup size [${this.limits.maxComputeWorkgroupSizeX}, ${this.limits.maxComputeWorkgroupSizeY}, ${this.limits.maxComputeWorkgroupSizeZ}].`);if(t*r*i>this.limits.maxComputeInvocationsPerWorkgroup)throw new Error(`workgroup size [${t}, ${r}, ${i}] exceeds the maximum workgroup invocations ${this.limits.maxComputeInvocationsPerWorkgroup}.`);let a=this.normalizedDispatchGroup[1]===1&&this.normalizedDispatchGroup[2]===1,s=a?`@builtin(global_invocation_id) global_id : vec3<u32>,
    @builtin(workgroup_id) workgroup_id : vec3<u32>,
    @builtin(local_invocation_index) local_idx : u32,
    @builtin(local_invocation_id) local_id : vec3<u32>`:`@builtin(global_invocation_id) global_id : vec3<u32>,
                                             @builtin(local_invocation_id) local_id : vec3<u32>,
    @builtin(local_invocation_index) local_idx : u32,
    @builtin(workgroup_id) workgroup_id : vec3<u32>,
    @builtin(num_workgroups) num_workgroups : vec3<u32>`,n=a?`let global_idx = global_id.x;
         let workgroup_index = workgroup_id.x;`:`let workgroup_index = workgroup_id.z * num_workgroups[0] * num_workgroups[1] +
             workgroup_id.y * num_workgroups[0] + workgroup_id.x;
         let global_idx = workgroup_index * ${t*r*i}u + local_idx;`;return`@compute @workgroup_size(${t}, ${r}, ${i})
  fn main(${s}) {
    ${n}
  `}appendVariableUniforms(e){e.rank!==0&&(e.shape.startsWith("uniforms.")&&this.uniforms.push({name:e.shape.replace("uniforms.",""),type:"u32",length:e.rank}),e.strides.startsWith("uniforms.")&&this.uniforms.push({name:e.strides.replace("uniforms.",""),type:"u32",length:e.rank}))}declareVariable(e,t){if(e.usage==="internal")throw new Error("cannot use internal variable with declareVariable(). use registerInternalVariables() instead.");this.variables.push(e),this.appendVariableUniforms(e);let r=e.usage==="input"?"read":"read_write",i=e.usage==="atomicOutput"?"atomic<i32>":e.type.storage;return`@group(0) @binding(${t}) var<storage, ${r}> ${e.name}: array<${i}>;`}declareVariables(...e){return e.map(t=>this.declareVariable(t,this.variableIndex++)).join(`
`)}registerInternalVariable(e){if(e.usage!=="internal")throw new Error("cannot use input or output variable with registerInternalVariable(). use declareVariables() instead.");this.internalVariables.push(e),this.appendVariableUniforms(e)}registerInternalVariables(...e){return e.forEach(t=>this.registerInternalVariable(t)),this}registerUniform(e,t,r=1){return this.uniforms.push({name:e,type:t,length:r}),this}registerUniforms(e){return this.uniforms=this.uniforms.concat(e),this}uniformDeclaration(){if(this.uniforms.length===0)return"";let e=[];for(let{name:t,type:r,length:i}of this.uniforms)if(i&&i>4)r==="f16"?e.push(`@align(16) ${t}:array<mat2x4<${r}>, ${Math.ceil(i/8)}>`):e.push(`${t}:array<vec4<${r}>, ${Math.ceil(i/4)}>`);else{let a=i==null||i===1?r:`vec${i}<${r}>`;e.push(`${t}:${a}`)}return`
      struct Uniforms { ${e.join(", ")} };
      @group(0) @binding(${this.variableIndex}) var<uniform> uniforms: Uniforms;`}get additionalImplementations(){return this.uniformDeclaration()+this.variables.map(e=>e.impl()).join(`
`)+this.internalVariables.map(e=>e.impl()).join(`
`)}get variablesInfo(){if(this.uniforms.length===0)return;let e=t=>[12,10,1,6][["u32","f16","f32","i32"].indexOf(t)];return this.uniforms.map(t=>[e(t.type),t.length??1])}},Kd=(e,t)=>new jd(e,t)}),Zd,Qs,Yd,Qd,Xd,Jd,zt,ec,tc,Or=te(()=>{"use strict";be(),$e(),it(),xe(),Zd=(e,t)=>{if(!e||e.length!==1)throw new Error("Transpose requires 1 input.");if(t.length!==0&&t.length!==e[0].dims.length)throw new Error(`perm size ${t.length} does not match input rank ${e[0].dims.length}`)},Qs=(e,t)=>t.length!==0?t:[...new Array(e).keys()].reverse(),Yd=(e,t)=>V.sortBasedOnPerm(e,Qs(e.length,t)),Qd=(e,t,r,i)=>{let a=`fn perm(i: ${i.type.indices}) -> ${r.type.indices} {
    var a: ${r.type.indices};`;for(let s=0;s<t;++s)a+=`a[${e[s]}]=i[${s}];`;return a+="return a;}"},Xd=(e,t)=>{let r=[],i=[];for(let a=0;a<e.length;++a)e[a]!==1&&r.push(e[a]),e[t[a]]!==1&&i.push(t[a]);return{newShape:r,newPerm:i}},Jd=(e,t)=>{let r=0;for(let i=0;i<e.length;++i)if(t[e[i]]!==1){if(e[i]<r)return!1;r=e[i]}return!0},zt=(e,t)=>{let r=e.dataType,i=e.dims.length,a=Qs(i,t),s=Yd(e.dims,a),n=e.dims,o=s,u=i<2||Jd(a,e.dims),d;if(u)return d=g=>{let v=H("input",r,n,4),A=fe("output",r,o,4);return`
  ${g.registerUniform("output_size","u32").declareVariables(v,A)}
  ${g.mainStart()}
    ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    output[global_idx] = input[global_idx];
  }`},{name:"TransposeCopy",shaderCache:{inputDependencies:["type"]},getRunData:()=>{let g=V.size(s);return{outputs:[{dims:s,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(g/64/4)},programUniforms:[{type:12,data:Math.ceil(g/4)}]}},getShaderSource:d};let{newShape:f,newPerm:c}=Xd(e.dims,a),h=V.areEqual(c,[2,3,1]),y=V.areEqual(c,[3,1,2]);if(f.length===2||h||y){n=h?[f[0],f[1]*f[2]]:y?[f[0]*f[1],f[2]]:f,o=[n[1],n[0]];let g=16;return d=v=>{let A=H("a",r,n.length),$=fe("output",r,o.length);return`
  ${v.registerUniform("output_size","u32").declareVariables(A,$)}
  var<workgroup> tile : array<array<${$.type.value}, ${g+1}>, ${g}>;
  ${v.mainStart([g,g,1])}
    let stride = (uniforms.output_shape[1] - 1) / ${g} + 1;
    let workgroup_id_x = workgroup_index % stride;
    let workgroup_id_y = workgroup_index / stride;
    let input_col = workgroup_id_y * ${g}u + local_id.x;
    let input_row = workgroup_id_x * ${g}u + local_id.y;
    if (input_row < uniforms.a_shape[0] && input_col < uniforms.a_shape[1]) {
      tile[local_id.y][local_id.x] = ${A.getByIndices(`${A.type.indices}(input_row, input_col)`)};
    }
    workgroupBarrier();

    let output_col = workgroup_id_x * ${g}u + local_id.x;
    let output_row = workgroup_id_y * ${g}u + local_id.y;
    if (output_row < uniforms.output_shape[0] && output_col < uniforms.output_shape[1]) {
      ${$.setByIndices(`${$.type.indices}(output_row, output_col)`,"tile[local_id.x][local_id.y]")}
    }
  }`},{name:"TransposeShared",shaderCache:{inputDependencies:["type"]},getRunData:()=>{let v=V.size(s);return{outputs:[{dims:s,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(o[1]/g),y:Math.ceil(o[0]/g)},programUniforms:[{type:12,data:v},...ye(n,o)]}},getShaderSource:d}}return d=g=>{let v=H("a",r,n.length),A=fe("output",r,o.length);return`
  ${g.registerUniform("output_size","u32").declareVariables(v,A)}

  ${Qd(a,i,v,A)}

  ${g.mainStart()}
    ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let indices = ${A.offsetToIndices("global_idx")};
    let aIndices = perm(indices);

    ${A.setByOffset("global_idx",v.getByIndices("aIndices"))}
  }`},{name:"Transpose",shaderCache:{hint:`${t}`,inputDependencies:["rank"]},getRunData:()=>{let g=V.size(s);return{outputs:[{dims:s,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(g/64)},programUniforms:[{type:12,data:g},...ye(n,o)]}},getShaderSource:d}},ec=(e,t)=>{Zd(e.inputs,t.perm),e.compute(zt(e.inputs[0],t.perm))},tc=e=>Ge({perm:e.perm})}),rc,ac,ic,nc,sc,oc,uc,lc,dc,cc,Ht,pc,fc,hc,mc,gc,yc,wc,bc,vc,_c,tb=te(()=>{"use strict";be(),$e(),xe(),Js(),Or(),rc={max:"select(bestValue, candidate, candidate > bestValue)",min:"select(bestValue, candidate, candidate < bestValue)",mean:"bestValue + candidate",sum:"bestValue + candidate",prod:"bestValue * candidate",sumSquare:"bestValue + candidate * candidate",logSumExp:"bestValue + exp(candidate)",l1:"bestValue + abs(candidate)",l2:"bestValue + candidate * candidate",logSum:"bestValue + candidate"},ac={max:"select(bestValue, candidate, candidate > bestValue)",min:"select(bestValue, candidate, candidate < bestValue)",mean:"bestValue + candidate",sum:"bestValue + candidate",prod:"bestValue * candidate",sumSquare:"bestValue + candidate",logSumExp:"bestValue + candidate",l1:"bestValue + candidate",l2:"bestValue + candidate",logSum:"bestValue + candidate"},ic={max:"_A[offset]",min:"_A[offset]",mean:"0",sum:"0",prod:"1",sumSquare:"0",logSumExp:"0",l1:"0",l2:"0",logSum:"0"},nc={max:"bestValue",min:"bestValue",sum:"bestValue",prod:"bestValue",sumSquare:"bestValue",logSumExp:"log(bestValue)",l1:"bestValue",l2:"sqrt(bestValue)",logSum:"log(bestValue)"},sc=(e,t)=>{let r=[];for(let i=t-e;i<t;++i)r.push(i);return r},oc=(e,t)=>{let r=[],i=e.length;for(let s=0;s<i;s++)t.indexOf(s)===-1&&r.push(e[s]);let a=t.map(s=>e[s]);return[r,a]},uc=(e,t)=>{let r=e.length+t.length,i=[],a=0;for(let s=0;s<r;s++)t.indexOf(s)===-1?i.push(e[a++]):i.push(1);return i},lc=(e,t)=>{for(let r=0;r<e.length;++r)if(e[e.length-r-1]!==t-1-r)return!1;return!0},dc=(e,t)=>{let r=[];if(!lc(e,t)){for(let i=0;i<t;++i)e.indexOf(i)===-1&&r.push(i);e.forEach(i=>r.push(i))}return r},cc=(e,t,r,i,a,s,n)=>{let o=r[0].dims,u=V.size(s),d=V.size(n),f=H("_A",r[0].dataType,o),c=fe("output",a,s),h=64;u===1&&(h=256);let y=`
          var<workgroup> aBestValues : array<f32, ${h}>;
       `,g=v=>`
        ${v.registerUniform("reduceSize","u32").declareVariables(f,c)}
        ${y}
        fn DIV_CEIL(a : u32, b : u32) -> u32 {
          return ((a - 1u) / b + 1u);
         }
         ${v.mainStart(h)}

          let outputIndex = global_idx / ${h};
          let offset = outputIndex * uniforms.reduceSize;

          var bestValue = f32(${ic[i]});
          let Length = uniforms.reduceSize;
          for (var k = local_idx; k < Length; k = k + ${h}) {
           let candidate = f32(${f.getByOffset("offset + k")});
           bestValue = ${rc[i]};
          }
          aBestValues[local_idx] = bestValue;
          workgroupBarrier();

         var reduceSize = min(Length, ${h}u);
         for (var currentSize = reduceSize / 2u; reduceSize > 1u;
             currentSize = reduceSize / 2u) {
           let interval = DIV_CEIL(reduceSize, 2u);
           if (local_idx < currentSize) {
            let candidate = aBestValues[local_idx + interval];
            bestValue = ${ac[i]};
            aBestValues[local_idx] = bestValue;
           }
           reduceSize = interval;
           workgroupBarrier();
         }

         if (local_idx == 0u) {
          ${c.setByOffset("outputIndex",`${i==="mean"?`${c.type.storage}(bestValue / f32(uniforms.reduceSize))`:`${c.type.storage}(${nc[i]})`}`)};
         }
        }`;return{name:e,shaderCache:{hint:`${t};${h}`,inputDependencies:["type"]},getShaderSource:g,getRunData:()=>({outputs:[{dims:s,dataType:a}],dispatchGroup:{x:u},programUniforms:[{type:12,data:d}]})}},Ht=(e,t,r,i)=>{let a=e.inputs.length===1?r:Xs(e.inputs,r),s=a.axes;s.length===0&&!a.noopWithEmptyAxes&&(s=e.inputs[0].dims.map((y,g)=>g));let n=V.normalizeAxes(s,e.inputs[0].dims.length),o=n,u=e.inputs[0],d=dc(o,e.inputs[0].dims.length);d.length>0&&(u=e.compute(zt(e.inputs[0],d),{inputs:[0],outputs:[-1]})[0],o=sc(o.length,u.dims.length));let[f,c]=oc(u.dims,o),h=f;a.keepDims&&(h=uc(f,n)),e.compute(cc(t,a.cacheKey,[u],i,e.inputs[0].dataType,h,c),{inputs:[u]})},pc=(e,t)=>{Ht(e,"ReduceMeanShared",t,"mean")},fc=(e,t)=>{Ht(e,"ReduceL1Shared",t,"l1")},hc=(e,t)=>{Ht(e,"ReduceL2Shared",t,"l2")},mc=(e,t)=>{Ht(e,"ReduceLogSumExpShared",t,"logSumExp")},gc=(e,t)=>{Ht(e,"ReduceMaxShared",t,"max")},yc=(e,t)=>{Ht(e,"ReduceMinShared",t,"min")},wc=(e,t)=>{Ht(e,"ReduceProdShared",t,"prod")},bc=(e,t)=>{Ht(e,"ReduceSumShared",t,"sum")},vc=(e,t)=>{Ht(e,"ReduceSumSquareShared",t,"sumSquare")},_c=(e,t)=>{Ht(e,"ReduceLogSumShared",t,"logSum")}}),jt,$c,ln,Xs,Kt,xc,Tc,Sc,kc,Ac,Ec,Cc,Ic,Oc,zc,Zt,Rc,Mc,Dc,Bc,Nc,Pc,Uc,Lc,Gc,qc,Js=te(()=>{"use strict";be(),$e(),it(),xe(),tb(),jt=e=>{if(!e||e.length===0||e.length>2)throw new Error("Reduce op requires 1 or 2 inputs.");if(e.length===2&&e[1].dims.length!==1)throw new Error("Invalid axes input dims.")},$c=e=>["","",`var value = ${e.getByIndices("input_indices")};`,""],ln=(e,t,r,i,a,s,n=!1,o=!1)=>{let u=[],d=r[0].dims,f=d.length,c=V.normalizeAxes(a,f),h=!o&&c.length===0;d.forEach((v,A)=>{h||c.indexOf(A)>=0?n&&u.push(1):u.push(v)});let y=u.length,g=V.size(u);return{name:e,shaderCache:t,getShaderSource:v=>{let A=[],$=H("_A",r[0].dataType,f),_=fe("output",s,y),E=i($,_,c),C=E[2];for(let M=0,T=0;M<f;M++)h||c.indexOf(M)>=0?(n&&T++,C=`for(var j${M}: u32 = 0; j${M} < ${d[M]}; j${M}++) {
                  ${E[2].includes("last_index")?`let last_index = j${M};`:""}
                  ${$.indicesSet("input_indices",M,`j${M}`)}
                  ${C}
                }`):(A.push(`${$.indicesSet("input_indices",M,_.indicesGet("output_indices",T))};`),T++);return`

        ${v.registerUniform("output_size","u32").declareVariables($,_)}

        ${v.mainStart()}
          ${v.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          var input_indices: ${$.type.indices};
          let output_indices = ${_.offsetToIndices("global_idx")};

          ${A.join(`
`)}
          ${E[0]}       // init ops for reduce max/min
          ${E[1]}
          ${C}
          ${E[3]}
          ${E.length===4?_.setByOffset("global_idx","value"):E.slice(4).join(`
`)}
        }`},getRunData:()=>({outputs:[{dims:u,dataType:s}],dispatchGroup:{x:Math.ceil(g/64)},programUniforms:[{type:12,data:g},...ye(d,u)]})}},Xs=(e,t)=>{let r=[];return e[1].dims[0]>0&&e[1].getBigInt64Array().forEach(i=>r.push(Number(i))),Ge({axes:r,keepDims:t.keepDims,noopWithEmptyAxes:t.noopWithEmptyAxes})},Kt=(e,t,r,i)=>{let a=e.inputs,s=a.length===1?r:Xs(a,r);e.compute(ln(t,{hint:s.cacheKey,inputDependencies:["rank"]},[a[0]],s.noopWithEmptyAxes&&s.axes.length===0?$c:i,s.axes,a[0].dataType,s.keepDims,s.noopWithEmptyAxes),{inputs:[0]})},xc=(e,t)=>{jt(e.inputs),Kt(e,"ReduceLogSum",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += ${r.getByIndices("input_indices")};`,"value = log(value);"])},Tc=(e,t)=>{jt(e.inputs),Kt(e,"ReduceL1",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += abs(${r.getByIndices("input_indices")});`,""])},Sc=(e,t)=>{jt(e.inputs),Kt(e,"ReduceL2",t,(r,i)=>[`var t = ${i.type.value}(0); var value = ${i.type.value}(0);`,"",`t = ${r.getByIndices("input_indices")}; value += (t * t);`,"value = sqrt(value);"])},kc=(e,t)=>{jt(e.inputs),Kt(e,"ReduceLogSumExp",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += exp(${r.getByIndices("input_indices")});`,"value = log(value);"])},Ac=(e,t)=>{jt(e.inputs),Kt(e,"ReduceMax",t,(r,i,a)=>{let s=[];for(let n=0;n<r.rank;n++)(a.indexOf(n)>=0||a.length===0)&&s.push(r.indicesSet("input_indices",n,0));return[`${s.join(`
`)}`,`var value = ${r.getByIndices("input_indices")};`,`value = max(value, ${r.getByIndices("input_indices")});`,""]})},Ec=(e,t)=>{jt(e.inputs),Kt(e,"ReduceMean",t,(r,i,a)=>{let s=1;for(let n=0;n<r.rank;n++)(a.indexOf(n)>=0||a.length===0)&&(s*=e.inputs[0].dims[n]);return["var sum = f32(0);","",`sum += f32(${r.getByIndices("input_indices")});`,`let value = ${i.type.value}(sum / ${s});`]})},Cc=(e,t)=>{jt(e.inputs),Kt(e,"ReduceMin",t,(r,i,a)=>{let s=[];for(let n=0;n<r.rank;n++)(a.indexOf(n)>=0||a.length===0)&&s.push(`input_indices[${n}] = 0;`);return[`${s.join(`
`)}`,`var value = ${r.getByIndices("input_indices")};`,`value = min(value, ${r.getByIndices("input_indices")});`,""]})},Ic=(e,t)=>{jt(e.inputs),Kt(e,"ReduceProd",t,(r,i)=>[`var value = ${i.type.storage}(1);`,"",`value *= ${r.getByIndices("input_indices")};`,""])},Oc=(e,t)=>{jt(e.inputs),Kt(e,"ReduceSum",t,(r,i)=>[`var value = ${i.type.storage}(0);`,"",`value += ${r.getByIndices("input_indices")};`,""])},zc=(e,t)=>{jt(e.inputs),Kt(e,"ReduceSumSquare",t,(r,i)=>[`var t = ${i.type.value}(0); var value = ${i.type.value}(0);`,"",`t = ${r.getByIndices("input_indices")}; value += t * t;`,""])},Zt=(e,t,r)=>{if(t.length===0)return r;let i=1,a=1;for(let s=0;s<t.length;s++)t.indexOf(s)===-1?i*=e[s]:a*=e[s];return a<32&&i>1024},Rc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?Ec(e,t):pc(e,t)},Mc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?Tc(e,t):fc(e,t)},Dc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?Sc(e,t):hc(e,t)},Bc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?kc(e,t):mc(e,t)},Nc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?Ac(e,t):gc(e,t)},Pc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?Cc(e,t):yc(e,t)},Uc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?Ic(e,t):wc(e,t)},Lc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?Oc(e,t):bc(e,t)},Gc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?zc(e,t):vc(e,t)},qc=(e,t)=>{Zt(e.inputs[0].dims,t.axes,t.noopWithEmptyAxes)?xc(e,t):_c(e,t)}}),eo,Wc,Vc,to,rb=te(()=>{"use strict";be(),it(),Js(),eo=e=>{if(!e||e.length===0||e.length>2)throw new Error("ArgMinMaxOp op requires 1 or 2 inputs.");if(e[0].dataType!==1)throw new Error("Invalid input type.")},Wc=(e,t)=>{eo(e.inputs);let r=(i,a,s)=>{let n=[];for(let o=0;o<i.rank;o++)(s.indexOf(o)>=0||s.length===0)&&n.push(`input_indices[${o}] = 0;`);return[`${n.join(`
`)}`,`var value = ${i.getByIndices("input_indices")};
var best_index : i32 = 0;`,`if (${i.getByIndices("input_indices")} ${t.selectLastIndex>0?"<=":"<"} value) {
         value = ${i.getByIndices("input_indices")};
         best_index = i32(last_index);
       }`,"",a.setByOffset("global_idx","best_index")]};e.compute(ln("ArgMin",{hint:t.cacheKey,inputDependencies:["rank"]},[e.inputs[0]],r,[t.axis],7,t.keepDims),{inputs:[0]})},Vc=(e,t)=>{eo(e.inputs);let r=(i,a,s)=>{let n=[];for(let o=0;o<i.rank;o++)(s.indexOf(o)>=0||s.length===0)&&n.push(`input_indices[${o}] = 0;`);return[`${n.join(`
`)}`,`var value = ${i.getByIndices("input_indices")};
var best_index : i32 = 0;`,`if (${i.getByIndices("input_indices")} ${t.selectLastIndex>0?">=":">"} value) {
         value = ${i.getByIndices("input_indices")};
         best_index = i32(last_index);
       }`,"",a.setByOffset("global_idx","best_index")]};e.compute(ln("argMax",{hint:t.cacheKey,inputDependencies:["rank"]},[e.inputs[0]],r,[t.axis],7,t.keepDims),{inputs:[0]})},to=e=>Ge(e)}),Fc,dn,Hc,jc,Kc,pi,Zc,Yc,ro=te(()=>{"use strict";be(),$e(),Fs(),xe(),Fc=(e,t)=>{let r=e[0],i=e[1],a=e[2],s=e[3],n=e[4],o=e[5];if(n&&o)throw new Error("Attention cannot have both past and attention_bias");if(r.dims.length!==3)throw new Error('Input "input" must have 3 dimensions');let u=r.dims[0],d=r.dims[1],f=r.dims[2];if(a.dims.length!==1)throw new Error('Input "bias" is expected to have 1 dimensions');if(i.dims.length!==2)throw new Error('Input "weights" is expected to have 2 dimensions');if(i.dims[0]!==f)throw new Error("Input 1 dimension 0 should have same length as dimension 2 of input 0");if(a.dims[0]!==i.dims[1])throw new Error('Input "bias" dimension 0 should have same length as dimension 1 of input "weights"');let c=a.dims[0]/3,h=c,y=h;if(t.qkvHiddenSizes.length>0){if(t.qkvHiddenSizes.length!==3)throw new Error("qkv_hidden_sizes attribute should have 3 elements");for(let E of t.qkvHiddenSizes)if(E%t.numHeads!==0)throw new Error("qkv_hidden_sizes should be divisible by num_heads");c=t.qkvHiddenSizes[0],h=t.qkvHiddenSizes[1],y=t.qkvHiddenSizes[2]}let g=d;if(c!==h)throw new Error("qkv_hidden_sizes first element should be same as the second");if(a.dims[0]!==c+h+y)throw new Error('Input "bias" dimension 0 should have same length as sum of Q/K/V hidden sizes');let v=0;if(n){if(h!==y)throw new Error('Input "past" expect k_hidden_size == v_hidden_size');if(n.dims.length!==5)throw new Error('Input "past" must have 5 dimensions');if(n.dims[0]!==2)throw new Error('Input "past" first dimension must be 2');if(n.dims[1]!==u)throw new Error('Input "past" second dimension must be batch_size');if(n.dims[2]!==t.numHeads)throw new Error('Input "past" third dimension must be num_heads');if(n.dims[4]!==h/t.numHeads)throw new Error('Input "past" fifth dimension must be k_hidden_size / num_heads');t.pastPresentShareBuffer||(v=n.dims[3])}let A=g+v,$=-1,_=0;if(s)throw new Error("Mask not supported");if(n)throw new Error("past is not supported");if(o){if(o.dims.length!==4)throw new Error('Input "attention_bias" must have 4 dimensions');if(o.dims[0]!==u||o.dims[1]!==t.numHeads||o.dims[2]!==d||o.dims[3]!==A)throw new Error('Expect "attention_bias" shape (batch_size, num_heads, sequence_length, total_sequence_length)')}return{batchSize:u,sequenceLength:d,pastSequenceLength:v,kvSequenceLength:g,totalSequenceLength:A,maxSequenceLength:$,inputHiddenSize:f,hiddenSize:c,vHiddenSize:y,headSize:Math.floor(c/t.numHeads),vHeadSize:Math.floor(y/t.numHeads),numHeads:t.numHeads,isUnidirectional:!1,pastPresentShareBuffer:!1,maskFilterValue:t.maskFilterValue,maskType:_,scale:t.scale,broadcastResPosBias:!1,passPastInKv:!1,qkvFormat:1}},dn=(e,t,r)=>t&&e?`
      let total_sequence_length_input = u32(${t.getByOffset("0")});
      let present_sequence_length = max(total_sequence_length_input, uniforms.past_sequence_length);
      let is_subsequent_prompt: bool = sequence_length > 1 && sequence_length != total_sequence_length_input;
      let is_first_prompt: bool = is_subsequent_prompt == false && sequence_length == total_sequence_length_input;
      total_sequence_length = u32(${e==null?void 0:e.getByOffset("batchIdx")}) + 1;
      var past_sequence_length: u32 = 0;
      if (is_first_prompt == false) {
        past_sequence_length = total_sequence_length - sequence_length;
      }
       `:`
    ${r?"let past_sequence_length = uniforms.past_sequence_length":""};
    let present_sequence_length = total_sequence_length;
    `,Hc=(e,t,r,i,a,s,n,o)=>{let u=nt(n?1:s),d=64,f=s/u;f<d&&(d=32);let c=Math.ceil(s/u/d),h=[{type:12,data:t},{type:12,data:r},{type:12,data:i},{type:12,data:a},{type:12,data:f},{type:12,data:c}],y=pt(e.dataType,u),g=ft(1,u),v=["type"];n&&v.push("type"),o&&v.push("type");let A=$=>{let _=fe("x",e.dataType,e.dims,u),E=[_],C=n?H("seq_lens",n.dataType,n.dims):void 0;C&&E.push(C);let M=o?H("total_sequence_length_input",o.dataType,o.dims):void 0;M&&E.push(M);let T=ft(e.dataType),I=[{name:"batch_size",type:"u32"},{name:"num_heads",type:"u32"},{name:"past_sequence_length",type:"u32"},{name:"sequence_length",type:"u32"},{name:"total_sequence_length",type:"u32"},{name:"elements_per_thread",type:"u32"}];return`
  var<workgroup> thread_max: array<f32, ${d}>;
  var<workgroup> thread_sum: array<f32, ${d}>;
  ${$.registerUniforms(I).declareVariables(...E)}
  ${$.mainStart([d,1,1])}
    let batchIdx = workgroup_id.z / uniforms.num_heads;
    let headIdx = workgroup_id.z % uniforms.num_heads;
    let sequence_length = uniforms.sequence_length;
    var total_sequence_length = uniforms.total_sequence_length;
    ${dn(C,M,!1)}
    let local_offset = local_idx * uniforms.elements_per_thread;
    let offset = (global_idx / ${d}) * uniforms.total_sequence_length + local_offset;
    let seq_causal_length = ${n?"u32(past_sequence_length + workgroup_id.y + 1)":"total_sequence_length"};
    var thread_max_vector = ${g}(-3.4028234663852886e+38f);
    for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
      thread_max_vector = max(${g}(x[offset + i]), thread_max_vector);
    }
    thread_max[local_idx] = ${(()=>{switch(u){case 1:return"thread_max_vector";case 2:return"max(thread_max_vector.x, thread_max_vector.y)";case 4:return"max(max(thread_max_vector.x, thread_max_vector.y), max(thread_max_vector.z, thread_max_vector.w))";default:throw new Error(`Unsupported components: ${u}`)}})()};
    workgroupBarrier();

    var max_value =  f32(-3.4028234663852886e+38f);
    for (var i = 0u; i < ${d}; i++) {
      max_value = max(thread_max[i], max_value);
    }

    var sum_vector = ${g}(0);
    for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
      sum_vector += exp(${g}(x[offset + i]) - max_value);
    }
    thread_sum[local_idx] = ${(()=>{switch(u){case 1:return"sum_vector";case 2:return"sum_vector.x + sum_vector.y";case 4:return"sum_vector.x + sum_vector.y + sum_vector.z + sum_vector.w";default:throw new Error(`Unsupported components: ${u}`)}})()};
    workgroupBarrier();

    var sum: f32 = 0;
    for (var i = 0u; i < ${d}; i++) {
      sum += thread_sum[i];
    }

    if (sum == 0) {
      for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
        x[offset + i] = ${_.type.value}(${T}(1.0) / ${T}(seq_causal_length));
      }
    } else {
      for (var i: u32 = 0; i < uniforms.elements_per_thread && i + local_offset < seq_causal_length; i++) {
        var f32input = ${g}(x[offset + i]);
        x[offset + i] = ${_.type.value}(exp(f32input - max_value) / sum);
      }
    }
      ${n?`
        for (var total_seq_id: u32 = seq_causal_length; total_seq_id + local_offset < uniforms.total_sequence_length; total_seq_id++) {
          x[offset + total_seq_id] = ${_.type.value}(${T}(0));
        }`:""};
  }`};return{name:"AttentionProbsSoftmax",shaderCache:{hint:`${d};${y};${u}`,inputDependencies:v},getShaderSource:A,getRunData:()=>({outputs:[],dispatchGroup:{x:1,y:a,z:t*r},programUniforms:h})}},jc=(e,t,r,i,a,s,n,o,u)=>{let d=n+s.kvSequenceLength,f=[s.batchSize,s.numHeads,s.sequenceLength,d],c=e>1&&i,h=s.kvNumHeads?s.kvNumHeads:s.numHeads,y=c?[s.batchSize,h,d,s.headSize]:void 0,g=s.nReps?s.nReps:1,v=s.scale===0?1/Math.sqrt(s.headSize):s.scale,A=nt(s.headSize),$=s.headSize/A,_=12,E={x:Math.ceil(d/_),y:Math.ceil(s.sequenceLength/_),z:s.batchSize*s.numHeads},C=[{type:12,data:s.sequenceLength},{type:12,data:$},{type:12,data:d},{type:12,data:s.numHeads},{type:12,data:s.headSize},{type:1,data:v},{type:12,data:n},{type:12,data:s.kvSequenceLength},{type:12,data:g}],M=c&&i&&V.size(i.dims)>0,T=["type","type"];M&&T.push("type"),a&&T.push("type"),o&&T.push("type"),u&&T.push("type");let I=[{dims:f,dataType:t.dataType,gpuDataType:0}];c&&I.push({dims:y,dataType:t.dataType,gpuDataType:0});let x=P=>{let q=H("q",t.dataType,t.dims,A),L=H("key",r.dataType,r.dims,A),Y=[q,L];if(M){let ee=H("past_key",i.dataType,i.dims,A);Y.push(ee)}a&&Y.push(H("attention_bias",a.dataType,a.dims));let j=o?H("seq_lens",o.dataType,o.dims):void 0;j&&Y.push(j);let U=u?H("total_sequence_length_input",u.dataType,u.dims):void 0;U&&Y.push(U);let K=fe("output",t.dataType,f),re=[K];c&&re.push(fe("present_key",t.dataType,y,A));let ce=ft(1,A),Z=[{name:"M",type:"u32"},{name:"K",type:"u32"},{name:"N",type:"u32"},{name:"num_heads",type:"u32"},{name:"head_size",type:"u32"},{name:"alpha",type:"f32"},{name:"past_sequence_length",type:"u32"},{name:"kv_sequence_length",type:"u32"},{name:"n_reps",type:"u32"}];return`
  const TILE_SIZE = ${_}u;

  var<workgroup> tileQ: array<${q.type.storage}, ${_*_}>;
  var<workgroup> tileK: array<${q.type.storage}, ${_*_}>;
  ${P.registerUniforms(Z).declareVariables(...Y,...re)}
  ${P.mainStart([_,_,1])}
    // x holds the N and y holds the M
    let headIdx = workgroup_id.z % uniforms.num_heads;
    let kvHeadIdx = ${g===1?"headIdx":"headIdx / uniforms.n_reps"};
    let kv_num_heads = ${g===1?"uniforms.num_heads":"uniforms.num_heads / uniforms.n_reps"};
    let batchIdx = workgroup_id.z / uniforms.num_heads;
    let m = workgroup_id.y * TILE_SIZE;
    let n = workgroup_id.x * TILE_SIZE;
    let sequence_length = uniforms.M;
    var total_sequence_length = uniforms.N;
    ${dn(j,U,!0)}
    let absKvHeadIdx = batchIdx * kv_num_heads + kvHeadIdx;
    let qOffset = workgroup_id.z * uniforms.M * uniforms.K + m * uniforms.K;
    ${M&&c?"let pastKeyOffset = absKvHeadIdx * uniforms.past_sequence_length * uniforms.K;":""};
    let kOffset = absKvHeadIdx * uniforms.kv_sequence_length * uniforms.K;
    ${c?"let presentKeyOffset = absKvHeadIdx * uniforms.N * uniforms.K;":""}
    var value = ${ce}(0);
    for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (global_id.y < uniforms.M && w + local_id.x < uniforms.K) {
        tileQ[TILE_SIZE * local_id.y + local_id.x] = q[qOffset + local_id.y * uniforms.K + w + local_id.x];
      }
      if (n + local_id.y < uniforms.N && w + local_id.x < uniforms.K) {
        var idx = TILE_SIZE * local_id.y + local_id.x;
      ${M&&c?`
              if (n + local_id.y < past_sequence_length) {
                tileK[idx] = past_key[pastKeyOffset + (n + local_id.y) * uniforms.K + w + local_id.x];
              } else if (n + local_id.y - past_sequence_length < uniforms.kv_sequence_length) {
                tileK[idx] = key[kOffset + (n + local_id.y - past_sequence_length) * uniforms.K + w + local_id.x];
              }`:`
          if (n + local_id.y < uniforms.kv_sequence_length) {
            tileK[idx] = key[kOffset + (n + local_id.y) * uniforms.K + w + local_id.x];
          }`}
      ${c?`if (n + local_id.y < present_sequence_length) {
        present_key[presentKeyOffset + (n + local_id.y) * uniforms.K + w + local_id.x] = tileK[idx];
      }`:""}
      }
      workgroupBarrier();

      for (var k: u32 = 0u; k < TILE_SIZE && w+k < uniforms.K; k++) {
          value += ${ce}(tileQ[TILE_SIZE * local_id.y + k] * tileK[TILE_SIZE * local_id.x + k]);
      }

      workgroupBarrier();
    }

    if (global_id.y < uniforms.M && global_id.x < total_sequence_length) {
      let headOffset = workgroup_id.z * uniforms.M * uniforms.N;
      let outputIdx = headOffset + global_id.y * uniforms.N + global_id.x;
      var sum: f32 = ${(()=>{switch(A){case 1:return"value";case 2:return"value.x + value.y";case 4:return"value.x + value.y + value.z + value.w";default:throw new Error(`Unsupported components: ${A}`)}})()};
        output[outputIdx] = ${K.type.value} (sum * uniforms.alpha) + ${a?"attention_bias[outputIdx]":"0.0"};
    }
  }`};return{name:"AttentionProbs",shaderCache:{hint:`${A};${a!==void 0};${i!==void 0};${e}`,inputDependencies:T},getRunData:()=>({outputs:I,dispatchGroup:E,programUniforms:C}),getShaderSource:x}},Kc=(e,t,r,i,a,s,n=void 0,o=void 0)=>{let u=s+a.kvSequenceLength,d=a.nReps?a.nReps:1,f=a.vHiddenSize*d,c=e>1&&i,h=a.kvNumHeads?a.kvNumHeads:a.numHeads,y=c?[a.batchSize,h,u,a.headSize]:void 0,g=[a.batchSize,a.sequenceLength,f],v=12,A={x:Math.ceil(a.vHeadSize/v),y:Math.ceil(a.sequenceLength/v),z:a.batchSize*a.numHeads},$=[{type:12,data:a.sequenceLength},{type:12,data:u},{type:12,data:a.vHeadSize},{type:12,data:a.numHeads},{type:12,data:a.headSize},{type:12,data:f},{type:12,data:s},{type:12,data:a.kvSequenceLength},{type:12,data:d}],_=c&&i&&V.size(i.dims)>0,E=["type","type"];_&&E.push("type"),n&&E.push("type"),o&&E.push("type");let C=[{dims:g,dataType:t.dataType,gpuDataType:0}];c&&C.push({dims:y,dataType:t.dataType,gpuDataType:0});let M=T=>{let I=H("probs",t.dataType,t.dims),x=H("v",r.dataType,r.dims),P=[I,x];_&&P.push(H("past_value",i.dataType,i.dims));let q=n?H("seq_lens",n.dataType,n.dims):void 0;n&&P.push(q);let L=o?H("total_sequence_length_input",o.dataType,o.dims):void 0;o&&P.push(L);let Y=[fe("output",t.dataType,g)];c&&Y.push(fe("present_value",t.dataType,y));let j=[{name:"M",type:"u32"},{name:"K",type:"u32"},{name:"N",type:"u32"},{name:"num_heads",type:"u32"},{name:"head_size",type:"u32"},{name:"v_hidden_size",type:"u32"},{name:"past_sequence_length",type:"u32"},{name:"kv_sequence_length",type:"u32"},{name:"n_reps",type:"u32"}];return`
  const TILE_SIZE = ${v}u;
  var<workgroup> tileQ: array<${I.type.value}, ${v*v}>;
  var<workgroup> tileV: array<${I.type.value}, ${v*v}>;
  ${T.registerUniforms(j).declareVariables(...P,...Y)}
  ${T.mainStart([v,v,1])}
   let headIdx = workgroup_id.z % uniforms.num_heads;
   let batchIdx = workgroup_id.z / uniforms.num_heads;
   let kvHeadIdx = ${d===1?"headIdx":"headIdx / uniforms.n_reps"};
   let kv_num_heads = ${d===1?"uniforms.num_heads":"uniforms.num_heads / uniforms.n_reps"};
   let m = global_id.y;
   let n = global_id.x;
   let sequence_length = uniforms.M;
   var total_sequence_length = uniforms.K;
   ${dn(q,L,!0)}
   let offsetA = workgroup_id.z * uniforms.M * uniforms.K + m * uniforms.K;
   let absKvHeadIdx = batchIdx * kv_num_heads + kvHeadIdx; // kvHeadIdx is relative to the batch
   ${_&&c?"let pastValueOffset = absKvHeadIdx * uniforms.N * uniforms.past_sequence_length + n;":""};
   let vOffset = absKvHeadIdx * uniforms.N * uniforms.kv_sequence_length + n;
   ${c?"let presentValueOffset = absKvHeadIdx * uniforms.N * uniforms.K + n;":""}
   var value = ${I.type.storage}(0);
   for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (m < uniforms.M && w + local_id.x < uniforms.K) {
        tileQ[TILE_SIZE * local_id.y + local_id.x] = probs[offsetA + w + local_id.x];
      }
      if (n < uniforms.N && w + local_id.y < uniforms.K) {
        var idx = TILE_SIZE * local_id.y + local_id.x;
        ${_&&c?`
        if (w + local_id.y < past_sequence_length) {
          tileV[idx] = past_value[pastValueOffset + (w + local_id.y) * uniforms.N];
        } else if (w + local_id.y - past_sequence_length < uniforms.kv_sequence_length) {
          tileV[idx] = v[vOffset + (w + local_id.y - past_sequence_length) * uniforms.N];
        }
      `:`
            if (w + local_id.y < uniforms.kv_sequence_length) {
              tileV[idx] = v[vOffset + (w + local_id.y) * uniforms.N];
            }`}
        ${c?`
            if (w + local_id.y < present_sequence_length) {
          present_value[presentValueOffset + (w + local_id.y) * uniforms.N] = tileV[idx];
        }`:""}
      }
     workgroupBarrier();
     for (var k: u32 = 0u; k < TILE_SIZE && w+k < total_sequence_length; k++) {
       value += tileQ[TILE_SIZE * local_id.y + k] * tileV[TILE_SIZE * k + local_id.x];
     }
     workgroupBarrier();
   }

   // we need to transpose output from BNSH_v to BSND_v
   if (m < uniforms.M && n < uniforms.N) {
     let outputIdx = batchIdx * uniforms.M * uniforms.v_hidden_size + m * uniforms.v_hidden_size
       + headIdx * uniforms.N + n;
     output[outputIdx] = value;
   }
  }`};return{name:"AttentionScore",shaderCache:{hint:`${i!==void 0};${e}`,inputDependencies:E},getRunData:()=>({outputs:C,dispatchGroup:A,programUniforms:$}),getShaderSource:M}},pi=(e,t,r,i,a,s,n,o,u,d,f=void 0,c=void 0)=>{let h=Math.min(e.outputCount,1+(n?1:0)+(o?1:0)),y=h>1?n:void 0,g=h>1?o:void 0,v=h>1?d.pastSequenceLength:0,A=v+d.kvSequenceLength,$=u&&V.size(u.dims)>0?u:void 0,_=[t,r];y&&V.size(y.dims)>0&&_.push(y),$&&_.push($),f&&_.push(f),c&&_.push(c);let E=e.compute(jc(h,t,r,y,$,d,v,f,c),{inputs:_,outputs:h>1?[-1,1]:[-1]})[0];e.compute(Hc(E,d.batchSize,d.numHeads,v,d.sequenceLength,A,f,c),{inputs:f&&c?[E,f,c]:[E],outputs:[]});let C=[E,i];g&&V.size(g.dims)>0&&C.push(g),f&&C.push(f),c&&C.push(c),e.compute(Kc(h,E,i,g,d,v,f,c),{inputs:C,outputs:h>1?[0,2]:[0]})},Zc=(e,t)=>{let r=[t.batchSize,t.numHeads,t.sequenceLength,t.headSize],i=t.sequenceLength,a=t.inputHiddenSize,s=t.headSize,n=12,o={x:Math.ceil(t.headSize/n),y:Math.ceil(t.sequenceLength/n),z:t.batchSize*t.numHeads},u=[e.inputs[0],e.inputs[1],e.inputs[2]],d=[{type:12,data:i},{type:12,data:a},{type:12,data:s},{type:12,data:t.numHeads},{type:12,data:t.headSize},{type:12,data:t.hiddenSize},{type:12,data:t.hiddenSize+t.hiddenSize+t.vHiddenSize}],f=c=>{let h=fe("output_q",u[0].dataType,r),y=fe("output_k",u[0].dataType,r),g=fe("output_v",u[0].dataType,r),v=H("input",u[0].dataType,u[0].dims),A=H("weight",u[1].dataType,u[1].dims),$=H("bias",u[2].dataType,u[2].dims),_=v.type.storage,E=[{name:"M",type:"u32"},{name:"K",type:"u32"},{name:"N",type:"u32"},{name:"num_heads",type:"u32"},{name:"head_size",type:"u32"},{name:"hidden_size",type:"u32"},{name:"ldb",type:"u32"}];return`
  const TILE_SIZE = ${n}u;
  var<workgroup> tileInput: array<${_}, ${n*n}>;
  var<workgroup> tileWeightQ: array<${_}, ${n*n}>;
  var<workgroup> tileWeightK: array<${_}, ${n*n}>;
  var<workgroup> tileWeightV: array<${_}, ${n*n}>;
  ${c.registerUniforms(E).declareVariables(v,A,$,h,y,g)}
  ${c.mainStart([n,n,1])}
    let batchIndex = workgroup_id.z / uniforms.num_heads;
    let headNumber = workgroup_id.z % uniforms.num_heads;
    let m = global_id.y;
    let n = global_id.x;

    let inputOffset = batchIndex * (uniforms.M * uniforms.K) + m * uniforms.K;
    let biasOffsetQ = headNumber * uniforms.head_size;
    let biasOffsetK = uniforms.hidden_size + biasOffsetQ;
    let biasOffsetV = uniforms.hidden_size + biasOffsetK;

    var valueQ = ${_}(0);
    var valueK = ${_}(0);
    var valueV = ${_}(0);
    for (var w: u32 = 0u; w < uniforms.K; w += TILE_SIZE) {
      if (m < uniforms.M && w + local_id.x < uniforms.K) {
        tileInput[TILE_SIZE * local_id.y + local_id.x] = input[inputOffset + w + local_id.x];
      }
      if (n < uniforms.N && w + local_id.y < uniforms.K) {
        let offset = n + (w + local_id.y) * uniforms.ldb;
        tileWeightQ[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetQ + offset];
        tileWeightK[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetK + offset];
        tileWeightV[TILE_SIZE * local_id.y + local_id.x] = weight[biasOffsetV + offset];
      }
      workgroupBarrier();
      for (var k: u32 = 0u; k<TILE_SIZE && w+k < uniforms.K; k++) {
        let inputTileOffset = TILE_SIZE * local_id.y + k;
        let weightTileOffset = TILE_SIZE * k + local_id.x;
        valueQ += tileInput[inputTileOffset] * tileWeightQ[weightTileOffset];
        valueK += tileInput[inputTileOffset] * tileWeightK[weightTileOffset];
        valueV += tileInput[inputTileOffset] * tileWeightV[weightTileOffset];
      }

      workgroupBarrier();
    }

    let headOffset = (m * uniforms.N + n) % uniforms.head_size;
    valueQ += bias[headOffset + biasOffsetQ];
    valueK += bias[headOffset + biasOffsetK];
    valueV += bias[headOffset + biasOffsetV];

    let offset = workgroup_id.z * uniforms.M * uniforms.N;
    if (m < uniforms.M && n < uniforms.N) {
      let outputIdx = offset + m * uniforms.N + n;
      output_q[outputIdx] = valueQ;
      output_k[outputIdx] = valueK;
      output_v[outputIdx] = valueV;
    }
  }`};return e.compute({name:"AttentionPrepare",shaderCache:{inputDependencies:["type","type","type"]},getRunData:()=>({outputs:[{dims:r,dataType:e.inputs[0].dataType,gpuDataType:0},{dims:r,dataType:e.inputs[0].dataType,gpuDataType:0},{dims:r,dataType:e.inputs[0].dataType,gpuDataType:0}],dispatchGroup:o,programUniforms:d}),getShaderSource:f},{inputs:u,outputs:[-1,-1,-1]})},Yc=(e,t)=>{let r=Fc(e.inputs,t),[i,a,s]=Zc(e,r);return pi(e,i,a,s,e.inputs[4],void 0,void 0,void 0,e.inputs[5],r)}}),Qc,Xc,Jc,ep,ab=te(()=>{"use strict";Lt(),be(),$e(),it(),xe(),Qc=(e,t)=>{if(!e||e.length!==5)throw new Error("BatchNormalization requires 5 inputs");let r=(i,a,s)=>{let n=a.length;if(n!==i.length)throw new Error(`${s}: num dimensions != ${n}`);a.forEach((o,u)=>{if(o!==i[u])throw new Error(`${s}: dim[${u}] do not match`)})};if(e[0].dims.length>1){let i=t.format==="NHWC"?t.spatial?e[0].dims.slice(-1):e[0].dims.slice(-1).concat(e[0].dims.slice(1,e[0].dims.length-1)):e[0].dims.slice(1,t.spatial?2:void 0);r(e[1].dims,i,"Invalid input scale"),r(e[2].dims,i,"Invalid input B"),r(e[3].dims,i,"Invalid input mean"),r(e[4].dims,i,"Invalid input var")}else r(e[1].dims,[1],"Invalid input scale"),r(e[2].dims,[1],"Invalid input B"),r(e[3].dims,[1],"Invalid input mean"),r(e[4].dims,[1],"Invalid input var")},Xc=(e,t)=>{let{epsilon:r,spatial:i,format:a}=t,s=e[0].dims,n=i?nt(s[s.length-1]):1,o=a==="NHWC"&&s.length>1?n:1,u=V.size(s)/n,d=i,f=d?s.length:s,c=H("x",e[0].dataType,e[0].dims,n),h=H("scale",e[1].dataType,e[1].dims,o),y=H("bias",e[2].dataType,e[2].dims,o),g=H("inputMean",e[3].dataType,e[3].dims,o),v=H("inputVar",e[4].dataType,e[4].dims,o),A=fe("y",e[0].dataType,f,n),$=()=>{let E="";if(i)E=`let cOffset = ${s.length===1?"0u":a==="NHWC"?`outputIndices[${s.length-1}] / ${n}`:"outputIndices[1]"};`;else if(a==="NCHW")E=`
            ${A.indicesSet("outputIndices","0","0")}
            let cOffset = ${A.indicesToOffset("outputIndices")};`;else{E=`var cIndices = ${h.type.indices}(0);
                       cIndices[0] = outputIndices[${s.length-1}];`;for(let C=1;C<h.rank;C++)E+=`cIndices[${C}] = outputIndices[${C}];`;E+=`let cOffset = ${h.indicesToOffset("cIndices")};`}return E},_=E=>`
  const epsilon = ${r};
  ${E.registerUniform("outputSize","u32").declareVariables(c,h,y,g,v,A)}
  ${E.mainStart()}
  ${E.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
    var outputIndices = ${A.offsetToIndices(`global_idx * ${n}`)};
    ${$()}
    let scale = ${h.getByOffset("cOffset")};
    let bias = ${y.getByOffset("cOffset")};
    let inputMean = ${g.getByOffset("cOffset")};
    let inputVar = ${v.getByOffset("cOffset")};
    let x = ${c.getByOffset("global_idx")};
    let value = (x - inputMean) * inverseSqrt(inputVar + epsilon) * scale + bias;
    ${A.setByOffset("global_idx","value")}
  }`;return{name:"BatchNormalization",shaderCache:{hint:`${t.epsilon}_${t.format}_${i}_${n}`,inputDependencies:d?["rank","type","type","type","type"]:void 0},getShaderSource:_,getRunData:()=>({outputs:[{dims:e[0].dims,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(u/64)},programUniforms:d?[{type:12,data:u},...ye(s)]:[{type:12,data:u}]})}},Jc=e=>Ge(e),ep=(e,t)=>{let{inputs:r,outputCount:i}=e,a=Jc({...t,outputCount:i});if(Ye.webgpu.validateInputContent&&Qc(r,a),t.trainingMode)throw new Error("BatchNormalization trainingMode is not supported yet.");e.compute(Xc(r,a))}}),tp,rp,ap,ib=te(()=>{"use strict";$e(),xe(),tp=e=>{if(e[0].dims.length!==3)throw new Error("input should have 3 dimensions");if(![320,640,1280].includes(e[0].dims[2]))throw new Error("number of channels should be 320, 640 or 1280");if(e[1].dims.length!==1)throw new Error("bias is expected to have 1 dimensions");if(e[0].dims[2]!==e[1].dims[0])throw new Error("last dimension of input and bias are not the same")},rp=e=>{let t=e[0].dims,r=e[0].dims[2],i=V.size(t)/4,a=e[0].dataType,s=H("input",a,t,4),n=H("bias",a,[r],4),o=H("residual",a,t,4),u=fe("output",a,t,4);return{name:"BiasAdd",getRunData:()=>({outputs:[{dims:t,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(i/64)}}),getShaderSource:d=>`
  const channels = ${r}u / 4;
  ${d.declareVariables(s,n,o,u)}

  ${d.mainStart()}
    ${d.guardAgainstOutOfBoundsWorkgroupSizes(i)}
    let value = ${s.getByOffset("global_idx")}
      + ${n.getByOffset("global_idx % channels")} + ${o.getByOffset("global_idx")};
    ${u.setByOffset("global_idx","value")}
  }`}},ap=e=>{tp(e.inputs),e.compute(rp(e.inputs))}}),ip,Pe,np,sp,op,up,lp,dp,cp,pp,fp,hp,mp,gp,yp,wp,fi,bp,cn,vp,_p,$p,xp,Tp,Sp,kp,Ap,Ep,Cp,Ip,Op,zp,Rp,Mp,Dp,Bp,ao,Np,io,no,Pp,Up,Lp,Gp,qp,Wp,so=te(()=>{"use strict";be(),$e(),it(),xe(),ip=(e,t,r,i,a,s,n)=>{let o=Math.ceil(t/4),u="";typeof a=="string"?u=`${a}(a)`:u=a("a");let d=H("inputData",r,[o],4),f=fe("outputData",i,[o],4),c=[{name:"vec_size",type:"u32"}];return n&&c.push(...n),`
      ${e.registerUniforms(c).declareVariables(d,f)}

  ${s??""}

  ${e.mainStart()}
    ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}

    let a = ${d.getByOffset("global_idx")};
    ${f.setByOffset("global_idx",u)}
  }`},Pe=(e,t,r,i,a,s=e.dataType,n,o)=>{let u=[{type:12,data:Math.ceil(V.size(e.dims)/4)}];return n&&u.push(...n),{name:t,shaderCache:{hint:a,inputDependencies:["type"]},getShaderSource:d=>ip(d,V.size(e.dims),e.dataType,s,r,i,o),getRunData:d=>({outputs:[{dims:e.dims,dataType:s}],dispatchGroup:{x:Math.ceil(V.size(d[0].dims)/64/4)},programUniforms:u})}},np=e=>{e.compute(Pe(e.inputs[0],"Abs","abs"))},sp=e=>{e.compute(Pe(e.inputs[0],"Acos","acos"))},op=e=>{e.compute(Pe(e.inputs[0],"Acosh","acosh"))},up=e=>{e.compute(Pe(e.inputs[0],"Asin","asin"))},lp=e=>{e.compute(Pe(e.inputs[0],"Asinh","asinh"))},dp=e=>{e.compute(Pe(e.inputs[0],"Atan","atan"))},cp=e=>{e.compute(Pe(e.inputs[0],"Atanh","atanh"))},pp=e=>Ge(e),fp=(e,t)=>{let r;switch(t.to){case 10:r="vec4<f16>";break;case 1:r="vec4<f32>";break;case 12:r="vec4<u32>";break;case 6:r="vec4<i32>";break;case 9:r="vec4<bool>";break;default:throw new RangeError(`not supported type (specified in attribute 'to' from 'Cast' operator): ${t.to}`)}e.compute(Pe(e.inputs[0],"Cast",r,void 0,t.cacheKey,t.to))},hp=e=>{let t,r,i=e.length>=2&&e[1].data!==0,a=e.length>=3&&e[2].data!==0;switch(e[0].dataType){case 1:t=i?e[1].getFloat32Array()[0]:-34028234663852886e22,r=a?e[2].getFloat32Array()[0]:34028234663852886e22;break;case 10:t=i?e[1].getUint16Array()[0]:64511,r=a?e[2].getUint16Array()[0]:31743;break;default:throw new Error("Unsupport data type")}return Ge({min:t,max:r})},mp=(e,t)=>{let r=t||hp(e.inputs),i=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"Clip",a=>`clamp(${a}, vec4<${i}>(uniforms.min), vec4<${i}>(uniforms.max))`,void 0,r.cacheKey,void 0,[{type:e.inputs[0].dataType,data:r.min},{type:e.inputs[0].dataType,data:r.max}],[{name:"min",type:i},{name:"max",type:i}]),{inputs:[0]})},gp=e=>{e.compute(Pe(e.inputs[0],"Ceil","ceil"))},yp=e=>{e.compute(Pe(e.inputs[0],"Cos","cos"))},wp=e=>{e.compute(Pe(e.inputs[0],"Cosh","cosh"))},fi=e=>Ge(e),bp=(e,t)=>{let r=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"Elu",i=>`elu_vf32(${i})`,`
  const elu_alpha_ = ${r}(${t.alpha});

  fn elu_f32(a: ${r}) -> ${r} {
  return select((exp(a) - 1.0) * elu_alpha_, a, a >= 0.0);
  }

  fn elu_vf32(v: vec4<${r}>) -> vec4<${r}> {
  return vec4(elu_f32(v.x), elu_f32(v.y), elu_f32(v.z), elu_f32(v.w));
  }`,t.cacheKey))},cn=(e="f32")=>`
const r0: ${e} = 0.3275911;
const r1: ${e} = 0.254829592;
const r2: ${e} = -0.284496736;
const r3: ${e} = 1.421413741;
const r4: ${e} = -1.453152027;
const r5: ${e} = 1.061405429;

fn erf_vf32(v: vec4<${e}>) -> vec4<${e}> {
  let absv = abs(v);
  let x = 1.0 / (1.0 + r0 * absv);
  return sign(v) * (1.0 - ((((r5 * x + r4) * x + r3) * x + r2) * x + r1) * x * exp(-absv * absv));
}`,vp=e=>{let t=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"Erf",r=>`erf_vf32(${r})`,cn(t)))},_p=e=>{e.compute(Pe(e.inputs[0],"Exp","exp"))},$p=e=>{e.compute(Pe(e.inputs[0],"Floor","floor"))},xp=e=>{let t=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"Gelu",r=>`0.5 * ${r} * (1.0 + erf_vf32(${r} * 0.7071067811865475))`,cn(t)))},Tp=(e,t)=>{let r=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"LeakyRelu",i=>`select(leaky_relu_alpha_ * ${i}, ${i}, ${i} >= vec4<${r}>(0.0))`,`const leaky_relu_alpha_ = ${r}(${t.alpha});`,t.cacheKey))},Sp=e=>{e.compute(Pe(e.inputs[0],"Not",t=>`!${t}`))},kp=e=>{e.compute(Pe(e.inputs[0],"Neg",t=>`-${t}`))},Ap=e=>{e.compute(Pe(e.inputs[0],"Reciprocal",t=>`1.0/${t}`))},Ep=e=>{let t=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"Relu",r=>`select(vec4<${t}>(0.0), ${r}, ${r} > vec4<${t}>(0.0))`))},Cp=e=>{e.compute(Pe(e.inputs[0],"Sigmoid",t=>`(1.0 / (1.0 + exp(-${t})))`))},Ip=e=>Ge(e),Op=(e,t)=>{let r=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"HardSigmoid",i=>`max(vec4<${r}>(0.0), min(vec4<${r}>(1.0), ${t.alpha} * ${i} + vec4<${r}>(${t.beta})))`,void 0,t.cacheKey))},zp=e=>{let t=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"HardSwish",r=>`${r} * max(vec4<${t}>(0.0), min(vec4<${t}>(1.0), vec4<${t}>(${t}(1.0 / 6.0)) * ${r} + vec4<${t}>(0.5)))`))},Rp=e=>{e.compute(Pe(e.inputs[0],"Sin","sin"))},Mp=e=>{e.compute(Pe(e.inputs[0],"Sinh","sinh"))},Dp=e=>{e.compute(Pe(e.inputs[0],"Sqrt","sqrt"))},Bp=e=>{e.compute(Pe(e.inputs[0],"Tan","tan"))},ao=e=>`sign(${e}) * (1 - exp(-2 * abs(${e}))) / (1 + exp(-2 * abs(${e})))`,Np=e=>{e.compute(Pe(e.inputs[0],"Tanh",ao))},io=(e="f32")=>`
const fast_gelu_a: ${e} = 0.5;
const fast_gelu_b: ${e} = 0.7978845608028654;
const fast_gelu_c: ${e} = 0.035677408136300125;

fn tanh_v(v: vec4<${e}>) -> vec4<${e}> {
  return ${ao("v")};
}
`,no=e=>`(fast_gelu_a + fast_gelu_a * tanh_v(${e} * (fast_gelu_c * ${e} * ${e} + fast_gelu_b))) * ${e}`,Pp=e=>{let t=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"FastGelu",no,io(t),void 0,e.inputs[0].dataType))},Up=(e,t)=>{let r=ft(e.inputs[0].dataType);return e.compute(Pe(e.inputs[0],"ThresholdedRelu",i=>`select(vec4<${r}>(0.0), ${i}, ${i} > thresholded_relu_alpha_)`,`const thresholded_relu_alpha_ = vec4<${r}>(${t.alpha});`,t.cacheKey)),0},Lp=e=>{e.compute(Pe(e.inputs[0],"Log","log"))},Gp=(e,t)=>`
const alpha = vec4<${e}>(${t});
const one = ${e}(1.0);
const zero = ${e}(0.0);

fn quick_gelu_impl(x: vec4<${e}>) -> vec4<${e}> {
  let v = x *alpha;
  var x1 : vec4<${e}>;
  for (var i = 0; i < 4; i = i + 1) {
    if (v[i] >= zero) {
      x1[i] = one / (one + exp(-v[i]));
    } else {
      x1[i] = one - one / (one + exp(v[i]));
    }
  }
  return x * x1;
}
`,qp=e=>`quick_gelu_impl(${e})`,Wp=(e,t)=>{let r=ft(e.inputs[0].dataType);e.compute(Pe(e.inputs[0],"QuickGelu",qp,Gp(r,t.alpha),t.cacheKey,e.inputs[0].dataType))}}),Vp,Fp,Hp,nb=te(()=>{"use strict";$e(),xe(),so(),Vp=e=>{if(e[0].dims.length!==3)throw new Error("input should have 3 dimensions");if(![2560,5120,10240].includes(e[0].dims[2]))throw new Error("hidden state should be 2560, 5120 or 10240");if(e[1].dims.length!==1)throw new Error("bias is expected to have 1 dimensions");if(e[0].dims[2]!==e[1].dims[0])throw new Error("last dimension of input and bias are not the same")},Fp=e=>{let t=e[0].dims.slice();t[2]=t[2]/2;let r=H("input",e[0].dataType,e[0].dims,4),i=H("bias",e[0].dataType,[e[0].dims[2]],4),a=fe("output",e[0].dataType,t,4),s=V.size(t)/4,n=pt(e[0].dataType);return{name:"BiasSplitGelu",getRunData:()=>({outputs:[{dims:t,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(s/64)}}),getShaderSource:o=>`
  const M_SQRT2 = sqrt(2.0);
  const halfChannels = ${e[0].dims[2]/4/2}u;

  ${o.declareVariables(r,i,a)}

  ${cn(n)}

  ${o.mainStart()}
    ${o.guardAgainstOutOfBoundsWorkgroupSizes(s)}
    let biasIdx = global_idx % halfChannels;
    let batchIndex = global_idx / halfChannels;
    let inputOffset = biasIdx + batchIndex * halfChannels * 2;
    let valueLeft = input[inputOffset] + bias[biasIdx];
    let valueRight = input[inputOffset + halfChannels] + bias[biasIdx + halfChannels];
    let geluRight = valueRight * 0.5 * (erf_vf32(valueRight / M_SQRT2) + 1);

    ${a.setByOffset("global_idx","valueLeft * geluRight")}
  }`}},Hp=e=>{Vp(e.inputs),e.compute(Fp(e.inputs))}}),jp,Kp,Yt,Zp,Yp,Qp,Xp,Jp,ef,tf,rf,af,nf,sb=te(()=>{"use strict";be(),$e(),xe(),jp=(e,t,r,i,a,s,n,o,u,d,f,c)=>{let h,y;typeof o=="string"?h=y=(_,E)=>`${o}((${_}),(${E}))`:typeof o=="function"?h=y=o:(h=o.scalar,y=o.vector);let g=fe("outputData",f,i.length,4),v=H("aData",u,t.length,4),A=H("bData",d,r.length,4),$;if(a)if(s){let _=V.size(t)===1,E=V.size(r)===1,C=t.length>0&&t[t.length-1]%4===0,M=r.length>0&&r[r.length-1]%4===0;_||E?$=g.setByOffset("global_idx",y(_?`${v.type.value}(${v.getByOffset("0")}.x)`:v.getByOffset("global_idx"),E?`${A.type.value}(${A.getByOffset("0")}.x)`:A.getByOffset("global_idx"))):$=`
            let outputIndices = ${g.offsetToIndices("global_idx * 4u")};
            let offsetA = ${v.broadcastedIndicesToOffset("outputIndices",g)};
            let offsetB = ${A.broadcastedIndicesToOffset("outputIndices",g)};
            ${g.setByOffset("global_idx",y(n||C?v.getByOffset("offsetA / 4u"):`${v.type.value}(${v.getByOffset("offsetA / 4u")}[offsetA % 4u])`,n||M?A.getByOffset("offsetB / 4u"):`${A.type.value}(${A.getByOffset("offsetB / 4u")}[offsetB % 4u])`))}
          `}else $=g.setByOffset("global_idx",y(v.getByOffset("global_idx"),A.getByOffset("global_idx")));else{if(!s)throw new Error("no necessary to use scalar implementation for element-wise binary op implementation.");let _=(E,C,M="")=>{let T=`aData[indexA${C}][componentA${C}]`,I=`bData[indexB${C}][componentB${C}]`;return`
            let outputIndices${C} = ${g.offsetToIndices(`global_idx * 4u + ${C}u`)};
            let offsetA${C} = ${v.broadcastedIndicesToOffset(`outputIndices${C}`,g)};
            let offsetB${C} = ${A.broadcastedIndicesToOffset(`outputIndices${C}`,g)};
            let indexA${C} = offsetA${C} / 4u;
            let indexB${C} = offsetB${C} / 4u;
            let componentA${C} = offsetA${C} % 4u;
            let componentB${C} = offsetB${C} % 4u;
            ${E}[${C}] = ${M}(${h(T,I)});
          `};f===9?$=`
            var data = vec4<u32>(0);
            ${_("data",0,"u32")}
            ${_("data",1,"u32")}
            ${_("data",2,"u32")}
            ${_("data",3,"u32")}
            outputData[global_idx] = dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(data));`:$=`
            ${_("outputData[global_idx]",0)}
            ${_("outputData[global_idx]",1)}
            ${_("outputData[global_idx]",2)}
            ${_("outputData[global_idx]",3)}
          `}return`
        ${e.registerUniform("vec_size","u32").declareVariables(v,A,g)}

        ${c??""}

        ${e.mainStart()}
        ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
        ${$}
      }`},Kp=(e,t,r,i,a,s,n=r.dataType)=>{let o=r.dims.map(Number),u=i.dims.map(Number),d=!V.areEqual(o,u),f=o,c=V.size(o),h=!1,y=!1,g=[d];if(d){let v=ka.calcShape(o,u,!1);if(!v)throw new Error("Can't perform binary op on the given tensors");f=v.slice(),c=V.size(f);let A=V.size(o)===1,$=V.size(u)===1,_=o.length>0&&o[o.length-1]%4===0,E=u.length>0&&u[u.length-1]%4===0;g.push(A),g.push($),g.push(_),g.push(E);let C=1;for(let M=1;M<f.length;M++){let T=o[o.length-M],I=u[u.length-M];if(T===I)C*=T;else break}C%4===0?(y=!0,h=!0):(A||$||_||E)&&(h=!0)}else h=!0;return g.push(h),{name:e,shaderCache:{hint:t+g.map(v=>v.toString()).join("_"),inputDependencies:["rank","rank"]},getShaderSource:v=>jp(v,o,u,f,h,d,y,a,r.dataType,i.dataType,n,s),getRunData:()=>({outputs:[{dims:f,dataType:n}],dispatchGroup:{x:Math.ceil(c/64/4)},programUniforms:[{type:12,data:Math.ceil(V.size(f)/4)},...ye(o,u,f)]})}},Yt=(e,t,r,i,a,s)=>{e.compute(Kp(t,a??"",e.inputs[0],e.inputs[1],r,i,s))},Zp=e=>{Yt(e,"Add",(t,r)=>`${t}+${r}`)},Yp=e=>{Yt(e,"Div",(t,r)=>`${t}/${r}`)},Qp=e=>{Yt(e,"Equal",{scalar:(t,r)=>`u32(${t}==${r})`,vector:(t,r)=>`vec4<u32>(${t}==${r})`},void 0,void 0,9)},Xp=e=>{Yt(e,"Mul",(t,r)=>`${t}*${r}`)},Jp=e=>{let t=H("input",e.inputs[0].dataType,e.inputs[0].dims).type.value;Yt(e,"Pow",{scalar:(r,i)=>`pow_custom(${r},${i})`,vector:(r,i)=>`pow_vector_custom(${r},${i})`},`
    fn pow_custom(a : ${t}, b : ${t}) -> ${t} {
      if (b == ${t}(0.0)) {
        return ${t}(1.0);
      } else if (a < ${t}(0.0) && f32(b) != floor(f32(b))) {
        return ${t}(pow(f32(a), f32(b))); // NaN
      }
      return select(sign(a), ${t}(1.0), round(f32(abs(b) % ${t}(2.0))) != 1.0) * ${t}(${t==="i32"?"round":""}(pow(f32(abs(a)), f32(b))));
    }
    fn pow_vector_custom(a : vec4<${t}>, b : vec4<${t}>) -> vec4<${t}> {
      // TODO: implement vectorized pow
      return vec4<${t}>(pow_custom(a.x, b.x), pow_custom(a.y, b.y), pow_custom(a.z, b.z), pow_custom(a.w, b.w));
    }
      `)},ef=e=>{Yt(e,"Sub",(t,r)=>`${t}-${r}`)},tf=e=>{Yt(e,"Greater",{scalar:(t,r)=>`u32(${t}>${r})`,vector:(t,r)=>`vec4<u32>(${t}>${r})`},void 0,void 0,9)},rf=e=>{Yt(e,"Less",{scalar:(t,r)=>`u32(${t}<${r})`,vector:(t,r)=>`vec4<u32>(${t}<${r})`},void 0,void 0,9)},af=e=>{Yt(e,"GreaterOrEqual",{scalar:(t,r)=>`u32(${t}>=${r})`,vector:(t,r)=>`vec4<u32>(${t}>=${r})`},void 0,void 0,9)},nf=e=>{Yt(e,"LessOrEqual",{scalar:(t,r)=>`u32(${t}<=${r})`,vector:(t,r)=>`vec4<u32>(${t}<=${r})`},void 0,void 0,9)}}),sf,of,uf,lf,df,cf,ob=te(()=>{"use strict";be(),$e(),it(),xe(),sf=(e,t)=>{if(!e||e.length<1)throw new Error("too few inputs");let r=0,i=e[r],a=i.dataType,s=i.dims.length;e.forEach((n,o)=>{if(o!==r){if(n.dataType!==a)throw new Error("input tensors should be one type");if(n.dims.length!==s)throw new Error("input tensors should have the same shape");n.dims.forEach((u,d)=>{if(d!==t&&u!==i.dims[d])throw new Error("non concat dimensions must match")})}})},of=(e,t)=>`
  fn calculateInputIndex(index: u32) -> u32 {
    let sizeInConcatAxis = array<u32, ${e}u>(${t});
    for (var i: u32 = 0u; i < ${e}; i += 1u ) {
      if (index < sizeInConcatAxis[i]) {
        return i;
      }
    }
    return ${e}u;
  }`,uf=(e,t)=>{let r=e.length,i=[];for(let a=0;a<r;++a){let s=t.setByOffset("global_idx",e[a].getByIndices("indices"));r===1?i.push(s):a===0?i.push(`if (inputIndex == ${a}u) { ${s} }`):a===r-1?i.push(`else { ${s} }`):i.push(`else if (inputIndex == ${a}) { ${s} }`)}return i.join(`
`)},lf=(e,t,r,i)=>{let a=V.size(r),s=new Array(e.length),n=new Array(e.length),o=0,u=[],d=[],f=[{type:12,data:a}];for(let v=0;v<e.length;++v)o+=e[v].dims[t],s[v]=o,d.push(e[v].dims.length),n[v]=H(`input${v}`,i,d[v]),u.push("rank"),f.push({type:12,data:s[v]});for(let v=0;v<e.length;++v)f.push(...ye(e[v].dims));f.push(...ye(r));let c=fe("output",i,r.length),h=c.indicesGet("indices",t),y=Array.from(Array(s.length).keys()).map(v=>`uniforms.sizeInConcatAxis${v}`).join(","),g=v=>`

  ${(()=>{v.registerUniform("outputSize","u32");for(let A=0;A<e.length;A++)v.registerUniform(`sizeInConcatAxis${A}`,"u32");return v.declareVariables(...n,c)})()}

  ${of(s.length,y)}

  ${v.mainStart()}
    ${v.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

    var indices = ${c.offsetToIndices("global_idx")};

    let inputIndex = calculateInputIndex(${h});
    if (inputIndex != 0u) {
      let sizeInConcatAxis = array<u32, ${s.length}u>(${y});
      ${h} -= sizeInConcatAxis[inputIndex - 1u];
    }

    ${uf(n,c)}
  }`;return{name:"Concat",shaderCache:{hint:`${t}`,inputDependencies:u},getRunData:()=>({outputs:[{dims:r,dataType:i}],dispatchGroup:{x:Math.ceil(a/64)},programUniforms:f}),getShaderSource:g}},df=(e,t)=>{let r=e.inputs,i=r[0].dims,a=V.normalizeAxis(t.axis,i.length);sf(r,a);let s=i.slice();s[a]=r.reduce((o,u)=>o+(u.dims.length>a?u.dims[a]:0),0);let n=r.filter(o=>V.size(o.dims)>0);e.compute(lf(n,a,s,r[0].dataType),{inputs:n})},cf=e=>Ge({axis:e.axis})}),ra,aa,ia,oo,na=te(()=>{"use strict";be(),$e(),ra=(e,t,r="f32")=>{switch(e.activation){case"Relu":return`value = max(value, ${t}(0.0));`;case"Sigmoid":return`value = (${t}(1.0) / (${t}(1.0) + exp(-value)));`;case"Clip":return`value = clamp(value, ${t}(${r}(uniforms.clip_min)), ${t}(${r}(uniforms.clip_max)));`;case"HardSigmoid":return`value = max(${t}(0.0), min(${t}(1.0), ${r}(uniforms.alpha) * value + ${r}(uniforms.beta)));`;case"LeakyRelu":return`value = select(${r}(uniforms.alpha) * value, value, value >= ${t}(0.0));`;case"Tanh":return`let e2x = exp(-2.0 * abs(value));
              value = sign(value) * (1.0 - e2x) / (1.0 + e2x);
        `;case"":return"";default:throw new Error(`Unsupported activation ${e.activation}`)}},aa=(e,t)=>{e.activation==="Clip"?t.push({type:1,data:e.clipMax},{type:1,data:e.clipMin}):e.activation==="HardSigmoid"?t.push({type:1,data:e.alpha},{type:1,data:e.beta}):e.activation==="LeakyRelu"&&t.push({type:1,data:e.alpha})},ia=(e,t)=>{e.activation==="Clip"?t.push({name:"clip_max",type:"f32"},{name:"clip_min",type:"f32"}):e.activation==="HardSigmoid"?t.push({name:"alpha",type:"f32"},{name:"beta",type:"f32"}):e.activation==="LeakyRelu"&&t.push({name:"alpha",type:"f32"})},oo=e=>{let t=(e==null?void 0:e.activation)||"";if(t==="HardSigmoid"){let[r,i]=(e==null?void 0:e.activation_params)||[.2,.5];return{activation:t,alpha:r,beta:i}}else if(t==="Clip"){let[r,i]=(e==null?void 0:e.activation_params)||[Od,zd];return{activation:t,clipMax:i,clipMin:r}}else if(t==="LeakyRelu"){let[r]=(e==null?void 0:e.activation_params)||[.01];return{activation:t,alpha:r}}return{activation:t}}}),gt,pf,uo=te(()=>{"use strict";gt=(e,t)=>{switch(e){case 1:return t;case 2:return`vec2<${t}>`;case 3:return`vec3<${t}>`;case 4:return`vec4<${t}>`;default:throw new Error(`${e}-component is not supported.`)}},pf=e=>`
      ${e?"value = value + getBiasByOutputCoords(coords);":""}
      `}),ff,ub=te(()=>{"use strict";ff=e=>`
fn getIndexFromCoords4D(coords : vec4<i32>, shape : vec4<i32>) -> i32 {
  return dot(coords, vec4<i32>(
      shape.y * shape.z * shape.w, shape.z * shape.w, shape.w, 1));
}
fn getOutputIndexFromCoords(coords : vec4<i32>) -> i32 {
  return dot(coords, vec4<i32>(
    i32(${e}.x), i32(${e}.y), i32(${e}.z), 1));
}
`}),hi,lo,co=te(()=>{"use strict";be(),$e(),xe(),na(),hi=(e,t,r,i,a)=>{let s=i-r;return`
      ${Array.from({length:r}).map((n,o)=>`
      if (${me(t.shape,o,t.rank)} != 1) {
        ${t.indicesSet(e,o,me(a,o+s,i))}
      } else {
        ${t.indicesSet(e,o,0)}
      }`).join("")}
`},lo=(e,t,r,i,a=!1,s)=>{let n=e[0].dims,o=e[1].dims,u=n[n.length-2],d=o[o.length-1],f=n[n.length-1],c=nt(d),h=nt(f),y=nt(u),g=V.size(r)/c/y,v=e.length>2,A=i?i.slice(0,-2):r.slice(0,-2),$=[V.size(A),u,d],_=[{type:12,data:g},{type:12,data:u},{type:12,data:d},{type:12,data:f}];aa(t,_),_.push(...ye(A,n,o)),v&&_.push(...ye(e[2].dims)),_.push(...ye($));let E=C=>{let M=Ys("batch_dims",e[0].dataType,A.length),T=H("a",e[0].dataType,n.length,h),I=H("b",e[1].dataType,o.length,c),x=fe("output",e[0].dataType,$.length,c),P=pt(x.type.tensor),q=ra(t,x.type.value,P),L=[T,I],Y="";if(v){let K=a?c:1;L.push(H("bias",e[2].dataType,e[2].dims.length,K)),Y=`${a?`value += bias[col / ${K}];`:`value += ${x.type.value}(bias[row + i]);`}`}let j=[{name:"output_size",type:"u32"},{name:"M",type:"u32"},{name:"N",type:"u32"},{name:"K",type:"u32"}];ia(t,j);let U=()=>{let K=`var a_data: ${T.type.value};`;for(let re=0;re<h;re++)K+=`
              let b_data${re} = b[(b_offset + (k + ${re}) * uniforms.N + col) / ${c}];`;for(let re=0;re<y;re++){K+=`a_data = a[(a_offset + (row + ${re}) * uniforms.K + k) / ${h}];`;for(let ce=0;ce<h;ce++)K+=`
            values[${re}] = fma(${I.type.value}(a_data${h===1?"":`[${ce}]`}), b_data${ce}, values[${re}]);
`}return K};return`
  ${C.registerUniforms(j).registerInternalVariables(M).declareVariables(...L,x)}
  ${C.mainStart()}
    ${C.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let col = (global_idx % (uniforms.N / ${c})) * ${c};
    var index1 = global_idx / (uniforms.N / ${c});
    let stride1 = uniforms.M / ${y};
    let row = (index1 % stride1) * ${y};
    let batch = index1 / stride1;

    ${r.length===2?"":`let batch_indices = ${M.offsetToIndices("batch")};`}

    var a_indices: ${T.type.indices};
    ${hi("a_indices",T,T.rank-2,M.rank,"batch_indices")}
    ${T.indicesSet("a_indices",T.rank-2,0)}
    ${T.indicesSet("a_indices",T.rank-1,0)}
    let a_offset = ${T.indicesToOffset("a_indices")};

    var b_indices: ${I.type.indices};
    ${hi("b_indices",I,I.rank-2,M.rank,"batch_indices")}
    ${I.indicesSet("b_indices",I.rank-2,0)}
    ${I.indicesSet("b_indices",I.rank-1,0)}
    let b_offset = ${I.indicesToOffset("b_indices")};
    var values: array<${x.type.value}, ${y}>;
    for (var k: u32 = 0u; k < uniforms.K; k = k + ${h}) {
      ${U()}
    }
    for (var i = 0u; i < ${y}u; i++) {
      var value = values[i];
      ${Y}
      ${q}
      let cur_indices = ${x.type.indices}(batch, row + i, col);
      let offset = ${x.indicesToOffset("cur_indices")};
      ${x.setByOffset(`offset / ${c}`,"value")};
    }
  }
  `};return{name:"MatMulNaive",shaderCache:{hint:`${t.activation};${c};${h};${y};${a}`,inputDependencies:v?["rank","rank","rank"]:["rank","rank"]},getRunData:()=>({outputs:[{dims:s?s(r):r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(g/64)},programUniforms:_}),getShaderSource:E}}}),hf,mf,po,fo,gf,ho,yf,pn,mo=te(()=>{"use strict";be(),$e(),xe(),na(),co(),uo(),hf=(e,t)=>e?`
        mm_Asub[inputRow][inputCol] = mm_readA(batch,
          kStart + inputRow,
          globalRowStart / innerElementSize + inputCol${t?", batchIndices":""});
        `:`
        mm_Asub[inputRow][inputCol] = mm_readA(batch,
          globalRow + innerRow,
          kStart / innerElementSize + inputCol${t?", batchIndices":""});
        `,mf=(e,t)=>e?`
        let ACached0 = mm_Asub[k * innerElementSize][localRow];
        let ACached1 = mm_Asub[k * innerElementSize + 1][localRow];
        let ACached2 = mm_Asub[k * innerElementSize + 2][localRow];
        ${t===3?"":"let ACached3 = mm_Asub[k * innerElementSize + 3][localRow];"}
        for (var i = 0; i < rowPerThread; i = i + 1) {
          acc[i] = BCached0 * ACached0[i] + acc[i];
          acc[i] = BCached1 * ACached1[i] + acc[i];
          acc[i] = BCached2 * ACached2[i] + acc[i];
          ${t===3?"":"acc[i] = BCached3 * ACached3[i] + acc[i];"}
        }`:`
        for (var i = 0; i < rowPerThread; i = i + 1) {
          let ACached = mm_Asub[tileRow + i][k];
          acc[i] = BCached0 * ACached.x + acc[i];
          acc[i] = BCached1 * ACached.y + acc[i];
          acc[i] = BCached2 * ACached.z + acc[i];
          ${t===3?"":"acc[i] = BCached3 * ACached.w + acc[i];"}
        }`,po=(e,t,r="f32",i,a=!1,s=32,n=!1,o=32)=>{let u=t[1]*e[1],d=t[0]*e[0],f=a?u:s,c=a?s:u,h=f/t[0],y=s/t[1];if(!((a&&h===4&&e[1]===4||!a&&(h===3||h===4))&&f%t[0]===0&&s%t[1]===0&&e[0]===4))throw new Error(`If transposeA ${a} is true, innerElementSize ${h} and workPerThread[1] ${e[1]} must be 4.
      Otherwise, innerElementSize ${h} must be 3 or 4.
  tileAWidth ${f} must be divisible by workgroupSize[0]${t[0]}. tileInner ${s} must be divisible by workgroupSize[1] ${t[1]}. colPerThread ${e[0]} must be 4.`);return`
var<workgroup> mm_Asub: array<array<vec${h}<${r}>, ${f/h}>, ${c}>;
var<workgroup> mm_Bsub: array<array<vec4<${r}>, ${d/e[0]}>, ${s}>;

const rowPerThread = ${e[1]};
const colPerThread = ${e[0]};
const innerElementSize = ${h};
const tileInner = ${s};

@compute @workgroup_size(${t[0]}, ${t[1]}, ${t[2]})
fn main(@builtin(local_invocation_id) localId : vec3<u32>,
        @builtin(global_invocation_id) globalId : vec3<u32>,
        @builtin(workgroup_id) workgroupId : vec3<u32>) {
  let localRow = i32(localId.y);
  let tileRow = localRow * rowPerThread;
  let tileCol = i32(localId.x);

  let globalRow =i32(globalId.y) * rowPerThread;
  let globalCol = i32(globalId.x);
  let batch = ${n?"0":"i32(globalId.z)"};
  ${i?`let batchIndices = ${i.offsetToIndices("u32(batch)")};`:""}
  let globalRowStart = i32(workgroupId.y) * ${u};

  let num_tiles = ${n?`${Math.ceil(o/s)}`:"(uniforms.dim_inner - 1) / tileInner + 1"};
  var kStart = ${n?`i32(globalId.z) * ${o}`:"0"};

  var acc: array<vec4<${r}>, rowPerThread>;

  // Loop over shared dimension.
  let tileRowB = localRow * ${y};
  for (var t = 0; t < num_tiles; t = t + 1) {
      // Load one tile of A into local memory.
      for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
          let inputRow = tileRow + innerRow;
          let inputCol = tileCol;
          ${hf(a,i)}
      }

      // Load one tile of B into local memory.
      for (var innerRow = 0; innerRow < ${y}; innerRow = innerRow + 1) {
          let inputRow = tileRowB + innerRow;
          let inputCol = tileCol;
          mm_Bsub[inputRow][inputCol] = mm_readB(batch, kStart + inputRow, globalCol${i?", batchIndices":""});
      }
      kStart = kStart + tileInner;
      workgroupBarrier();

      // Compute acc values for a single thread.
      for (var k = 0; k < tileInner / innerElementSize; k = k + 1) {
          let BCached0 = mm_Bsub[k * innerElementSize][tileCol];
          let BCached1 = mm_Bsub[k * innerElementSize + 1][tileCol];
          let BCached2 = mm_Bsub[k * innerElementSize + 2][tileCol];
          ${h===3?"":"let BCached3 = mm_Bsub[k * innerElementSize + 3][tileCol];"}

          ${mf(a,h)}
      }

      workgroupBarrier();
  }

  for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      mm_write(batch, globalRow + innerRow, globalCol, acc[innerRow]);
  }
}`},fo=(e,t)=>e?`
            mm_Asub[inputRow][inputCol] = mm_readA(batch,
              kStart + inputRow,
              globalRowStart + inputCol${t?", batchIndices":""});
            `:`
            mm_Asub[inputRow][inputCol] = mm_readA(batch,
              globalRowStart + inputRow,
              kStart + inputCol${t?", batchIndices":""});
            `,gf=e=>e?"let ACached = mm_Asub[k][tileRow + innerRow];":"let ACached = mm_Asub[tileRow + innerRow][k];",ho=(e,t,r="f32",i,a=!1,s=32,n=!1,o=32,u=!1)=>{let d=e[1]*t[1],f=e[0]*t[0],c=a?d:s,h=a?s:d;if(!(h%t[1]===0&&c%t[0]===0&&s%t[1]===0))throw new Error(`tileAHight ${h} must be divisible by workgroupSize[1]${t[1]}, tileAWidth ${c} must be divisible by workgroupSize[0]${t[0]}, tileInner ${s} must be divisible by workgroupSize[1]${t[1]}`);let y=h/t[1],g=c/t[0],v=s/t[1],A=u?`
    let localRow = i32(localId.y);
    let localCol = i32(localId.x);
    let globalRowStart = i32(workgroupId.y) * ${d};
    let globalColStart = i32(workgroupId.x) * ${f};

    // Loop over shared dimension.
    for (var t = 0; t < num_tiles; t = t + 1) {
      // Load one tile of A into local memory.
      for (var inputRow = localRow; inputRow < ${h}; inputRow = inputRow + ${t[1]}) {
        for (var inputCol = localCol; inputCol < ${c}; inputCol = inputCol + ${t[0]}) {
          ${fo(a,i)}
        }
      }
      // Load one tile of B into local memory.
      for (var inputRow = localRow; inputRow < ${s}; inputRow = inputRow + ${t[1]}) {
            for (var inputCol = localCol; inputCol < ${f}; inputCol = inputCol + ${t[0]}) {
          mm_Bsub[inputRow][inputCol] = mm_readB(batch,
            kStart + inputRow,
            globalColStart + inputCol${i?", batchIndices":""});
        }
      }
      kStart = kStart + tileInner;
      workgroupBarrier();

      // Compute acc values for a single thread.
      var BCached : array<${r}, colPerThread>;
      for (var k = 0; k < tileInner; k = k + 1) {
        for (var inner = 0; inner < colPerThread; inner = inner + 1) {
          BCached[inner] = mm_Bsub[k][localCol + inner * ${t[0]}];
        }
        for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
          let ACached = ${a?`mm_Asub[k][localRow + innerRow * ${t[1]}];`:`mm_Asub[localRow + innerRow * ${t[1]}][k];`}
          for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
            acc[innerRow][innerCol] = acc[innerRow][innerCol] +
                ACached * BCached[innerCol];
          }
        }
      }
      workgroupBarrier();
    }
    for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      let gRow = globalRowStart + localRow + innerRow * ${t[1]};
      for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
        let gCol = globalColStart + localCol + innerCol * ${t[0]};
        mm_write(batch, gRow, gCol, acc[innerRow][innerCol]);
      }
    }
    `:`
let tileRow = i32(localId.y) * rowPerThread;
let tileCol = i32(localId.x) * colPerThread;

let globalRow = i32(globalId.y) * rowPerThread;
let globalCol = i32(globalId.x) * colPerThread;
let globalRowStart = i32(workgroupId.y) * ${d};

let tileRowA = i32(localId.y) * ${y};
let tileColA = i32(localId.x) * ${g};
let tileRowB = i32(localId.y) * ${v};
// Loop over shared dimension.
for (var t = 0; t < num_tiles; t = t + 1) {
  // Load one tile of A into local memory.
  for (var innerRow = 0; innerRow < ${y}; innerRow = innerRow + 1) {
    for (var innerCol = 0; innerCol < ${g}; innerCol = innerCol + 1) {
      let inputRow = tileRowA + innerRow;
      let inputCol = tileColA + innerCol;
      ${fo(a,i)}
    }
  }

  // Load one tile of B into local memory.
  for (var innerRow = 0; innerRow < ${v}; innerRow = innerRow + 1) {
    for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
      let inputRow = tileRowB + innerRow;
      let inputCol = tileCol + innerCol;
      mm_Bsub[inputRow][inputCol] = mm_readB(batch,
        kStart + inputRow,
        globalCol + innerCol${i?", batchIndices":""});
    }
  }
  kStart = kStart + tileInner;
  workgroupBarrier();

  // Compute acc values for a single thread.
  var BCached : array<${r}, colPerThread>;
  for (var k = 0; k < tileInner; k = k + 1) {
    for (var inner = 0; inner < colPerThread; inner = inner + 1) {
      BCached[inner] = mm_Bsub[k][tileCol + inner];
    }

    for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
      ${gf(a)}
      for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
        acc[innerRow][innerCol] = acc[innerRow][innerCol] + ACached * BCached[innerCol];
      }
    }
  }

  workgroupBarrier();
}

for (var innerRow = 0; innerRow < rowPerThread; innerRow = innerRow + 1) {
  for (var innerCol = 0; innerCol < colPerThread; innerCol = innerCol + 1) {
    mm_write(batch, globalRow + innerRow, globalCol + innerCol,
        acc[innerRow][innerCol]);
  }
}
`;return`
  var<workgroup> mm_Asub : array<array<${r}, ${c}>, ${h}>;
  var<workgroup> mm_Bsub : array<array<${r}, ${f}>, ${s}>;
  const rowPerThread = ${e[1]};
  const colPerThread = ${e[0]};
  const tileInner = ${s};

@compute @workgroup_size(${t[0]}, ${t[1]}, ${t[2]})
fn main(@builtin(local_invocation_id) localId : vec3<u32>,
        @builtin(global_invocation_id) globalId : vec3<u32>,
        @builtin(workgroup_id) workgroupId : vec3<u32>) {
    let batch = ${n?"0":"i32(globalId.z)"};
    ${i?`let batchIndices = ${i.offsetToIndices("u32(batch)")};`:""}
    let num_tiles = ${n?`${Math.ceil(o/s)}`:"(uniforms.dim_inner - 1) / tileInner + 1"};
    var kStart = ${n?`i32(globalId.z) * ${o}`:"0"};

    var acc : array<array<${r}, colPerThread>, rowPerThread>;
    ${A}
  }
`},yf=(e,t,r,i,a=!1)=>{let[s,n,o,u]=i,d=pt(i[0].type.tensor);return`
    fn mm_readA(batch: i32, row: i32, colIn: i32, batchIndices: ${s.type.indices}) -> ${gt(e,d)} {
      var value = ${gt(e,d)}(0.0);
      let col = colIn * ${e};
      if(row < uniforms.dim_a_outer && col < uniforms.dim_inner)
      {
        var aIndices: ${n.type.indices};
        ${hi("aIndices",n,n.rank-2,s.rank,"batchIndices")}
        ${n.indicesSet("aIndices",n.rank-2,"u32(row)")}
        ${n.indicesSet("aIndices",n.rank-1,"u32(colIn)")}
        value = ${n.getByIndices("aIndices")};
      }
      return value;
    }

    fn mm_readB(batch: i32, row: i32, colIn: i32, batchIndices: ${s.type.indices}) -> ${gt(e,d)} {
      var value = ${gt(e,d)}(0.0);
      let col = colIn * ${e};
      if(row < uniforms.dim_inner && col < uniforms.dim_b_outer)
      {
        var bIndices: ${o.type.indices};
        ${hi("bIndices",o,o.rank-2,s.rank,"batchIndices")}
        ${o.indicesSet("bIndices",o.rank-2,"u32(row)")}
        ${o.indicesSet("bIndices",o.rank-1,"u32(colIn)")}
        value = ${o.getByIndices("bIndices")};
      }
      return value;
    }

    fn mm_write(batch: i32, row: i32, colIn: i32, valueIn: ${gt(e,d)}) {
      let col = colIn * ${e};
      if (row < uniforms.dim_a_outer && col < uniforms.dim_b_outer) {
        var value = valueIn;
        let coords = vec3<i32>(batch, row, colIn);
        ${t?`value = value + ${a?"bias[colIn]":`${gt(e,d)}(bias[row])`};`:""}
        ${r}
        ${u.setByIndices("vec3<u32>(coords)","value")}
      }
    }
    `},pn=(e,t,r,i,a=!1,s)=>{let n=e[0].dims,o=e[1].dims,u=n.slice(0,-2),d=o.slice(0,-2),f=i?i.slice(0,-2):r.slice(0,-2),c=V.size(f),h=n[n.length-2],y=n[n.length-1],g=o[o.length-1],v=y%4===0&&g%4===0,A=h<=8?[4,1,1]:[4,4,1],$=[8,8,1],_=[Math.ceil(g/$[0]/A[0]),Math.ceil(h/$[1]/A[1]),Math.ceil(c/$[2]/A[2])],E=v?4:1,C=[...u,h,y/E],M=C.length,T=[...d,y,g/E],I=T.length,x=[c,h,g/E],P=[{type:6,data:h},{type:6,data:g},{type:6,data:y}];aa(t,P),P.push(...ye(f,C,T));let q=["rank","rank"],L=e.length>2;L&&(P.push(...ye(e[2].dims)),q.push("rank")),P.push(...ye(x));let Y=j=>{let U=f.length,K=Ys("batchDims",e[0].dataType,U,1),re=pt(e[0].dataType),ce=H("a",e[0].dataType,M,E),Z=H("b",e[1].dataType,I,E),ee=fe("result",e[0].dataType,x.length,E),_e=[ce,Z];if(L){let Ee=a?E:1;_e.push(H("bias",e[2].dataType,e[2].dims.length,Ee))}let J=[{name:"dim_a_outer",type:"i32"},{name:"dim_b_outer",type:"i32"},{name:"dim_inner",type:"i32"}];ia(t,J);let se=pt(ee.type.tensor),ie=ra(t,ee.type.value,se),X=yf(E,L,ie,[K,ce,Z,ee],a);return`
  ${j.registerUniforms(J).registerInternalVariables(K).declareVariables(..._e,ee)}
  ${X}
  ${v?po(A,$,re,K):ho(A,$,re,K)}
                   `};return{name:"MatMul",shaderCache:{hint:`${A};${t.activation};${v};${a}`,inputDependencies:q},getRunData:()=>({outputs:[{dims:s?s(r):r,dataType:e[0].dataType}],dispatchGroup:{x:_[0],y:_[1],z:_[2]},programUniforms:P}),getShaderSource:Y}}}),wf,bf,lb=te(()=>{"use strict";be(),br(),xe(),na(),uo(),ub(),mo(),wf=(e,t,r,i,a=!1,s,n=4,o=4,u=4,d="f32")=>{let f=P=>{switch(P){case 1:return"resData = x[xIndex];";case 3:return`resData = vec3<${d}>(x[xIndex], x[xIndex + 1], x[xIndex + 2]);`;case 4:return"resData = x[xIndex / 4];";default:throw new Error(`innerElementSize ${P} is not supported.`)}},c=P=>{switch(P){case 1:return"return w[row * i32(uniforms.w_shape[3]) + colIn];";case 4:return"return w[row * i32(uniforms.w_shape[3]) / 4 + colIn];";default:throw new Error(`innerElementSize ${P} is not supported.`)}},h=e?`
    let coord = vec4<i32>(batch, xRow, xCol, xCh);
    `:`
    let coord = vec4<i32>(batch, xCh, xRow, xCol);
    `,y=e?`
    let coords = vec4<i32>(
      batch,
      row / outWidth,
      row % outWidth,
      col);
    `:`
    let coords = vec4<i32>(
      batch,
      row,
      col / outWidth,
      col % outWidth);
    `,g=e?"i32(uniforms.x_shape[1])":"i32(uniforms.x_shape[2])",v=e?"i32(uniforms.x_shape[2])":"i32(uniforms.x_shape[3])",A=e?"row":"col",$=e?"col":"row",_=`
    let inChannels = i32(uniforms.w_shape[2]);
    let outWidth = ${e?"i32(uniforms.result_shape[2])":"i32(uniforms.result_shape[3])"};
    let outRow = ${A} / outWidth;
    let outCol = ${A} % outWidth;

    let WRow = ${$} / (i32(uniforms.w_shape[1]) * inChannels);
    let WCol = ${$} / inChannels % i32(uniforms.w_shape[1]);
    let xRow = outRow * uniforms.stride[0] + uniforms.dilation[0] * WRow - uniforms.pad[0];
    let xCol = outCol * uniforms.stride[1] + uniforms.dilation[1] * WCol - uniforms.pad[1];
    let xCh = ${$} % inChannels;
    var resData = ${gt(n,d)}(0.0);
    // The bounds checking is always needed since we use it to pad zero for
    // the 'same' padding type.
    if (xRow >= 0 && xRow < ${g} && xCol >= 0 && xCol < ${v}) {
      ${h}
      let xIndex = getIndexFromCoords4D(coord, vec4<i32>(uniforms.x_shape));
      ${f(n)}
    }
    return resData;`,E=e?t&&i?`
    let col = colIn * ${n};
    ${_}`:`
    let col = colIn * ${n};
    if (row < uniforms.dim_a_outer && col < uniforms.dim_inner) {
      ${_}
    }
    return ${gt(n,d)}(0.0);`:i&&r?`
    let col = colIn * ${n};
    ${_}`:`
    let col = colIn * ${n};
    if (row < uniforms.dim_inner && col < uniforms.dim_b_outer) {
      ${_}
    }
    return ${gt(n,d)}(0.0);`,C=e?i&&r?c(o):`
    let col = colIn * ${o};
    if (row < uniforms.dim_inner && col < uniforms.dim_b_outer) {
      ${c(o)}
    }
    return ${gt(o,d)}(0.0);`:`
    let col = colIn * ${o};
    if (row < uniforms.dim_inner && col < uniforms.dim_a_outer) {
      ${c(o)}
    }
    return ${gt(o,d)}(0.0);`,M=gt(u,d),T=gt(e?n:o,d),I=gt(e?o:n,d),x=ra(s,M,d);return`
    fn mm_readA(batch: i32, row : i32, colIn : i32) -> ${T} {
      ${e?E:C}
    }

    fn mm_readB(batch: i32, row : i32, colIn : i32) -> ${I} {
      ${e?C:E}
    }

    fn mm_write(batch: i32, row : i32, colIn : i32, valueIn : ${M}) {
      let col = colIn * ${u};
      if (row < uniforms.dim_a_outer && col < uniforms.dim_b_outer)
      {
      var value = valueIn;
      let outWidth = ${e?"i32(uniforms.result_shape[2])":"i32(uniforms.result_shape[3])"};
      ${y}
      ${pf(a)}
      ${x}
      setOutputAtCoords(coords[0], coords[1], coords[2], coords[3], value);
      }
    }`},bf=(e,t,r,i,a,s,n,o,u)=>{let d=t.format==="NHWC",f=d?e[0].dims[3]:e[0].dims[1],c=r[0],h=d?r[2]:r[3],y=d?r[1]:r[2],g=d?r[3]:r[1],v=d&&(f%4===0||f%3===0)&&g%4===0,A=d?g:h*y,$=d?h*y:g,_=[8,8,1],E=i<=8?[4,1,1]:[4,4,1],C=[Math.ceil(A/_[0]/E[0]),Math.ceil($/_[1]/E[1]),Math.ceil(c/_[2]/E[2])];Ne("verbose",()=>`[conv2d_mm_webgpu] dispatch = ${C}`);let M=v?d&&f%4!==0?3:4:1,T=_[1]*E[1],I=_[0]*E[0],x=Math.max(_[0]*M,_[1]),P=i%T===0,q=a%I===0,L=s%x===0,Y=v?[M,4,4]:[1,1,1],j=[{type:6,data:i},{type:6,data:a},{type:6,data:s},{type:6,data:[t.pads[0],t.pads[1]]},{type:6,data:t.strides},{type:6,data:t.dilations}];aa(t,j),j.push(...ye(e[0].dims,e[1].dims));let U=["rank","rank"];n&&(j.push(...ye(e[2].dims)),U.push("rank")),j.push(...ye(r));let K=re=>{let ce=[{name:"dim_a_outer",type:"i32"},{name:"dim_b_outer",type:"i32"},{name:"dim_inner",type:"i32"},{name:"pad",type:"i32",length:2},{name:"stride",type:"i32",length:2},{name:"dilation",type:"i32",length:2}];ia(t,ce);let Z=v?4:1,ee=pt(e[0].dataType),_e=`
      fn setOutputAtIndex(flatIndex : i32, value : ${v?`vec4<${ee}>`:ee}) {
        result[flatIndex] = ${v?`vec4<${ee}>`:ee}(value);
      }
      fn setOutputAtCoords(d0 : i32, d1 : i32, d2 : i32, d3 : i32, value : ${v?`vec4<${ee}>`:ee}) {
        let flatIndex = getOutputIndexFromCoords(vec4<i32>(d0, d1, d2, d3));
        setOutputAtIndex(flatIndex ${v?"/ 4":""}, value);
      }`,J=H("x",e[0].dataType,e[0].dims.length,M===3?1:M),se=H("w",e[1].dataType,e[1].dims.length,Z),ie=[J,se],X=fe("result",e[0].dataType,r.length,Z);if(n){let Ee=H("bias",e[2].dataType,e[2].dims.length,Z);ie.push(Ee),_e+=`
        fn getBiasByOutputCoords(coords : vec4<i32>) -> ${v?`vec4<${ee}>`:ee} {
          return bias[coords.${d?"w":"y"}${v?"/ 4":""}];
        }`}return`
        ${ff("uniforms.result_strides")}
        //struct Uniforms { xShape : vec4<i32>, wShape : vec4<i32>, outShape : vec4<i32>,
        //  outShapeStrides: vec3<i32>, filterDims : vec2<i32>, pad : vec2<i32>, stride : vec2<i32>,
        //  dilation : vec2<i32>, dimAOuter : i32, dimBOuter : i32, dimInner : i32 };
        ${re.registerUniforms(ce).declareVariables(...ie,X)}
        ${_e}
        ${wf(d,P,q,L,n,t,Y[0],Y[1],Y[2],ee)}
        ${v?po(E,_,ee,void 0,!d,x):ho(E,_,ee,void 0,!d,x,!1,void 0,o)}`};return{name:"Conv2DMatMul",shaderCache:{hint:`${t.cacheKey};${M};${v};${P};${q};${L};${T};${I};${x}`,inputDependencies:U},getRunData:()=>({outputs:[{dims:u?u(r):r,dataType:e[0].dataType}],dispatchGroup:{x:C[0],y:C[1],z:C[2]},programUniforms:j}),getShaderSource:K}}}),vf,go,mi,_f,yo,$f,xf,Tf,db=te(()=>{"use strict";be(),br(),$e(),xe(),na(),uo(),vf=e=>{let t=1;for(let r=0;r<e.length;r++)t*=e[r];return t},go=e=>typeof e=="number"?[e,e,e]:e,mi=(e,t)=>t<=1?e:e+(e-1)*(t-1),_f=(e,t,r,i=1)=>{let a=mi(t,i);return Math.floor((e[0]*(r-1)-r+a)/2)},yo=(e,t,r,i,a)=>{a==null&&(a=_f(e,t[0],i[0]));let s=[0,0,0,r];for(let n=0;n<3;n++)e[n]+2*a>=t[n]&&(s[n]=Math.trunc((e[n]-t[n]+2*a)/i[n]+1));return s},$f=(e,t,r,i,a,s,n,o,u,d)=>{let f,c,h,y;if(e==="VALID"&&(e=0),typeof e=="number"){f={top:e,bottom:e,left:e,right:e,front:e,back:e};let g=yo([t,r,i,1],[o,u,d],1,[a,s,n],e);c=g[0],h=g[1],y=g[2]}else if(Array.isArray(e)){if(!e.every((v,A,$)=>v===$[0]))throw Error(`Unsupported padding parameter: ${e}`);f={top:e[0],bottom:e[1],left:e[2],right:e[3],front:e[4],back:e[5]};let g=yo([t,r,i,1],[o,u,d],1,[a,s,n],e[0]);c=g[0],h=g[1],y=g[2]}else if(e==="SAME_UPPER"){c=Math.ceil(t/a),h=Math.ceil(r/s),y=Math.ceil(i/n);let g=(c-1)*a+o-t,v=(h-1)*s+u-r,A=(y-1)*n+d-i,$=Math.floor(g/2),_=g-$,E=Math.floor(v/2),C=v-E,M=Math.floor(A/2),T=A-M;f={top:E,bottom:C,left:M,right:T,front:$,back:_}}else throw Error(`Unknown padding parameter: ${e}`);return{padInfo:f,outDepth:c,outHeight:h,outWidth:y}},xf=(e,t,r,i,a,s=!1,n="channelsLast")=>{let o,u,d,f,c;if(n==="channelsLast")[o,u,d,f,c]=e;else if(n==="channelsFirst")[o,c,u,d,f]=e;else throw new Error(`Unknown dataFormat ${n}`);let[h,,y,g,v]=t,[A,$,_]=go(r),[E,C,M]=go(i),T=mi(y,E),I=mi(g,C),x=mi(v,M),{padInfo:P,outDepth:q,outHeight:L,outWidth:Y}=$f(a,u,d,f,A,$,_,T,I,x),j=s?h*c:h,U=[0,0,0,0,0];return n==="channelsFirst"?U=[o,j,q,L,Y]:n==="channelsLast"&&(U=[o,q,L,Y,j]),{batchSize:o,dataFormat:n,inDepth:u,inHeight:d,inWidth:f,inChannels:c,outDepth:q,outHeight:L,outWidth:Y,outChannels:j,padInfo:P,strideDepth:A,strideHeight:$,strideWidth:_,filterDepth:y,filterHeight:g,filterWidth:v,effectiveFilterDepth:T,effectiveFilterHeight:I,effectiveFilterWidth:x,dilationDepth:E,dilationHeight:C,dilationWidth:M,inShape:e,outShape:U,filterShape:t}},Tf=(e,t,r,i,a,s)=>{let n=s==="channelsLast",o=n?e[0].dims[3]:e[0].dims[1],u=!1,d=[64,1,1],f={x:r.map((_,E)=>E)},c=[Math.ceil(vf(f.x.map(_=>r[_]))/d[0]),1,1];Ne("verbose",()=>`[conv3d_naive_webgpu] dispatch = ${c}`);let h=u?n&&o%4!==0?3:4:1,y=V.size(r),g=[{type:12,data:y},{type:12,data:i},{type:12,data:a},{type:12,data:t.strides},{type:12,data:t.dilations}];aa(t,g),g.push(...ye(e[0].dims,e[1].dims));let v=["rank","rank"],A=e.length===3;A&&(g.push(...ye(e[2].dims)),v.push("rank")),g.push(...ye(r));let $=_=>{let E=[{name:"output_size",type:"u32"},{name:"filter_dims",type:"u32",length:i.length},{name:"pads",type:"u32",length:a.length},{name:"strides",type:"u32",length:t.strides.length},{name:"dilations",type:"u32",length:t.dilations.length}];ia(t,E);let C=u?4:1,M=pt(e[0].dataType),T=H("x",e[0].dataType,e[0].dims.length,h===3?1:h),I=H("W",e[1].dataType,e[1].dims.length,C),x=[T,I],P=fe("result",e[0].dataType,r.length,C),q="";if(A){let j=H("bias",e[2].dataType,e[2].dims.length,C);x.push(j),q+=`
        fn getBiasByOutputCoords(coords : array<u32, 5>) -> ${u?`vec4<${M}>`:M} {
          return bias[${n?me("coords",4,5):me("coords",1,5)}${u?"/ 4":""}];
        }`}let L=gt(h,M),Y=ra(t,L,M);return`
            ${q}
            fn getX(d0 : u32, d1 : u32, d2 : u32, d3 : u32, d4 : u32) -> f32 {
              let aIndices = array<u32, 5>(d0, d1, d2, d3, d4);
              return ${T.getByIndices("aIndices")};
            }
            fn getW(d0 : u32, d1 : u32, d2 : u32, d3 : u32, d4 : u32) -> f32 {
              let aIndices = array<u32, 5>(d0, d1, d2, d3, d4);
              return ${I.getByIndices("aIndices")};
            }
          ${_.registerUniforms(E).declareVariables(...x,P)}
          ${_.mainStart()}
          ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
              let coords = ${P.offsetToIndices("global_idx")};
              let batch = ${me("coords",0,T.rank)};
              let d2 = ${n?me("coords",T.rank-1,T.rank):me("coords",1,T.rank)};
              let xFRCCorner = vec3<u32>(${n?me("coords",1,T.rank):me("coords",2,T.rank)},
              ${n?me("coords",2,T.rank):me("coords",3,T.rank)},
              ${n?me("coords",3,T.rank):me("coords",4,T.rank)}) * uniforms.strides - uniforms.pads;
              let xFCorner = xFRCCorner.x;
              let xRCorner = xFRCCorner.y;
              let xCCorner = xFRCCorner.z;
              let xShapeY = ${n?me("uniforms.x_shape",1,T.rank):me("uniforms.x_shape",2,T.rank)};
              let xShapeZ = ${n?me("uniforms.x_shape",2,T.rank):me("uniforms.x_shape",3,T.rank)};
              let xShapeW = ${n?me("uniforms.x_shape",3,T.rank):me("uniforms.x_shape",4,T.rank)};
              let xShapeU = ${n?me("uniforms.x_shape",4,T.rank):me("uniforms.x_shape",1,T.rank)};
              let inputDepthNearestVec4 = (xShapeU / 4) * 4;
              let inputDepthVec4Remainder = xShapeU % 4;

              var value = 0.0;
              for (var wF = 0u; wF < uniforms.filter_dims[0]; wF++) {
                let xF = xFCorner + wF * uniforms.dilations[0];
                if (xF < 0 || xF >= xShapeY) {
                  continue;
                }

                for (var wR = 0u; wR < uniforms.filter_dims[1]; wR++) {
                  let xR = xRCorner + wR * uniforms.dilations[1];
                  if (xR < 0 || xR >= xShapeZ) {
                    continue;
                  }

                  for (var wC = 0u; wC < uniforms.filter_dims[2]; wC++) {
                    let xC = xCCorner + wC * uniforms.dilations[2];
                    if (xC < 0 || xC >= xShapeW) {
                      continue;
                    }

                    for (var d1 = 0u; d1 < inputDepthNearestVec4; d1 += 4) {
                      ${n?`let xValues = vec4<f32>(
                               getX(batch, xF, xR, xC, d1),
                               getX(batch, xF, xR, xC, d1 + 1),
                               getX(batch, xF, xR, xC, d1 + 2),
                               getX(batch, xF, xR, xC, d1 + 3));
                            `:`let xValues = vec4<f32>(
                               getX(batch, d1, xF, xR, xC),
                               getX(batch, d1 + 1, xF, xR, xC),
                               getX(batch, d1 + 2, xF, xR, xC),
                               getX(batch, d1 + 3, xF, xR, xC));
                            `}
                            let wValues = vec4<f32>(
                              getW(d2, d1, wF, wR, wC),
                              getW(d2, d1 + 1, wF, wR, wC),
                              getW(d2, d1 + 2, wF, wR, wC),
                              getW(d2, d1 + 3, wF, wR, wC));
                      value += dot(xValues, wValues);
                    }
                    if (inputDepthVec4Remainder == 1) {
                        ${n?`value += getX(batch, xF, xR, xC, inputDepthNearestVec4)
                          * getW(d2, inputDepthNearestVec4, wF, wR, wC);`:`value += getX(batch, inputDepthNearestVec4, xF, xR, xC)
                          * getW(d2, inputDepthNearestVec4, wF, wR, wC);`}
                    } else if (inputDepthVec4Remainder == 2) {
                      ${n?`let xValues = vec2<f32>(
                        getX(batch, xF, xR, xC, inputDepthNearestVec4),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 1));
                      `:`let xValues = vec2<f32>(
                        getX(batch, inputDepthNearestVec4, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 1, xF, xR, xC));
                    `}
                    let wValues = vec2<f32>(
                      getW(d2, inputDepthNearestVec4, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 1, wF, wR, wC));
                      value += dot(xValues, wValues);
                    } else if (inputDepthVec4Remainder == 3) {
                      ${n?`let xValues = vec3<f32>(
                        getX(batch, xF, xR, xC, inputDepthNearestVec4),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 1),
                        getX(batch, xF, xR, xC, inputDepthNearestVec4 + 2));
                      `:`let xValues = vec3<f32>(
                        getX(batch, inputDepthNearestVec4, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 1, xF, xR, xC),
                        getX(batch, inputDepthNearestVec4 + 2, xF, xR, xC));
                    `}
                    let wValues = vec3<f32>(
                      getW(d2, inputDepthNearestVec4, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 1, wF, wR, wC),
                      getW(d2, inputDepthNearestVec4 + 2, wF, wR, wC));
                      value += dot(xValues, wValues);
                    }
                  }
                }
              }
              ${A?"value = value + getBiasByOutputCoords(coords)":""};
              ${Y}
              result[global_idx] = f32(value);
          }`};return{name:"Conv3DNaive",shaderCache:{hint:`${t.cacheKey};${n};${h};${A}`,inputDependencies:v},getRunData:()=>({outputs:[{dims:r,dataType:e[0].dataType}],dispatchGroup:{x:c[0],y:c[1],z:c[2]},programUniforms:g}),getShaderSource:$}}}),Sf,kf,cb=te(()=>{"use strict";be(),$e(),xe(),na(),Sf=(e,t,r,i)=>{let a=e.length>2,s=a?"value += b[output_channel];":"",n=e[0].dims,o=e[1].dims,u=t.format==="NHWC",d=u?r[3]:r[1],f=d/t.group,c=u&&f>=4?nt(d):1,h=V.size(r)/c,y=[{type:12,data:h},{type:12,data:t.dilations},{type:12,data:[t.strides[0],t.strides[1]]},{type:12,data:[t.pads[0],t.pads[1]]},{type:12,data:f}];aa(t,y),y.push(...ye(n,[o[0],o[1],o[2],o[3]/c]));let g=a?["rank","rank","rank"]:["rank","rank"];y.push(...ye([r[0],r[1],r[2],r[3]/c]));let v=A=>{let $=fe("output",e[0].dataType,r.length,c),_=pt($.type.tensor),E=ra(t,$.type.value,_),C=H("x",e[0].dataType,n.length),M=H("w",e[1].dataType,o.length,c),T=[C,M];a&&T.push(H("b",e[2].dataType,e[2].dims,c));let I=[{name:"output_size",type:"u32"},{name:"dilations",type:"u32",length:t.dilations.length},{name:"strides",type:"u32",length:2},{name:"pads",type:"u32",length:2},{name:"output_channels_per_group",type:"u32"}];ia(t,I);let x=u?`
      for (var wHeight: u32 = 0u; wHeight < uniforms.w_shape[0]; wHeight++) {
        let xHeight = xRCCorner.x + wHeight * uniforms.dilations[0];

        if (xHeight < 0u || xHeight >= uniforms.x_shape[1]) {
          continue;
        }

        for (var wWidth: u32 = 0u; wWidth < uniforms.w_shape[1]; wWidth++) {
          let xWidth = xRCCorner.y + wWidth * uniforms.dilations[1];
          if (xWidth < 0u || xWidth >= uniforms.x_shape[2]) {
            continue;
          }

          for (var wInChannel: u32 = 0u; wInChannel < uniforms.w_shape[2]; wInChannel++) {
            let input_channel = in_channel_offset + wInChannel;
            let xVal = ${C.get("batch","xHeight","xWidth","input_channel")};
            let wVal = ${M.get("wHeight","wWidth","wInChannel","output_channel")};
            value += xVal * wVal;
          }
        }
      }
      `:`
      for (var wInChannel: u32 = 0u; wInChannel < uniforms.w_shape[1]; wInChannel++) {
        let input_channel = in_channel_offset + wInChannel;
        for (var wHeight: u32 = 0u; wHeight < uniforms.w_shape[2]; wHeight++) {
          let xHeight = xRCCorner.x + wHeight * uniforms.dilations[0];

          if (xHeight < 0u || xHeight >= uniforms.x_shape[2]) {
            continue;
          }

          for (var wWidth: u32 = 0u; wWidth < uniforms.w_shape[3]; wWidth++) {
            let xWidth = xRCCorner.y + wWidth * uniforms.dilations[1];
            if (xWidth < 0u || xWidth >= uniforms.x_shape[3]) {
              continue;
            }

            let xVal = ${C.get("batch","input_channel","xHeight","xWidth")};
            let wVal = ${M.get("output_channel","wInChannel","wHeight","wWidth")};
            value += xVal * wVal;
          }
        }
      }
      `;return`
  ${A.registerUniforms(I).declareVariables(...T,$)}

  ${A.mainStart()}
    ${A.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let outputIndices = ${$.offsetToIndices("global_idx")};
    let batch: u32 = outputIndices[0];
    let output_channel: u32 = outputIndices[${u?3:1}];
    let xRCCorner: vec2<u32> = vec2<u32>(outputIndices[${u?1:2}], outputIndices[${u?2:3}]) * uniforms.strides - uniforms.pads;
    let group_id: u32 = output_channel * ${c} / uniforms.output_channels_per_group;
    var in_channel_offset = group_id * uniforms.w_shape[${u?2:1}];

    var value: ${$.type.value} = ${$.type.value}(0);
    ${x}
    ${s}
    ${E}
    ${$.setByOffset("global_idx","value")}
  }`};return{name:"GroupedConv",shaderCache:{hint:`${t.cacheKey}_${c}`,inputDependencies:g},getRunData:()=>({outputs:[{dims:i?i(r):r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:y}),getShaderSource:v}},kf=(e,t,r,i)=>{let a=e.length>2,s=nt(r[3]),n=nt(r[2]),o=V.size(r)/s/n,u=[e[0].dims[0],e[0].dims[1],e[0].dims[2],e[0].dims[3]/s],d=[e[1].dims[0],e[1].dims[1],e[1].dims[2],e[1].dims[3]/s],f=[r[0],r[1],r[2],r[3]/s],c=[{type:12,data:o},{type:6,data:[t.strides[0],t.strides[1]]},{type:6,data:[t.pads[0],t.pads[1]]}];aa(t,c),c.push(...ye(u,d,f));let h=(n-1)*t.strides[1]+d[1],y=g=>{let v=fe("output",e[0].dataType,f.length,s),A=pt(v.type.tensor),$=ra(t,v.type.value,A),_=H("x",e[0].dataType,u.length,s),E=H("w",e[1].dataType,d.length,s),C=[_,E];a&&C.push(H("b",e[2].dataType,e[2].dims,s));let M=a?"value += b[output_channel];":"",T=[{name:"output_size",type:"u32"},{name:"strides",type:"i32",length:2},{name:"pads",type:"i32",length:2}];return ia(t,T),`
  ${g.registerUniforms(T).declareVariables(...C,v)}
  ${g.mainStart()}
    ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let width0 = uniforms.output_shape[3];
    let output_channel = global_idx % width0;
    var index1 = global_idx / width0;
    let width1 = uniforms.output_shape[2] / ${n}u;
    let col = (index1 % width1) * ${n}u;
    index1 = index1 / width1;
    let row = index1 % uniforms.output_shape[1];
    let batch = index1 / uniforms.output_shape[1];

    let x_corner = vec2<i32>(i32(row), i32(col)) * uniforms.strides - uniforms.pads;

    var x_vals: array<${_.type.value}, ${h}>;
    var values: array<${v.type.value}, ${n}>;
    let input_channel = output_channel;
    // Use constant instead of uniform can give better performance for w's height/width.
    for (var w_height: u32 = 0u; w_height < ${d[0]}; w_height++) {
      let x_height = x_corner.x + i32(w_height);
      if (x_height >= 0 && u32(x_height) < uniforms.x_shape[1]) {
        for (var i = 0; i < ${h}; i++) {
          let x_width = x_corner.y + i;
          if (x_width >= 0 && u32(x_width) < uniforms.x_shape[2]) {
            x_vals[i] = ${_.get("batch","u32(x_height)","u32(x_width)","input_channel")};
          } else {
            x_vals[i] = ${_.type.value}(0);
          }
        }
        for (var w_width: u32 = 0u; w_width < ${d[1]}; w_width++) {
          let w_val = ${E.get("w_height","w_width","0","output_channel")};
          for (var i = 0u; i < ${n}u; i++) {
            values[i] = fma(x_vals[i * u32(uniforms.strides[1]) + w_width], w_val, values[i]);
          }
        }
      }
    }

    for (var i = 0u; i < ${n}u; i++) {
      var value = values[i];
      ${M}
      ${$}
      ${v.set("batch","row","col + i","output_channel","value")};
    }
  }`};return{name:"GroupedConv-Vectorize",shaderCache:{hint:`${t.cacheKey};${s};${n};${h};${d[0]};${d[1]}`,inputDependencies:a?["rank","rank","type"]:["rank","rank"]},getRunData:()=>({outputs:[{dims:i?i(r):r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(o/64)},programUniforms:c}),getShaderSource:y}}}),Af,fn,Ef,hn,wo,bo,Cf,If,vo,pb=te(()=>{"use strict";$e(),lb(),db(),mo(),cb(),na(),co(),Or(),Af=(e,t,r,i,a,s)=>{let n=e[0],o=e.slice(s?1:2,s?3:4),u=o.length,d=t[0],f=t.slice(2).map((h,y)=>h+(h-1)*(r[y]-1)),c=o.map((h,y)=>h+i[y]+i[y+u]).map((h,y)=>Math.floor((h-f[y]+a[y])/a[y]));return c.splice(0,0,n),c.splice(s?3:1,0,d),c},fn=[2,3,1,0],Ef=(e,t)=>{if(!e||e.length!==2&&e.length!==3)throw new Error("Conv requires 2 or 3 inputs");if(e[0].dims.length>5)throw new Error("greater than 5D is not supported");if(e[0].dims.length!==e[1].dims.length)throw new Error("filter does not have same dimension as input");let r=e[0].dims[t.format==="NHWC"?e[0].dims.length-1:1],i=e[1].dims[1]*t.group;if(r!==i)throw new Error("FILTER_IN_CHANNEL should be equal to DATA_CHANNEL");if(e.length===3&&(e[2].dims.length!==1||e[1].dims[0]!==e[2].dims[0]))throw new Error("invalid bias");let a=e[0].dims.length-2;if(t.dilations.length!==a)throw new Error(`dilations should be ${a}D`);if(t.strides.length!==a)throw new Error(`strides should be ${a}D`);if(t.pads.length!==a*2)throw new Error(`pads should be ${a*2}D`);if(t.kernelShape.length!==0&&t.kernelShape.length!==e[1].dims.length-2)throw new Error("invalid kernel shape")},hn=(e,t)=>{let r=e.kernelShape.slice();r.length<t[1].dims.length-2&&r.push(...Array(t[1].dims.length-2-r.length).fill(0));for(let s=2;s<t[1].dims.length;++s)r[s-2]===0&&(r[s-2]=t[1].dims[s]);let i=e.pads.slice();nn.adjustPadsBasedOnAutoPad(t[0].dims,e.strides,e.dilations,r,i,e.format==="NHWC",e.autoPad);let a=Object.assign({},e);return Object.assign(a,{kernelShape:r,pads:i}),a},wo=e=>{let t=oo(e),r=e.format,i=["NOTSET","VALID","SAME_UPPER","SAME_LOWER"][e.auto_pad],a=e.dilations,s=e.group,n=e.kernel_shape,o=e.pads,u=e.strides,d=e.w_is_const();return{autoPad:i,format:r,dilations:a,group:s,kernelShape:n,pads:o,strides:u,wIsConst:d,...t,cacheKey:`${e.format};${t.activation};`}},bo=(e,t,r,i)=>{let a=r.format==="NHWC",s=Af(t[0].dims,t[1].dims,r.dilations,r.pads,r.strides,a);if(r.group!==1){let T=[t[0]];if(a){let I=e.kernelCustomData.wT??e.compute(zt(t[1],fn),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=I),T.push(I)}else T.push(t[1]);t.length===3&&T.push(t[2]),!e.adapterInfo.isArchitecture("ampere")&&a&&t[1].dims[0]===r.group&&t[1].dims[1]===1&&r.dilations[0]===1&&r.dilations[1]===1?e.compute(kf(T,r,s,i),{inputs:T}):e.compute(Sf(T,r,s,i),{inputs:T});return}let n=t.length===3,o=t[0].dims[a?1:2],u=t[0].dims[a?2:3],d=t[0].dims[a?3:1],f=t[1].dims[2],c=t[1].dims[3],h=s[a?1:2],y=s[a?2:3],g=s[a?3:1],v=a&&f===o&&c===u&&r.pads[0]===0&&r.pads[1]===0;if(v||f===1&&c===1&&r.dilations[0]===1&&r.dilations[1]===1&&r.strides[0]===1&&r.strides[1]===1&&r.pads[0]===0&&r.pads[1]===0){let T=s[0],I,x,P,q=[];if(a){let j=e.kernelCustomData.wT??e.compute(zt(t[1],fn),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];if(r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=j),v){let U=o*u*d;I=t[0].reshape([1,T,U]),x=j.reshape([1,U,g]),P=[1,T,g]}else I=t[0].reshape([T,o*u,d]),x=j.reshape([1,d,g]),P=[T,h*y,g];q.push(I),q.push(x)}else I=t[0].reshape([T,d,o*u]),x=t[1].reshape([1,g,d]),P=[T,g,h*y],q.push(x),q.push(I);n&&q.push(t[2]);let L=P[2],Y=q[0].dims[q[0].dims.length-1];L<8&&Y<8?e.compute(lo(q,r,s,P,a,i),{inputs:q}):e.compute(pn(q,r,s,P,a,i),{inputs:q});return}let A=!0,$=e.kernelCustomData.wT??e.compute(zt(t[1],fn),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=$);let _=[t[0],$];n&&_.push(t[2]);let E=a?h*y:g,C=a?g:h*y,M=f*c*d;e.compute(bf(_,r,s,E,C,M,n,A,i),{inputs:_})},Cf=(e,t)=>{let r=t.format==="NHWC",i=[e.inputs[0].reshape(r?[e.inputs[0].dims[0],1,e.inputs[0].dims[1],e.inputs[0].dims[2]]:[e.inputs[0].dims[0],e.inputs[0].dims[1],1,e.inputs[0].dims[2]]),e.inputs[1].reshape([e.inputs[1].dims[0],e.inputs[1].dims[1],1,e.inputs[1].dims[2]])];e.inputs.length===3&&i.push(e.inputs[2]);let a=[0,t.pads[0],0,t.pads[1]],s=[1].concat(t.strides),n=[1].concat(t.dilations),o=[1].concat(t.kernelShape),u=hn({...t,pads:a,strides:s,dilations:n,kernelShape:o},i);bo(e,i,u,d=>r?[d[0],d[2],d[3]]:[d[0],d[1],d[3]])},If=(e,t,r)=>{let i=r.format==="NHWC"?"channelsLast":"channelsFirst",a=hn(r,t),s=r.autoPad==="NOTSET"?r.pads:r.autoPad,n=xf(t[0].dims,t[1].dims,r.strides,r.dilations,s,!1,i);e.compute(Tf(t,a,n.outShape,[n.filterDepth,n.filterHeight,n.filterWidth],[n.padInfo.front,n.padInfo.top,n.padInfo.left],i))},vo=(e,t)=>{if(Ef(e.inputs,t),e.inputs[0].dims.length===3)Cf(e,t);else if(e.inputs[0].dims.length===5)If(e,e.inputs,t);else{let r=hn(t,e.inputs);bo(e,e.inputs,r)}}}),Of,fb=te(()=>{"use strict";be(),br(),$e(),xe(),Of=(e,t,r)=>{let i=e.length>2,a=t.outputShape,s=t.format==="NHWC",n=t.group,o=e[1].dims,u=o[2]/n,d=o[3],f=s?nt(u):1,c=s&&d===1&&u>=4,h=c?Math.floor(u/4)*4:Math.floor(u/f)*f,y=u-h,g=s?nt(d):1,v=s?d===1?f:g:1,A=V.size(a)/g,$=[Math.ceil(A/64),1,1];Ne("verbose",()=>`[conv2d_backprop_webgpu] dispatch = ${$}`);let _=["rank","rank"],E=[t.strides[0],t.strides[1]],C=[t.kernelShape[s?1:2],t.kernelShape[s?2:3]],M=[t.dilations[0],t.dilations[1]],T=[C[0]+(t.dilations[0]<=1?0:(t.kernelShape[s?1:2]-1)*(t.dilations[0]-1)),C[1]+(t.dilations[1]<=1?0:(t.kernelShape[s?2:3]-1)*(t.dilations[1]-1))],I=[T[0]-1-Math.floor((t.pads[0]+t.pads[2])/2),T[1]-1-Math.floor((t.pads[1]+t.pads[3])/2)],x=[{type:12,data:A},{type:12,data:E},{type:12,data:C},{type:12,data:M},{type:12,data:T},{type:6,data:I},{type:12,data:h},{type:12,data:u},{type:12,data:d},...ye(e[0].dims,e[1].dims)];i&&(x.push(...ye(e[2].dims)),_.push("rank")),x.push(...ye(a));let P=q=>{let L=[{name:"output_size",type:"u32"},{name:"strides",type:"u32",length:E.length},{name:"filter_dims",type:"u32",length:C.length},{name:"dilations",type:"u32",length:C.length},{name:"effective_filter_dims",type:"u32",length:T.length},{name:"pads",type:"i32",length:I.length},{name:"input_channels_per_group_int",type:"u32"},{name:"input_channels_per_group",type:"u32"},{name:"output_channels_per_group",type:"u32"}],Y=pt(e[0].dataType),j=s?1:2,U=s?2:3,K=s?3:1,re=H("W",e[1].dataType,e[1].dims.length,v),ce=H("Dy",e[0].dataType,e[0].dims.length,f),Z=[ce,re];i&&Z.push(H("bias",e[2].dataType,[a[K]].length,g));let ee=fe("result",e[0].dataType,a.length,g),_e=()=>{let ie="";if(c)f===4?ie+=`
        let xValue = ${ce.getByOffset("x_offset")};
        let wValue = ${re.getByOffset("w_offset")};
        dotProd = dotProd + dot(xValue, wValue);
        x_offset += 1u;
        w_offset += 1u;`:f===2?ie+=`
          dotProd = dotProd + dot(vec4<${Y}>(${ce.getByOffset("x_offset")}, ${ce.getByOffset("x_offset + 1u")}), vec4<${Y}>(${re.getByOffset("w_offset")}, ${re.getByOffset("w_offset + 1u")}));
          x_offset += 2u;
          w_offset += 2u;`:f===1&&(ie+=`
          dotProd = dotProd + dot(vec4<${Y}>(${ce.getByOffset("x_offset")}, ${ce.getByOffset("x_offset + 1u")}, ${ce.getByOffset("x_offset + 2u")}, ${ce.getByOffset("x_offset + 3u")}), vec4<${Y}>(${re.getByOffset("w_offset")}, ${re.getByOffset("w_offset + 1u")}, ${re.getByOffset("w_offset + 2u")}, ${re.getByOffset("w_offset + 3u")}));
          x_offset += 4u;
          w_offset += 4u;`);else if(ie+=`
                  let xValue = ${s?ce.getByOffset(`${ce.indicesToOffset(`${ce.type.indices}(batch, idyR, idyC, inputChannel)`)} / ${f}`):ce.get("batch","inputChannel","idyR","idyC")};
        `,f===1)ie+=`
          let w_offset = ${re.indicesToOffset(`${re.type.indices}(u32(wRPerm), u32(wCPerm), inputChannel, wOutChannel)`)};
          let wValue = ${re.getByOffset(`w_offset / ${v}`)};
          dotProd = dotProd + xValue * wValue;`;else for(let X=0;X<f;X++)ie+=`
            let wValue${X} = ${re.getByOffset(`${re.indicesToOffset(`${re.type.indices}(u32(wRPerm), u32(wCPerm), inputChannel + ${X}, wOutChannel)`)} / ${v}`)};
            dotProd = dotProd + xValue[${X}] * wValue${X};`;return ie},J=()=>{if(y===0)return"";if(!c)throw new Error(`packInputAs4 ${c} is not true.`);let ie="";if(f===1){ie+="dotProd = dotProd";for(let X=0;X<y;X++)ie+=`
            + ${ce.getByOffset(`x_offset + ${X}`)} * ${re.getByOffset(`w_offset + ${X}`)}`;ie+=";"}else if(f===2){if(y!==2)throw new Error(`Invalid inputChannelsRemainder ${y}.`);ie+=`
          let xValue = ${ce.getByOffset("x_offset")};
          let wValue = ${re.getByOffset("w_offset")};
          dotProd = dotProd + dot(xValue, wValue);`}return ie},se=`
            let outputIndices = ${ee.offsetToIndices(`global_idx * ${g}`)};
            let batch = ${ee.indicesGet("outputIndices",0)};
            let d1 = ${ee.indicesGet("outputIndices",K)};
            let r = ${ee.indicesGet("outputIndices",j)};
            let c = ${ee.indicesGet("outputIndices",U)};
            let dyCorner = vec2<i32>(i32(r), i32(c)) - uniforms.pads;
            let dyRCorner = dyCorner.x;
            let dyCCorner = dyCorner.y;
            let groupId = d1 / uniforms.output_channels_per_group;
            let wOutChannel = d1 - groupId * uniforms.output_channels_per_group;
            // Convolve dy(?, ?, d2) with w(:, :, d1, d2) to compute dx(xR, xC, d1).
            // ? = to be determined. : = across all values in that axis.
            var dotProd = ${ee.type.value}(0.0);
            var wR: u32 = 0;
            if (uniforms.dilations.x == 1) {
              // Minimum wR >= 0 that satisfies (dyRCorner + wR) % (uniforms.strides.x) == 0
              wR = u32(((dyRCorner + i32(uniforms.strides.x) - 1) / i32(uniforms.strides.x)) * i32(uniforms.strides.x) - dyRCorner);
            }
            for (; wR < uniforms.effective_filter_dims.x; wR = wR + 1) {
              if (wR % uniforms.dilations.x != 0) {
                continue;
              }
              let dyR = (${Y}(dyRCorner) + ${Y}(wR)) / ${Y}(uniforms.strides[0]);
              let wRPerm = uniforms.filter_dims.x - 1 - wR / uniforms.dilations.x;
              if (dyR < 0.0 || dyR >= ${Y}(uniforms.Dy_shape[${j}]) || fract(dyR) > 0.0 ||
                  wRPerm < 0) {
                continue;
              }
              let idyR: u32 = u32(dyR);
              var wC: u32 = 0;
              if (uniforms.dilations.y == 1) {
                // Minimum wC >= 0 that satisfies (dyCCorner + wC) % (uniforms.strides.y) == 0
                wC = u32(((dyCCorner + i32(uniforms.strides.y) - 1) / i32(uniforms.strides.y)) * i32(uniforms.strides.y) - dyCCorner);
              }
              for (; wC < uniforms.effective_filter_dims.y; wC = wC + 1) {
                if (wC % uniforms.dilations.y != 0) {
                  continue;
                }
                let dyC = (${Y}(dyCCorner) + ${Y}(wC)) / ${Y}(uniforms.strides.y);
                let wCPerm = uniforms.filter_dims.y - 1 - wC / uniforms.dilations.y;
                if (dyC < 0.0 || dyC >= ${Y}(uniforms.Dy_shape[${U}]) ||
                    fract(dyC) > 0.0 || wCPerm < 0) {
                  continue;
                }
                let idyC: u32 = u32(dyC);
                var inputChannel = groupId * uniforms.input_channels_per_group;
                ${c?`
                var x_offset = ${ce.indicesToOffset(`${ce.type.indices}(batch, idyR, idyC, inputChannel)`)} / ${f};
                var w_offset = ${re.indicesToOffset(`${re.type.indices}(wRPerm, wCPerm, inputChannel, wOutChannel)`)} / ${v};
                  `:""}
                for (var d2: u32 = 0; d2 < uniforms.input_channels_per_group_int; d2 = d2 + ${c?4:f}) {
                  ${_e()}
                  inputChannel = inputChannel + ${c?4:f};
                }
                ${J()}
                wC = wC + uniforms.strides.y - 1;
              }
              wR = wR + uniforms.strides[0] - 1;
            }
            let value = dotProd${i?` + bias[d1 / ${g}]`:""};
            ${ee.setByOffset("global_idx","value")};
          `;return`
    ${q.registerUniforms(L).declareVariables(...Z,ee)}
      ${q.mainStart()}
      ${q.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")};
    ${se}}`};return{name:"ConvTranspose2D",shaderCache:{hint:`${t.cacheKey};${f}${v}${g}${c}${y}`,inputDependencies:_},getRunData:()=>({dispatchGroup:{x:$[0],y:$[1],z:$[2]},outputs:[{dims:r?r(a):a,dataType:e[0].dataType}],programUniforms:x}),getShaderSource:P}}}),zf,Rf,Mf,_o,Df,Bf,$o,Nf,Pf,hb=te(()=>{"use strict";fb(),na(),Or(),zf=(e,t,r,i,a,s)=>(e-1)*t+r+(i-1)*a+1-s,Rf=(e,t,r,i,a)=>{let s=Math.floor(e/2);t==="SAME_UPPER"?(r[i]=s,r[a]=e-s):t==="SAME_LOWER"&&(r[i]=e-s,r[a]=s)},Mf=(e,t,r,i,a,s,n,o,u,d)=>{let f=e.length-2,c=d.length===0;u.length<f&&u.push(...Array(f-u.length).fill(0));let h=e[0],y=t[o?3:1]*a;for(let g=0,v=e.length-f-(o?1:0);g<f;++g,++v){let A=e[v],$=c?A*n[g]:d[g],_=zf(A,n[g],s[g],t[v],r[g],$);Rf(_,i,s,g,g+f),c&&d.push(n[g]*(A-1)+u[g]+(t[v]-1)*r[g]+1-s[g]-s[g+f])}d.splice(0,0,h),d.splice(o?3:1,0,y)},_o=(e,t)=>{let r=e.kernelShape.slice();if(e.kernelShape.length===0||e.kernelShape.reduce((c,h)=>c*h,1)===0){r.length=0;for(let c=2;c<t[1].dims.length;++c)r.push(t[1].dims[c])}let i=e.format==="NHWC";r.splice(0,0,t[1].dims[0]),r.splice(i?3:1,0,t[1].dims[1]);let a=e.pads.slice(),s=e.outputShape.slice(),n=e.outputPadding.slice(),o=t[0].dims,u=e.dilations.slice();if(u.reduce((c,h)=>c+h,0)===0){let c=t[0].dims.length-2;u=new Array(c).fill(1)}let d=e.strides.slice();if(d.reduce((c,h)=>c+h,0)===0){let c=t[0].dims.length-2;d=new Array(c).fill(1)}Mf(o,r,u,e.autoPad,e.group,a,d,i,n,s);let f=Object.assign({},e);return Object.assign(f,{kernelShape:r,pads:a,outputPadding:n,outputShape:s,dilations:u,strides:d}),f},Df=e=>{let t=oo(e),r=e.format,i=["NOTSET","VALID","SAME_UPPER","SAME_LOWER"][typeof e.autoPad>"u"?0:e.autoPad],a=e.dilations,s=e.group??1,n=e.kernelShape,o=e.pads,u=e.strides,d=e.wIsConst(),f=e.outputPadding,c=e.outputShape;return{autoPad:i,format:r,dilations:a,group:s,kernelShape:n,outputPadding:f,outputShape:c,pads:o,strides:u,wIsConst:d,...t,cacheKey:`${e.format};${t.activation};`}},Bf=(e,t)=>{if(!e||e.length!==2&&e.length!==3)throw new Error("Conv requires 2 or 3 inputs");if(e[0].dims.length!==4&&e[0].dims.length!==3)throw new Error("currently only support 2-dimensional conv");if(e[0].dims.length!==e[1].dims.length)throw new Error("filter does not have same dimension as input");let r=e[0].dims[t.format==="NHWC"?e[0].dims.length-1:1],i=e[1].dims[0];if(r!==i)throw new Error("FILTER_IN_CHANNEL should be equal to DATA_CHANNEL");let a=e[1].dims[1]*t.group;if(e.length===3&&(e[2].dims.length!==1||e[2].dims[0]!==a))throw new Error("invalid bias");let s=e[0].dims.length-2;if(t.dilations.reduce((n,o)=>n+o,0)>0&&t.dilations.length!==s)throw new Error(`dilations should be ${s}D`);if(t.strides.reduce((n,o)=>n+o,0)>0&&t.strides.length!==s)throw new Error(`strides should be ${s}D`);if(t.pads.reduce((n,o)=>n+o,0)>0&&t.pads.length!==s*2)throw new Error(`pads should be ${s*2}D`);if(t.outputPadding.length!==s&&t.outputPadding.length!==0)throw new Error(`output_padding should be ${s}D`);if(t.kernelShape.reduce((n,o)=>n+o,0)>0&&t.kernelShape.length!==0&&t.kernelShape.length!==e[1].dims.length-2)throw new Error("invalid kernel shape");if(t.outputShape.length!==0&&t.outputShape.length!==e[0].dims.length-2)throw new Error("invalid output shape")},$o=(e,t,r,i)=>{let a=e.kernelCustomData.wT??e.compute(zt(t[1],[2,3,0,1]),{inputs:[1],outputs:[r.wIsConst?-2:-1]})[0];r.wIsConst&&!e.kernelCustomData.wT&&(e.kernelCustomData.wT=a);let s=[t[0],a];t.length===3&&s.push(t[2]),e.compute(Of(s,r,i),{inputs:s})},Nf=(e,t)=>{let r=t.format==="NHWC",i=[e.inputs[0].reshape(r?[e.inputs[0].dims[0],1,e.inputs[0].dims[1],e.inputs[0].dims[2]]:[e.inputs[0].dims[0],e.inputs[0].dims[1],1,e.inputs[0].dims[2]]),e.inputs[1].reshape([e.inputs[1].dims[0],e.inputs[1].dims[1],1,e.inputs[1].dims[2]])];e.inputs.length===3&&i.push(e.inputs[2]);let a=t.kernelShape;(a.length===0||a[0]===0)&&(a=[e.inputs[1].dims[2]]);let s=t.dilations;(s.length===0||s[0]===0)&&(s=[1]);let n=t.strides;(n.length===0||n[0]===0)&&(n=[1]);let o=t.pads;o.length===0&&(o=[0,0]),o=[0,o[0],0,o[1]],n=[1].concat(n),s=[1].concat(s),a=[1].concat(a);let u=t.outputPadding;u=[0].concat(u);let d=_o({...t,pads:o,strides:n,dilations:s,kernelShape:a,outputPadding:u},i);$o(e,i,d,f=>r?[f[0],f[2],f[3]]:[f[0],f[1],f[3]])},Pf=(e,t)=>{if(Bf(e.inputs,t),e.inputs[0].dims.length===3)Nf(e,t);else{let r=_o(t,e.inputs);$o(e,e.inputs,r)}}}),Uf,Lf,Gf,mb=te(()=>{"use strict";be(),$e(),it(),xe(),Uf=(e,t,r,i)=>{let a=V.size(t),s=t.length,n=H("input",e,s),o=fe("output",e,s),u=r.dataType===6?r.getInt32Array()[0]:Number(r.getBigInt64Array()[0]),d=V.normalizeAxis(u,s),f=c=>{let h=` i32(${n.indicesGet("inputIndices","uniforms.axis")}) `,y=me("uniforms.input_shape","uniforms.axis",s),g=i.reverse?h+(i.exclusive?" + 1":""):"0",v=i.reverse?y:h+(i.exclusive?"":" + 1");return`
                ${c.registerUniform("outputSize","u32").registerUniform("axis","u32").declareVariables(n,o)}
                ${c.mainStart()}
                  ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
                  var inputIndices = ${o.offsetToIndices("global_idx")};
                  var sum = ${o.type.value}(0);
                  let first : i32 = ${g};
                  let last : i32 = ${v};
                  for (var i : i32 = first; i < last; i++) {
                    ${n.indicesSet("inputIndices","uniforms.axis","u32(i)")};
                    sum = sum + ${n.getByIndices("inputIndices")};
                  }
                  ${o.setByOffset("global_idx","sum")};
                }`};return{name:"CumSum",shaderCache:{hint:i.cacheKey,inputDependencies:["rank"]},getRunData:()=>({outputs:[{dims:t,dataType:e}],dispatchGroup:{x:Math.ceil(a/64)},programUniforms:[{type:12,data:a},{type:12,data:d},...ye(t,t)]}),getShaderSource:f}},Lf=(e,t)=>{let r=e.inputs[0].dims,i=e.inputs[0].dataType,a=e.inputs[1];e.compute(Uf(i,r,a,t),{inputs:[0]})},Gf=e=>{let t=e.exclusive===1,r=e.reverse===1;return Ge({exclusive:t,reverse:r})}}),qf,Wf,Vf,Ff,Hf,gb=te(()=>{"use strict";be(),$e(),it(),xe(),qf=e=>{if(!e||e.length!==1)throw new Error("DepthToSpace requires 1 input.");if(e[0].dims.length!==4)throw new Error("DepthToSpace requires 4D input.")},Wf=(e,t,r,i)=>{let a=[];a.push(`fn perm(i: ${i.type.indices}) -> ${r.type.indices} {
    var a: ${r.type.indices};`);for(let s=0;s<t;++s)a.push(r.indicesSet("a",e[s],`i[${s}]`));return a.push("return a;}"),a.join(`
`)},Vf=(e,t)=>{let r,i,a,s,n,o,u=t.format==="NHWC",d=t.blocksize,f=t.mode==="DCR";u?([r,i,a,s]=e.dims,n=f?[r,i,a,d,d,s/d**2]:[r,i,a,s/d**2,d,d],o=f?[0,1,3,2,4,5]:[0,1,4,2,5,3]):([r,i,a,s]=[e.dims[0],e.dims[2],e.dims[3],e.dims[1]],n=f?[r,d,d,s/d**2,i,a]:[r,s/d**2,d,d,i,a],o=f?[0,3,4,1,5,2]:[0,1,4,2,5,3]);let c=e.reshape(n),h=c.dims.length,y=e.dataType,g=H("a",y,h),v=fe("output",y,h),A=$=>`
  ${$.registerUniform("output_size","u32").declareVariables(g,v)}

  ${Wf(o,h,g,v)}

  ${$.mainStart()}
    ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let indices = ${v.offsetToIndices("global_idx")};
    let aIndices = perm(indices);

    ${v.setByOffset("global_idx",g.getByIndices("aIndices"))}
  }`;return{name:"DepthToSpace",shaderCache:{hint:`${e.dims};${t.blocksize};${t.mode}`,inputDependencies:["rank"]},getRunData:$=>{let _=u?[r,i*d,a*d,s/d**2]:[r,s/d**2,i*d,a*d],E=V.size(_),C=c.dims,M=V.sortBasedOnPerm(C,o);return{outputs:[{dims:_,dataType:$[0].dataType}],dispatchGroup:{x:Math.ceil(E/64)},programUniforms:[{type:12,data:E},...ye(C,M)]}},getShaderSource:A}},Ff=(e,t)=>{qf(e.inputs),e.compute(Vf(e.inputs[0],t))},Hf=e=>Ge({blocksize:e.blocksize,mode:e.mode,format:e.format})}),vr,gi,mn,xo,zr,jf,Kf,Zf,To,So,ko,Yf,Qf,Ao,Xf,Jf,eh,yb=te(()=>{"use strict";be(),$e(),it(),xe(),vr=256,gi=512,mn=2*Math.PI,xo=e=>{let t=[],r=e;for(let i of[4,2,3,5])for(;r%i===0;)t.push(i),r/=i;return r===1?t:void 0},zr=e=>{let t=e.toPrecision(9);return/[.eE]/.test(t)?t:`${t}.0`},jf=(e,t,r,i,a)=>{let s=r/e,n=gi-i,o=d=>`smem[${n}u + base + ${d*t}u]`,u=`  for (var t = local_idx; t < ${s}u; t += ${vr}u) {
`;u+=`    let twiddleIndex = t % ${t}u;
    let angleUnit = f32(twiddleIndex);
`,u+=`    var leg: array<vec2<f32>, 5>;
`;for(let d=0;d<e;d++){let f=`${i}u + t + ${d*s}u`;if(d===0)u+=`    leg[0] = smem[${f}];
`;else{let c=a*mn*d/(e*t);u+=`    { let a = ${zr(c)} * angleUnit; leg[${d}] = cmul(smem[${f}], vec2<f32>(cos(a), sin(a))); }
`}}if(u+=`    let base = (t / ${t}u) * ${t*e}u + twiddleIndex;
`,e===2)u+=`    ${o(0)} = leg[0] + leg[1];
    ${o(1)} = leg[0] - leg[1];
`;else if(e===4){let d=a<0?"vec2<f32>(oddDiff.y, -oddDiff.x)":"vec2<f32>(-oddDiff.y, oddDiff.x)";u+=`    let evenSum = leg[0] + leg[2]; let evenDiff = leg[0] - leg[2];
`,u+=`    let oddSum = leg[1] + leg[3]; let oddDiff = leg[1] - leg[3];
`,u+=`    let oddRot = ${d};
`,u+=`    ${o(0)} = evenSum + oddSum;
    ${o(1)} = evenDiff + oddRot;
`,u+=`    ${o(2)} = evenSum - oddSum;
    ${o(3)} = evenDiff - oddRot;
`}else for(let d=0;d<e;d++){let f=["leg[0]"];for(let c=1;c<e;c++){let h=a*mn*(c*d)/e,y=zr(Math.cos(h)),g=zr(Math.sin(h));f.push(`vec2<f32>(leg[${c}].x*${y} - leg[${c}].y*${g}, leg[${c}].x*${g} + leg[${c}].y*${y})`)}u+=`    ${o(d)} = ${f.join(" + ")};
`}return`${u}  }
  workgroupBarrier();
`},Kf=(e,t,r)=>{let i="",a=1,s=0;for(let n of e)i+=jf(n,a,t,s,r),a*=n,s=gi-s;return{code:i,resultOffset:s}},Zf=(e,t,r,i,a)=>{let s=e.dims,n=s.length,o=s[n-1],u=s[t],d=r&&i?(u-1)*2:u;a!==void 0&&(d=a);let f=r&&i?1:2,c=i&&!r?Math.floor(d/2)+1:d,h=s.slice();h[t]=c,h[n-1]=f;let y=1;for(let v=t+1;v<n-1;v++)y*=s[v];let g=V.size(s)/o/u;return{dataType:e.dataType,outputDims:h,length:d,signalLength:u,inner:y,batch:g,inputComponents:o,outputComponents:f,outputLength:c,inverse:r,onesided:i}},To=(e,t)=>[t,e.length,e.inputComponents,e.outputComponents,e.inverse,e.onesided].join(";"),So=e=>[{type:12,data:e.batch},{type:12,data:e.signalLength},{type:12,data:e.inner},{type:12,data:e.outputLength}],ko=(e,t,r)=>e.registerUniform("batch","u32").registerUniform("signalLength","u32").registerUniform("inner","u32").registerUniform("outputLength","u32").declareVariables(t,r),Yf=e=>{let{dataType:t,length:r,inputComponents:i,outputComponents:a,inverse:s,onesided:n}=e,o=ft(t),u=s?1:-1,d=s?1/r:1,f=xo(r),c=h=>{let y=H("x",t,[1]),g=fe("y",t,[1]),v=M=>{let T=`inBase + (${M}) * uniforms.inner * ${i}u`,I=`f32(${y.getByOffset(T)})`,x=i===2?`f32(${y.getByOffset(`${T} + 1u`)})`:"0.0";return`vec2<f32>(${I}, ${x})`},A;if(s&&n){let M=Math.floor(r/2)+1,T=r%2===0?`select(provided, provided - 1u, provided == ${M}u)`:"provided";A=`
    let provided = min(uniforms.signalLength, ${M}u);
    for (var i = local_idx; i < ${r}u; i += ${vr}u) {
      if (i < provided) { smem[i] = ${v("i")}; } else { smem[i] = vec2<f32>(0.0); }
    }
    workgroupBarrier();
    for (var k = local_idx + 1u; k < ${T}; k += ${vr}u) {
      let h = smem[k];
      smem[${r}u - k] = vec2<f32>(h.x, -h.y);
    }
    workgroupBarrier();`}else A=`
    let loadCount = min(uniforms.signalLength, ${r}u);
    for (var i = local_idx; i < ${r}u; i += ${vr}u) {
      if (i < loadCount) { smem[i] = ${v("i")}; } else { smem[i] = vec2<f32>(0.0); }
    }
    workgroupBarrier();`;let{code:$,resultOffset:_}=Kf(f,r,u),E=d===1?`smem[${_}u + i]`:`smem[${_}u + i] * ${zr(d)}`,C=a===2?g.setByOffset("off + 1u",`${o}(v.y)`):"";return`
  ${ko(h,y,g)}
  var<workgroup> smem: array<vec2<f32>, ${2*gi}>;
  fn cmul(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> {
    return vec2<f32>(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
  }
  ${h.mainStart(vr)}
    let row = workgroup_index;
    if (row >= uniforms.batch) { return; }
    let outer = row / uniforms.inner;
    let within = row % uniforms.inner;
    let inBase = (outer * uniforms.signalLength * uniforms.inner + within) * ${i}u;
    let outBase = (outer * uniforms.outputLength * uniforms.inner + within) * ${a}u;
    ${A}
${$}    for (var i = local_idx; i < uniforms.outputLength; i += ${vr}u) {
      let v = ${E};
      let off = outBase + i * uniforms.inner * ${a}u;
      ${g.setByOffset("off",`${o}(v.x)`)}
      ${C}
    }
  }`};return{name:"DFT",shaderCache:{hint:To(e,"fft"),inputDependencies:["type"]},getShaderSource:c,getRunData:()=>({outputs:[{dims:e.outputDims,dataType:t}],programUniforms:So(e),dispatchGroup:{x:e.batch}})}},Qf=e=>{let{dataType:t,length:r,inputComponents:i,outputComponents:a,inverse:s,onesided:n}=e,o=ft(t),u=s?1:-1,d=s?1/r:1,f=c=>{let h=H("x",t,[1]),y=fe("y",t,[1]),g=E=>{let C=`inBase + (${E}) * uniforms.inner * ${i}u`,M=`f32(${h.getByOffset(C)})`,T=i===2?`f32(${h.getByOffset(`${C} + 1u`)})`:"0.0";return`vec2<f32>(${M}, ${T})`},v=s&&n?`fn spectrum(inBase: u32, k: u32) -> vec2<f32> {
    let provided = min(uniforms.signalLength, ${Math.floor(r/2)+1}u);
    if (k < provided) { return ${g("k")}; }
    let m = ${r}u - k;
    if (m < provided) {
      let h = ${g("m")};
      return vec2<f32>(h.x, -h.y);
    }
    return vec2<f32>(0.0, 0.0);
  }`:`fn spectrum(inBase: u32, n: u32) -> vec2<f32> {
    if (n < uniforms.signalLength) { return ${g("n")}; }
    return vec2<f32>(0.0, 0.0);
  }`,A=`
      let angle = ${zr(u*mn)} * f32(knMod) / ${zr(r)};
      acc += cmul(spectrum(inBase, n), vec2<f32>(cos(angle), sin(angle)));
      knMod += k;
      if (knMod >= ${r}u) { knMod -= ${r}u; }`,$=a===2?y.setByOffset("off + 1u",`${o}(v.y)`):"",_=d===1?"acc":`acc * ${zr(d)}`;return`
  ${ko(c,h,y)}
  fn cmul(a: vec2<f32>, b: vec2<f32>) -> vec2<f32> {
    return vec2<f32>(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
  }
  ${v}
  ${c.mainStart(vr)}
    let row = workgroup_index;
    if (row >= uniforms.batch) { return; }
    let outer = row / uniforms.inner;
    let within = row % uniforms.inner;
    let inBase = (outer * uniforms.signalLength * uniforms.inner + within) * ${i}u;
    let outBase = (outer * uniforms.outputLength * uniforms.inner + within) * ${a}u;
    for (var k = local_idx; k < uniforms.outputLength; k += ${vr}u) {
      var acc = vec2<f32>(0.0, 0.0);
      var knMod = 0u;
      for (var n = 0u; n < ${r}u; n++) {${A}
      }
      let v = ${_};
      let off = outBase + k * uniforms.inner * ${a}u;
      ${y.setByOffset("off",`${o}(v.x)`)}
      ${$}
    }
  }`};return{name:"DFT",shaderCache:{hint:To(e,"direct"),inputDependencies:["type"]},getShaderSource:f,getRunData:()=>({outputs:[{dims:e.outputDims,dataType:t}],programUniforms:So(e),dispatchGroup:{x:e.batch}})}},Ao=e=>{if(!e||e.dataType===0)return;if(V.size(e.dims)!==1)throw new Error("DFT optional scalar inputs must have exactly 1 element.");if(e.dataType===6)return e.getInt32Array()[0];let t=Number(e.getBigInt64Array()[0]);if(!Number.isSafeInteger(t))throw new Error("DFT optional scalar inputs are out of JavaScript safe integer range.");return t},Xf=e=>{if(!e||e.length<1)throw new Error("DFT requires at least 1 input.");let t=e[0].dims;if(t.length<2)throw new Error("DFT input must have at least 2 dimensions.");let r=t[t.length-1];if(r!==1&&r!==2)throw new Error("DFT input's innermost dimension must be 1 (real) or 2 (complex).")},Jf=(e,t)=>{Xf(e.inputs);let r=e.inputs[0],i=r.dims.length,a=t.inverse!==0,s=t.onesided!==0,n=Ao(e.inputs[1]);if(n!==void 0&&n<=0)throw new Error("dft_length must be greater than zero.");let o=V.normalizeAxis(Ao(e.inputs[2])??t.axis,i);if(o===i-1)throw new Error("DFT axis must refer to a signal dimension, not the innermost (real/imaginary) dimension.");if(a&&s&&r.dims[i-1]!==2)throw new Error("Inverse one-sided DFT (IRFFT) requires complex-valued input (innermost dimension 2).");let u=Zf(r,o,a,s,n);if(u.length<=0)throw new Error(`Invalid DFT length: ${u.length}`);let d=u.length<=gi&&xo(u.length)!==void 0?Yf(u):Qf(u);e.compute(d,{inputs:[0]})},eh=e=>Ge({axis:e.axis??1,inverse:e.inverse??0,onesided:e.onesided??0})}),gn,yi,Eo,th,rh,ah,ih,Co,nh,sh,oh,wb=te(()=>{"use strict";be(),$e(),it(),xe(),gn="[a-zA-Z]|\\.\\.\\.",yi="("+gn+")+",Eo="^"+yi+"$",th="("+yi+",)*"+yi,rh="^"+th+"$",ah=class{constructor(e=-1){this.symbolToIndices=new Map,this.inputIndex=e}addSymbol(e,t){let r=this.symbolToIndices.get(e);r===void 0?r=[t]:r.push(t),this.symbolToIndices.set(e,r)}},ih=class{constructor(e,t){var a;this.equation=t,this.hasEllipsis=!1,this.symbolToInfo=new Map,this.lhs=new Array,this.outputDims=[];let[r,i]=t.includes("->")?t.split("->",2):[t,""];if(!r.match(RegExp(rh)))throw new Error("Invalid LHS term");if(r.split(",").forEach((s,n)=>{let o=e[n].dims.slice();if(!s.match(RegExp(Eo)))throw new Error("Invalid LHS term");let u=this.processTerm(s,!0,o,n);this.lhs.push(u)}),i==="")i+=[...this.symbolToInfo.entries()].filter(([s,n])=>n.count===1||s==="...").map(([s])=>s).join("");else if(!i.match(RegExp(yi)))throw new Error("Invalid RHS");(a=i.match(RegExp(gn,"g")))==null||a.forEach(s=>{if(s==="...")this.outputDims=this.outputDims.concat(this.ellipsisDims);else{let n=this.symbolToInfo.get(s);if(n===void 0)throw new Error("Invalid RHS symbol");this.outputDims.push(n.dimValue)}}),this.rhs=this.processTerm(i,!1,this.outputDims)}addSymbol(e,t,r){let i=this.symbolToInfo.get(e);if(i!==void 0){if(i.dimValue!==t&&i.count!==1)throw new Error("Dimension mismatch");i.count++,i.inputIndices.push(r)}else i={count:1,dimValue:t,inputIndices:[r]};this.symbolToInfo.set(e,i)}processTerm(e,t,r,i=-1){let a=r.length,s=!1,n=[],o=0;if(!e.match(RegExp(Eo))&&!t&&e!=="")throw new Error("Invalid LHS term");let u=e.match(RegExp(gn,"g")),d=new ah(i);return u==null||u.forEach((f,c)=>{if(f==="..."){if(s)throw new Error("Only one ellipsis is allowed per input term");s=!0;let h=a-u.length+1;if(h<0)throw new Error("Ellipsis out of bounds");if(n=r.slice(o,o+h),this.hasEllipsis){if(this.ellipsisDims.length!==n.length||this.ellipsisDims.toString()!==n.toString())throw new Error("Ellipsis dimensions mismatch")}else if(t)this.hasEllipsis=!0,this.ellipsisDims=n;else throw new Error("Ellipsis must be specified in the LHS");for(let y=0;y<n.length;y++){let g=String.fromCharCode(48+y);d.addSymbol(g,c+y),this.addSymbol(g,r[o++],i)}}else d.addSymbol(f,c+(this.hasEllipsis?this.ellipsisDims.length-1:0)),this.addSymbol(f,r[o++],i)}),d}},Co=e=>e+"_max",nh=(e,t,r,i)=>{let a=e.map(d=>d.length).map((d,f)=>H(`input${f}`,t,d)),s=V.size(i),n=fe("output",t,i.length),o=[...r.symbolToInfo.keys()].filter(d=>!r.rhs.symbolToIndices.has(d)),u=d=>{let f=[],c="var prod = 1.0;",h="var sum = 0.0;",y="sum += prod;",g=[],v=[],A=[],$=[],_=r.symbolToInfo.size===r.rhs.symbolToIndices.size;r.symbolToInfo.forEach((C,M)=>{var T;if(r.rhs.symbolToIndices.has(M)){let I=(T=r.rhs.symbolToIndices.get(M))==null?void 0:T[0];I!==void 0&&r.lhs.forEach((x,P)=>{if(C.inputIndices.includes(P)){let q=x.symbolToIndices.get(M);if(q===void 0)throw new Error("Invalid symbol error");q.forEach(L=>{f.push(`${a[P].indicesSet(`input${P}Indices`,L,n.indicesGet("outputIndices",I))}`)})}})}else r.lhs.forEach((I,x)=>{if(C.inputIndices.includes(x)){let P=I.symbolToIndices.get(M);if(P===void 0)throw new Error("Invalid symbol error");P.forEach(q=>{g.push(`${a[x].indicesSet(`input${x}Indices`,q,`${M}`)}`)}),$.push(`prod *= ${a[x].getByIndices(`input${x}Indices`)};`)}}),v.push(`for(var ${M}: u32 = 0; ${M} < uniforms.${Co(M)}; ${M}++) {`),A.push("}")});let E=_?[...f,`let sum = ${a.map((C,M)=>C.getByIndices(`input${M}Indices`)).join(" * ")};`]:[...f,h,...v,...g,c,...$,y,...A];return`
            ${d.registerUniforms(o.map(C=>({name:`${Co(C)}`,type:"u32"}))).registerUniform("outputSize","u32").declareVariables(...a,n)}

            ${d.mainStart()}
            ${d.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
            var outputIndices = ${n.offsetToIndices("global_idx")};
            ${a.map((C,M)=>`var input${M}Indices: ${a[M].type.indices};`).join(`
`)}
            ${E.join(`
`)};
            ${n.setByOffset("global_idx","sum")};
          }`};return{name:"Einsum",shaderCache:{hint:r.equation,inputDependencies:e.map(()=>"rank")},getRunData:()=>{let d=o.filter(c=>r.symbolToInfo.has(c)).map(c=>{var h;return{type:12,data:((h=r.symbolToInfo.get(c))==null?void 0:h.dimValue)||0}});d.push({type:12,data:s});let f=e.map((c,h)=>[...ye(c)]).reduce((c,h)=>c.concat(h),d);return f.push(...ye(i)),{outputs:[{dims:i,dataType:t}],dispatchGroup:{x:Math.ceil(s/64)},programUniforms:f}},getShaderSource:u}},sh=(e,t)=>{let r=new ih(e.inputs,t.equation),i=r.outputDims,a=e.inputs.map((s,n)=>s.dims);e.compute(nh(a,e.inputs[0].dataType,r,i))},oh=e=>{let t=e.equation.replace(/\s+/g,"");return Ge({equation:t})}}),uh,Io,lh,dh,ch,bb=te(()=>{"use strict";be(),$e(),xe(),uh=e=>{if(!e||e.length!==2)throw new Error("Expand requires 2 input.");let t=e[0].dims,r=Array.from(e[1].getBigInt64Array(),Number),i=r.length<t.length?0:r.length-t.length,a=t.length<r.length?0:t.length-r.length;for(;i<r.length&&a<t.length;++i,++a)if(r[i]!==t[a]&&r[i]!==1&&t[a]!==1)throw new Error("Expand requires shape to be broadcastable to input")},Io=(e,t)=>{let r=e.length-t.length,i=[];for(let a=0;a<r;++a)i.push(e[a]);for(let a=0;a<t.length;++a)i.push(t[a]===1?e[a+r]:t[a]);return i},lh=(e,t)=>e.length>t.length?Io(e,t):Io(t,e),dh=e=>{let t=e[0].dims,r=Array.from(e[1].getBigInt64Array(),Number),i=lh(t,r),a=e[0].dataType,s=a===9||V.size(t)===1,n=a===9||t.length>0&&t[t.length-1]%4===0?4:1,o=s||i.length>0&&i[i.length-1]%4===0?4:1,u=Math.ceil(V.size(i)/o),d=c=>{let h=H("input",a,t.length,n),y=fe("output",a,i.length,o),g;if(a===9){let v=(A,$,_="")=>`
          let outputIndices${$} = ${y.offsetToIndices(`outputOffset + ${$}u`)};
          let offset${$} = ${h.broadcastedIndicesToOffset(`outputIndices${$}`,y)};
          let index${$} = offset${$} / 4u;
          let component${$} = offset${$} % 4u;
          ${A}[${$}] = ${_}(${h.getByOffset(`index${$}`)}[component${$}]);
        `;g=`
        let outputOffset = global_idx * ${o};
        var data = vec4<u32>(0);
        ${v("data",0,"u32")}
        ${v("data",1,"u32")}
        ${v("data",2,"u32")}
        ${v("data",3,"u32")}
        ${y.setByOffset("global_idx","data")}
      }`}else g=`
        let outputIndices = ${y.offsetToIndices(`global_idx * ${o}`)};
        let inputOffset = ${h.broadcastedIndicesToOffset("outputIndices",y)};
        let data = ${y.type.value}(${h.getByOffset(`inputOffset / ${n}`)});
        ${y.setByOffset("global_idx","data")}
      }`;return`
    ${c.registerUniform("vec_size","u32").declareVariables(h,y)}
    ${c.mainStart()}
    ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
    ${g}`},f=[{type:12,data:u},...ye(t,i)];return{name:"Expand",shaderCache:{hint:`${i.length};${n}${o}`,inputDependencies:["rank"]},getShaderSource:d,getRunData:()=>({outputs:[{dims:i,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(u/64)},programUniforms:f})}},ch=e=>{uh(e.inputs),e.compute(dh(e.inputs),{inputs:[0]})}}),ph,fh,vb=te(()=>{"use strict";be(),$e(),xe(),so(),ph=e=>{let t=e[0].dataType,r=V.size(e[0].dims),i=V.size(e[1].dims),a=i%4===0,s=n=>{let o=H("x",t,[1],4),u=H("bias",t,[1],4),d=fe("y",t,[1],4),f=[{name:"output_vec_size",type:"u32"},{name:"bias_size",type:"u32"}],c=y=>`
      let bias${y}_offset: u32 = (global_idx * 4 + ${y}) % uniforms.bias_size;
      let bias${y} = ${u.getByOffset(`bias${y}_offset / 4`)}[bias${y}_offset % 4];`,h=a?`
      let bias = ${u.getByOffset("global_idx % (uniforms.bias_size / 4)")};`:`${c(0)}${c(1)}${c(2)}${c(3)}
      let bias = ${o.type.value}(bias0, bias1, bias2, bias3);`;return`${n.registerUniforms(f).declareVariables(o,u,d)}

    ${io(ft(t))}

    ${n.mainStart(Aa)}
      ${n.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_vec_size")}

      let x = ${o.getByOffset("global_idx")};
      ${h}
      let x_in = x + bias;
      ${d.setByOffset("global_idx",no("x_in"))}
    }`};return{name:"FastGeluWithBias",shaderCache:{hint:`${a}`,inputDependencies:["type","type"]},getShaderSource:s,getRunData:n=>({outputs:[{dims:n[0].dims,dataType:n[0].dataType}],programUniforms:[{type:12,data:Math.ceil(r/4)},{type:12,data:i}],dispatchGroup:{x:Math.ceil(r/Aa/4)}})}},fh=e=>{e.inputs.length<2||V.size(e.inputs[1].dims)===0?Pp(e):e.compute(ph(e.inputs))}}),hh,mh,gh,yh,_b=te(()=>{"use strict";be(),$e(),it(),xe(),hh=e=>{if(!e||e.length!==2)throw new Error("Gather requires 2 inputs.")},mh=(e,t)=>{let r=e[0].dims,i=e[1].dims,a=r.length,s=V.normalizeAxis(t.axis,a),n=r.slice(0);n.splice(s,1,...i);let o=r[s],u=e[0].dataType===9?4:1,d=Math.ceil(V.size(n)/u),f=[{type:12,data:d},{type:6,data:o},{type:12,data:s},...ye(e[0].dims,e[1].dims,n)],c=h=>{let y=H("data",e[0].dataType,e[0].dims.length,u),g=H("inputIndices",e[1].dataType,e[1].dims.length),v=fe("output",e[0].dataType,n.length,u),A=_=>{let E=i.length,C=`var indicesIndices${_}  = ${g.type.indices}(0);`;for(let M=0;M<E;M++)C+=`${E>1?`indicesIndices${_}[${M}]`:`indicesIndices${_}`} = ${n.length>1?`outputIndices${_}[uniforms.axis + ${M}]`:`outputIndices${_}`};`;C+=`
          var idx${_} = ${g.getByIndices(`indicesIndices${_}`)};
          if (idx${_} < 0) {
            idx${_} = idx${_} + uniforms.axisDimLimit;
          }
          var dataIndices${_} : ${y.type.indices};
        `;for(let M=0,T=0;M<a;M++)M===s?(C+=`${a>1?`dataIndices${_}[${M}]`:`dataIndices${_}`} = u32(idx${_});`,T+=E):(C+=`${a>1?`dataIndices${_}[${M}]`:`dataIndices${_}`} = ${n.length>1?`outputIndices${_}[${T}]`:`outputIndices${_}`};`,T++);return C},$;if(e[0].dataType===9){let _=(E,C,M="")=>`
          let outputIndices${C} = ${v.offsetToIndices(`outputOffset + ${C}u`)};
          ${A(C)};
          let offset${C} = ${y.indicesToOffset(`dataIndices${C}`)};
          let index${C} = offset${C} / 4u;
          let component${C} = offset${C} % 4u;
          ${E}[${C}] = ${M}(${y.getByOffset(`index${C}`)}[component${C}]);
        `;$=`
        let outputOffset = global_idx * ${u};
        var value = vec4<u32>(0);
        ${_("value",0,"u32")}
        ${_("value",1,"u32")}
        ${_("value",2,"u32")}
        ${_("value",3,"u32")}
        ${v.setByOffset("global_idx","value")}
      `}else $=`
      let outputIndices = ${v.offsetToIndices("global_idx")};
      ${A("")};
      let value = ${y.getByIndices("dataIndices")};
      ${v.setByOffset("global_idx","value")};
      `;return`
      ${h.registerUniform("outputSize","u32").registerUniform("axisDimLimit","i32").registerUniform("axis","u32").declareVariables(y,g,v)}
      ${h.mainStart()}
        ${h.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
        ${$}
      }`};return{name:"Gather",shaderCache:{hint:t.cacheKey,inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:n,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(d/64)},programUniforms:f}),getShaderSource:c}},gh=e=>Ge({axis:e.axis}),yh=(e,t)=>{let r=e.inputs;hh(r),e.compute(mh(e.inputs,t))}}),wh,bh,vh,$b=te(()=>{"use strict";be(),$e(),xe(),wh=(e,t,r,i,a,s,n,o,u)=>{let d=[{type:12,data:s},{type:12,data:i},{type:12,data:a},{type:12,data:r},{type:12,data:n},{type:12,data:o},{type:12,data:u}],f=[s];d.push(...ye(t.dims,f));let c=h=>{let y=H("indices_data",t.dataType,t.dims.length),g=fe("input_slice_offsets_data",12,1,1),v=[y,g],A=[{name:"output_size",type:"u32"},{name:"batch_dims",type:"u32"},{name:"input_dims",type:"u32",length:a.length},{name:"sizes_from_slice_dims_data",type:"u32",length:r.length},{name:"num_slices_per_batch",type:"u32"},{name:"input_batch_stride",type:"u32"},{name:"num_slice_dims",type:"u32"}];return`
  ${h.registerUniforms(A).declareVariables(...v)}
  ${h.mainStart()}
    ${h.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let batch_idx = global_idx / uniforms.num_slices_per_batch;
    let base_offset = batch_idx * uniforms.input_batch_stride;

    let slice_indices_base_offset = global_idx * uniforms.num_slice_dims;
    var relative_slice_offset = 0;
    for (var dim_idx = 0u; dim_idx < uniforms.num_slice_dims; dim_idx ++) {
      var index = i32(indices_data[dim_idx + slice_indices_base_offset].x);
      let input_dim_idx = uniforms.batch_dims + dim_idx;
      if (index < 0) {
        ${a.length===1?"index += i32(uniforms.input_dims);":"index += i32(uniforms.input_dims[input_dim_idx]);"}
      }
      ${r.length===1?"relative_slice_offset += index * i32(uniforms.sizes_from_slice_dims_data);":"relative_slice_offset += index * i32(uniforms.sizes_from_slice_dims_data[dim_idx]);"}
    }

    input_slice_offsets_data[global_idx] =  base_offset + u32(relative_slice_offset);
  }`};return e.compute({name:"computeSliceOffsets",shaderCache:{hint:`${a.length}_${r.length}`,inputDependencies:["rank"]},getRunData:()=>({outputs:[{dims:f,dataType:e.inputs[1].dataType}],dispatchGroup:{x:Math.ceil(s/64)},programUniforms:d}),getShaderSource:c},{inputs:[t],outputs:[-1]})[0]},bh=(e,t)=>{let r=e.inputs,i=r[0].dims,a=r[0].dataType,s=r[1].dims,n=s[s.length-1],o=V.sizeToDimension(s,s.length-1),u=V.sizeFromDimension(i,t.batchDims+n),d=V.sizeToDimension(i,t.batchDims),f=V.sizeFromDimension(i,t.batchDims),c=o/d,h=new Array(n),y=u;for(let C=0;C<n;++C)h[n-1-C]=y,y*=i[t.batchDims+n-1-C];let g=wh(e,r[1],h,t.batchDims,i,o,c,f,n),v=t.batchDims+n;if(v>i.length)throw new Error("last dimension of indices must not be larger than rank of input tensor");let A=s.slice(0,-1).concat(i.slice(v)),$=V.size(A),_=[{type:12,data:$},{type:12,data:u},...ye(r[0].dims,g.dims,A)],E=C=>{let M=H("data",r[0].dataType,r[0].dims.length),T=H("slice_offsets",12,g.dims.length),I=fe("output",r[0].dataType,A.length);return`
          ${C.registerUniform("output_size","u32").registerUniform("slice_size","u32").declareVariables(M,T,I)}
            ${C.mainStart()}
            ${C.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          let slice_offset = slice_offsets[global_idx / uniforms.slice_size];
          output[global_idx] = data[u32(slice_offset) + global_idx % uniforms.slice_size];
        }`};e.compute({name:"GatherND",shaderCache:{hint:t.cacheKey,inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:A,dataType:a}],dispatchGroup:{x:Math.ceil($/64)},programUniforms:_}),getShaderSource:E},{inputs:[r[0],g]})},vh=e=>({batchDims:e.batch_dims,cacheKey:""})}),_h,$h,xh,Th,xb=te(()=>{"use strict";be(),$e(),it(),xe(),_h=(e,t)=>{if(e.length<3||e.length>4)throw new Error("GatherBlockQuantized requires 3 or 4 inputs.");let r=V.normalizeAxis(t.quantizeAxis,e[0].dims.length),i=t.blockSize,a=e[0],s=e[2],n=e.length===4?e[3]:void 0;if(s.dims.length!==a.dims.length||!a.dims.map((o,u)=>u===r?Math.ceil(o/i)===s.dims[u]:o===s.dims[u]).reduce((o,u)=>o&&u,!0))throw new Error("Scales must have the same rank as the input tensor and the dims should match except on gatherAxis.");if(n){if(n.dataType!==a.dataType)throw new Error("Zero point must have the same data type as the input tensor.");if(n.dims.length!==s.dims.length||!n.dims.map((o,u)=>o===s.dims[u]).reduce((o,u)=>o&&u,!0))throw new Error("Zero point must have the same rank as the input tensor and the dims should match except on quantizeAxis.")}},$h=(e,t)=>{let r=e[0].dims,i=e[1].dims,a=r.length,s=V.normalizeAxis(t.gatherAxis,a),n=V.normalizeAxis(t.quantizeAxis,a),o=r.slice(0);o.splice(s,1,...i);let u=V.size(o),d=e[2].dataType,f=e[0].dataType===22,c=[{type:12,data:u},{type:12,data:n},{type:12,data:s},{type:12,data:t.blockSize},...ye(...e.map((y,g)=>y.dims),o)],h=y=>{let g=H("data",e[0].dataType,e[0].dims.length),v=H("inputIndices",e[1].dataType,e[1].dims.length),A=H("scales",e[2].dataType,e[2].dims.length),$=e.length>3?H("zeroPoint",e[3].dataType,e[3].dims.length):void 0,_=fe("output",d,o.length),E=[g,v,A];$&&E.push($);let C=[{name:"output_size",type:"u32"},{name:"quantize_axis",type:"u32"},{name:"gather_axis",type:"u32"},{name:"block_size",type:"u32"}];return`
        ${y.registerUniforms(C).declareVariables(...E,_)}
        ${y.mainStart()}
        let output_indices = ${_.offsetToIndices("global_idx")};
        var indices_indices = ${v.type.indices}(0);
        ${i.length>1?`
          for (var i: u32 = 0; i < ${i.length}; i++) {
            let index = ${_.indicesGet("output_indices","uniforms.gather_axis + i")};
            ${v.indicesSet("indices_indices","i","index")};
          }`:`indices_indices = ${_.indicesGet("output_indices","uniforms.gather_axis")};`};
        var data_indices = ${g.type.indices}(0);
        for (var i: u32 = 0; i < uniforms.gather_axis; i++) {
          let index = ${_.indicesGet("output_indices","i")};
          ${g.indicesSet("data_indices","i","index")};
        }
        var index_from_indices = ${v.getByIndices("indices_indices")};
        if (index_from_indices < 0) {
          index_from_indices += ${r[s]};
        }
        ${g.indicesSet("data_indices","uniforms.gather_axis","u32(index_from_indices)")};
        for (var i = uniforms.gather_axis + 1; i < ${o.length}; i++) {
          let index = ${_.indicesGet("output_indices",`i + ${i.length} - 1`)};
          ${g.indicesSet("data_indices","i","index")};
        }
        let data_offset = ${g.indicesToOffset("data_indices")};
        let data_index = data_offset % 8;
        // Convert 4-bit packed data to 8-bit packed data.
        let packed_4bit_quantized_data = ${g.getByOffset("data_offset / 8")};
        let packed_8bit_quantized_data = (packed_4bit_quantized_data >> (4 * (data_index % 2))) & 0x0f0f0f0f;
        let quantized_data_vec = ${f?"unpack4xI8":"unpack4xU8"}(u32(packed_8bit_quantized_data));
        let quantized_data = quantized_data_vec[data_index / 2];
        var scale_indices = data_indices;
        let quantize_axis_index = ${A.indicesGet("data_indices","uniforms.quantize_axis")} / uniforms.block_size;
        ${A.indicesSet("scale_indices","uniforms.quantize_axis","quantize_axis_index")};
        var scale = ${A.getByIndices("scale_indices")};
        ${$?`
              let zero_point_indices = scale_indices;
              let zero_point_offset = ${$.indicesToOffset("zero_point_indices")};
              let zero_point_index = zero_point_offset % 8;
              let packed_4bit_zero_points = ${$.getByOffset("zero_point_offset / 8")};
              let packed_8bit_zero_points = (packed_4bit_zero_points >> (4 * (zero_point_index % 2))) & 0x0f0f0f0f;
              let zero_point_vec = ${f?"unpack4xI8":"unpack4xU8"}(u32(packed_8bit_zero_points));
              let zero_point = zero_point_vec[zero_point_index / 2];`:"var zero_point = 0"};
        let dequantized_data = ${ft(d)}(quantized_data - zero_point) * scale;
        ${_.setByOffset("global_idx","dequantized_data")};
    }`};return{name:"GatherBlockQuantized",shaderCache:{hint:`${t.cacheKey};${e.filter((y,g)=>g!==1).map(y=>y.dims.join("_")).join(";")}`,inputDependencies:Array.from({length:e.length},(y,g)=>"rank")},getRunData:()=>({outputs:[{dims:o,dataType:d}],dispatchGroup:{x:Math.ceil(u/64)},programUniforms:c}),getShaderSource:h}},xh=(e,t)=>{let r=e.inputs;_h(r,t),e.compute($h(e.inputs,t))},Th=e=>Ge({blockSize:e.blockSize,gatherAxis:e.gatherAxis,quantizeAxis:e.quantizeAxis})}),Sh,kh,Ah,Eh,Tb=te(()=>{"use strict";be(),$e(),it(),xe(),Sh=e=>{if(!e||e.length!==2)throw new Error("GatherElements requires 2 inputs.");if(e[0].dims.length<1)throw new Error("GatherElements requires that the data input be rank >= 1.");if(e[0].dims.length!==e[1].dims.length)throw new Error(`GatherElements requires that the data input and
                     indices input tensors be of same rank.`)},kh=(e,t)=>{let r=e[0].dims,i=e[0].dataType,a=r.length,s=e[1].dims,n=e[1].dataType,o=V.normalizeAxis(t.axis,a),u=r[o],d=s.slice(0),f=V.size(d),c=H("input",i,a),h=H("indicesInput",n,s.length),y=fe("output",i,d.length),g=[{type:12,data:f},{type:6,data:u},{type:12,data:o}];return g.push(...ye(r,s,d)),{name:"GatherElements",shaderCache:{inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:d,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(f/64)},programUniforms:g}),getShaderSource:v=>`
      ${v.registerUniform("outputSize","u32").registerUniform("axisDimLimit","i32").registerUniform("axis","u32").declareVariables(c,h,y)}
      ${v.mainStart()}
      ${v.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

      let outputIndices = ${y.offsetToIndices("global_idx")};

      var idx = ${h.getByOffset("global_idx")};
      if (idx < 0) {
        idx = idx + uniforms.axisDimLimit;
      }
      var inputIndices = ${c.type.indices}(outputIndices);
      ${c.indicesSet("inputIndices","uniforms.axis","u32(idx)")};
      let value = ${c.getByIndices("inputIndices")};

      ${y.setByOffset("global_idx","value")};
  }`}},Ah=e=>Ge({axis:e.axis}),Eh=(e,t)=>{let r=e.inputs;Sh(r),e.compute(kh(e.inputs,t))}}),Ch,Ih,Oh,zh,Sb=te(()=>{"use strict";be(),$e(),xe(),Ch=e=>{if(!e)throw new Error("Input is missing");if(e.length<2||e.length>3)throw new Error("Invaid input number.");if(e.length===3&&e[2].dims.length>2)throw new Error("Invalid input shape of C");if(e[0].dataType!==e[1].dataType||e.length===3&&e[0].dataType!==e[2].dataType)throw new Error("Input types are mismatched")},Ih=(e,t)=>{let r=e[0].dims.slice(),i=e[1].dims.slice(),[a,s,n]=Id.getShapeOfGemmResult(r,t.transA,i,t.transB,e.length===3?e[2].dims:void 0),o=[a,s];if(!o)throw new Error("Can't use gemm on the given tensors");let u=16,d=Math.ceil(s/u),f=Math.ceil(a/u),c=!0,h=V.size(o),y=[{type:12,data:c?d:h},{type:12,data:a},{type:12,data:s},{type:12,data:n},{type:1,data:t.alpha},{type:1,data:t.beta}],g=["type","type"];e.length===3&&(y.push(...ye(e[2].dims)),g.push("rank")),y.push(...ye(o));let v=$=>{let _="";t.transA&&t.transB?_="value += a[k * uniforms.M + m] * b[n * uniforms.K + k];":t.transA&&!t.transB?_="value += a[k * uniforms.M + m] * b[k * uniforms.N + n];":!t.transA&&t.transB?_="value += a[m * uniforms.K + k] * b[n * uniforms.K + k];":!t.transA&&!t.transB&&(_="value += a[m * uniforms.K + k] * b[k * uniforms.N + n];");let E=t.alpha===1?"":"value *= uniforms.alpha;",C=H("a",e[0].dataType,e[0].dims),M=H("b",e[1].dataType,e[1].dims),T=C.type.value,I=null,x=[C,M];e.length===3&&(I=H("c",e[2].dataType,e[2].dims.length),x.push(I));let P=fe("output",e[0].dataType,o.length);x.push(P);let q=[{name:"output_size",type:"u32"},{name:"M",type:"u32"},{name:"N",type:"u32"},{name:"K",type:"u32"},{name:"alpha",type:"f32"},{name:"beta",type:"f32"}];return`
  ${$.registerUniforms(q).declareVariables(...x)}

  ${$.mainStart()}
    ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

    let m = global_idx / uniforms.N;
    let n = global_idx % uniforms.N;

    var value = ${T}(0);
    for (var k: u32 = 0u; k < uniforms.K; k++) {
      ${_}
    }

    ${E}
    ${I!=null?`let cOffset = ${I.broadcastedIndicesToOffset("vec2(m, n)",P)}; value += ${T}(uniforms.beta) * ${I.getByOffset("cOffset")};`:""}
    output[global_idx] = value;
  }`},A=$=>{let _=H("a",e[0].dataType,e[0].dims),E=H("b",e[1].dataType,e[1].dims),C=null,M=[_,E];e.length===3&&(C=H("c",e[2].dataType,e[2].dims.length),M.push(C));let T=fe("output",e[0].dataType,o.length);M.push(T);let I=[{name:"num_tile_n",type:"u32"},{name:"M",type:"u32"},{name:"N",type:"u32"},{name:"K",type:"u32"},{name:"alpha",type:"f32"},{name:"beta",type:"f32"}],x="",P="";t.transA&&t.transB?(P=`
      var col = tile_row_start + local_id.x;
      var row = k_start + local_id.y;
      if (col < uniforms.M && row < uniforms.K) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.M + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${_.type.value}(0);
      }

      col = k_start + local_id.x;
      row = tile_col_start + local_id.y;
      if (col < uniforms.K && row < uniforms.N) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.K + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${E.type.value}(0);
      }
      `,x="value += tile_a[k][local_id.y] * tile_b[local_id.x][k];"):t.transA&&!t.transB?(P=`
      var col = tile_row_start + local_id.x;
      var row = k_start + local_id.y;
      if (col < uniforms.M && row < uniforms.K) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.M + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${_.type.value}(0);
      }

      col = tile_col_start + local_id.x;
      row = k_start + local_id.y;
      if (col < uniforms.N && row < uniforms.K) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.N + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${E.type.value}(0);
      }
      `,x="value += tile_a[k][local_id.y] * tile_b[k][local_id.x];"):!t.transA&&t.transB?(P=`
      var col = k_start + local_id.x;
      var row = tile_row_start + local_id.y;
      if (col < uniforms.K && row < uniforms.M) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.K + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${_.type.value}(0);
      }

      col = k_start + local_id.x;
      row = tile_col_start + local_id.y;
      if (col < uniforms.K && row < uniforms.N) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.K + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${E.type.value}(0);
      }
      `,x="value += tile_a[local_id.y][k] * tile_b[local_id.x][k];"):!t.transA&&!t.transB&&(P=`
      var col = k_start + local_id.x;
      var row = tile_row_start + local_id.y;
      if (col < uniforms.K && row < uniforms.M) {
        tile_a[local_id.y][local_id.x] = a[row * uniforms.K + col];
      } else {
        tile_a[local_id.y][local_id.x] = ${_.type.value}(0);
      }

      col = tile_col_start + local_id.x;
      row = k_start + local_id.y;
      if (col < uniforms.N && row < uniforms.K) {
        tile_b[local_id.y][local_id.x] = b[row * uniforms.N + col];
      } else {
        tile_b[local_id.y][local_id.x] = ${E.type.value}(0);
      }
      `,x="value += tile_a[local_id.y][k] * tile_b[k][local_id.x];");let q=t.alpha===1?"":"value *= uniforms.alpha;";return`
  ${$.registerUniforms(I).declareVariables(...M)}
  var<workgroup> tile_a: array<array<${_.type.storage}, ${u}>, ${u}>;
  var<workgroup> tile_b: array<array<${E.type.storage}, ${u}>, ${u}>;
  ${$.mainStart([u,u,1])}
    let tile_col_start = (workgroup_index % uniforms.num_tile_n) * ${u};
    let tile_row_start = (workgroup_index / uniforms.num_tile_n) * ${u};
    let num_tiles = (uniforms.K - 1) / ${u} + 1;
    var k_start = 0u;
    var value = ${T.type.value}(0);
    for (var t: u32 = 0u; t < num_tiles; t++) {
      ${P}
      k_start = k_start + ${u};
      workgroupBarrier();

      for (var k: u32 = 0u; k < ${u}; k++) {
        ${x}
      }
      workgroupBarrier();
    }

    ${q}
    let m = tile_row_start + local_id.y;
    let n = tile_col_start + local_id.x;
    ${C!=null?`let cOffset = ${C.broadcastedIndicesToOffset("vec2(m, n)",T)}; value += ${T.type.value}(uniforms.beta) * ${C.getByOffset("cOffset")};`:""}
    if (m < uniforms.M && n < uniforms.N) {
      output[m * uniforms.N + n] = value;
    }
  }`};return c?{name:"GemmShared",shaderCache:{hint:`${t.cacheKey}`,inputDependencies:g},getRunData:()=>({outputs:[{dims:o,dataType:e[0].dataType}],dispatchGroup:{x:d*f},programUniforms:y}),getShaderSource:A}:{name:"Gemm",shaderCache:{hint:`${t.cacheKey}`,inputDependencies:g},getRunData:()=>({outputs:[{dims:o,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:y}),getShaderSource:v}},Oh=e=>{let t=e.transA,r=e.transB,i=e.alpha,a=e.beta;return{transA:t,transB:r,alpha:i,beta:a,cacheKey:`${e.transA};${e.transB};${e.alpha===1}`}},zh=(e,t)=>{Ch(e.inputs),e.compute(Ih(e.inputs,t))}}),ir,_r,sa,oa,Rh,Mh,Dh,Bh,Nh,Ph,Uh,Lh,Gh,qh,kb=te(()=>{"use strict";be(),$e(),it(),xe(),[ir,_r,sa,oa]=[0,1,2,3],Rh=e=>{if(e[0].dims.length!==4)throw new Error("only 4-D tensor is supported.");if(e[0].dims.length!==e[1].dims.length)throw new Error("input dimensions must be equal to grid dimensions");if(e[0].dims.length-2!==e[1].dims[e[1].dims.length-1])throw new Error(`last dimension of grid must be equal to ${e[0].dims.length-2}`);if(e[0].dims[0]!==e[1].dims[0])throw new Error("grid batch size must match input batch size")},Mh=`
  fn gs_get_cubic_coeffs(x: f32) -> vec4<f32> {
    let cubic_alpha = -0.75f;
    let x_abs = abs(x);
    var coeffs: vec4<f32>;
    coeffs[0] = (((cubic_alpha * (x_abs + 1) - 5 * cubic_alpha) * (x_abs + 1) + 8 * cubic_alpha) * (x_abs + 1) - 4 * cubic_alpha);
    coeffs[1] = (((cubic_alpha + 2) * x_abs - (cubic_alpha + 3)) * x_abs * x_abs + 1);
    coeffs[2] = (((cubic_alpha + 2) * (1 - x_abs) - (cubic_alpha + 3)) * (1 - x_abs) * (1 - x_abs) + 1);
    coeffs[3] = (((cubic_alpha * (2 - x_abs) - 5 * cubic_alpha) * (2 - x_abs) + 8 * cubic_alpha) * (2 - x_abs) - 4 * cubic_alpha);
    return coeffs;
  }
`,Dh=e=>`
  fn gs_bicubic_interpolate(p: mat4x4<${e}>, x: f32, y: f32) -> ${e} {
    var v: vec4<f32>;
    var coeffs = gs_get_cubic_coeffs(x);
    for (var i = 0; i < 4; i++) {
      v[i] = coeffs[0] * p[i][0] + coeffs[1] * p[i][1] + coeffs[2] * p[i][2] + coeffs[3] * p[i][3];
    }
    coeffs = gs_get_cubic_coeffs(y);
    let pixel = ${e}(coeffs[0] * v[0] + coeffs[1] * v[1] + coeffs[2] * v[2] + coeffs[3] * v[3]);
    return pixel;
  }
`,Bh=e=>`
  fn gs_denormalize(n: f32, length: i32) -> f32 {
    ${e.alignCorners===0?`
    // alignCorners: false => [-1, 1] to [-0.5, length - 0.5]
    return ((n + 1.0) * f32(length) - 1.0) / 2.0;
    `:`
    // alignCorners: true => [-1, 1] to [0, length - 1]
    return (n + 1.0) / 2.0 * (f32(length - 1));
    `}
  }
`,Nh=e=>`
  ${e.paddingMode==="reflection"?`
      fn gs_reflect(x: i32, x_min: f32, x_max: f32) -> u32 {
        var dx = 0.0;
        var fx = f32(x);
        let range = x_max - x_min;
        if (fx < x_min) {
          dx = x_min - fx;
          let n = u32(dx / range);
          let r = dx - f32(n) * range;
          if (n % 2 == 0) {
            fx = x_min + r;
          } else {
            fx = x_max - r;
          }
        } else if (fx > x_max) {
          dx = fx - x_max;
          let n = u32(dx / range);
          let r = dx - f32(n) * range;
          if (n % 2 == 0) {
            fx = x_max - r;
          } else {
            fx = x_min + r;
          }
        }
        return u32(fx);
      }`:""}
`,Ph=(e,t,r)=>`
  fn pixel_at_grid(r: i32, c: i32, H: i32, W: i32, batch: u32, channel: u32, border: vec4<f32>) -> ${t} {
     var pixel = ${t}(0);
     var indices = vec4<u32>(0);
     indices[${ir}] = batch;
     indices[${_r}] = channel;`+(()=>{switch(r.paddingMode){case"zeros":return`
          if (r >= 0 && r < H && c >=0 && c < W) {
            indices[${sa}] = u32(r);
            indices[${oa}] = u32(c);
          } else {
            return ${t}(0);
          }
        `;case"border":return`
          indices[${sa}] = u32(clamp(r, 0, H - 1));
          indices[${oa}] = u32(clamp(c, 0, W - 1));
        `;case"reflection":return`
          indices[${sa}] = gs_reflect(r, border[1], border[3]);
          indices[${oa}] = gs_reflect(c, border[0], border[2]);
        `;default:throw new Error(`padding mode ${r.paddingMode} is not supported`)}})()+`
    return ${e.getByIndices("indices")};
  }
`,Uh=(e,t,r)=>(()=>{switch(r.mode){case"nearest":return`
          let result = pixel_at_grid(i32(round(y)), i32(round(x)), H_in, W_in, indices[${ir}], indices[${_r}], border);
        `;case"bilinear":return`
          let x1 = i32(floor(x));
          let y1 = i32(floor(y));
          let x2 = x1 + 1;
          let y2 = y1 + 1;

          let p11 = pixel_at_grid(y1, x1, H_in, W_in, indices[${ir}], indices[${_r}], border);
          let p12 = pixel_at_grid(y1, x2, H_in, W_in, indices[${ir}], indices[${_r}], border);
          let p21 = pixel_at_grid(y2, x1, H_in, W_in, indices[${ir}], indices[${_r}], border);
          let p22 = pixel_at_grid(y2, x2, H_in, W_in, indices[${ir}], indices[${_r}], border);

          let dx2 = ${t}(f32(x2) - x);
          let dx1 = ${t}(x - f32(x1));
          let dy2 = ${t}(f32(y2) - y);
          let dy1 = ${t}(y - f32(y1));
          let result = dy2 * (dx2 * p11 + dx1 * p12) + dy1 * (dx2 * p21 + dx1 * p22);
        `;case"bicubic":return`
          let x0 = i32(floor(x)) - 1;
          let y0 = i32(floor(y)) - 1;
          var p: mat4x4<${t}>;
          for (var h = 0; h < 4; h++) {
            for (var w = 0; w < 4; w++) {
              p[h][w] = pixel_at_grid(h + y0, w + x0, H_in, W_in, indices[${ir}], indices[${_r}], border);
            }
          }

          let dx = x - f32(x0 + 1);
          let dy = y - f32(y0 + 1);
          let result = gs_bicubic_interpolate(p, dx, dy);
        `;default:throw new Error(`mode ${r.mode} is not supported`)}})()+`${e.setByOffset("global_idx","result")}`,Lh=(e,t)=>{let r=H("x",e[0].dataType,e[0].dims.length),i=[e[1].dims[0],e[1].dims[1],e[1].dims[2]],a=H("grid",e[1].dataType,i.length,2),s=[e[0].dims[0],e[0].dims[1],e[1].dims[1],e[1].dims[2]];t.format==="NHWC"&&(s=[e[0].dims[0],e[1].dims[1],e[1].dims[2],e[0].dims[3]],[ir,_r,sa,oa]=[0,3,1,2]);let n=fe("output",e[0].dataType,s.length),o=r.type.value,u=V.size(s),d=[{type:12,data:u},...ye(e[0].dims,i,s)],f=c=>`
  ${c.registerUniform("output_size","u32").declareVariables(r,a,n)}
  ${Mh}
  ${Dh(o)}
  ${Bh(t)}
  ${Nh(t)}
  ${Ph(r,o,t)}

  ${c.mainStart()}
    ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let H_in = i32(uniforms.x_shape[${sa}]);
      let W_in = i32(uniforms.x_shape[${oa}]);

      ${t.alignCorners===0?`
      let x_min = -0.5;
      let x_max = f32(W_in) - 0.5;
      let y_min = -0.5;
      let y_max = f32(H_in) - 0.5;
      `:`
      let x_min = 0.0;
      let x_max = f32(W_in) - 1.0;
      let y_min = 0.0;
      let y_max = f32(H_in) - 1.0;
      `};
      let border = vec4<f32>(x_min, y_min, x_max, y_max);

      let indices = ${n.offsetToIndices("global_idx")};
      var grid_indices = vec3<u32>(indices[${ir}], indices[${sa}], indices[${oa}]);
      let nxy = ${a.getByIndices("grid_indices")};
      var x = gs_denormalize(f32(nxy[0]), W_in);
      var y = gs_denormalize(f32(nxy[1]), H_in);

      ${Uh(n,o,t)}
  }`;return{name:"GridSample",shaderCache:{hint:`${t.cacheKey}`,inputDependencies:["type","type"]},getRunData:c=>{let h=V.size(s);return{outputs:[{dims:s,dataType:c[0].dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:d}},getShaderSource:f}},Gh=(e,t)=>{Rh(e.inputs),e.compute(Lh(e.inputs,t))},qh=e=>Ge({alignCorners:e.align_corners,mode:e.mode,paddingMode:e.padding_mode,format:e.format})}),$t,Wh,Vh,Oo,Fh,wi,Hh,jh=te(()=>{"use strict";be(),$e(),it(),Fs(),ro(),xe(),Or(),$t=(e,t)=>e.length>t&&e[t].dims.length>0?e[t]:void 0,Wh=(e,t)=>{let r=e[0],i=$t(e,1),a=$t(e,2),s=$t(e,3),n=$t(e,4),o=$t(e,5),u=$t(e,6),d=$t(e,7);if(r.dims.length!==3&&r.dims.length!==5)throw new Error("Input query is expected to have 3 or 5 dimensions");let f=r.dims[0],c=r.dims[1],h=r.dims.length===3?r.dims[2]:t.numHeads*r.dims[4],y=c,g=0,v=0,A=Math.floor(h/t.numHeads);if(u&&d&&V.size(u.dims)&&V.size(d.dims)){if(u.dims.length!==4)throw new Error('Input "past_key" is expected to have 4 dimensions');if(u.dims[0]!==f||u.dims[1]!==t.numHeads||u.dims[3]!==A)throw new Error('Input "past_key" shape (batch_size, num_heads, past_sequence_length, head_size)');if(d.dims[0]!==f||d.dims[1]!==t.numHeads||d.dims[3]!==A)throw new Error('Input "past_value" shape (batch_size, num_heads, past_sequence_length, head_size)');if(u.dims[2]!==d.dims[2])throw new Error('Input "past_key" and "past_value" shall have same dim 2 (past_sequence_length)');if(d.dims.length!==4)throw new Error('Input "past_value" is expected to have 4 dimensions');g=u.dims[2],v=u.dims[2]}else if(u&&V.size(u.dims)||d&&V.size(d.dims))throw new Error('Input "past_key" and "past_value" shall be both present or both absent');let $;if(i&&V.size(i.dims)>0){if(r.dims.length!==3)throw new Error('Input "query" is expected to have 3 dimensions when key is given');if(i.dims.length<3||i.dims.length>5)throw new Error('Input "key" is expected to have 3, 4, or 5 dimensions');if(r.dims[0]!==i.dims[0])throw new Error('Input "query" and "key" shall have same dim 0 (batch size)');if(i.dims.length===3){if(i.dims[2]!==r.dims[2])throw new Error('Input "query" and "key" shall have same dim 2 (hidden_size)');$=2,y=i.dims[1]}else if(i.dims.length===5){if(i.dims[2]!==t.numHeads||i.dims[3]!==2||i.dims[4]!==A)throw new Error('Expect "key" shape (batch_size, kv_sequence_length, num_heads, 2, head_size) for packed kv');if(a)throw new Error('Expect "value" be none when "key" has packed kv format.');$=5,y=i.dims[1]}else{if(i.dims[1]!==t.numHeads||i.dims[3]!==A)throw new Error('Expect "key" shape (batch_size, num_heads, kv_sequence_length, head_size) for past_key');$=0,y=i.dims[2]}}else{if(r.dims.length!==5)throw new Error('Input "query" is expected to have 5 dimensions when key is empty');if(r.dims[2]!==t.numHeads||r.dims[3]!==3)throw new Error('Expect "query" shape (batch_size, kv_sequence_length, num_heads, 3, head_size) for packed kv');$=3}if(s&&V.size(s.dims)>0){if(s.dims.length!==1)throw new Error('Input "bias" is expected to have 1 dimension');if(i&&i.dims.length===5&&i.dims[3]===2)throw new Error("bias is not allowed for packed kv.")}let _=g+y,E=0;if(n&&V.size(n.dims)>0){E=8;let I=n.dims;throw I.length===1?I[0]===f?E=1:I[0]===3*f+2&&(E=3):I.length===2&&I[0]===f&&I[1]===_&&(E=5),E===8?new Error('Input "key_padding_mask" shape shall be (batch_size) or (batch_size, total_sequence_length)'):new Error("Mask not supported")}let C=!1,M=h;if(a&&V.size(a.dims)>0){if(a.dims.length!==3&&a.dims.length!==4)throw new Error('Input "value" is expected to have 3 or 4 dimensions');if(r.dims[0]!==a.dims[0])throw new Error('Input "query" and "value" shall have same dim 0 (batch_size)');if(a.dims.length===3){if(y!==a.dims[1])throw new Error('Input "key" and "value" shall have the same dim 1 (kv_sequence_length)');M=a.dims[2]}else{if(y!==a.dims[2])throw new Error('Input "key" and "value" shall have the same dim 2 (kv_sequence_length)');M=a.dims[1]*a.dims[3],C=!0}}let T=!1;if(n&&V.size(n.dims)>0)throw new Error("Key padding mask is not supported");if(o&&V.size(o.dims)>0){if(o.dims.length!==4)throw new Error('Input "attention_bias" is expected to have 4 dimensions');if(o.dims[0]!==f||o.dims[1]!==t.numHeads||o.dims[2]!==c||o.dims[3]!==_)throw new Error('Expect "attention_bias" shape (batch_size, num_heads, sequence_length, total_sequence_length)')}return{batchSize:f,sequenceLength:c,pastSequenceLength:g,kvSequenceLength:y,totalSequenceLength:_,maxSequenceLength:v,inputHiddenSize:0,hiddenSize:h,vHiddenSize:M,headSize:A,vHeadSize:Math.floor(M/t.numHeads),numHeads:t.numHeads,isUnidirectional:!1,pastPresentShareBuffer:!1,maskFilterValue:t.maskFilterValue,maskType:E,scale:t.scale,broadcastResPosBias:T,passPastInKv:C,qkvFormat:$}},Vh=e=>Ge({...e}),Oo=Ge({perm:[0,2,1,3]}),Fh=(e,t,r,i,a,s,n)=>{let o=[i,a,s],u=V.size(o),d=[{type:12,data:u},{type:12,data:n},{type:12,data:s}],f=c=>{let h=fe("qkv_with_bias",t.dataType,o),y=H("qkv",t.dataType,o),g=H("bias",r.dataType,o),v=[{name:"output_size",type:"u32"},{name:"bias_offset",type:"u32"},{name:"hidden_size",type:"u32"}];return`
  ${c.registerUniforms(v).declareVariables(y,g,h)}
  ${c.mainStart()}
    ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let bias_offset_idx = (global_idx % uniforms.hidden_size) + uniforms.bias_offset;

    qkv_with_bias[global_idx] = qkv[global_idx] + bias[bias_offset_idx];
  }`};return e.compute({name:"MultiHeadAttentionAddBias",shaderCache:{inputDependencies:["type","type"]},getRunData:()=>({outputs:[{dims:o,dataType:t.dataType,gpuDataType:0}],dispatchGroup:{x:Math.ceil(u/64)},programUniforms:d}),getShaderSource:f},{inputs:[t,r],outputs:[-1]})[0]},wi=(e,t,r,i,a,s,n,o)=>{let u=s;if(n&&V.size(n.dims)>0){if(i===1)throw new Error("AddBiasReshape is not implemented. Please export your model with packed QKV or KV");return u=Fh(e,s,n,t,i,r*a,o),u=u.reshape([t,i,r,a]),r===1||i===1?u:e.compute(zt(u,Oo.perm),{inputs:[u],outputs:[-1]})[0]}else return s.dims.length===3&&(u=s.reshape([t,i,r,a])),r===1||i===1?u:e.compute(zt(u,Oo.perm),{inputs:[u],outputs:[-1]})[0]},Hh=(e,t)=>{let r=Wh(e.inputs,t),i=e.inputs[0],a=$t(e.inputs,1),s=$t(e.inputs,2),n=$t(e.inputs,3),o=$t(e.inputs,4),u=$t(e.inputs,5),d=$t(e.inputs,6),f=$t(e.inputs,7);if(i.dims.length===5)throw new Error("Packed QKV is not implemented");if((a==null?void 0:a.dims.length)===5)throw new Error("Packed KV is not implemented");let c=a&&s&&a.dims.length===4&&s.dims.length===4,h=wi(e,r.batchSize,r.numHeads,r.sequenceLength,r.headSize,i,n,0);if(c)return pi(e,h,a,s,o,void 0,d,f,u,r);if(!a||!s)throw new Error("key and value must be provided");let y=wi(e,r.batchSize,r.numHeads,r.kvSequenceLength,r.headSize,a,n,r.hiddenSize),g=wi(e,r.batchSize,r.numHeads,r.kvSequenceLength,r.vHeadSize,s,n,2*r.hiddenSize);pi(e,h,y,g,o,void 0,d,f,u,r)}}),Kh,Zh,Yh,Qh,zo,Xh,Jh,em=te(()=>{"use strict";be(),$e(),it(),xe(),Kh=e=>{if(!e||e.length<1)throw new Error("too few inputs")},Zh=(e,t)=>{let r=[],i=t.numOutputs;return e[1].dims[0]>0&&(e[1].getBigInt64Array().forEach(a=>r.push(Number(a))),i=r.length),Ge({numOutputs:i,axis:t.axis,splitSizes:r})},Yh=e=>`
fn calculateOutputIndex(index: u32) -> u32 {
    for (var i: u32 = 0u; i < ${e}u; i += 1u ) {
    if (index < ${me("uniforms.size_in_split_axis","i",e)}) {
        return i;
    }
    }
    return ${e}u;
}`,Qh=e=>{let t=e.length,r=[];for(let i=0;i<t;++i){let a=e[i].setByIndices("indices","input[global_idx]");t===1?r.push(a):i===0?r.push(`if (output_number == ${i}u) { ${a} }`):i===t-1?r.push(`else { ${a} }`):r.push(`else if (output_number == ${i}) { ${a} }`)}return`
      fn writeBufferData(output_number: u32, indices: ${e[0].type.indices}, global_idx: u32) {
        ${r.join(`
`)}
      }`},zo=(e,t)=>{let r=e[0].dims,i=V.size(r),a=e[0].dataType,s=V.normalizeAxis(t.axis,r.length),n=new Array(t.numOutputs),o=H("input",a,r.length),u=new Array(t.numOutputs),d=[],f=[],c=0,h=[{type:12,data:i}];for(let g=0;g<t.numOutputs;g++){c+=t.splitSizes[g],u[g]=c;let v=r.slice();v[s]=t.splitSizes[g],f.push(v),n[g]=fe(`output${g}`,a,v.length),d.push({dims:f[g],dataType:e[0].dataType})}h.push({type:12,data:u},...ye(r,...f));let y=g=>`
  ${g.registerUniform("input_size","u32").registerUniform("size_in_split_axis","u32",u.length).declareVariables(o,...n)}
  ${Yh(u.length)}
  ${Qh(n)}

  ${g.mainStart()}
    ${g.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.input_size")}

    var indices = ${o.offsetToIndices("global_idx")};
    var index = ${o.indicesGet("indices",s)};
    let output_number = calculateOutputIndex(index);
    if (output_number != 0) {
      index -= ${me("uniforms.size_in_split_axis","output_number - 1u",u.length)};
      ${o.indicesSet("indices",s,"index")};
    }
    writeBufferData(output_number, indices, global_idx);
  }`;return{name:"Split",shaderCache:{hint:t.cacheKey,inputDependencies:["rank"]},getShaderSource:y,getRunData:()=>({outputs:d,dispatchGroup:{x:Math.ceil(i/64)},programUniforms:h})}},Xh=(e,t)=>{Kh(e.inputs);let r=e.inputs.length===1?t:Zh(e.inputs,t);e.compute(zo(e.inputs,r),{inputs:[0]})},Jh=e=>{let t=e.axis,r=e.splitSizes,i=e.numOutputs<0?r.length:e.numOutputs;if(i!==r.length)throw new Error("numOutputs and splitSizes length must be equal");return Ge({axis:t,numOutputs:i,splitSizes:r})}}),tm,yn,rm,am=te(()=>{"use strict";be(),$e(),it(),xe(),tm=(e,t)=>{let[r,i,a,s]=e,{numHeads:n,rotaryEmbeddingDim:o}=t;if(r.dims.length!==3&&r.dims.length!==4)throw new Error(`Input 'x' is expected to have 3 or 4 dimensions, got ${r.dims.length}`);if(!V.areEqual(i.dims,[])&&!V.areEqual(i.dims,[1])&&i.dims.length!==2)throw new Error(`Input 'position_ids' is expected to have 0, 1, or 2 dimensions, got ${i.dims.length}`);if(a.dims.length!==2)throw new Error(`Input 'cos_cache' is expected to have 2 dimensions, got ${a.dims.length}`);if(s.dims.length!==2)throw new Error(`Input 'sin_cache' is expected to have 2 dimensions, got ${s.dims.length}`);if(!V.areEqual(a.dims,s.dims))throw new Error("Inputs 'cos_cache' and 'sin_cache' are expected to have the same shape");if(o>0&&n===0)throw new Error("num_heads must be provided if rotary_embedding_dim is specified");let u=r.dims[0],d=r.dims[r.dims.length-2],f=a.dims[0],c=V.sizeFromDimension(r.dims,1)/d,h=o===0?a.dims[1]*2:c/n;if(o>h)throw new Error("rotary_embedding_dim must be less than or equal to head_size");if(i.dims.length===2){if(u!==i.dims[0])throw new Error(`Input 'position_ids' dimension 0 should be of size batch_size, got ${i.dims[0]}`);if(d!==i.dims[1])throw new Error(`Input 'position_ids' dimension 1 should be of size sequence_length, got ${i.dims[1]}`)}if(d>f)throw new Error("Updating cos_cache and sin_cache in RotaryEmbedding is not currently supported");if(h/2!==a.dims[1]&&o/2!==a.dims[1])throw new Error(`Input 'cos_cache' dimension 1 should be same as head_size / 2 or rotary_embedding_dim / 2, got ${a.dims[1]}`)},yn=(e,t)=>{let{interleaved:r,numHeads:i,rotaryEmbeddingDim:a,scale:s}=t,n=e[0].dims[0],o=V.sizeFromDimension(e[0].dims,1),u=e[0].dims[e[0].dims.length-2],d=o/u,f=e[2].dims[1],c=a===0?f*2:d/i,h=new Array(n,u,d/c,c-f),y=V.computeStrides(h),g=[{type:1,data:s},{type:12,data:h},{type:12,data:y},...e[0].dims.length===3?new Array({type:12,data:[o,d,c,1]}):[],...e[0].dims.length===4?new Array({type:12,data:[o,c,u*c,1]}):[],...ye(e[0].dims,e[1].dims,e[2].dims,e[3].dims,e[0].dims)],v=A=>{let $=H("input",e[0].dataType,e[0].dims.length),_=H("position_ids",e[1].dataType,e[1].dims.length),E=H("cos_cache",e[2].dataType,e[2].dims.length),C=H("sin_cache",e[3].dataType,e[3].dims.length),M=fe("output",e[0].dataType,e[0].dims.length);return A.registerUniforms([{name:"scale",type:"f32"},{name:"global_shape",type:"u32",length:h.length},{name:"global_strides",type:"u32",length:y.length},{name:"input_output_strides",type:"u32",length:y.length}]),`
        ${A.declareVariables($,_,E,C,M)}

        ${A.mainStart(Aa)}
          let half_rotary_emb_dim = uniforms.${E.name}_shape[1];
          let bsnh = global_idx / uniforms.global_strides % uniforms.global_shape;
          let size = uniforms.global_shape[0] * uniforms.global_strides[0];
          ${A.guardAgainstOutOfBoundsWorkgroupSizes("size")}

          if (bsnh[3] < half_rotary_emb_dim) {
            let position_ids_idx =
                ${_.broadcastedIndicesToOffset("bsnh.xy",fe("",_.type.tensor,2))};
            let position_id =
                u32(${_.getByOffset("position_ids_idx")}) + select(0, bsnh[1], position_ids_idx == 0);
            let i = dot(bsnh, uniforms.input_output_strides) + select(0, bsnh[3], ${r});
            let j = i + select(half_rotary_emb_dim, 1, ${r});
            let re = ${$.getByOffset("i")} * ${E.get("position_id","bsnh[3]")} -
                ${$.getByOffset("j")} * ${C.get("position_id","bsnh[3]")};
            ${M.setByOffset("i","re")}
            let im = ${$.getByOffset("i")} * ${C.get("position_id","bsnh[3]")} +
                ${$.getByOffset("j")} * ${E.get("position_id","bsnh[3]")};
            ${M.setByOffset("j","im")}
          } else {
            let k = dot(bsnh, uniforms.input_output_strides) + half_rotary_emb_dim;
            ${M.setByOffset("k",$.getByOffset("k"))}
          }
        }`};return{name:"RotaryEmbedding",shaderCache:{hint:Ge({interleaved:r}).cacheKey,inputDependencies:["rank","rank","rank","rank"]},getShaderSource:v,getRunData:()=>({outputs:[{dims:e[0].dims,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(V.size(h)/Aa)},programUniforms:g})}},rm=(e,t)=>{tm(e.inputs,t),e.compute(yn(e.inputs,t))}}),im,nm,Ro,sm,om,Ab=te(()=>{"use strict";it(),be(),ro(),jh(),em(),Or(),am(),xe(),im=(e,t)=>{if(t.doRotary&&e.length<=7)throw new Error("cos_cache and sin_cache inputs are required if do_rotary is specified");let r=e[0],i=e[1],a=e[2],s=e[3],n=e[4];if(t.doRotary!==0&&e.length<=7)throw new Error("cos_cast and sin_cache are expected if do_rotary attribute is non-zero");if(t.localWindowSize!==-1)throw new Error("Local attention is not supported");if(t.softcap!==0)throw new Error("Softcap is not supported");if(t.rotaryInterleaved!==0)throw new Error("Rotary interleaved is not supported");if(t.smoothSoftmax)throw new Error("Smooth softmax is not supported");if(r.dims.length!==3&&r.dims.length!==5)throw new Error("Input query is expected to have 3 or 5 dimensions");let o=!1,u=r.dims[0],d=r.dims[1],f=r.dims.length===3?o?r.dims[2]/3:r.dims[2]:t.numHeads*r.dims[4],c=d,h=0,y=!i||i.dims.length===0,g=Math.floor(y?f/(t.numHeads+2*t.kvNumHeads):f/t.numHeads);y&&(f=g*t.numHeads);let v=s&&s.dims.length!==0,A=n&&n.dims.length!==0;if(v&&s.dims.length===4&&s.dims[0]===u&&s.dims[1]!==t.kvNumHeads&&s.dims[2]===t.kvNumHeads&&s.dims[3]===g)throw new Error("BSNH pastKey/pastValue is not supported");if(v&&A){if(s.dims.length!==4)throw new Error('Input "past_key" is expected to have 4 dimensions');if(n.dims.length!==4)throw new Error('Input "past_value" is expected to have 4 dimensions');h=s.dims[2]}else if(v||A)throw new Error('Input "past_key" and "past_value" shall be both present or both absent');let $=1;if(i&&i.dims.length>0){if(r.dims.length!==3)throw new Error('Input "query" is expected to have 3 dimensions when key is given');if(i.dims.length<3||i.dims.length>5)throw new Error('Input "key" is expected to have 3, 4, or 5 dimensions');if(r.dims[0]!==i.dims[0])throw new Error('Input "query" and "key" shall have same dim 0 (batch size)');if(i.dims.length===3){if(r.dims[2]%i.dims[2]!==0)throw new Error('Dimension 2 of "query" should be a multiple of "key"');c=i.dims[1]}else if(i.dims.length===5){if(i.dims[2]!==t.numHeads||i.dims[3]!==2||i.dims[4]!==g)throw new Error('Expect "key" shape (batch_size, kv_sequence_length, num_heads, 2, head_size) for packed kv');if(a)throw new Error('Expect "value" be none when "key" has packed kv format.');c=i.dims[1]}else{if(i.dims[1]!==t.numHeads||i.dims[3]!==g)throw new Error('Expect "key" shape (batch_size, num_heads, kv_sequence_length, head_size) for past_key');c=i.dims[2]}}else{if(r.dims.length!==3&&r.dims.length!==5)throw new Error('Input "query" is expected to have 3 or 5 dimensions when key is empty');if(r.dims.length===5&&(r.dims[2]!==t.numHeads||r.dims[3]!==3))throw new Error('Expect "query" shape (batch_size, kv_sequence_length, num_heads, 3, head_size) for packed kv');$=3}let _=0,E=!1,C=t.kvNumHeads?g*t.kvNumHeads:f;if(a&&a.dims.length>0){if(a.dims.length!==3&&a.dims.length!==4)throw new Error('Input "value" is expected to have 3 or 4 dimensions');if(r.dims[0]!==a.dims[0])throw new Error('Input "query" and "value" shall have same dim 0 (batch_size)');if(a.dims.length===3){if(c!==a.dims[1])throw new Error('Input "key" and "value" shall have the same dim 1 (kv_sequence_length)');C=a.dims[2]}else{if(c!==a.dims[2])throw new Error('Input "past_key" and "past_value" shall have the same dim 2 (kv_sequence_length)');C=a.dims[1]*a.dims[3],E=!0}}let M=e.length>4?e[5]:void 0;if(M){if(M.dims.length===0)throw new Error("seqlens_k must be at least 1D, got scalar.");let T=M.dims.reduce((I,x)=>I*x,1);if(T!==u)throw new Error(`seqlens_k must have batch_size (${u}) elements, got ${T}.`);for(let I=0;I<M.dims.length;I++)if(M.dims[I]!==1&&M.dims[I]!==u)throw new Error(`seqlens_k has unexpected shape. Each dimension must be 1 or batch_size (${u}), got dims[${I}] = ${M.dims[I]}.`)}return{batchSize:u,sequenceLength:d,pastSequenceLength:h,kvSequenceLength:c,totalSequenceLength:-1,maxSequenceLength:-1,inputHiddenSize:0,hiddenSize:f,vHiddenSize:C,headSize:g,vHeadSize:Math.floor(C/t.kvNumHeads),numHeads:t.numHeads,kvNumHeads:t.kvNumHeads,nReps:t.numHeads/t.kvNumHeads,pastPresentShareBuffer:!1,maskType:_,scale:t.scale,broadcastResPosBias:!1,passPastInKv:E,qkvFormat:$}},nm=Ge({perm:[0,2,1,3]}),Ro=(e,t,r)=>{let i=t,a=r.kvNumHeads;return t.dims.length===3&&r.kvSequenceLength!==0&&(i=t.reshape([r.batchSize,r.kvSequenceLength,a,r.headSize]),i=e.compute(zt(i,nm.perm),{inputs:[i],outputs:[-1]})[0]),i},sm=(e,t,r,i)=>{let a=7,s=["type","type"],n=[e*t],o=e*t,u=[{type:12,data:o},{type:12,data:t},{type:12,data:e}],d=f=>{let c=H("seq_lens",r.dataType,r.dims),h=H("total_seq_lens",i.dataType,i.dims),y=fe("pos_ids",a,n),g=[{name:"output_size",type:"u32"},{name:"sequence_length",type:"u32"},{name:"batch_size",type:"u32"}];return`
  ${f.registerUniforms(g).declareVariables(c,h,y)}
  ${f.mainStart()}
    ${f.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
    let total_sequence_length = u32(${h.getByOffset("0")});
    let is_subsequent_prompt = uniforms.sequence_length > 1 && uniforms.sequence_length != total_sequence_length;
    let is_first_prompt = !is_subsequent_prompt && uniforms.sequence_length == total_sequence_length;
    let batch_idx = global_idx / uniforms.sequence_length;
    let sequence_idx = i32(global_idx % uniforms.sequence_length);
    var pos_id: i32 = 0;
    let seqlen = ${c.getByOffset("batch_idx")};
    let total_seqlen = seqlen + 1;
    if (is_first_prompt) {
      if (sequence_idx < total_seqlen) {
        pos_id = sequence_idx;
      } else {
        pos_id = 1;
      }
      ${y.setByOffset("global_idx","pos_id")}
    } else if (is_subsequent_prompt) {
      let past_seqlen = total_seqlen - i32(uniforms.sequence_length);
      if (past_seqlen + sequence_idx < total_seqlen) {
        pos_id = past_seqlen + sequence_idx;
      } else {
        pos_id = 1;
      }
      ${y.setByOffset("global_idx","pos_id")}
    } else if (global_idx < uniforms.batch_size) {
      ${y.setByOffset("global_idx","seqlen")}
    };
  }
  `};return{name:"GeneratePositionIds",shaderCache:{hint:`${e};${t}`,inputDependencies:s},getRunData:()=>({outputs:[{dims:n,dataType:a}],dispatchGroup:{x:Math.ceil(o/64)},programUniforms:u}),getShaderSource:d}},om=(e,t)=>{var C;if(e.inputs.length>14&&e.inputs[14]||e.inputs.length>15&&e.inputs[15])throw new Error("GroupQueryAttention (JSEP): q_norm_weight / k_norm_weight inputs are not supported. The per-head Q/K RMS normalization prologue is implemented only on the CUDA and native WebGPU EPs.");let r=im(e.inputs,t);if(e.inputs[0].dims.length===5)throw new Error("Packed QKV is not implemented");if(((C=e.inputs[1])==null?void 0:C.dims.length)===5)throw new Error("Packed KV is not implemented");let i=e.inputs[0],a=e.inputs[1]&&e.inputs[1].dims.length>0?e.inputs[1]:void 0,s=e.inputs[2]&&e.inputs[2].dims.length>0?e.inputs[2]:void 0,n=e.inputs[3]&&e.inputs[3].dims.length!==0?e.inputs[3]:void 0,o=e.inputs[4]&&e.inputs[4].dims.length!==0?e.inputs[4]:void 0,u=e.inputs.length>4?e.inputs[5]:void 0,d=e.inputs.length>5?e.inputs[6]:void 0,f=r.kvNumHeads?r.kvNumHeads:r.numHeads,c=Ge({axis:2,numOutputs:3,splitSizes:[r.numHeads*r.headSize,f*r.headSize,f*r.headSize]}),[h,y,g]=!a&&!s?e.compute(zo([i],c),{inputs:[i],outputs:[-1,-1,-1]}):[i,a,s],v,A;if(t.doRotary){let M=e.compute(sm(r.batchSize,r.sequenceLength,u,d),{inputs:[u,d],outputs:[-1]})[0],T=e.inputs[7],I=e.inputs[8],x=Ge({interleaved:t.rotaryInterleaved!==0,numHeads:r.numHeads,rotaryEmbeddingDim:0,scale:t.scale}),P=[h,M,T,I],q=[-1];v=e.compute(yn(P,x),{inputs:P,outputs:q})[0],P.splice(0,1,y);let L=Ge({interleaved:t.rotaryInterleaved!==0,numHeads:r.kvNumHeads,rotaryEmbeddingDim:0,scale:t.scale});A=e.compute(yn(P,L),{inputs:P,outputs:q})[0]}let $=wi(e,r.batchSize,r.numHeads,r.sequenceLength,r.headSize,t.doRotary?v:h,void 0,0),_=Ro(e,t.doRotary?A:y,r),E=Ro(e,g,r);pi(e,$,_,E,void 0,void 0,n,o,void 0,r,u,d)}}),Mo,um,lm,dm,Eb=te(()=>{"use strict";be(),$e(),Or(),xe(),Mo=(e,t,r,i,a,s,n,o)=>{let u=nt(s),d=u===1?"f32":`vec${u}f`,f=u===1?"vec2f":`mat2x${u}f`,c=a*n,h=64;c===1&&(h=256);let y=[a,n,s/u],g=[a,n,2],v=["rank","type","type"],A=[];A.push(...ye(y,g));let $=_=>{let E=H("x",t.dataType,3,u),C=H("scale",r.dataType,r.dims),M=H("bias",i.dataType,i.dims),T=fe("output",1,3,2),I=[E,C,M,T];return`
  var<workgroup> workgroup_shared : array<${f}, ${h}>;
  const workgroup_size = ${h}u;
  ${_.declareVariables(...I)}
  ${_.mainStart(h)}
    let batch = workgroup_index / uniforms.x_shape[1];
    let channel = workgroup_index % uniforms.x_shape[1];
    let hight = uniforms.x_shape[2];
    // initialize workgroup memory
    var sum = ${d}(0);
    var squared_sum = ${d}(0);
    for (var h = local_idx; h < hight; h += workgroup_size) {
      let value = ${d}(${E.get("batch","channel","h")});
      sum += value;
      squared_sum += value * value;
    }
    workgroup_shared[local_idx] = ${f}(sum, squared_sum);
    workgroupBarrier();

    for (var currSize = workgroup_size >> 1;  currSize > 0; currSize = currSize >> 1) {
      if (local_idx < currSize) {
        workgroup_shared[local_idx] = workgroup_shared[local_idx] + workgroup_shared[local_idx + currSize];
      }
      workgroupBarrier();
    }
    if (local_idx == 0) {
      let sum_final = ${Ir("workgroup_shared[0][0]",u)} / f32(hight * ${u});
      let squared_sum_final = ${Ir("workgroup_shared[0][1]",u)} / f32(hight * ${u});

      let inv_std_dev = inverseSqrt(squared_sum_final - sum_final * sum_final + f32(${o}));
      let channel_scale = inv_std_dev * f32(scale[channel]);
      let channel_shift = f32(bias[channel]) - sum_final * channel_scale;
      output[workgroup_index] = vec2f(channel_scale, channel_shift);
    }
  }`};return e.compute({name:"InstanceNormComputeChannelScaleShift",shaderCache:{hint:`${u};${o};${h}`,inputDependencies:v},getRunData:()=>({outputs:[{dims:g,dataType:1}],dispatchGroup:{x:c},programUniforms:A}),getShaderSource:$},{inputs:[t,r,i],outputs:[-1]})[0]},um=(e,t,r)=>{let i=t[0].dims,a=i,s=2,n=i[0],o=i[1],u=V.sizeFromDimension(i,s),d=nt(u),f=V.size(a)/d,c=Mo(e,t[0],t[1],t[2],n,u,o,r.epsilon),h=[n,o,u/d],y=[n,o],g=["type","none"],v=A=>{let $=H("x",t[0].dataType,h.length,d),_=H("scale_shift",1,y.length,2),E=fe("output",t[0].dataType,h.length,d),C=[$,_,E];return`
  ${A.registerUniform("output_size","u32").declareVariables(...C)}
  ${A.mainStart()}
  ${A.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let outputIndices = ${E.offsetToIndices("global_idx")};
      let batch = outputIndices[0];
      let channel = outputIndices[1];
      let scale_shift = ${_.getByIndices("vec2<u32>(batch, channel)")};
      let value = ${$.getByOffset("global_idx")} * ${E.type.value}(scale_shift.x) + ${E.type.value}(scale_shift.y);
      ${E.setByOffset("global_idx","value")};
  }`};e.compute({name:"InstanceNormalization",shaderCache:{hint:`${d}`,inputDependencies:g},getRunData:()=>({outputs:[{dims:a,dataType:t[0].dataType}],dispatchGroup:{x:Math.ceil(f/64)},programUniforms:[{type:12,data:f},...ye(h,y,h)]}),getShaderSource:v},{inputs:[t[0],c]})},lm=(e,t,r)=>{let i=t[0].dims,a=i,s=i[0],n=i[i.length-1],o=V.sizeFromDimension(i,1)/n,u=nt(n),d=V.size(a)/u,f=[{type:12,data:o},{type:12,data:Math.floor(n/u)}],c=["type","type"],h=!1,y=[0,i.length-1];for(let $=0;$<i.length-2;$++)h=h||i[$+1]!==1,y.push($+1);h=h&&i[i.length-1]!==1;let g=h?e.compute(zt(e.inputs[0],y),{inputs:[e.inputs[0]],outputs:[-1]})[0]:e.inputs[0].reshape(Array.from({length:i.length},($,_)=>i[y[_]])),v=Mo(e,g,t[1],t[2],s,o,n,r.epsilon),A=$=>{let _=pt(t[0].dataType),E=u===1?"vec2f":`mat${u}x2f`,C=I=>{let x=I===0?"x":"y",P=u===1?"f32":`vec${u}f`;switch(u){case 1:return`${_}(${P}(scale.${x}))`;case 2:return`vec2<${_}>(${P}(scale[0].${x}, scale[1].${x}))`;case 4:return`vec4<${_}>(${P}(scale[0].${x}, scale[1].${x}, scale[2].${x}, scale[3].${x}))`;default:throw new Error(`Not supported compoents ${u}`)}},M=H("input",t[0].dataType,t[0].dims,u),T=fe("output",t[0].dataType,a,u);return`
  @group(0) @binding(0) var<storage, read> input : array<${M.type.storage}>;
  @group(0) @binding(1) var<storage, read> scale_input : array<${E}>;
  @group(0) @binding(2) var<storage, read_write> output : array<${T.type.storage}>;
  struct Uniforms {H: u32, C : u32};
  @group(0) @binding(3) var<uniform> uniforms: Uniforms;

  ${$.mainStart()}
    let current_image_number = global_idx / (uniforms.C * uniforms.H);
    let current_channel_number = global_idx % uniforms.C;

    let scale_offset = current_image_number * uniforms.C + current_channel_number;
    let scale = scale_input[scale_offset];
    output[global_idx] = fma(input[global_idx], ${C(0)}, ${C(1)});
  }`};e.compute({name:"InstanceNormalizationNHWC",shaderCache:{hint:`${u}`,inputDependencies:c},getRunData:()=>({outputs:[{dims:a,dataType:t[0].dataType}],dispatchGroup:{x:Math.ceil(d/64)},programUniforms:f}),getShaderSource:A},{inputs:[t[0],v]})},dm=(e,t)=>{t.format==="NHWC"?lm(e,e.inputs,t):um(e,e.inputs,t)}}),cm,pm,fm,Cb=te(()=>{"use strict";be(),$e(),xe(),cm=e=>{if(!e||e.length<2)throw new Error("layerNorm requires at least 2 inputs.")},pm=(e,t,r)=>{let i=t.simplified,a=e[0].dims,s=e[1],n=!i&&e[2],o=a,u=V.normalizeAxis(t.axis,a.length),d=V.sizeToDimension(a,u),f=V.sizeFromDimension(a,u),c=V.size(s.dims),h=n?V.size(n.dims):0;if(c!==f||n&&h!==f)throw new Error(`Size of X.shape()[axis:] == ${f}.
       Size of scale and bias (if provided) must match this.
       Got scale size of ${c} and bias size of ${h}`);let y=[];for(let M=0;M<a.length;++M)M<u?y.push(a[M]):y.push(1);let g=nt(f),v=["type","type"],A=[{type:12,data:d},{type:1,data:f},{type:12,data:Math.floor(f/g)},{type:1,data:t.epsilon}];n&&v.push("type");let $=r>1,_=r>2,E=M=>{let T=pt(e[0].dataType),I=[H("x",e[0].dataType,e[0].dims,g),H("scale",s.dataType,s.dims,g)];n&&I.push(H("bias",n.dataType,n.dims,g)),I.push(fe("output",e[0].dataType,o,g)),$&&I.push(fe("mean_data_output",1,y)),_&&I.push(fe("inv_std_output",1,y));let x=[{name:"norm_count",type:"u32"},{name:"norm_size",type:"f32"},{name:"norm_size_vectorized",type:"u32"},{name:"epsilon",type:"f32"}];return`
  ${M.registerUniforms(x).declareVariables(...I)}
  ${M.mainStart()}
    ${M.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.norm_count")}
    let offset = global_idx * uniforms.norm_size_vectorized;
    var mean_vector = ${Zs("f32",g)};
    var mean_square_vector = ${Zs("f32",g)};

    for (var h: u32 = 0u; h < uniforms.norm_size_vectorized; h++) {
      let value = ${Ea(T,g,"x[h + offset]")};
      mean_vector += value;
      mean_square_vector += value * value;
    }
    let mean = ${Ir("mean_vector",g)} / uniforms.norm_size;
    let inv_std_dev = inverseSqrt(${Ir("mean_square_vector",g)} / uniforms.norm_size ${i?"":"- mean * mean"} + uniforms.epsilon);

    for (var j: u32 = 0; j < uniforms.norm_size_vectorized; j++) {
      let f32input = ${Ea(T,g,"x[j + offset]")};
      let f32scale = ${Ea(T,g,"scale[j]")};
      output[j + offset] = ${I[0].type.value}((f32input ${i?"":"- mean"}) * inv_std_dev * f32scale
        ${n?`+ ${Ea(T,g,"bias[j]")}`:""}
      );
    }

    ${$?"mean_data_output[global_idx] = mean":""};
    ${_?"inv_std_output[global_idx] = inv_std_dev":""};
  }`},C=[{dims:o,dataType:e[0].dataType}];return $&&C.push({dims:y,dataType:1}),_&&C.push({dims:y,dataType:1}),{name:"LayerNormalization",shaderCache:{hint:`${g};${r};${i}`,inputDependencies:v},getRunData:()=>({outputs:C,dispatchGroup:{x:Math.ceil(d/64)},programUniforms:A}),getShaderSource:E}},fm=(e,t)=>{cm(e.inputs),e.compute(pm(e.inputs,t,e.outputCount))}}),hm,mm,Ib=te(()=>{"use strict";$e(),co(),mo(),hm=e=>{if(!e||e.length!==2)throw new Error("MatMul requires 2 inputs.");if(e[0].dims[e[0].dims.length-1]!==e[1].dims[e[1].dims.length-2])throw new Error("shared dimension does not match.")},mm=e=>{hm(e.inputs);let t=ka.calcShape(e.inputs[0].dims,e.inputs[1].dims,!0);if(!t)throw new Error("Can't use matmul on the given tensors");let r=t[t.length-1],i=e.inputs[0].dims[e.inputs[0].dims.length-1];if(r<8&&i<8)e.compute(lo(e.inputs,{activation:""},t));else{let a=t[t.length-2],s=V.size(e.inputs[0].dims.slice(0,-2)),n=V.size(e.inputs[1].dims.slice(0,-2));if(s!==1&&a===1&&n===1){let o=e.inputs[0].reshape([1,s,i]),u=e.inputs[1].reshape([1,i,r]),d=[1,s,r],f=[o,u];e.compute(pn(f,{activation:""},t,d),{inputs:f})}else e.compute(pn(e.inputs,{activation:""},t))}}}),gm,ym,wm,bm,vm,Ob=te(()=>{"use strict";be(),$e(),it(),xe(),gm=(e,t)=>{if(e.length<3||e.length>4)throw new Error("MatMulNBits requires 3 or 4 inputs");let r=e[0],i=r.dims.length;if(r.dims[i-1]!==t.k)throw new Error("The last dim of input shape does not match the k value");let a=Math.floor((t.k+t.blockSize-1)/t.blockSize),s=t.blockSize/8*t.bits,n=e[1];if(!V.areEqual(n.dims,[t.n,a,s]))throw new Error("The second inputs must be 3D tensor with shape N X nBlocksPerCol X blobSize");let o=e[2].dims;if(V.size(o)!==t.n*a)throw new Error("scales input size error.");if(e.length===4){let u=e[3].dims,d=t.n*(t.bits===8?a:Math.floor((a*t.bits+7)/8));if(V.size(u)!==d)throw new Error("zeroPoints input size error.")}},ym=(e,t)=>{let r=e[0].dims,i=r.length,a=r[i-2],s=t.k,n=t.n,o=r.slice(0,i-2),u=V.size(o),d=e[1].dims[2]/4,f=e[0].dataType,c=nt(t.k),h=nt(d),y=nt(n),g=o.concat([a,n]),v=a>1&&n/y%2===0?2:1,A=V.size(g)/y/v,$=64,_=[],E=[u,a,s/c],C=V.convertShape(e[1].dims).slice();C.splice(-1,1,d/h),_.push(...ye(E)),_.push(...ye(C)),_.push(...ye(e[2].dims)),e.length===4&&_.push(...ye(V.convertShape(e[3].dims)));let M=[u,a,n/y];_.push(...ye(M));let T=I=>{let x=E.length,P=H("a",e[0].dataType,x,c),q=H("b",12,C.length,h),L=H("scales",e[2].dataType,e[2].dims.length),Y=[P,q,L],j=e.length===4?H("zero_points",12,e[3].dims.length):void 0;j&&Y.push(j);let U=M.length,K=fe("output",e[0].dataType,U,y),re=pt(e[0].dataType),ce=(()=>{switch(c){case 1:return`array<${re}, 8>`;case 2:return`mat4x2<${re}>`;case 4:return`mat2x4<${re}>`;default:throw new Error(`${c}-component is not supported.`)}})(),Z=Math.floor(32/t.bits),ee=Math.floor(Z/8),_e=()=>{let ie="";for(let X=0;X<ee;X++){let Ee=X*t.bits*4,at=Ee+t.bits;ie+=`
          // reuse a data (pass ${X})
            var input_offset${X>0?X:""} = ${X===0?P.indicesToOffset(`${P.type.indices}(batch, row, word_offset)`):"input_offset"};
            var a_data${X>0?X:""}: ${ce};
            for (var j${X>0?X:""}: u32 = 0; j${X>0?X:""} < ${8/c}; j${X>0?X:""}++) {
              a_data${X>0?X:""}[j${X>0?X:""}] = ${P.getByOffset(`input_offset${X>0?X:""}`)};
              input_offset${X>0?X:""}++;
            }
          `;for(let We=0;We<y*v;We++)ie+=`
            b_value = ${h===1?`b${We}_data`:`b${We}_data[i]`};
            ${t.bits===2?`{
              let half_word = b_value >> ${X*16}u;
              let byte_lo = half_word & 0xFFu;
              let byte_hi = (half_word >> 8u) & 0xFFu;
              let spread_word = (byte_lo & 0xFu) | ((byte_lo >> 4u) << 8u) | ((byte_hi & 0xFu) << 16u) | ((byte_hi >> 4u) << 24u);
              b_value_lower = unpack4xU8(spread_word & b_mask);
              b_value_upper = unpack4xU8((spread_word >> 2u) & b_mask);
            }`:`b_value_lower = unpack4xU8((b_value >> ${Ee}u) & b_mask);
            b_value_upper = unpack4xU8((b_value >> ${at}u) & b_mask);`}
            b_quantized_values = ${ce}(${Array.from({length:4},(lt,Ue)=>`${re}(b_value_lower[${Ue}]), ${re}(b_value_upper[${Ue}])`).join(", ")});
            b_dequantized_values = ${c===1?`${ce}(${Array.from({length:8},(lt,Ue)=>`(b_quantized_values[${Ue}] - ${j?`zero_point${We}`:"zero_point"}) * scale${We}`).join(", ")});`:`(b_quantized_values - ${ce}(${Array(8).fill(`${j?`zero_point${We}`:"zero_point"}`).join(",")})) * scale${We};`};
            workgroup_shared[local_id.x * ${v} + ${Math.floor(We/y)}]${y>1?`[${We%y}]`:""} += ${Array.from({length:8/c},(lt,Ue)=>`${c===1?`a_data${X>0?X:""}[${Ue}] * b_dequantized_values[${Ue}]`:`dot(a_data${X>0?X:""}[${Ue}], b_dequantized_values[${Ue}])`}`).join(" + ")};
          `}return ie},J=()=>{let ie=`
            var col_index = col * ${y};
            ${j?`
            let zero_point_values_per_byte: u32 = ${Math.floor(8/t.bits)}u;
            let zero_point_bytes_per_col = (nBlocksPerCol + zero_point_values_per_byte - 1u) / zero_point_values_per_byte;
            var zero_point_byte_count: u32;
            var zero_point_word_index: u32;
            var zero_point_byte_offset: u32;
            let zero_point_sub_offset: u32 = block % zero_point_values_per_byte;
            var zero_point_bits_offset: u32;
            var zero_point_word: u32;`:`
            // The default zero point is ${Math.pow(2,t.bits-1)} for unsigned ${t.bits}-bit quantization.
            let zero_point = ${re}(${Math.pow(2,t.bits-1).toFixed(1)});`}
            `;for(let X=0;X<y*v;X++)ie+=`
            let scale${X} = ${L.getByOffset("col_index * nBlocksPerCol + block")};
            ${j?`
            zero_point_byte_count = col_index * zero_point_bytes_per_col + (block / zero_point_values_per_byte);
            zero_point_word_index = zero_point_byte_count >> 0x2u;
            zero_point_byte_offset = zero_point_byte_count & 0x3u;
            zero_point_bits_offset = (zero_point_byte_offset << 3) + (zero_point_sub_offset * ${t.bits}u);
            zero_point_word = ${j.getByOffset("zero_point_word_index")} >> zero_point_bits_offset;
            let zero_point${X} = ${re}((zero_point_word) & ${t.bits===2?"0x3u":"0xFu"});`:""}
            col_index += 1;`;return ie},se=()=>{let ie=`col_index = col * ${y};`;for(let X=0;X<y*v;X++)ie+=`
            let b${X}_data = ${q.getByIndices(`${q.type.indices}(col_index, block, word)`)};
            col_index += 1;`;return ie+=`
            var b_value: u32;
            let b_mask: u32 = ${t.bits===2?"0x03030303u":"0x0F0F0F0Fu"};
            var b_value_lower: vec4<u32>;
            var b_value_upper: vec4<u32>;
            var b_quantized_values: ${ce};
            var b_dequantized_values: ${ce};`,ie};return`
        var<workgroup> workgroup_shared: array<${K.type.value}, ${v*$}>;
        ${I.declareVariables(...Y,K)}
        ${I.mainStart([$,1,1])}
          let output_indices = ${K.offsetToIndices(`(global_idx / ${$}) * ${v}`)};
          let col = output_indices[2];
          let row = output_indices[1];
          let batch = output_indices[0];
          let nBlocksPerCol = uniforms.b_shape[1];

          for (var block = local_id.x; block < nBlocksPerCol; block += ${$}) {
            //process one block
            var word_offset: u32 = block * ${t.blockSize/c};
            ${J()}
            for (var word: u32 = 0; word < ${d}; word += ${h}) {
              ${se()}
              for (var i: u32 = 0; i < ${h}; i++) {
                ${_e()}
                word_offset += ${Z/c};
              }
            }
          }
          workgroupBarrier();

          if (local_id.x < ${v}) {
            var output_value: ${K.type.value} = ${K.type.value}(0);
            var workgroup_shared_offset: u32 = local_id.x;
            for (var b: u32 = 0u; b < ${$}u; b++) {
              output_value += workgroup_shared[workgroup_shared_offset];
              workgroup_shared_offset += ${v};
            }
            ${K.setByIndices(`${K.type.indices}(batch, row, col + local_id.x)`,"output_value")};
          }
        }`};return{name:"MatMulNBits",shaderCache:{hint:`${t.blockSize};${t.bits};${c};${h};${y};${v};${$}`,inputDependencies:Array(e.length).fill("rank")},getRunData:()=>({outputs:[{dims:g,dataType:f}],dispatchGroup:{x:A},programUniforms:_}),getShaderSource:T}},wm=(e,t)=>{let r=e[0].dims,i=r.length,a=r[i-2],s=t.k,n=t.n,o=r.slice(0,i-2),u=V.size(o),d=e[1].dims[2]/4,f=e[0].dataType,c=nt(t.k),h=nt(d),y=o.concat([a,n]),g=128,v=n%8===0?8:n%4===0?4:1,A=g/v,$=Math.floor(32/t.bits),_=A*h*$,E=_/c,C=_/t.blockSize,M=V.size(y)/v,T=[],I=[u,a,s/c],x=V.convertShape(e[1].dims).slice();x.splice(-1,1,d/h),T.push(...ye(I)),T.push(...ye(x)),T.push(...ye(e[2].dims)),e.length===4&&T.push(...ye(V.convertShape(e[3].dims)));let P=[u,a,n];T.push(...ye(P));let q=L=>{let Y=I.length,j=H("a",e[0].dataType,Y,c),U=H("b",12,x.length,h),K=H("scales",e[2].dataType,e[2].dims.length),re=[j,U,K],ce=e.length===4?H("zero_points",12,e[3].dims.length):void 0;ce&&re.push(ce);let Z=P.length,ee=fe("output",e[0].dataType,Z),_e=pt(e[0].dataType),J=()=>{switch(c){case 1:return`
          let a_data0 = vec4<${_e}>(sub_a[word_offset], sub_a[word_offset + 1], sub_a[word_offset + 2], sub_a[word_offset + 3]);
          let a_data1 = vec4<${_e}>(sub_a[word_offset + 4], sub_a[word_offset + 5], sub_a[word_offset + 6], sub_a[word_offset + 7]);`;case 2:return`
          let a_data0 = vec4<${_e}>(sub_a[word_offset], sub_a[word_offset + 1]);
          let a_data1 = vec4<${_e}>(sub_a[word_offset + 2], sub_a[word_offset + 3]);`;case 4:return`
          let a_data0 = sub_a[word_offset];
          let a_data1 = sub_a[word_offset + 1];`;default:throw new Error(`${c}-component is not supported.`)}};return`
        var<workgroup> sub_a: array<${j.type.value}, ${E}>;
        var<workgroup> inter_results: array<array<${ee.type.value}, ${A}>, ${v}>;
        ${L.declareVariables(...re,ee)}
        ${L.mainStart([A,v,1])}
          let output_indices = ${ee.offsetToIndices(`workgroup_index * ${v}`)};
          let col = output_indices[2];
          let row = output_indices[1];
          let batch = output_indices[0];
          let n_blocks_per_col = uniforms.b_shape[1];
          let num_tiles =  (n_blocks_per_col - 1) / ${C} + 1;

          // Loop over shared dimension.
          for (var tile: u32 = 0; tile < num_tiles; tile += 1) {
            let a_col_start = tile * ${E};
            // load one tile A data into shared memory.
            for (var a_offset = local_idx; a_offset < ${E}; a_offset += ${g})
            {
              let a_col = a_col_start + a_offset;
              if (a_col < uniforms.a_shape[2])
              {
                sub_a[a_offset] = ${j.getByIndices(`${j.type.indices}(batch, row, a_col)`)};
              } else {
                sub_a[a_offset] = ${j.type.value}(0);
              }
            }
            workgroupBarrier();

            // each thread process one block
            let b_row = col + local_id.y;
            let block = tile * ${C} + local_id.x;
            ${ce?`
            let zero_point_values_per_byte: u32 = ${Math.floor(8/t.bits)}u;
            let zero_point_bytes_per_col = (n_blocks_per_col + zero_point_values_per_byte - 1u) / zero_point_values_per_byte;
            let zero_point_byte_count = b_row * zero_point_bytes_per_col + (block / zero_point_values_per_byte);
            let zero_point_word_index = zero_point_byte_count >> 0x2u;
            let zero_point_byte_offset = zero_point_byte_count & 0x3u;
            let zero_point_sub_offset: u32 = block % zero_point_values_per_byte;
            let zero_point_bits_offset = (zero_point_byte_offset << 3) + (zero_point_sub_offset * ${t.bits}u);
            let zero_point_word = ${ce.getByOffset("zero_point_word_index")} >> zero_point_bits_offset;
            let zero_point = ${_e}((zero_point_word) & ${t.bits===2?"0x3u":"0xFu"});`:`
            // The default zero point is ${Math.pow(2,t.bits-1)} for unsigned ${t.bits}-bit quantization.
            let zero_point = ${_e}(${Math.pow(2,t.bits-1).toFixed(1)});`}
            let scale = ${K.getByOffset("b_row * n_blocks_per_col + block")};
            let b_data = ${U.getByIndices(`${U.type.indices}(b_row, block, 0)`)};
            var word_offset = local_id.x * ${t.blockSize/c};
            for (var i: u32 = 0; i < ${h}; i++) {
              let b_value = ${h===1?"b_data":"b_data[i]"};
              ${(()=>{let se=Math.floor($/8),ie="";for(let X=0;X<se;X++){let Ee=X*t.bits*4,at=Ee+t.bits;ie+=`
              ${J()}
              {${t.bits===2?`
                let half_word = b_value >> ${X*16}u;
                let byte_lo = half_word & 0xFFu;
                let byte_hi = (half_word >> 8u) & 0xFFu;
                let spread_word = (byte_lo & 0xFu) | ((byte_lo >> 4u) << 8u) | ((byte_hi & 0xFu) << 16u) | ((byte_hi >> 4u) << 24u);
                let b_value_lower = unpack4xU8(spread_word & 0x03030303u);
                let b_value_upper = unpack4xU8((spread_word >> 2u) & 0x03030303u);`:`
                let b_value_lower = unpack4xU8((b_value >> ${Ee}u) & 0x0F0F0F0Fu);
                let b_value_upper = unpack4xU8((b_value >> ${at}u) & 0x0F0F0F0Fu);`}
                let b_quantized_values = mat2x4<${_e}>(${Array.from({length:4},(We,lt)=>`${_e}(b_value_lower[${lt}]), ${_e}(b_value_upper[${lt}])`).join(", ")});
                let b_dequantized_values = (b_quantized_values - mat2x4<${_e}>(${Array(8).fill("zero_point").join(",")})) * scale;
                inter_results[local_id.y][local_id.x] += ${Array.from({length:2},(We,lt)=>`${`dot(a_data${lt}, b_dequantized_values[${lt}])`}`).join(" + ")};
              }
              word_offset += ${8/c};`}return ie})()}
            }
            workgroupBarrier();
          }

          if (local_idx < ${v}) {
            var output_value: ${ee.type.value} = ${ee.type.value}(0);
            for (var b = 0u; b < ${A}; b++) {
              output_value += inter_results[local_idx][b];
            }
            if (col + local_idx < uniforms.output_shape[2])
            {
              ${ee.setByIndices(`${ee.type.indices}(batch, row, col + local_idx)`,"output_value")}
            }
          }
        }`};return{name:"BlockwiseMatMulNBits32",shaderCache:{hint:`${t.blockSize};${c};${h};${A};${v}`,inputDependencies:Array(e.length).fill("rank")},getRunData:()=>({outputs:[{dims:y,dataType:f}],dispatchGroup:{x:M},programUniforms:T}),getShaderSource:q}},bm=(e,t)=>{gm(e.inputs,t),t.blockSize===32&&e.adapterInfo.isVendor("intel")&&e.adapterInfo.isArchitecture("gen-12lp")?e.compute(wm(e.inputs,t)):e.compute(ym(e.inputs,t))},vm=e=>Ge(e)}),_m,$m,xm,Tm,Sm,km,Am,Em,Cm,zb=te(()=>{"use strict";be(),$e(),xe(),_m=e=>{if(!e||e.length<1)throw new Error("Too few inputs");if(e[0].dataType!==1&&e[0].dataType!==10)throw new Error("Input type must be float or float16.");if(e.length>=2){let t=e[0].dims.length*2===e[1].dims[0];if(e.length===4&&(t=e[3].dims[0]*2===e[1].dims[0]),!t)throw new Error("The pads should be a 1D tensor of shape [2 * input_rank] or [2 * num_axes].")}},$m=(e,t,r)=>{let i="";for(let a=t-1;a>=0;--a)i+=`
            k = i32(${e.indicesGet("indices",a)}) - ${me("uniforms.pads",a,r)};
            if (k < 0) {
              break;
            }
            if (k >= i32(${me("uniforms.x_shape",a,t)})) {
              break;
            }
            offset += k * i32(${me("uniforms.x_strides",a,t)});
        `;return`
          value = ${e.type.value}(uniforms.constant_value);
          for (var i = 0; i < 1; i++) {
            var offset = 0;
            var k = 0;
            ${i}
            value = x[offset];
          }
      `},xm=(e,t,r)=>{let i="";for(let a=t-1;a>=0;--a)i+=`
                k = i32(${e.indicesGet("indices",a)}) - ${me("uniforms.pads",a,r)};
                if (k < 0) {
                  k = -k;
                }
                {
                  let _2n_1 = 2 * (i32(${me("uniforms.x_shape",a,t)}) - 1);
                  k = k % _2n_1;
                  if(k >= i32(${me("uniforms.x_shape",a,t)})) {
                    k = _2n_1 - k;
                  }
                }
                offset += k * i32(${me("uniforms.x_strides",a,t)});
            `;return`
              var offset = 0;
              var k = 0;
              ${i}
              value = x[offset];
          `},Tm=(e,t,r)=>{let i="";for(let a=t-1;a>=0;--a)i+=`
                k = i32(${e.indicesGet("indices",a)}) - ${me("uniforms.pads",a,r)};
                if (k < 0) {
                  k = 0;
                }
                if (k >= i32(${me("uniforms.x_shape",a,t)})) {
                  k = i32(${me("uniforms.x_shape",a,t)}) - 1;
                }
                offset += k * i32(${me("uniforms.x_strides",a,t)});
            `;return`
              var offset = 0;
              var k = 0;
              ${i}
              value = x[offset];
          `},Sm=(e,t,r)=>{let i="";for(let a=t-1;a>=0;--a)i+=`
                k = i32(${e.indicesGet("indices",a)}) - ${me("uniforms.pads",a,r)};
                if (k < 0)  {
                  k += i32(${me("uniforms.x_shape",a,t)}]);
                }
                if (k >= i32(${me("uniforms.x_shape",a,t)})) {
                  k -= i32(${me("uniforms.x_shape",a,t)});
                }
                offset += k * i32(${me("uniforms.x_strides",a,t)});
            `;return`
              var offset = 0;
              var k = 0;
              ${i}
              value = x[offset];
          `},km=(e,t,r)=>{switch(r.mode){case 0:return $m(e,t,r.pads.length);case 1:return xm(e,t,r.pads.length);case 2:return Tm(e,t,r.pads.length);case 3:return Sm(e,t,r.pads.length);default:throw new Error("Invalid mode")}},Am=(e,t)=>{let r=V.padShape(e[0].dims.slice(),t.pads),i=e[0].dims,a=V.size(r),s=[{type:12,data:a},{type:6,data:t.pads}],n=e.length>=3&&e[2].data;t.mode===0&&s.push({type:n?e[2].dataType:1,data:t.value}),s.push(...ye(e[0].dims,r));let o=["rank"],u=d=>{let f=fe("output",e[0].dataType,r.length),c=H("x",e[0].dataType,i.length),h=c.type.value,y=km(f,i.length,t),g=[{name:"output_size",type:"u32"},{name:"pads",type:"i32",length:t.pads.length}];return t.mode===0&&g.push({name:"constant_value",type:n?h:"f32"}),`
            ${d.registerUniforms(g).declareVariables(c,f)}
            ${d.mainStart()}
            ${d.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}

            let indices = ${f.offsetToIndices("global_idx")};

            var value = ${h}(0);
            ${y}
            output[global_idx] = value;
        }`};return{name:"Pad",shaderCache:{hint:`${t.mode}${n}`,inputDependencies:o},getRunData:()=>({outputs:[{dims:r,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(V.size(r)/64)},programUniforms:s}),getShaderSource:u}},Em=(e,t)=>{if(e.length>1){let r=e[1].getBigInt64Array(),i=e.length>=3&&e[2].data?e[2].dataType===10?e[2].getUint16Array()[0]:e[2].getFloat32Array()[0]:0,a=e[0].dims.length,s=new Int32Array(2*a).fill(0);if(e.length>=4){let o=e[3].getBigInt64Array();for(let u=0;u<o.length;u++)s[Number(o[u])]=Number(r[u]),s[Number(o[u])+a]=Number(r[u+o.length])}else r.forEach((o,u)=>s[Number(u)]=Number(o));let n=[];return s.forEach(o=>n.push(o)),{mode:t.mode,value:i,pads:n}}else return t},Cm=(e,t)=>{_m(e.inputs);let r=Em(e.inputs,t);e.compute(Am(e.inputs,r),{inputs:[0]})}}),bi,Do,Bo,No,Po,Im,Om,Uo,Lo,zm,Rm,Go,Mm,Dm,qo,Bm,Nm,Pm,Um,Rb=te(()=>{"use strict";Lt(),be(),$e(),xe(),bi=e=>{if(Ye.webgpu.validateInputContent&&(!e||e.length!==1))throw new Error("Pool ops requires 1 input.")},Do=(e,t,r)=>{let i=t.format==="NHWC",a=e.dims.slice();i&&a.splice(1,0,a.pop());let s=Object.hasOwnProperty.call(t,"dilations"),n=t.kernelShape.slice(),o=t.strides.slice(),u=s?t.dilations.slice():[],d=t.pads.slice();nn.adjustPoolAttributes(r,a,n,o,u,d);let f=nn.computePoolOutputShape(r,a,o,u,n,d,t.autoPad,t.ceilMode),c=Object.assign({},t);s?Object.assign(c,{kernelShape:n,strides:o,pads:d,dilations:u,cacheKey:t.cacheKey}):Object.assign(c,{kernelShape:n,strides:o,pads:d,cacheKey:t.cacheKey});let h=f.slice();return h.push(h.splice(1,1)[0]),[c,i?h:f]},Bo=(e,t)=>{let r=t.format==="NHWC",i=V.size(e),a=V.size(t.kernelShape),s=[{type:12,data:i},{type:12,data:a}],n=[{name:"outputSize",type:"u32"},{name:"kernelSize",type:"u32"}];if(t.kernelShape.length<=2){let o=t.kernelShape[t.kernelShape.length-1],u=t.strides[t.strides.length-1],d=t.pads[t.pads.length/2-1],f=t.pads[t.pads.length-1],c=!!(d+f);s.push({type:12,data:o},{type:12,data:u},{type:12,data:d},{type:12,data:f}),n.push({name:"kw",type:"u32"},{name:"sw",type:"u32"},{name:"pwStart",type:"u32"},{name:"pwEnd",type:"u32"});let h=!1;if(t.kernelShape.length===2){let y=t.kernelShape[t.kernelShape.length-2],g=t.strides[t.strides.length-2],v=t.pads[t.pads.length/2-2],A=t.pads[t.pads.length-2];h=!!(v+A),s.push({type:12,data:y},{type:12,data:g},{type:12,data:v},{type:12,data:A}),n.push({name:"kh",type:"u32"},{name:"sh",type:"u32"},{name:"phStart",type:"u32"},{name:"phEnd",type:"u32"})}return[s,n,!0,c,h]}else{if(r)throw new Error("Pooling with kernelShape.length > 2 is not supported for NHWC format.");let o=V.computeStrides(t.kernelShape);s.push({type:12,data:o},{type:12,data:t.pads},{type:12,data:t.strides}),n.push({name:"kernelStrides",type:"u32",length:o.length},{name:"pads",type:"u32",length:t.pads.length},{name:"strides",type:"u32",length:t.strides.length});let u=t.pads.reduce((d,f)=>d+f);return[s,n,!!u,!1,!1]}},No=(e,t,r,i,a,s,n,o,u,d,f,c)=>{let h=a.format==="NHWC",y=t.type.value,g=fe("output",t.type.tensor,i);if(a.kernelShape.length<=2){let v="",A="",$="",_=r-(h?2:1);if(f?v=`
                for (var i: u32 = 0u; i < uniforms.kw; i++) {
                  xIndices[${_}] = indices[${_}] * uniforms.sw - uniforms.pwStart + i;
                  if (xIndices[${_}] < 0 || xIndices[${_}]
                      >= uniforms.x_shape[${_}]) {
                    pad++;
                    continue;
                  }
                  let x_val = x[${t.indicesToOffset("xIndices")}];
                  ${s}
                }`:v=`
                for (var i: u32 = 0u; i < uniforms.kw; i++) {
                  xIndices[${_}] = indices[${_}] * uniforms.sw - uniforms.pwStart + i;
                  let x_val = x[${t.indicesToOffset("xIndices")}];
                  ${s}
                }`,a.kernelShape.length===2){let E=r-(h?3:2);c?A=`
                for (var j: u32 = 0u; j < uniforms.kh; j++) {
                  xIndices[${E}] = indices[${E}] * uniforms.sh - uniforms.phStart + j;
                  if (xIndices[${E}] < 0 || xIndices[${E}] >= uniforms.x_shape[${E}]) {
                    pad += i32(uniforms.kw);
                    continue;
                  }
              `:A=`
                for (var j: u32 = 0u; j < uniforms.kh; j++) {
                  xIndices[${E}] = indices[${E}] * uniforms.sh - uniforms.phStart + j;
                `,$=`
              }
            `}return`
            ${e.registerUniforms(u).declareVariables(t,g)}

            ${e.mainStart()}
              ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}

              let indices = ${g.offsetToIndices("global_idx")};
              var xIndices = ${g.offsetToIndices("global_idx")};

              var value = ${y}(${o});
              var pad = 0;
              ${A}
              ${v}
              ${$}
              ${n}

              output[global_idx] = value;
            }`}else{if(h)throw new Error("Pooling with kernelShape.length > 2 is not supported for NHWC format.");let v=a.kernelShape.length,A=a.pads.length,$="";return d?$=`
                if (xIndices[j] >= uniforms.x_shape[j]) {
                  pad++;
                  isPad = true;
                  break;
                }
              }
              if (!isPad) {
                let x_val = x[${t.indicesToOffset("xIndices")}];
                ${s}
              }`:$=`
              }
              let x_val = x[${t.indicesToOffset("xIndices")}];
              ${s}
            `,`
            ${e.registerUniforms(u).declareVariables(t,g)}

            ${e.mainStart()}
              ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
              let indices = ${g.offsetToIndices("global_idx")};
              var xIndices = ${g.offsetToIndices("global_idx")};

              var offsets: array<u32, ${v}>;

              var value = ${y}(${o});
              var pad = 0;
              var isPad = false;

              for (var i: u32 = 0u; i < uniforms.kernelSize; i++) {
                var offset = i;
                for (var j = 0u; j < ${v-1}u; j++) {
                  offsets[j] = offset / ${me("uniforms.kernelStrides","j",v)};
                  offset -= offsets[j] * ${me("uniforms.kernelStrides","j",v)};
                }
                offsets[${v-1}] = offset;

                isPad = false;
                for (var j = ${r-v}u; j < ${r}u; j++) {
                  xIndices[j] = indices[j] * ${me("uniforms.strides",`j - ${r-v}u`,v)}
                    + offsets[j - ${r-v}u] - ${me("uniforms.pads","j - 2u",A)};
                  ${$}
              }
              ${n}

              output[global_idx] = value;
            }`}},Po=e=>`${e.format};${e.ceilMode};${e.autoPad};${e.kernelShape.length}`,Im=e=>`${Po(e)};${e.countIncludePad}`,Om=e=>`${Po(e)};${e.storageOrder};${e.dilations}`,Uo=e=>({format:e.format,autoPad:["NOTSET","VALID","SAME_UPPER","SAME_LOWER"][e.auto_pad],ceilMode:e.ceil_mode,kernelShape:e.kernel_shape,strides:e.strides,pads:e.pads}),Lo=(e,t,r,i)=>{let[a,s]=Do(t,i,r),n=H("x",t.dataType,t.dims.length),o=n.type.value,u="value += x_val;",d="";a.countIncludePad?d+=`value /= ${o}(uniforms.kernelSize);`:d+=`value /= ${o}(i32(uniforms.kernelSize) - pad);`;let[f,c,h,y,g]=Bo(s,a);f.push(...ye(t.dims,s));let v=["rank"];return{name:e,shaderCache:{hint:`${i.cacheKey};${h};${y};${g}`,inputDependencies:v},getRunData:()=>({outputs:[{dims:s,dataType:t.dataType}],dispatchGroup:{x:Math.ceil(V.size(s)/64)},programUniforms:f}),getShaderSource:A=>No(A,n,t.dims.length,s.length,a,u,d,0,c,h,y,g)}},zm=e=>{let t=e.count_include_pad!==0,r=Uo(e);if(r.ceilMode!==0)throw new Error("ceil_mode output-shape is computed, but ceil_mode kernel execution (padding/divisor) is not yet implemented in the WebGPU AveragePool kernel");let i={countIncludePad:t,...r,cacheKey:""};return{...i,cacheKey:Im(i)}},Rm=(e,t)=>{bi(e.inputs),e.compute(Lo("AveragePool",e.inputs[0],!1,t))},Go={autoPad:"",ceilMode:0,countIncludePad:!1,kernelShape:[],strides:[],pads:[],storageOrder:0,dilations:[]},Mm=e=>{let t=e.format;return{format:t,...Go,cacheKey:t}},Dm=(e,t)=>{bi(e.inputs),e.compute(Lo("GlobalAveragePool",e.inputs[0],!0,t))},qo=(e,t,r,i)=>{let[a,s]=Do(t,i,r),n=`
      value = max(x_val, value);
    `,o="",u=H("x",t.dataType,t.dims.length),d=["rank"],[f,c,h,y,g]=Bo(s,a);return f.push(...ye(t.dims,s)),{name:e,shaderCache:{hint:`${i.cacheKey};${h};${y};${g}`,inputDependencies:d},getRunData:()=>({outputs:[{dims:s,dataType:t.dataType}],dispatchGroup:{x:Math.ceil(V.size(s)/64)},programUniforms:f}),getShaderSource:v=>No(v,u,t.dims.length,s.length,a,n,o,t.dataType===10?-65504:-1e5,c,h,y,g)}},Bm=(e,t)=>{bi(e.inputs),e.compute(qo("MaxPool",e.inputs[0],!1,t))},Nm=e=>{let t=e.storage_order,r=e.dilations,i=Uo(e);if(t!==0)throw new Error("column major storage order is not yet supported for MaxPool");if(i.ceilMode!==0)throw new Error("ceil_mode output-shape is computed, but ceil_mode kernel execution (padding) is not yet implemented in the WebGPU MaxPool kernel");let a={storageOrder:t,dilations:r,...i,cacheKey:""};return{...a,cacheKey:Om(a)}},Pm=e=>{let t=e.format;return{format:t,...Go,cacheKey:t}},Um=(e,t)=>{bi(e.inputs),e.compute(qo("GlobalMaxPool",e.inputs[0],!0,t))}}),Lm,Gm,qm,Wm,Mb=te(()=>{"use strict";be(),$e(),it(),xe(),Lm=(e,t)=>{if(e.length<2||e.length>3)throw new Error("DequantizeLinear requires 2 or 3 inputs.");if(e.length===3&&e[1].dims===e[2].dims)throw new Error("x-scale and x-zero-point must have the same shape.");if(e.length===3&&e[0].dataType!==e[2].dataType)throw new Error("x and x-zero-point must have the same data type.");if(e[1].dims.length!==0&&e[1].dims.length!==1&&e[1].dims.length!==e[0].dims.length)throw new Error("scale input must be a scalar, a 1D tensor, or have the same rank as the input tensor.");if(e.length>2){if(e[0].dataType!==e[2].dataType)throw new Error("x and x-zero-point must have the same data type.");if(e[1].dims.length!==e[2].dims.length)throw new Error("scale and zero-point inputs must have the same rank.");if(!e[1].dims.map((r,i)=>r===e[2].dims[i]).reduce((r,i)=>r&&i,!0))throw new Error("scale and zero-point inputs must have the same shape.")}if(t.blockSize>0){if(e[1].dims.length===0||e[1].dims.length===1&&e[1].dims[0]===1)throw new Error("blockSize must be set only for block quantization.");if(!e[1].dims.map((a,s)=>s===t.axis||a===e[0].dims[s]).reduce((a,s)=>a&&s,!0))throw new Error("For block qunatization, scale input shape to match the input shape except for the axis");if(e[1].dims.length!==e[0].dims.length)throw new Error("For block qunatization the scale input rank must be the same as the x rank.");let r=e[0].dims[t.axis],i=e[1].dims[t.axis];if(t.blockSize<Math.ceil(r/i)||t.blockSize>Math.ceil(r/(i-1)-1))throw new Error("blockSize must be with in the range [ceil(dI / Si), ceil(dI / (Si - 1) - 1)].")}},Gm=(e,t)=>{let r=V.normalizeAxis(t.axis,e[0].dims.length),i=e[0].dataType,a=i===3,s=e[0].dims,n=e[1].dataType,o=V.size(s),u=i===3||i===2,d=u?[Math.ceil(V.size(e[0].dims)/4)]:e[0].dims,f=e[1].dims,c=e.length>2?e[2]:void 0,h=c?u?[Math.ceil(V.size(c.dims)/4)]:c.dims:void 0,y=f.length===0||f.length===1&&f[0]===1,g=y===!1&&f.length===1,v=nt(o),A=y&&(!u||v===4),$=A?v:1,_=A&&!u?v:1,E=H("input",u?12:i,d.length,_),C=H("scale",n,f.length),M=c?H("zero_point",u?12:i,h.length):void 0,T=fe("output",n,s.length,$),I=[E,C];M&&I.push(M);let x=[d,f];c&&x.push(h);let P=[{type:12,data:o/$},{type:12,data:r},{type:12,data:t.blockSize},...ye(...x,s)],q=L=>{let Y=[{name:"output_size",type:"u32"},{name:"axis",type:"u32"},{name:"block_size",type:"u32"}];return`
      ${L.registerUniforms(Y).declareVariables(...I,T)}
      ${L.mainStart()}
          ${L.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
          let output_indices = ${T.offsetToIndices("global_idx")};

          // Set input x
          ${u?`
            let input = ${E.getByOffset("global_idx / 4")};
            let x_vec = ${a?"unpack4xI8(input)":"unpack4xU8(input)"};
            let x_value = ${$===1?"x_vec[global_idx % 4]":"x_vec"};`:`let x_value = ${E.getByOffset("global_idx")};`};

          // Set scale input
          ${y?`let scale_value= ${C.getByOffset("0")}`:g?`
            let scale_index = ${T.indicesGet("output_indices","uniforms.axis")};
            let scale_value= ${C.getByOffset("scale_index")};`:`
            var scale_indices: ${C.type.indices} = output_indices;
            let index = ${C.indicesGet("scale_indices","uniforms.axis")} / uniforms.block_size;
            ${C.indicesSet("scale_indices","uniforms.axis","index")};
            let scale_value= ${C.getByIndices("scale_indices")};`};

          // Set zero-point input
          ${M?y?u?`
                let zero_point_input = ${M.getByOffset("0")};
                let zero_point_vec =  ${a?"unpack4xI8(zero_point_input)":"unpack4xU8(zero_point_input)"};
                let zero_point_value= zero_point_vec[0]`:`let zero_point_value = ${M.getByOffset("0")}`:g?u?`
                let zero_point_index = ${T.indicesGet("output_indices","uniforms.axis")};
                let zero_point_input = ${M.getByOffset("zero_point_index / 4")};
                let zero_point_vec =  ${a?"unpack4xI8(zero_point_input)":"unpack4xU8(zero_point_input)"};
                let zero_point_value = zero_point_vec[zero_point_index % 4]`:`
                let zero_point_index = ${T.indicesGet("output_indices","uniforms.axis")};
                let zero_point_value = ${M.getByOffset("zero_point_index")};`:u?`
                let zero_point_offset = ${C.indicesToOffset("scale_indices")};
                let zero_point_input = ${M.getByOffset("zero_point_offset / 4")};
                let zero_point_vec = ${a?"unpack4xI8(zero_point_input)":"unpack4xU8(zero_point_input)"};
                let zero_point_value = zero_point_vec[zero_point_offset % 4];`:`let zero_point_value = ${M.getByIndices("scale_indices")};`:`let zero_point_value = ${u?a?"i32":"u32":E.type.value}(0);`};
      // Compute and write output
      ${T.setByOffset("global_idx",`${T.type.value}(x_value - zero_point_value) * scale_value`)};
      }`};return{name:"DequantizeLinear",shaderCache:{hint:t.cacheKey,inputDependencies:M?["rank","rank","rank"]:["rank","rank"]},getShaderSource:q,getRunData:()=>({outputs:[{dims:s,dataType:n}],dispatchGroup:{x:Math.ceil(o/$/64),y:1,z:1},programUniforms:P})}},qm=(e,t)=>{Lm(e.inputs,t),e.compute(Gm(e.inputs,t))},Wm=e=>Ge({axis:e.axis,blockSize:e.blockSize})}),Vm,Fm,Hm,Db=te(()=>{"use strict";Lt(),be(),xe(),Vm=(e,t,r)=>{let i=e===t,a=e<t&&r<0,s=e>t&&r>0;if(i||a||s)throw new Error("Range these inputs' contents are invalid.")},Fm=(e,t,r,i)=>{let a=Math.abs(Math.ceil((t-e)/r)),s=[a],n=a,o=[{type:12,data:n},{type:i,data:e},{type:i,data:r},...ye(s)],u=d=>{let f=fe("output",i,s.length),c=f.type.value,h=[{name:"outputSize",type:"u32"},{name:"start",type:c},{name:"delta",type:c}];return`
        ${d.registerUniforms(h).declareVariables(f)}
        ${d.mainStart()}
        ${d.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
        output[global_idx] = uniforms.start + ${c}(global_idx) * uniforms.delta;
      }`};return{name:"Range",shaderCache:{hint:`${i}`},getShaderSource:u,getRunData:()=>({outputs:[{dims:s,dataType:i}],dispatchGroup:{x:Math.ceil(n/64)},programUniforms:o})}},Hm=e=>{let t=0,r=0,i=0;e.inputs[0].dataType===6?(t=e.inputs[0].getInt32Array()[0],r=e.inputs[1].getInt32Array()[0],i=e.inputs[2].getInt32Array()[0]):e.inputs[0].dataType===1&&(t=e.inputs[0].getFloat32Array()[0],r=e.inputs[1].getFloat32Array()[0],i=e.inputs[2].getFloat32Array()[0]),Ye.webgpu.validateInputContent&&Vm(t,r,i),e.compute(Fm(t,r,i,e.inputs[0].dataType),{inputs:[]})}}),jm,Km,Zm,Ym,Bb=te(()=>{"use strict";be(),$e(),it(),xe(),jm=(e,t,r,i)=>{if(e!=="none"&&i!=="i32"&&i!=="u32"&&i!=="f32")throw new Error(`Input ${i} is not supported with reduction ${e}.`);let a=`{
                var oldValue = 0;
                loop {
                  let newValueF32 =`,s=`;
                  let newValue = bitcast<i32>(newValueF32);
                  let res = atomicCompareExchangeWeak(&${t}, oldValue, newValue);
                  if res.exchanged {
                    break;
                  }
                  oldValue = res.old_value;
                }
              }`;switch(e){case"none":return`${t}=${r};`;case"add":return i==="i32"||i==="u32"?`atomicAdd(&${t}, bitcast<${i}>(${r}));`:`
              ${a}bitcast<${i}>(oldValue) + (${r})${s}`;case"max":return i==="i32"||i==="u32"?`atomicMax(&${t}, bitcast<${i}>(${r}));`:`
                ${a}max(bitcast<f32>(oldValue), (${r}))${s}`;case"min":return i==="i32"||i==="u32"?`atomicMin(&${t}, bitcast<${i}>(${r}));`:`${a}min(bitcast<${i}>(oldValue), (${r}))${s}`;case"mul":return`${a}(bitcast<${i}>(oldValue) * (${r}))${s}`;default:throw new Error(`Reduction ${e} is not supported.`)}},Km=(e,t)=>{let r=e[0].dims,i=e[1].dims,a=r,s=1,n=Math.ceil(V.sizeToDimension(i,i.length-1)/s),o=i[i.length-1],u=V.sizeFromDimension(r,o),d=[{type:12,data:n},{type:12,data:o},{type:12,data:u},...ye(e[1].dims,e[2].dims,a)],f=c=>{let h=H("indices",e[1].dataType,e[1].dims.length),y=H("updates",e[2].dataType,e[2].dims.length,s),g=t.reduction!=="none"&&t.reduction!==""?Hd("output",e[0].dataType,a.length):fe("output",e[0].dataType,a.length,s);return`
      ${c.registerUniform("output_size","u32").registerUniform("last_index_dimension","u32").registerUniform("num_updates_elements","u32").declareVariables(h,y,g)}
      ${c.mainStart()}
        ${c.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
  var data_offset = 0u;
  let indices_start = uniforms.last_index_dimension * global_idx;
  let indices_end = indices_start + uniforms.last_index_dimension;
  for (var i = indices_start; i < indices_end; i++) {
    var index = i32(indices[i].x);
    ${e[0].dims.length===1?`
    let element_count_dim = uniforms.output_strides;
    let dim_value = uniforms.output_shape;`:`
    let element_count_dim = uniforms.output_strides[i - indices_start];
    let dim_value = uniforms.output_shape[i - indices_start];`}
    if (index >= 0) {
      if (index >= i32(dim_value)) {
        index = i32(dim_value - 1);
      }
    } else {
      if (index < -i32(dim_value)) {
        index = 0;
      } else {
        index += i32(dim_value);
      }
    }
    data_offset += u32((u32(index) * element_count_dim));
  }

  for (var i = 0u; i < uniforms.num_updates_elements; i++) {
    let value = updates[uniforms.num_updates_elements * global_idx + i];
    ${jm(t.reduction,"output[data_offset + i]","value",g.type.value)}
  }

      }`};return{name:"ScatterND",shaderCache:{hint:`${t.cacheKey}_${t.reduction}`,inputDependencies:["rank","rank"]},getRunData:()=>({outputs:[{dims:a,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(n/64)},programUniforms:d}),getShaderSource:f}},Zm=e=>Ge({reduction:e.reduction}),Ym=(e,t)=>{e.compute(Km(e.inputs,t),{inputs:[e.inputs[1],e.inputs[2]],outputs:[]})}}),Qm,Xm,Jm,Wo,eg,tg,rg,ag,ig,ng,sg,og,Vo,ug,lg,dg,cg,pg,fg,hg,Nb=te(()=>{"use strict";be(),$e(),it(),xe(),Qm=(e,t)=>{if(e.every(r=>r>0||(()=>{throw new Error("Resize requires scales input values to be positive")})),e.length>0){if(t.mode==="linear"){if(!(e.length===2||e.length===3||e.length===4&&e[0]===1&&e[1]===1||e.length===4&&e[0]===1&&e[3]===1||e.length===5&&e[0]===1&&e[1]===1))throw new Error(`For linear mode, Resize requires scales to be 2D, 3D, 4D with either two outermost or one innermost and
            one outermost scale values equal to 1, or 5D with two outermost scale values equal to 1`)}else if(t.mode==="cubic"&&!(e.length===2||e.length===4&&e[0]===1&&e[1]===1||e.length===4&&e[0]===1&&e[3]===1))throw new Error("Resize requires scales input size to be 2 or 4 for cubic mode")}},Xm=(e,t,r)=>{t.every(a=>a>=0&&a<r||(()=>{throw new Error("Resize requires axes input values to be positive and less than rank")}));let i=new Array(r).fill(1);return t.forEach((a,s)=>i[a]=e[s]),i},Jm=(e,t,r,i,a,s)=>{let[n,o,u]=r>10?[1,2,3]:[-1,e.length>1?1:-1,-1],d=e[0].dims.length;if(n>0&&e.length>n&&e[n].dims.length>0)e[n].getFloat32Array().forEach(f=>s.push(f));else if(t.coordinateTransformMode==="tf_crop_and_resize")throw new Error("Resize requires RoI input to be specified when coordinateTransformMode is tfCropAndResize");if(o>0&&e.length>o&&e[o].dims.length===1&&e[o].dims[0]>0){if(e[o].getFloat32Array().forEach(f=>i.push(f)),i.length!==0&&i.length!==d&&r>=18&&i.length!==t.axes.length)throw new Error("Resize requires scales input size to be same as input rank or axes size for opset 18 and up");Qm(i,t),t.axes.length>0&&Xm(i,t.axes,d).forEach((f,c)=>i[c]=f)}if(u>0&&e.length>u&&e[u].dims.length===1&&e[u].dims[0]>0&&(e[u].getBigInt64Array().forEach(f=>a.push(Number(f))),a.length!==0&&a.length!==d&&r>=18&&a.length!==t.axes.length))throw new Error("Resize requires sizes input size to be same as input rank or axes size for opset 18 and up");if(t.axes.length>0){if(i.length!==0&&i.length!==t.axes.length)throw new Error('Resize requires "scales" input size to be of axes rank when axes attributes is specified');if(a.length!==0&&a.length!==t.axes.length)throw new Error('Resize requires "sizes" input size to be of rank axes rank when axes attributes is specified')}if(typeof i<"u"&&typeof a<"u"&&i.length>0&&a.length>d)throw new Error("Resize requires only of scales or sizes to be specified")},Wo=(e,t,r,i)=>`
  // The whole part and the fractional part are calculated separately due to inaccuracy of floating
  // point division. As an example, f32(21) / f32(7) may evaluate to 2.99... instead of 3, causing an
  // offset-by-one error later in floor().
  let big = (${e}) * (${t});
  let whole = ${i}(big / (${r}));
  let fract = ${i}(big % (${r})) / ${i}(${r});
  return whole + fract;
`,eg=(e,t)=>`fn getOriginalCoordinateFromResizedCoordinate(xResized: u32, xScale: f32, lengthResized: u32,
     lengthOriginal: u32, roiStart: f32, roiEnd: f32) -> ${t} { `+(()=>{switch(e){case"asymmetric":return`
          if (xScale < 1.0 || floor(xScale) != xScale) {
            return ${t}(xResized) / ${t}(xScale);
          } else {
            ${Wo("xResized","lengthOriginal","lengthResized",t)}
          }
        `;case"pytorch_half_pixel":return`if (lengthResized > 1) {
                    return (${t}(xResized) + 0.5) / ${t}(xScale) - 0.5;
                  } else {
                    return 0.0;
                  }`;case"tf_half_pixel_for_nn":return`return (${t}(xResized) + 0.5) / ${t}(xScale);`;case"align_corners":return`if (lengthResized == 1) {
                    return 0.0;
                  } else {
                    ${Wo("xResized","lengthOriginal - 1","lengthResized - 1",t)}
                  }`;case"tf_crop_and_resize":return`if (lengthResized > 1) {
                    return ${t}(roiStart) * ${t}(lengthOriginal - 1) +
                        (${t}(xResized) * ${t}(roiEnd - roiStart) * ${t}(lengthOriginal - 1)) /
                        ${t}(lengthResized - 1);
                  } else {
                    return 0.5 * ${t}(roiStart + roiEnd) * ${t}(lengthOriginal - 1);
                  }`;case"half_pixel_symmetric":return`const outputWidth = ${t}xScale * ${t}(lengthResized);
                  const adjustment = ${t}(lengthResized) / outputWidth;
                  const center = ${t}(lengthOriginal) / 2;
                  const offset = center * (1 - adjustment);
                  return offset + ((${t}(xResized) + 0.5) / ${t}(xScale)) - 0.5;`;case"half_pixel":return`return ((${t}(xResized) + 0.5) / ${t}(xScale)) - 0.5;`;default:throw new Error(`Coordinate transform mode ${e} is not supported`)}})()+"}",tg=(e,t,r)=>`fn getNearestPixelFromOriginal(xOriginal: ${r}, isDownSample: bool) -> ${r} {`+(()=>{switch(e){case"round_prefer_ceil":return"if (fract(xOriginal) == 0.5) {             return ceil(xOriginal);           } else {             return round(xOriginal);           }";case"floor":return"return floor(xOriginal);";case"ceil":return"return ceil(xOriginal);";case"round_prefer_floor":return"if (fract(xOriginal) == 0.5) {                     return floor(xOriginal);                   } else {                     return round(xOriginal);                   }";default:if(t<11)return"if (isDownSample)                     {                       return ceil(xOriginal);                     } else {                       return xOriginal;                     }";throw new Error(`Nearest mode ${e} is not supported`)}})()+"}",rg=(e,t,r)=>{let i=new Array(r).fill(0).concat(new Array(r).fill(1)),a=e.length===0?i:e.slice();return t.length>0?(t.forEach((s,n)=>{i[s]=a[n],i[n+r]=a[t.length+n]}),i):a},ag=(e,t,r,i)=>{let a=[];if(r.length>0)if(i.length>0){if(e.forEach(s=>a.push(s)),Math.max(...i)>e.length)throw new Error("axes is out of bound");i.forEach((s,n)=>a[s]=r[n])}else r.forEach(s=>a.push(s));else{if(t.length===0)throw new Error("Resize requires either scales or sizes.");a=e.map((s,n)=>Math.round(s*t[n]))}return a},ig=(e,t,r)=>{let i=(()=>{switch(r.keepAspectRatioPolicy){case"not_larger":return r.axes.length>0?Math.min(...r.axes.map(s=>t[s]),Number.MAX_VALUE):Math.min(...t,Number.MAX_VALUE);case"not_smaller":return r.axes.length>0?Math.max(...r.axes.map(s=>t[s]),Number.MIN_VALUE):Math.max(...t,Number.MIN_VALUE);default:throw new Error(`Keep aspect ratio policy ${r.keepAspectRatioPolicy} is not supported`)}})();t.fill(1,0,t.length);let a=e.slice();return r.axes.length>0?(r.axes.forEach(s=>t[s]=i),r.axes.forEach(s=>a[s]=Math.round(e[s]*t[s]))):(t.fill(i,0,t.length),a.forEach((s,n)=>a[n]=Math.round(s*t[n]))),a},ng=(e,t,r,i,a)=>`
    fn calculateOriginalIndicesFromOutputIndices(output_indices: ${e.type.indices}) -> array<${e.type.value}, ${r.length}> {
      var original_indices: array<${e.type.value}, ${r.length}>;
      for (var i:u32 = 0; i < ${r.length}; i++) {
        var output_index = ${e.indicesGet("output_indices","i")};
        var scale = ${me("uniforms.scales","i",i)};
        var roi_low = ${me("uniforms.roi","i",a)};
        var roi_hi = ${me("uniforms.roi",`i + ${t.length}`,a)};
        if (scale == 1.0) {
          original_indices[i] = ${e.type.value}(output_index);
        } else {
          var input_shape_i = ${me("uniforms.input_shape","i",t.length)};
          var output_shape_i = ${me("uniforms.output_shape","i",r.length)};
          original_indices[i] = getOriginalCoordinateFromResizedCoordinate(output_index, scale, output_shape_i,
                                                                           input_shape_i, roi_low, roi_hi);
        }
      }
      return original_indices;
    }`,sg=(e,t,r,i,a,s,n)=>`
    fn calculateInputIndicesFromOutputIndices(output_indices: ${t.type.indices}) -> ${e.type.indices} {
      var input_indices: ${e.type.indices};
      for (var i:u32 = 0; i < ${i.length}; i++) {
        var output_index = ${t.indicesGet("output_indices","i")};
        var input_index: u32;
        var scale = ${me("uniforms.scales","i",a)};
        if (scale == 1.0) {
          input_index = output_index;
        } else {
          var roi_low = ${me("uniforms.roi","i",s)};
          var roi_hi = ${me("uniforms.roi",`i + ${r.length}`,s)};
          var input_shape_i = ${me("uniforms.input_shape","i",r.length)};
          var output_shape_i = ${me("uniforms.output_shape","i",i.length)};
          var original_idx = getOriginalCoordinateFromResizedCoordinate(output_index, scale, output_shape_i,
                                                                        input_shape_i, roi_low, roi_hi);
          if (!${n} || (original_idx >= 0 && original_idx < ${t.type.value}(input_shape_i))) {
            if (original_idx < 0) {
              input_index = 0;
            } else if (original_idx > ${t.type.value}(input_shape_i - 1)) {
              input_index = input_shape_i - 1;
            } else {
              input_index = u32(getNearestPixelFromOriginal(original_idx, scale < 1));
            }
          } else {
            input_index = u32(original_idx);
          }
        }
        ${e.indicesSet("input_indices","i","input_index")}
      }
      return input_indices;
    }`,og=(e,t)=>`
    fn checkInputIndices(input_indices: ${e.type.indices}) -> bool {
      for (var i:u32 = 0; i < ${t.length}; i++) {
        var input_index = ${e.indicesGet("input_indices","i")};
        if (input_index < 0 || input_index >= ${me("uniforms.input_shape","i",t.length)}) {
          return false;
        }
      }
      return true;
    }`,Vo=(e,t,r,i)=>e.rank>i?`
    ${e.indicesSet("input_indices",t,"channel")};
    ${e.indicesSet("input_indices",r,"batch")};
`:"",ug=(e,t,r,i,a)=>{let[s,n,o,u]=r.length===2?[-1,0,1,-1]:[0,2,3,1],d=e.type.value;return`
    fn getInputValue(batch: u32, channel: u32, row: u32, col: u32) -> ${d} {
      var input_indices: ${e.type.indices};
      ${e.indicesSet("input_indices",n,`max(0, min(row, ${r[n]} - 1))`)};
      ${e.indicesSet("input_indices",o,`max(0, min(col, ${r[o]} - 1))`)};
      ${Vo(e,u,s,2)}
      return ${e.getByIndices("input_indices")};
    }

    fn bilinearInterpolation(output_indices: ${t.type.indices}) -> ${d} {
      var originalIndices = calculateOriginalIndicesFromOutputIndices(output_indices);
      var row:${d} = originalIndices[${n}];
      var col:${d} = originalIndices[${o}];
      ${i?`if (row < 0 || row > (${r[n]} - 1) || col < 0 || col > (${r[o]} - 1)) {
        return ${a};
      }`:""};
      row = max(0, min(row, ${r[n]} - 1));
      col = max(0, min(col, ${r[o]} - 1));
      var row1: u32 = u32(row);
      var col1: u32 = u32(col);
      var row2: u32 = u32(row + 1);
      var col2: u32 = u32(col + 1);
      var channel: u32 = ${r.length>2?`u32(originalIndices[${u}])`:"0"};
      var batch: u32 =  ${r.length>2?`u32(originalIndices[${s}])`:"0"};
      var x11: ${d} = getInputValue(batch, channel, row1, col1);
      var x12: ${d} = getInputValue(batch, channel, row1, col2);
      var x21: ${d} = getInputValue(batch, channel, row2, col1);
      var x22: ${d} = getInputValue(batch, channel, row2, col2);
      var dx1: ${d} = abs(row - ${d}(row1));
      var dx2: ${d} = abs(${d}(row2) - row);
      var dy1: ${d} = abs(col - ${d}(col1));
      var dy2: ${d} = abs(${d}(col2) - col);
      if (row1 == row2) {
        dx1 = 0.5;
        dx2 = 0.5;
      }
      if (col1 == col2) {
        dy1 = 0.5;
        dy2 = 0.5;
      }
      return (x11 * dx2 * dy2 + x12 * dx2 * dy1 + x21 * dx1 * dy2 + x22 * dx1 * dy1);
    }`},lg=(e,t,r,i,a,s,n,o,u,d)=>{let f=r.length===2,c=!0,[h,y]=f?[0,1]:c?[2,3]:[1,2],g=e.type.value,v=A=>{let $=A===h?"row":"col";return`
      fn ${$}CubicInterpolation(input_indices: ${e.type.indices}, output_indices: ${t.type.indices}) -> ${g} {
        var output_index = ${t.indicesGet("output_indices",A)};
        var originalIdx: ${g} = getOriginalCoordinateFromResizedCoordinate(output_index, ${a[A]},
        ${i[A]}, ${r[A]}, ${s[A]}, ${s[A]} + ${r.length});
        var fractOriginalIdx: ${g} = originalIdx - floor(originalIdx);
        var coefs = getCubicInterpolationCoefs(fractOriginalIdx);

        if (${o} && (originalIdx < 0 || originalIdx > (${r[A]} - 1))) {
          return ${u};
        }
        var data: array<${g}, 4> = array<${g}, 4>(0.0, 0.0, 0.0, 0.0);
        for (var i: i32 = -1; i < 3; i++) {
          var ${$}: ${g} = originalIdx + ${g}(i);
          if (${$} < 0 || ${$} >= ${r[A]}) {
            ${d?`coefs[i + 1] = 0.0;
                        continue;`:o?`return ${u};`:`${$} = max(0, min(${$}, ${r[A]} - 1));`};
          }
        var input_indices_copy: ${e.type.indices} = input_indices;
          ${e.indicesSet("input_indices_copy",A,`u32(${$})`)};
          data[i + 1] = ${A===h?e.getByIndices("input_indices_copy"):"rowCubicInterpolation(input_indices_copy, output_indices)"};
        }
        return cubicInterpolation1D(data, coefs);
      }`};return`
    ${v(h)};
    ${v(y)};
  fn getCubicInterpolationCoefs(s: ${g}) -> array<${g}, 4> {
    var absS = abs(s);
    var coeffs: array<${g}, 4> = array<${g}, 4>(0.0, 0.0, 0.0, 0.0);
    var oneMinusAbsS: ${g} = 1.0 - absS;
    var twoMinusAbsS: ${g} = 2.0 - absS;
    var onePlusAbsS: ${g} = 1.0 + absS;
    coeffs[0] = ((${n} * onePlusAbsS - 5 * ${n}) * onePlusAbsS + 8 * ${n}) * onePlusAbsS - 4 * ${n};
    coeffs[1] = ((${n} + 2) * absS - (${n} + 3)) * absS * absS + 1;
    coeffs[2] = ((${n} + 2) * oneMinusAbsS - (${n} + 3)) * oneMinusAbsS * oneMinusAbsS + 1;
    coeffs[3] = ((${n} * twoMinusAbsS - 5 * ${n}) * twoMinusAbsS + 8 * ${n}) * twoMinusAbsS - 4 * ${n};
    return coeffs;
  }

  fn cubicInterpolation1D(x: array<${g}, 4>, coefs: array<${g}, 4>) -> ${g} {
    var coefsSum: ${g} = coefs[0] + coefs[1] + coefs[2] + coefs[3];
    return (x[0] * coefs[0] + x[1] * coefs[1]+ x[2] * coefs[2]+ x[3] * coefs[3]) / coefsSum;
  }

  fn bicubicInterpolation(output_indices: ${t.type.indices}) -> ${g} {
    var input_indices: ${e.type.indices} = output_indices;
    return colCubicInterpolation(input_indices, output_indices);
  }
    `},dg=(e,t,r,i,a)=>{let[s,n,o,u,d]=r.length===3?[-1,0,1,2,-1]:[0,2,3,4,1],f=e.type.value;return`
    fn getInputValue(batch: u32, channel: u32, depth:u32, height: u32, width: u32) -> ${f} {
      var input_indices: ${e.type.indices};
      ${e.indicesSet("input_indices",n,`max(0, min(depth, ${r[n]} - 1))`)};
      ${e.indicesSet("input_indices",o,`max(0, min(height, ${r[o]} - 1))`)};
      ${e.indicesSet("input_indices",u,`max(0, min(width, ${r[u]} - 1))`)};
      ${Vo(e,d,s,3)}
      return ${e.getByIndices("input_indices")};
    }

    fn trilinearInterpolation(output_indices: ${t.type.indices}) -> ${f} {
      var originalIndices = calculateOriginalIndicesFromOutputIndices(output_indices);
      var depth:${f} = originalIndices[${n}];
      var height:${f} = originalIndices[${o}];
      var width:${f} = originalIndices[${u}];
      ${i?`if (depth < 0 || depth > (${r[n]} - 1) || height < 0 || height > (${r[o]} - 1) || width < 0 || (width > ${r[u]} - 1)) {
      return ${a};
        }`:""};

    depth = max(0, min(depth, ${r[n]} - 1));
      height = max(0, min(height, ${r[o]} - 1));
      width = max(0, min(width, ${r[u]} - 1));
      var depth1: u32 = u32(depth);
      var height1: u32 = u32(height);
      var width1: u32 = u32(width);
      var depth2: u32 = u32(depth + 1);
      var height2: u32 = u32(height + 1);
      var width2: u32 = u32(width + 1);
      var channel: u32 = ${r.length>3?`u32(originalIndices[${d}])`:"0"};
      var batch: u32 =  ${r.length>3?`u32(originalIndices[${s}])`:"0"};

      var x111: ${f} = getInputValue(batch, channel, depth1, height1, width1);
      var x112: ${f} = getInputValue(batch, channel, depth1, height1, width2);
      var x121: ${f} = getInputValue(batch, channel, depth1, height2, width1);
      var x122: ${f} = getInputValue(batch, channel, depth1, height2, width2);
      var x211: ${f} = getInputValue(batch, channel, depth2, height1, width1);
      var x212: ${f} = getInputValue(batch, channel, depth2, height1, width2);
      var x221: ${f} = getInputValue(batch, channel, depth2, height2, width1);
      var x222: ${f} = getInputValue(batch, channel, depth2, height2, width2);
      var dx1: ${f} = abs(depth - ${f}(depth1));
      var dx2: ${f} = abs(${f}(depth2) - depth);
      var dy1: ${f} = abs(height - ${f}(height1));
      var dy2: ${f} = abs(${f}(height2) - height);
      var dz1: ${f} = abs(width - ${f}(width1));
      var dz2: ${f} = abs(${f}(width2) - width);
      if (depth1 == depth2) {
        dx1 = 0.5;
        dx2 = 0.5;
      }
      if (height1 == height2) {
        dy1 = 0.5;
        dy2 = 0.5;
      }
      if (width1 == width2) {
        dz1 = 0.5;
        dz2 = 0.5;
      }
      return (x111 * dx2 * dy2 * dz2 + x112 * dx2 * dy2 * dz1 + x121 * dx2 * dy1 *dz2 + x122 * dx2 * dy1 * dz1 +
              x211 * dx1 * dy2 * dz2 + x212 * dx1 * dy2 * dz1 + x221 * dx1 * dy1 *dz2 + x222 * dx1 * dy1 * dz1);
    }`},cg=(e,t,r,i,a,s)=>{let n=e.dims,o=rg(s,t.axes,n.length),u=ag(n,i,a,t.axes),d=i.slice();i.length===0&&(d=n.map((_,E)=>_===0?1:u[E]/_),t.keepAspectRatioPolicy!=="stretch"&&(u=ig(n,d,t)));let f=fe("output",e.dataType,u.length),c=H("input",e.dataType,n.length),h=V.size(u),y=n.length===u.length&&n.every((_,E)=>_===u[E]),g=t.coordinateTransformMode==="tf_crop_and_resize",v=t.extrapolationValue,A=c.type.value,$=_=>`
      ${y?"":`
      ${eg(t.coordinateTransformMode,A)};
      ${(()=>{switch(t.mode){case"nearest":return`
              ${og(c,n)};
              ${tg(t.nearestMode,r,A)};
              ${sg(c,f,n,u,d.length,o.length,g)};
              `;case"linear":return`
              ${ng(f,n,u,d.length,o.length)};
              ${(()=>{if(n.length===2||n.length===4)return`${ug(c,f,n,g,v)}`;if(n.length===3||n.length===5)return`${dg(c,f,n,g,v)}`;throw Error("Linear mode only supports input dims 2, 3, 4 and 5 are supported in linear mode.")})()};
            `;case"cubic":return`
            ${(()=>{if(n.length===2||n.length===4)return`${lg(c,f,n,u,d,o,t.cubicCoeffA,g,t.extrapolationValue,t.excludeOutside)}`;throw Error("Cubic mode only supports input dims 2 and 4 are supported in linear mode.")})()};
            `;default:throw Error("Invalid resize mode")}})()};
      `}
      ${_.registerUniform("output_size","u32").registerUniform("scales","f32",d.length).registerUniform("roi","f32",o.length).declareVariables(c,f)}
      ${_.mainStart()}
        ${_.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
        ${y?"output[global_idx] = input[global_idx];":`
        let output_indices = ${f.offsetToIndices("global_idx")};
        var input_indices: ${c.type.indices};
        ${(()=>{switch(t.mode){case"nearest":return`input_indices = calculateInputIndicesFromOutputIndices(output_indices);
                if (checkInputIndices(input_indices)) {
                  output[global_idx] = ${c.getByIndices("input_indices")};
                } else {
                  output[global_idx] = ${t.extrapolationValue};
                }`;case"linear":return`output[global_idx] = ${n.length===2||n.length===4?"bilinearInterpolation":"trilinearInterpolation"}(output_indices);`;case"cubic":return"output[global_idx] = bicubicInterpolation(output_indices);";default:throw Error(`Unsupported resize mode: ${t.mode}`)}})()};
`}
      }`;return{name:"Resize",shaderCache:{hint:`${t.cacheKey}|${r}|${d.length>0?t.mode==="cubic"?d:d.length:""}|${a.length>0?a:""}|${o.length>0?o:""}|${y}|${t.mode==="nearest"?n.length:n}`,inputDependencies:["rank"]},getShaderSource:$,getRunData:()=>({outputs:[{dims:u,dataType:e.dataType}],dispatchGroup:{x:Math.ceil(h/64)},programUniforms:[{type:12,data:h},{type:1,data:d},{type:1,data:o},...ye(n,u)]})}},pg=e=>{let t=e.customDataBuffer;return new Uint32Array(t.buffer,t.byteOffset,1)[0]},fg=(e,t)=>{let r=[],i=[],a=[],s=pg(e);if(t.antialias!==0)throw Error("Only default value (0) for Antialias attribute is supported");Jm(e.inputs,t,s,r,i,a),e.compute(cg(e.inputs[0],t,s,r,i,a),{inputs:[0]})},hg=e=>{let t=e.antialias,r=e.axes,i=e.coordinateTransformMode,a=e.cubicCoeffA,s=e.excludeOutside!==0,n=e.extrapolationValue,o=e.keepAspectRatioPolicy,u=e.mode,d=e.nearestMode===""?"simple":e.nearestMode;return Ge({antialias:t,axes:r,coordinateTransformMode:i,cubicCoeffA:a,excludeOutside:s,extrapolationValue:n,keepAspectRatioPolicy:o,mode:u,nearestMode:d})}}),mg,gg,yg,Pb=te(()=>{"use strict";be(),$e(),xe(),mg=e=>{if(!e||e.length<3)throw new Error("layerNorm requires at least 3 inputs.");let t=e[0],r=e[1],i=e[2];if(t.dataType!==r.dataType||t.dataType!==i.dataType)throw new Error("All inputs must have the same data type");if(t.dims.length!==3&&t.dims.length!==2)throw new Error("Input must be 2D or 3D");if(r.dims.length!==3&&r.dims.length!==2)throw new Error("Skip must be 2D or 3D");let a=t.dims[t.dims.length-1],s=t.dims[t.dims.length-2];if(r.dims[r.dims.length-1]!==a)throw new Error("Skip must have the same hidden size as input");if(r.dims[r.dims.length-2]!==s)throw new Error("Skip must have the same sequence length as input");if(i.dims.length!==1)throw new Error("Gamma must be 1D");if(i.dims[i.dims.length-1]!==a)throw new Error("Gamma must have the same hidden size as input");if(e.length>3){let n=e[3];if(n.dims.length!==1)throw new Error("Beta must be 1D");if(n.dims[n.dims.length-1]!==a)throw new Error("Beta must have the same hidden size as input")}if(e.length>4){let n=e[4];if(n.dims.length!==1)throw new Error("Bias must be 1D");if(n.dims[n.dims.length-1]!==a)throw new Error("Bias must have the same hidden size as input")}},gg=(e,t,r,i)=>{let a=t.simplified,s=e[0].dims,n=V.size(s),o=s,u=n,d=s.slice(-1)[0],f=i?s.slice(0,-1).concat(1):[],c=!a&&e.length>3,h=e.length>4,y=i&&r>1,g=i&&r>2,v=r>3,A=64,$=nt(d),_=[{type:12,data:u},{type:12,data:$},{type:12,data:d},{type:1,data:t.epsilon}],E=M=>{let T=[{name:"output_size",type:"u32"},{name:"components",type:"u32"},{name:"hidden_size",type:"u32"},{name:"epsilon",type:"f32"}],I=[H("x",e[0].dataType,e[0].dims,$),H("skip",e[1].dataType,e[1].dims,$),H("gamma",e[2].dataType,e[2].dims,$)];c&&I.push(H("beta",e[3].dataType,e[3].dims,$)),h&&I.push(H("bias",e[4].dataType,e[4].dims,$)),I.push(fe("output",e[0].dataType,o,$)),y&&I.push(fe("mean_output",1,f)),g&&I.push(fe("inv_std_output",1,f)),v&&I.push(fe("input_skip_bias_sum",e[0].dataType,o,$));let x=pt(e[0].dataType),P=pt(1,$);return`

      ${M.registerUniforms(T).declareVariables(...I)}
      var<workgroup> sum_shared : array<${P}, ${A}>;
      var<workgroup> sum_squared_shared : array<${P}, ${A}>;

      ${M.mainStart([A,1,1])}
        let ix = local_id.x;
        let iy = global_id.x / ${A};

        let hidden_size_vectorized: u32 = uniforms.hidden_size / uniforms.components;
        var stride = hidden_size_vectorized / ${A};
        let offset = ix * stride + iy * hidden_size_vectorized;
        let offset1d = stride * ix;
        if (ix == ${A-1}) {
          stride = hidden_size_vectorized - stride * ix;
        }
        for (var i: u32 = 0; i < stride; i++) {
          let skip_value = skip[offset + i];
          let bias_value = ${h?"bias[offset1d + i]":x+"(0.0)"};
          let input_value = x[offset + i];
          let value = input_value + skip_value + bias_value;
          ${v?"input_skip_bias_sum[offset + i] = value;":""}
          output[offset + i] = value;
          let f32_value = ${Ea(x,$,"value")};
          sum_shared[ix] += f32_value;
          sum_squared_shared[ix] += f32_value * f32_value;
        }
        workgroupBarrier();

        var reduce_size : u32 = ${A};
        for (var curr_size = reduce_size >> 1;  curr_size > 0; curr_size = reduce_size >> 1) {
          reduce_size = curr_size + (reduce_size & 1);
          if (ix < curr_size) {
            sum_shared[ix] += sum_shared[ix + reduce_size];
            sum_squared_shared[ix] += sum_squared_shared[ix + reduce_size];
          }
          workgroupBarrier();
        }

        let sum = sum_shared[0];
        let square_sum = sum_squared_shared[0];
        let mean = ${Ir("sum",$)} / f32(uniforms.hidden_size);
        let inv_std_dev = inverseSqrt(${Ir("square_sum",$)} / f32(uniforms.hidden_size) ${a?"":"- mean * mean"} + uniforms.epsilon);
        ${y?"mean_output[global_idx] = mean;":""}
        ${g?"inv_std_output[global_idx] = inv_std_dev;":""}

        for (var i: u32 = 0; i < stride; i++) {
          output[offset + i] = (output[offset + i] ${a?"":`- ${x}(mean)`}) *
            ${x}(inv_std_dev) * gamma[offset1d + i]
            ${c?"+ beta[offset1d + i]":""};
        }
      }`},C=[{dims:o,dataType:e[0].dataType}];return r>1&&C.push({dims:f,dataType:1}),r>2&&C.push({dims:f,dataType:1}),r>3&&C.push({dims:s,dataType:e[0].dataType}),{name:"SkipLayerNormalization",shaderCache:{hint:`${$};${y};${g};${v}`,inputDependencies:e.map((M,T)=>"type")},getShaderSource:E,getRunData:()=>({outputs:C,dispatchGroup:{x:Math.ceil(u/d)},programUniforms:_})}},yg=(e,t)=>{mg(e.inputs);let r=[0];e.outputCount>1&&r.push(-3),e.outputCount>2&&r.push(-3),e.outputCount>3&&r.push(3),e.compute(gg(e.inputs,t,e.outputCount,!1),{outputs:r})}}),wg,vi,bg,Fo,vg,_g,$g,xg,Ub=te(()=>{"use strict";be(),$e(),it(),xe(),wg=(e,t)=>{if(!e||e.length<1)throw new Error("too few inputs");if(t.axes.length!==0){if(t.axes.length!==t.starts.length||t.axes.length!==t.ends.length)throw new Error("axes, starts and ends must have the same length")}else if(t.starts.length!==t.ends.length)throw new Error("starts and ends must have the same length");e.slice(1).forEach((r,i)=>{if(e[i+1].dataType!==6&&e[i+1].dataType!==7)throw new Error(`Input ${i} must be an array of int32 or int64`)})},vi=(e,t)=>{let r=[];if(e.length>t)if(e[t].dataType===7)e[t].getBigInt64Array().forEach(i=>r.push(Number(i)));else if(e[t].dataType===6)e[t].getInt32Array().forEach(i=>r.push(Number(i)));else throw new Error(`Input ${t} must be an array of int32 or int64`);return r},bg=(e,t)=>{if(e.length>1){let r=vi(e,1),i=vi(e,2),a=vi(e,3);return a.length===0&&(a=[...Array(e[0].dims.length).keys()]),Ge({starts:r,ends:i,axes:a})}else return t},Fo=(e,t,r,i,a)=>{let s=e;return e<0&&(s+=r[i[t]]),a[t]<0?Math.max(0,Math.min(s,r[i[t]]-1)):Math.max(0,Math.min(s,r[i[t]]))},vg=(e,t,r)=>`fn calculateInputIndices(output_indices: ${t.type.indices}) -> ${e.type.indices} {
          var input_indices: ${e.type.indices};
          var carry = 0u;
          for (var i = ${r.length-1}; i >= 0; i--) {
            let input_shape_i = ${me("uniforms.input_shape","i",r.length)};
            let steps_i = ${me("uniforms.steps","i",r.length)};
            let signs_i = ${me("uniforms.signs","i",r.length)};
            let starts_i = ${me("uniforms.starts","i",r.length)};
            var output_index = ${t.indicesGet("output_indices","i")};
            var input_index = output_index * steps_i + starts_i + carry;
            carry = input_index / input_shape_i;
            input_index = input_index % input_shape_i;
            if (signs_i < 0) {
              input_index = input_shape_i - input_index - 1u + starts_i;
            }
            ${e.indicesSet("input_indices","i","input_index")};
          }
          return input_indices;
      }`,_g=(e,t)=>{let r=e[0].dims,i=V.size(r),a=t.axes.length>0?V.normalizeAxes(t.axes,r.length):[...Array(r.length).keys()],s=vi(e,4);s.forEach($=>$!==0||(()=>{throw new Error("step cannot be 0")})),s.length===0&&(s=Array(a.length).fill(1));let n=t.starts.map(($,_)=>Fo($,_,r,a,s)),o=t.ends.map(($,_)=>Fo($,_,r,a,s));if(a.length!==n.length||a.length!==o.length)throw new Error("start, ends and axes should have the same number of elements");if(a.length!==r.length)for(let $=0;$<r.length;++$)a.includes($)||(n.splice($,0,0),o.splice($,0,r[$]),s.splice($,0,1));let u=s.map($=>Math.sign($));s.forEach(($,_,E)=>{if($<0){let C=(o[_]-n[_])/$,M=n[_],T=M+C*s[_];n[_]=T,o[_]=M,E[_]=-$}});let d=r.slice(0);a.forEach(($,_)=>{d[$]=Math.ceil((o[$]-n[$])/s[$])});let f={dims:d,dataType:e[0].dataType},c=fe("output",e[0].dataType,d.length),h=H("input",e[0].dataType,e[0].dims.length),y=V.size(d),g=[{name:"outputSize",type:"u32"},{name:"starts",type:"u32",length:n.length},{name:"signs",type:"i32",length:u.length},{name:"steps",type:"u32",length:s.length}],v=[{type:12,data:y},{type:12,data:n},{type:6,data:u},{type:12,data:s},...ye(e[0].dims,d)],A=$=>`
      ${$.registerUniforms(g).declareVariables(h,c)}
        ${vg(h,c,r)}
        ${$.mainStart()}
          ${$.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.outputSize")}
          let output_indices = ${c.offsetToIndices("global_idx")};
          let input_indices = calculateInputIndices(output_indices);
          ${c.setByOffset("global_idx",h.getByIndices("input_indices"))}
      }`;return{name:"Slice",shaderCache:{hint:`${u.length}_${n.length}_${s.length}`,inputDependencies:["rank"]},getShaderSource:A,getRunData:()=>({outputs:[f],dispatchGroup:{x:Math.ceil(i/64)},programUniforms:v})}},$g=(e,t)=>{wg(e.inputs,t);let r=bg(e.inputs,t);e.compute(_g(e.inputs,r),{inputs:[0]})},xg=e=>{let t=e.starts,r=e.ends,i=e.axes;return Ge({starts:t,ends:r,axes:i})}}),Tg,Sg,kg,Ag,Lb=te(()=>{"use strict";be(),$e(),it(),Or(),xe(),Tg=e=>{if(!e||e.length!==1)throw new Error("Softmax op requires 1 input.")},Sg=(e,t)=>{let r=e.inputs[0],i=r.dims,a=V.size(i),s=i.length,n=V.normalizeAxis(t.axis,s),o=n<i.length-1,u,d=[];o?(d=Array.from({length:s},(I,x)=>x),d[n]=s-1,d[s-1]=n,u=e.compute(zt(r,d),{inputs:[r],outputs:[-1]})[0]):u=r;let f=u.dims,c=f[s-1],h=a/c,y=nt(c),g=c/y,v=64;h===1&&(v=256);let A=(I,x)=>x===4?`max(max(${I}.x, ${I}.y), max(${I}.z, ${I}.w))`:x===2?`max(${I}.x, ${I}.y)`:x===3?`max(max(${I}.x, ${I}.y), ${I}.z)`:I,$=H("x",u.dataType,u.dims,y),_=fe("result",u.dataType,u.dims,y),E=$.type.value,C=pt(u.dataType)==="f32"?`var threadMax = ${E}(-3.4028234663852886e+38f);`:`var threadMax = ${E}(-65504.0h);`,M=I=>`
      var<workgroup> rowMaxShared : ${E};
      var<workgroup> rowSumShared : ${E};
      var<workgroup> threadShared : array<${E}, ${v}>;

      fn getValue(row: i32, col: i32, row_stride: i32) -> ${E} {
        let index = row * row_stride + col;
        return x[index];
      }

      fn setValue(row: i32, col: i32, row_stride: i32, value: ${E}) {
        let index = row * row_stride + col;
        result[index] = value;
      }
      ${I.registerUniform("packedCols","i32").declareVariables($,_)}
      ${I.mainStart(v)}
        let gindex = i32(global_idx);
        let lindex = i32(local_idx);
        const wg = ${v};
        let row = gindex / wg;
        let cols = uniforms.packedCols;
        let row_stride : i32 = uniforms.packedCols;

        // find the rows max
        ${C}
        for (var col = lindex; col < cols; col += wg) {
          let value = getValue(row, col, row_stride);
          threadMax = max(threadMax, value);
        }
        if (lindex < cols) {
          threadShared[lindex] = threadMax;
        }
        workgroupBarrier();

        var reduceSize = min(cols, wg);
        for (var currSize = reduceSize >> 1;  currSize > 0; currSize = reduceSize >> 1) {
          reduceSize = currSize + (reduceSize & 1);
          if (lindex < currSize) {
            threadShared[lindex] = max(threadShared[lindex], threadShared[lindex + reduceSize]);
          }
          workgroupBarrier();
        }
        if (lindex == 0) {
          rowMaxShared = ${E}(${A("threadShared[0]",y)});
        }
        workgroupBarrier();

        // find the rows sum
        var threadSum = ${E}(0.0);
        for (var col = lindex; col < cols; col += wg) {
          let subExp = exp(getValue(row, col, row_stride) - rowMaxShared);
          threadSum += subExp;
        }
        threadShared[lindex] = threadSum;
        workgroupBarrier();

        for (var currSize = wg >> 1;  currSize > 0; currSize = currSize >> 1) {
          if (lindex < currSize) {
            threadShared[lindex] = threadShared[lindex] + threadShared[lindex + currSize];
          }
          workgroupBarrier();
        }
        if (lindex == 0) {
          rowSumShared = ${E}(${Ir("threadShared[0]",y)});
        }
        workgroupBarrier();

        // calculate final value for each element in the row
        for (var col = lindex; col < cols; col += wg) {
          var value = exp(getValue(row, col, row_stride) - rowMaxShared) / rowSumShared;
          // max operation protects against NaN since all values should be >=0
          value = max(value, ${E}(0.0));
          setValue(row, col, row_stride, value);
        }
      }`,T=e.compute({name:"Softmax",shaderCache:{hint:`${y};${v}`,inputDependencies:["type"]},getRunData:()=>({outputs:[{dims:f,dataType:u.dataType}],dispatchGroup:{x:h},programUniforms:[{type:6,data:g}]}),getShaderSource:M},{inputs:[u],outputs:[o?-1:0]})[0];o&&e.compute(zt(T,d),{inputs:[T]})},kg=(e,t)=>{Tg(e.inputs),Sg(e,t)},Ag=e=>Ge({axis:e.axis})}),Ho,Eg,Cg,Ig,Og,Gb=te(()=>{"use strict";be(),$e(),xe(),Ho=e=>Array.from(e.getBigInt64Array(),Number),Eg=e=>{if(!e||e.length!==2)throw new Error("Tile requires 2 inputs.");if(e[0].dataType!==1&&e[0].dataType!==10&&e[0].dataType!==6&&e[0].dataType!==12)throw new Error("Tile only support float, float16, int32, and uint32 data types");if(e[1].dataType!==7)throw new Error("Tile `repeats` input should be of int64 data type");if(e[1].dims.length!==1)throw new Error("Tile `repeats` input should be 1-D");if(Ho(e[1]).length!==e[0].dims.length)throw new Error("Tile `repeats` input should have same number of elements as rank of input data tensor")},Cg=(e,t)=>{let r=[];for(let i=0;i<e.length;++i)r.push(e[i]*t[i]);return r},Ig=(e,t)=>{let r=e[0].dims,i=t??Ho(e[1]),a=Cg(r,i),s=V.size(a),n=e[0].dataType,o=H("input",n,r.length),u=fe("output",n,a.length),d=f=>`
      const inputShape = ${o.indices(...r)};
      ${f.registerUniform("output_size","u32").declareVariables(o,u)}
      ${f.mainStart()}
      ${f.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.output_size")}
      let output_indices = ${u.offsetToIndices("global_idx")};
      var input_indices: ${o.type.indices};
      for (var i = 0; i < ${r.length}; i++) {
        let input_dim_i = ${o.indicesGet("uniforms.input_shape","i")};
        let input_dim_value = ${u.indicesGet("output_indices","i")}  % input_dim_i;

        ${o.indicesSet("input_indices","i","input_dim_value")}
      }
      ${u.setByOffset("global_idx",o.getByIndices("input_indices"))}
    }`;return{name:"Tile",shaderCache:{hint:`${i}`,inputDependencies:["rank"]},getRunData:()=>({outputs:[{dims:a,dataType:e[0].dataType}],dispatchGroup:{x:Math.ceil(s/64)},programUniforms:[{type:12,data:s},...ye(e[0].dims,a)]}),getShaderSource:d}},Og=e=>{Eg(e.inputs),e.compute(Ig(e.inputs),{inputs:[0]})}}),zg,Rg,Mg,qb=te(()=>{"use strict";be(),$e(),xe(),zg=(e,t,r,i,a)=>{let s=fe("output_data",a,r.length,4),n=H("a_data",t[1].dataType,t[1].dims.length,4),o=H("b_data",t[2].dataType,t[2].dims.length,4),u=H("c_data",t[0].dataType,t[0].dims.length,4),d,f=(c,h,y)=>`select(${h}, ${c}, ${y})`;if(!i)d=s.setByOffset("global_idx",f(n.getByOffset("global_idx"),o.getByOffset("global_idx"),u.getByOffset("global_idx")));else{let c=(h,y,g="")=>{let v=`a_data[index_a${y}][component_a${y}]`,A=`b_data[index_b${y}][component_b${y}]`,$=`bool(c_data[index_c${y}] & (0xffu << (component_c${y} * 8)))`;return`
            let output_indices${y} = ${s.offsetToIndices(`global_idx * 4u + ${y}u`)};
            let offset_a${y} = ${n.broadcastedIndicesToOffset(`output_indices${y}`,s)};
            let offset_b${y} = ${o.broadcastedIndicesToOffset(`output_indices${y}`,s)};
            let offset_c${y} = ${u.broadcastedIndicesToOffset(`output_indices${y}`,s)};
            let index_a${y} = offset_a${y} / 4u;
            let index_b${y} = offset_b${y} / 4u;
            let index_c${y} = offset_c${y} / 4u;
            let component_a${y} = offset_a${y} % 4u;
            let component_b${y} = offset_b${y} % 4u;
            let component_c${y} = offset_c${y} % 4u;
            ${h}[${y}] = ${g}(${f(v,A,$)});
          `};a===9?d=`
            var data = vec4<u32>(0);
            ${c("data",0,"u32")}
            ${c("data",1,"u32")}
            ${c("data",2,"u32")}
            ${c("data",3,"u32")}
            output_data[global_idx] = dot(vec4<u32>(0x1, 0x100, 0x10000, 0x1000000), vec4<u32>(data));`:d=`
            ${c("output_data[global_idx]",0)}
            ${c("output_data[global_idx]",1)}
            ${c("output_data[global_idx]",2)}
            ${c("output_data[global_idx]",3)}
          `}return`
        ${e.registerUniform("vec_size","u32").declareVariables(u,n,o,s)}
        ${e.mainStart()}
        ${e.guardAgainstOutOfBoundsWorkgroupSizes("uniforms.vec_size")}
        ${d}
      }`},Rg=e=>{let t=e[1].dims,r=e[2].dims,i=e[0].dims,a=e[1].dataType,s=!(V.areEqual(t,r)&&V.areEqual(r,i)),n=t,o=V.size(t);if(s){let d=ka.calcShape(ka.calcShape(t,r,!1),i,!1);if(!d)throw new Error("Can't perform where op on the given tensors");n=d,o=V.size(n)}let u=Math.ceil(o/4);return{name:"Where",shaderCache:{inputDependencies:["rank","rank","rank"]},getShaderSource:d=>zg(d,e,n,s,a),getRunData:()=>({outputs:[{dims:n,dataType:a}],dispatchGroup:{x:Math.ceil(o/64/4)},programUniforms:[{type:12,data:u},...ye(i,t,r,n)]})}},Mg=e=>{e.compute(Rg(e.inputs))}}),Dg,Wb=te(()=>{"use strict";rb(),ro(),ab(),ib(),nb(),sb(),ob(),pb(),hb(),mb(),gb(),yb(),wb(),bb(),vb(),_b(),$b(),xb(),Tb(),Sb(),kb(),Ab(),Eb(),Cb(),Ib(),Ob(),jh(),zb(),Rb(),Mb(),Db(),Bb(),Js(),Nb(),am(),Pb(),Ub(),Lb(),em(),Gb(),Or(),so(),qb(),Dg=new Map([["Abs",[np]],["Acos",[sp]],["Acosh",[op]],["Add",[Zp]],["ArgMax",[Vc,to]],["ArgMin",[Wc,to]],["Asin",[up]],["Asinh",[lp]],["Atan",[dp]],["Atanh",[cp]],["Attention",[Yc]],["AveragePool",[Rm,zm]],["BatchNormalization",[ep]],["BiasAdd",[ap]],["BiasSplitGelu",[Hp]],["Cast",[fp,pp]],["Ceil",[gp]],["Clip",[mp]],["Concat",[df,cf]],["Conv",[vo,wo]],["ConvTranspose",[Pf,Df]],["Cos",[yp]],["Cosh",[wp]],["CumSum",[Lf,Gf]],["DepthToSpace",[Ff,Hf]],["DequantizeLinear",[qm,Wm]],["DFT",[Jf,eh]],["Div",[Yp]],["Einsum",[sh,oh]],["Elu",[bp,fi]],["Equal",[Qp]],["Erf",[vp]],["Exp",[_p]],["Expand",[ch]],["FastGelu",[fh]],["Floor",[$p]],["FusedConv",[vo,wo]],["Gather",[yh,gh]],["GatherElements",[Eh,Ah]],["GatherBlockQuantized",[xh,Th]],["GatherND",[bh,vh]],["Gelu",[xp]],["Gemm",[zh,Oh]],["GlobalAveragePool",[Dm,Mm]],["GlobalMaxPool",[Um,Pm]],["Greater",[tf]],["GreaterOrEqual",[af]],["GridSample",[Gh,qh]],["GroupQueryAttention",[om]],["HardSigmoid",[Op,Ip]],["HardSwish",[zp]],["InstanceNormalization",[dm]],["LayerNormalization",[fm]],["LeakyRelu",[Tp,fi]],["Less",[rf]],["LessOrEqual",[nf]],["Log",[Lp]],["MatMul",[mm]],["MatMulNBits",[bm,vm]],["MaxPool",[Bm,Nm]],["Mul",[Xp]],["MultiHeadAttention",[Hh,Vh]],["Neg",[kp]],["Not",[Sp]],["Pad",[Cm]],["Pow",[Jp]],["QuickGelu",[Wp,fi]],["Range",[Hm]],["Reciprocal",[Ap]],["ReduceMin",[Pc]],["ReduceMean",[Rc]],["ReduceMax",[Nc]],["ReduceSum",[Lc]],["ReduceProd",[Uc]],["ReduceL1",[Mc]],["ReduceL2",[Dc]],["ReduceLogSum",[qc]],["ReduceLogSumExp",[Bc]],["ReduceSumSquare",[Gc]],["Relu",[Ep]],["Resize",[fg,hg]],["RotaryEmbedding",[rm]],["ScatterND",[Ym,Zm]],["Sigmoid",[Cp]],["Sin",[Rp]],["Sinh",[Mp]],["Slice",[$g,xg]],["SkipLayerNormalization",[yg]],["Split",[Xh,Jh]],["Sqrt",[Dp]],["Softmax",[kg,Ag]],["Sub",[ef]],["Tan",[Bp]],["Tanh",[Np]],["ThresholdedRelu",[Up,fi]],["Tile",[Og]],["Transpose",[ec,tc]],["Where",[Mg]]])}),Bg,Vb=te(()=>{"use strict";Lt(),br(),xe(),Bg=class{constructor(e){this.backend=e,this.repo=new Map,this.attributesBound=!1}getArtifact(e){return this.repo.get(e)}setArtifact(e,t){this.repo.set(e,t)}run(e,t,r,i,a){ar(e.programInfo.name);let s=this.backend.device,n=this.backend.getComputePassEncoder();this.backend.writeTimestamp(this.backend.pendingDispatchNumber*2);let o=[];for(let d of t)o.push({binding:o.length,resource:{buffer:d.buffer}});for(let d of r)o.push({binding:o.length,resource:{buffer:d.buffer}});a&&o.push({binding:o.length,resource:a});let u=s.createBindGroup({layout:e.computePipeline.getBindGroupLayout(0),entries:o,label:e.programInfo.name});if(this.backend.sessionStatus==="capturing"){let d={kernelId:this.backend.currentKernelId,computePipeline:e.computePipeline,bindGroup:u,dispatchGroup:i};this.backend.capturedCommandList.get(this.backend.currentSessionId).push(d)}n.setPipeline(e.computePipeline),n.setBindGroup(0,u),n.dispatchWorkgroups(...i),this.backend.writeTimestamp(this.backend.pendingDispatchNumber*2+1),this.backend.pendingDispatchNumber++,(this.backend.pendingDispatchNumber>=this.backend.maxDispatchNumber||this.backend.queryType==="at-passes")&&this.backend.endComputePass(),this.backend.pendingDispatchNumber>=this.backend.maxDispatchNumber&&this.backend.flush(),Vt(e.programInfo.name)}dispose(){}build(e,t){ar(e.name);let r=this.backend.device,i=[];[{feature:"shader-f16",extension:"f16"},{feature:"subgroups",extension:"subgroups"}].forEach(d=>{r.features.has(d.feature)&&i.push(`enable ${d.extension};`)});let a=Kd(t,this.backend.device.limits),s=e.getShaderSource(a),n=`${i.join(`
`)}
${a.additionalImplementations}
${s}`,o=r.createShaderModule({code:n,label:e.name});Ne("verbose",()=>`[WebGPU] ${e.name} shader code: ${n}`);let u=r.createComputePipeline({compute:{module:o,entryPoint:"main"},layout:"auto",label:e.name});return Vt(e.name),{programInfo:e,computePipeline:u,uniformVariablesInfo:a.variablesInfo}}normalizeDispatchGroupSize(e){let t=typeof e=="number"?e:e.x,r=typeof e=="number"?1:e.y||1,i=typeof e=="number"?1:e.z||1,a=this.backend.device.limits.maxComputeWorkgroupsPerDimension;if(t<=a&&r<=a&&i<=a)return[t,r,i];let s=t*r*i,n=Math.ceil(Math.sqrt(s));if(n>a){if(n=Math.ceil(Math.cbrt(s)),n>a)throw new Error("Total dispatch size exceeds WebGPU maximum.");return[n,n,n]}else return[n,n,1]}}}),Ng={};Ta(Ng,{WebGpuBackend:()=>Gg});var Pg,Ug,Lg,Gg,Fb=te(()=>{"use strict";Lt(),be(),br(),Rd(),eb(),Wb(),Vb(),Pg=(e,t)=>{if(t.length!==e.length)throw new Error(`inputDependencies length ${t.length} is not equal to inputTensors length ${e.length}.`);let r=[];for(let i=0;i<e.length;++i){let a=e[i].dataType;switch(t[i]){case"none":{r.push("");break}case"type":{r.push(`${a}`);break}case"rank":{let s=e[i].dims.length;r.push(`${a};${s}`);break}case"dims":{let s=e[i].dims.join(",");r.push(`${a};${s}`);break}default:throw new Error(`unsupported input dependency: ${t[i]}`)}}return r.join("|")},Ug=(e,t,r)=>{var a,s;let i=e.name;return(a=e.shaderCache)!=null&&a.hint&&(i+="["+e.shaderCache.hint+"]"),i+=":"+r+`:${Pg(t,((s=e.shaderCache)==null?void 0:s.inputDependencies)??new Array(t.length).fill("dims"))}`,i},Lg=class{constructor(e){e&&(this.architecture=e.architecture,this.vendor=e.vendor)}isArchitecture(e){return this.architecture===e}isVendor(e){return this.vendor===e}},Gg=class{constructor(){this.currentSessionId=null,this.currentKernelId=null,this.commandEncoder=null,this.computePassEncoder=null,this.maxDispatchNumber=16,this.pendingDispatchNumber=0,this.pendingKernels=[],this.pendingQueries=new Map,this.sessionStatus="default",this.capturedCommandList=new Map,this.capturedPendingKernels=new Map,this.sessionExternalDataMapping=new Map}get currentKernelCustomData(){if(this.currentKernelId===null)throw new Error("currentKernelCustomData(): currentKernelId is null. (should not happen)");let e=this.kernelCustomData.get(this.currentKernelId);return e||(e={},this.kernelCustomData.set(this.currentKernelId,e)),e}async initialize(e,t){this.env=e;let r=[],i={requiredLimits:{maxComputeWorkgroupStorageSize:t.limits.maxComputeWorkgroupStorageSize,maxComputeWorkgroupsPerDimension:t.limits.maxComputeWorkgroupsPerDimension,maxStorageBufferBindingSize:t.limits.maxStorageBufferBindingSize,maxBufferSize:t.limits.maxBufferSize,maxComputeInvocationsPerWorkgroup:t.limits.maxComputeInvocationsPerWorkgroup,maxComputeWorkgroupSizeX:t.limits.maxComputeWorkgroupSizeX,maxComputeWorkgroupSizeY:t.limits.maxComputeWorkgroupSizeY,maxComputeWorkgroupSizeZ:t.limits.maxComputeWorkgroupSizeZ},requiredFeatures:r},a=o=>t.features.has(o)&&r.push(o)&&!0;a("chromium-experimental-timestamp-query-inside-passes")||a("timestamp-query"),a("shader-f16"),a("subgroups"),this.device=await t.requestDevice(i);let s=t,n=t.info??(typeof s.requestAdapterInfo=="function"?await s.requestAdapterInfo():void 0);this.adapterInfo=new Lg(n),this.gpuDataManager=Vd(this),this.programManager=new Bg(this),this.kernels=new Map,this.kernelPersistentData=new Map,this.kernelCustomData=new Map,Ns(e.logLevel,!!e.debug),this.device.onuncapturederror=o=>{o.error instanceof GPUValidationError&&console.error(`An uncaught WebGPU validation error was raised: ${o.error.message}`)},Object.defineProperty(this.env.webgpu,"device",{value:this.device,writable:!1,enumerable:!0,configurable:!0}),Object.defineProperty(this.env.webgpu,"adapter",{value:t,writable:!1,enumerable:!0,configurable:!1}),this.setQueryType()}dispose(){var e;typeof this.querySet<"u"&&this.querySet.destroy(),this.gpuDataManager.dispose(),this.device&&((e=this.env)!=null&&e.webgpu)&&this.device.lost.then(()=>{delete this.env.webgpu.device})}getCommandEncoder(){return this.commandEncoder||(this.commandEncoder=this.device.createCommandEncoder()),this.commandEncoder}getComputePassEncoder(){if(!this.computePassEncoder){let e=this.getCommandEncoder(),t={};this.queryType==="at-passes"&&(t.timestampWrites={querySet:this.querySet,beginningOfPassWriteIndex:this.pendingDispatchNumber*2,endOfPassWriteIndex:this.pendingDispatchNumber*2+1}),this.computePassEncoder=e.beginComputePass(t)}return this.computePassEncoder}endComputePass(){this.computePassEncoder&&(this.computePassEncoder.end(),this.computePassEncoder=null)}flush(){if(!this.commandEncoder)return;ar(),this.endComputePass();let e;this.queryType!=="none"&&(this.commandEncoder.resolveQuerySet(this.querySet,0,this.pendingDispatchNumber*2,this.queryResolveBuffer,0),e=this.device.createBuffer({size:this.pendingDispatchNumber*2*8,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),this.pendingQueries.set(e,this.pendingKernels),this.pendingKernels=[],this.commandEncoder.copyBufferToBuffer(this.queryResolveBuffer,0,e,0,this.pendingDispatchNumber*2*8)),this.device.queue.submit([this.commandEncoder.finish()]),this.gpuDataManager.refreshPendingBuffers(),this.commandEncoder=null,this.pendingDispatchNumber=0,this.queryType!=="none"&&e.mapAsync(GPUMapMode.READ).then(()=>{var i;let t=new BigUint64Array(e.getMappedRange()),r=this.pendingQueries.get(e);for(let a=0;a<t.length/2;a++){let s=r[a],n=s.kernelId,o=this.kernels.get(n),u=o.kernelType,d=o.kernelName,f=s.programName,c=s.inputTensorViews,h=s.outputTensorViews,y=t[a*2],g=t[a*2+1];typeof this.queryTimeBase>"u"&&(this.queryTimeBase=y);let v=Number(y-this.queryTimeBase),A=Number(g-this.queryTimeBase);if(!Number.isSafeInteger(v)||!Number.isSafeInteger(A))throw new RangeError("incorrect timestamp range");if((i=this.env.webgpu.profiling)!=null&&i.ondata)this.env.webgpu.profiling.ondata({version:1,inputsMetadata:c.map($=>({dims:$.dims,dataType:wr($.dataType)})),outputsMetadata:h.map($=>({dims:$.dims,dataType:wr($.dataType)})),kernelId:n,kernelType:u,kernelName:d,programName:f,startTime:v,endTime:A});else{let $="";c.forEach((E,C)=>{$+=`input[${C}]: [${E.dims}] | ${wr(E.dataType)}, `});let _="";h.forEach((E,C)=>{_+=`output[${C}]: [${E.dims}] | ${wr(E.dataType)}, `}),console.log(`[profiling] kernel "${n}|${u}|${d}|${f}" ${$}${_}start time: ${v} ns, execution time: ${A-v} ns`)}Xi("GPU",`${f}::${y}::${g}`)}e.unmap(),this.pendingQueries.delete(e)}),Vt()}run(e,t,r,i,a,s){ar(e.name);let n=[];for(let _=0;_<t.length;++_){let E=t[_].data;if(E===0)continue;let C=this.gpuDataManager.get(E);if(!C)throw new Error(`no GPU data for input: ${E}`);n.push(C)}let{outputs:o,dispatchGroup:u,programUniforms:d}=e.getRunData(t),f=r.length===0?o.map((_,E)=>E):r;if(f.length!==o.length)throw new Error(`Output size ${f.length} must be equal to ${o.length}.`);let c=[],h=[];for(let _=0;_<o.length;++_){if(!Number.isInteger(f[_])||f[_]<-3||f[_]>=s)throw new Error(`Invalid output index: ${f[_]}`);if(f[_]===-3)continue;let E=f[_]===-1,C=f[_]===-2,M=E||C?a(o[_].dataType,o[_].dims):i(f[_],o[_].dataType,o[_].dims);if(c.push(M),M.data===0)continue;let T=this.gpuDataManager.get(M.data);if(!T)throw new Error(`no GPU data for output: ${M.data}`);if(E&&this.temporaryData.push(T),C){let I=this.kernelPersistentData.get(this.currentKernelId);I||(I=[],this.kernelPersistentData.set(this.currentKernelId,I)),I.push(T)}h.push(T)}if(n.length!==t.length||h.length!==c.length){if(h.length===0)return Vt(e.name),c;throw new Error(`Program ${e.name} has zero-sized tensor(s) in inputs or outputs. This is not supported now.`)}let y;if(d){let _=0,E=[];d.forEach(I=>{let x=typeof I.data=="number"?[I.data]:I.data;if(x.length===0)return;let P=I.type===10?2:4,q,L;I.type===10?(L=x.length>4?16:x.length>2?8:x.length*P,q=x.length>4?16:P*x.length):(L=x.length<=2?x.length*P:16,q=16),_=Math.ceil(_/L)*L,E.push(_);let Y=I.type===10?8:4;_+=x.length>4?Math.ceil(x.length/Y)*q:x.length*P});let C=16;_=Math.ceil(_/C)*C;let M=new ArrayBuffer(_);d.forEach((I,x)=>{let P=E[x],q=typeof I.data=="number"?[I.data]:I.data;if(I.type===6)new Int32Array(M,P,q.length).set(q);else if(I.type===12)new Uint32Array(M,P,q.length).set(q);else if(I.type===10)new Uint16Array(M,P,q.length).set(q);else if(I.type===1)new Float32Array(M,P,q.length).set(q);else throw new Error(`Unsupported uniform type: ${wr(I.type)}`)});let T=this.gpuDataManager.create(_,GPUBufferUsage.COPY_DST|GPUBufferUsage.UNIFORM);this.device.queue.writeBuffer(T.buffer,0,M,0,_),this.gpuDataManager.release(T.id),y={offset:0,size:_,buffer:T.buffer}}let g=this.programManager.normalizeDispatchGroupSize(u),v=g[1]===1&&g[2]===1,A=Ug(e,t,v),$=this.programManager.getArtifact(A);if($||($=this.programManager.build(e,g),this.programManager.setArtifact(A,$),Ne("info",()=>`[artifact] key: ${A}, programName: ${e.name}`)),d&&$.uniformVariablesInfo){if(d.length!==$.uniformVariablesInfo.length)throw new Error(`Uniform variables count mismatch: expect ${$.uniformVariablesInfo.length}, got ${d.length} in program "${$.programInfo.name}".`);for(let _=0;_<d.length;_++){let E=d[_],C=E.type,M=typeof E.data=="number"?1:E.data.length,[T,I]=$.uniformVariablesInfo[_];if(C!==T||M!==I)throw new Error(`Uniform variable ${_} mismatch: expect type ${T} with size ${I}, got type ${C} with size ${M} in program "${$.programInfo.name}".`)}}if(Ne("info",()=>`[ProgramManager] run "${e.name}" (key=${A}) with ${g[0]}x${g[1]}x${g[2]}`),this.queryType!=="none"||this.sessionStatus==="capturing"){let _={kernelId:this.currentKernelId,programName:$.programInfo.name,inputTensorViews:t,outputTensorViews:c};this.pendingKernels.push(_),this.sessionStatus==="capturing"&&this.capturedPendingKernels.get(this.currentSessionId).push(_)}return this.programManager.run($,n,h,g,y),Vt(e.name),c}upload(e,t){this.gpuDataManager.upload(e,t)}memcpy(e,t){this.gpuDataManager.memcpy(e,t)}async download(e,t){await this.gpuDataManager.download(e,t)}alloc(e){return this.gpuDataManager.create(e).id}free(e){return this.gpuDataManager.release(e)}createKernel(e,t,r,i){let a=Dg.get(e);if(!a)throw new Error(`kernel not implemented: ${e}`);let s={kernelType:e,kernelName:i,kernelEntry:a[0],attributes:[a[1],r]};this.kernels.set(t,s)}releaseKernel(e){let t=this.kernelPersistentData.get(e);if(t){for(let r of t)this.gpuDataManager.release(r.id);this.kernelPersistentData.delete(e)}this.kernelCustomData.delete(e),this.kernels.delete(e)}computeKernel(e,t,r){let i=this.kernels.get(e);if(!i)throw new Error(`kernel not created: ${e}`);let a=i.kernelType,s=i.kernelName,n=i.kernelEntry,o=i.attributes;if(this.currentKernelId!==null)throw new Error(`kernel "[${a}] ${s}" is not allowed to be called recursively`);this.currentKernelId=e,o[0]&&(o[1]=o[0](o[1]),o[0]=void 0),Ne("info",()=>`[WebGPU] Start to run kernel "[${a}] ${s}"...`);let u=this.env.debug;this.temporaryData=[];try{return u&&this.device.pushErrorScope("validation"),n(t,o[1]),0}catch(d){return r.push(Promise.resolve(`[WebGPU] Kernel "[${a}] ${s}" failed. ${d}`)),1}finally{u&&r.push(this.device.popErrorScope().then(d=>d?`GPU validation error for kernel "[${a}] ${s}": ${d.message}`:null));for(let d of this.temporaryData)this.gpuDataManager.release(d.id);this.temporaryData=[],this.currentKernelId=null}}registerBuffer(e,t,r,i){let a=this.sessionExternalDataMapping.get(e);a||(a=new Map,this.sessionExternalDataMapping.set(e,a));let s=a.get(t),n=this.gpuDataManager.registerExternalBuffer(r,i,s);return a.set(t,[n,r]),n}unregisterBuffers(e){let t=this.sessionExternalDataMapping.get(e);t&&(t.forEach(r=>this.gpuDataManager.unregisterExternalBuffer(r[0])),this.sessionExternalDataMapping.delete(e))}getBuffer(e){let t=this.gpuDataManager.get(e);if(!t)throw new Error(`no GPU data for buffer: ${e}`);return t.buffer}createDownloader(e,t,r){return async()=>{let i=await Ks(this,e,t);return Ps(i.buffer,r)}}writeTimestamp(e){this.queryType==="inside-passes"&&this.computePassEncoder.writeTimestamp(this.querySet,e)}setQueryType(){var e;this.queryType="none",(((e=this.env.webgpu.profiling)==null?void 0:e.mode)==="default"||(typeof this.env.trace>"u"?this.env.wasm.trace:this.env.trace))&&(this.device.features.has("chromium-experimental-timestamp-query-inside-passes")?this.queryType="inside-passes":this.device.features.has("timestamp-query")&&(this.queryType="at-passes"),this.queryType!=="none"&&typeof this.querySet>"u"&&(this.querySet=this.device.createQuerySet({type:"timestamp",count:this.maxDispatchNumber*2}),this.queryResolveBuffer=this.device.createBuffer({size:this.maxDispatchNumber*2*8,usage:GPUBufferUsage.COPY_SRC|GPUBufferUsage.QUERY_RESOLVE})))}captureBegin(){Ne("info","captureBegin"),this.capturedCommandList.get(this.currentSessionId)||this.capturedCommandList.set(this.currentSessionId,[]),this.capturedPendingKernels.get(this.currentSessionId)||this.capturedPendingKernels.set(this.currentSessionId,[]),this.flush(),this.sessionStatus="capturing"}captureEnd(){Ne("info","captureEnd"),this.flush(),this.sessionStatus="default"}replay(){Ne("info","replay"),this.sessionStatus="replaying";let e=this.capturedCommandList.get(this.currentSessionId),t=this.capturedPendingKernels.get(this.currentSessionId),r=e.length;this.pendingKernels=[];for(let i=0;i<r;i++){let a=this.getComputePassEncoder(),s=e[i];this.writeTimestamp(this.pendingDispatchNumber*2),a.setPipeline(s.computePipeline),a.setBindGroup(0,s.bindGroup),a.dispatchWorkgroups(...s.dispatchGroup),this.writeTimestamp(this.pendingDispatchNumber*2+1),this.pendingDispatchNumber++,this.queryType!=="none"&&this.pendingKernels.push(t[i]),(this.pendingDispatchNumber>=this.maxDispatchNumber||this.queryType==="at-passes")&&this.endComputePass(),this.pendingDispatchNumber>=this.maxDispatchNumber&&this.flush()}this.flush(),this.sessionStatus="default"}onCreateSession(){this.gpuDataManager.onCreateSession()}onReleaseSession(e){this.unregisterBuffers(e),this.capturedCommandList.has(e)&&this.capturedCommandList.delete(e),this.capturedPendingKernels.has(e)&&this.capturedPendingKernels.delete(e),this.gpuDataManager.onReleaseSession(e)}onRunStart(e){this.currentSessionId=e,this.setQueryType()}}}),qg={};Ta(qg,{init:()=>Vg});var wn,Wg,Vg,Hb=te(()=>{"use strict";be(),br(),$e(),Jw(),wn=class Tw{constructor(t,r,i,a){this.module=t,this.dataType=r,this.data=i,this.dims=a}getFloat32Array(){if(this.dataType!==1)throw new Error("Invalid data type");let t=V.size(this.dims);return t===0?new Float32Array:new Float32Array(this.module.HEAP8.buffer,this.data,t)}getBigInt64Array(){if(this.dataType!==7)throw new Error("Invalid data type");let t=V.size(this.dims);return t===0?new BigInt64Array:new BigInt64Array(this.module.HEAP8.buffer,this.data,t)}getInt32Array(){if(this.dataType!==6)throw new Error("Invalid data type");let t=V.size(this.dims);return t===0?new Int32Array:new Int32Array(this.module.HEAP8.buffer,this.data,t)}getUint16Array(){if(this.dataType!==10&&this.dataType!==4)throw new Error("Invalid data type");let t=V.size(this.dims);return t===0?new Uint16Array:new Uint16Array(this.module.HEAP8.buffer,this.data,t)}reshape(t){if(V.size(t)!==V.size(this.dims))throw new Error("Invalid new shape");return new Tw(this.module,this.dataType,this.data,t)}},Wg=class{constructor(e,t,r){this.module=e,this.backend=t,this.customDataOffset=0,this.customDataSize=0,this.adapterInfo=t.adapterInfo;let i=e.PTR_SIZE,a=r/e.PTR_SIZE,s=i===4?"i32":"i64";this.opKernelContext=Number(e.getValue(i*a++,s));let n=Number(e.getValue(i*a++,s));this.outputCount=Number(e.getValue(i*a++,s)),this.customDataOffset=Number(e.getValue(i*a++,"*")),this.customDataSize=Number(e.getValue(i*a++,s));let o=[];for(let u=0;u<n;u++){let d=Number(e.getValue(i*a++,s)),f=Number(e.getValue(i*a++,"*")),c=Number(e.getValue(i*a++,s)),h=[];for(let y=0;y<c;y++)h.push(Number(e.getValue(i*a++,s)));o.push(new wn(e,d,f,h))}this.inputs=o}get kernelCustomData(){return this.backend.currentKernelCustomData}get customDataBuffer(){return this.module.HEAPU8.subarray(this.customDataOffset,this.customDataOffset+this.customDataSize)}compute(e,t){var n;let r=((n=t==null?void 0:t.inputs)==null?void 0:n.map(o=>typeof o=="number"?this.inputs[o]:o))??this.inputs,i=(t==null?void 0:t.outputs)??[],a=(o,u,d)=>new wn(this.module,u,this.output(o,d),d),s=(o,u)=>{let d=ta(o,u);if(!d)throw new Error(`Unsupported data type: ${o}`);let f=d>0?this.backend.gpuDataManager.create(d).id:0;return new wn(this.module,o,f,u)};return this.backend.run(e,r,i,a,s,this.outputCount)}output(e,t){let r=this.module.stackSave();try{let i=this.module.PTR_SIZE,a=i===4?"i32":"i64",s=this.module.stackAlloc((1+t.length)*i);this.module.setValue(s,t.length,a);for(let n=0;n<t.length;n++)this.module.setValue(s+i*(n+1),t[n],a);return this.module._JsepOutput(this.opKernelContext,e,s)}catch(i){throw new Error(`Failed to generate kernel's output[${e}] with dims [${t}]. If you are running with pre-allocated output, please make sure the output type/dims are correct. Error: ${i}`)}finally{this.module.stackRestore(r)}}},Vg=async(e,t,r,i)=>{let a=t.jsepInit;if(!a)throw new Error("Failed to initialize JSEP. The WebAssembly module is not built with JSEP support.");if(e==="webgpu"){let s=(Fb(),si(Ng)).WebGpuBackend,n=new s;await n.initialize(r,i),a("webgpu",[n,o=>n.alloc(Number(o)),o=>n.free(o),(o,u,d,f=!1)=>{if(f)Ne("verbose",()=>`[WebGPU] jsepCopyGpuToGpu: src=${Number(o)}, dst=${Number(u)}, size=${Number(d)}`),n.memcpy(Number(o),Number(u));else{Ne("verbose",()=>`[WebGPU] jsepCopyCpuToGpu: dataOffset=${Number(o)}, gpuDataId=${Number(u)}, size=${Number(d)}`);let c=t.HEAPU8.subarray(Number(o>>>0),Number(o>>>0)+Number(d));n.upload(Number(u),c)}},async(o,u,d)=>{Ne("verbose",()=>`[WebGPU] jsepCopyGpuToCpu: gpuDataId=${o}, dataOffset=${u}, size=${d}`),await n.download(Number(o),()=>t.HEAPU8.subarray(Number(u)>>>0,Number(u+d)>>>0))},(o,u,d)=>n.createKernel(o,Number(u),d,t.UTF8ToString(t._JsepGetNodeName(Number(u)))),o=>n.releaseKernel(o),(o,u,d,f)=>{Ne("verbose",()=>`[WebGPU] jsepRun: sessionHandle=${d}, kernel=${o}, contextDataOffset=${u}`);let c=new Wg(t,n,Number(u));return n.computeKernel(Number(o),c,f)},()=>n.captureBegin(),()=>n.captureEnd(),()=>n.replay()])}else{let s=new Ld(r);a("webnn",[s,()=>s.reserveTensorId(),n=>s.releaseTensorId(n),async(n,o,u,d,f)=>s.ensureTensor(n,o,u,d,f),(n,o)=>{s.uploadTensor(n,o)},async(n,o)=>s.downloadTensor(n,o),(n,o)=>s.registerMLContext(n,o),!!r.trace])}}}),Fg,jo,Ko,Rr,Hg,Zo,bn,Yo,Qo,Xo,Jo,eu,tu,jg=te(()=>{"use strict";Lt(),Yw(),Qw(),be(),Xr(),zs(),xd(),Fg=(e,t)=>{je()._OrtInit(e,t)!==0&&Fe("Can't initialize onnxruntime.")},jo=async e=>{Fg(e.wasm.numThreads,an(e.logLevel))},Ko=async(e,t)=>{var i,a;(a=(i=je()).asyncInit)==null||a.call(i);let r=e.webgpu.adapter;if(t==="webgpu"){if(typeof navigator>"u"||!navigator.gpu)throw new Error("WebGPU is not supported in current environment");if(r){if(typeof r.limits!="object"||typeof r.features!="object"||typeof r.requestDevice!="function")throw new Error("Invalid GPU adapter set in `env.webgpu.adapter`. It must be a GPUAdapter object.")}else{let s=e.webgpu.powerPreference;if(s!==void 0&&s!=="low-power"&&s!=="high-performance")throw new Error(`Invalid powerPreference setting: "${s}"`);let n=e.webgpu.forceFallbackAdapter;if(n!==void 0&&typeof n!="boolean")throw new Error(`Invalid forceFallbackAdapter setting: "${n}"`);if(r=await navigator.gpu.requestAdapter({powerPreference:s,forceFallbackAdapter:n}),!r)throw new Error('Failed to get GPU adapter. You may need to enable flag "--enable-unsafe-webgpu" if you are using Chrome.')}}if(t==="webnn"&&(typeof navigator>"u"||!navigator.ml))throw new Error("WebNN is not supported in current environment");{let s=(Hb(),si(qg)).init;t==="webgpu"&&await s("webgpu",je(),e,r),t==="webnn"&&await s("webnn",je(),e)}},Rr=new Map,Hg=e=>{let t=je(),r=t.stackSave();try{let i=t.PTR_SIZE,a=t.stackAlloc(2*i);t._OrtGetInputOutputCount(e,a,a+i)!==0&&Fe("Can't get session input/output count.");let s=i===4?"i32":"i64";return[Number(t.getValue(a,s)),Number(t.getValue(a+i,s))]}finally{t.stackRestore(r)}},Zo=(e,t)=>{let r=je(),i=r.stackSave(),a=0;try{let s=r.PTR_SIZE,n=r.stackAlloc(2*s);r._OrtGetInputOutputMetadata(e,t,n,n+s)!==0&&Fe("Can't get session input/output metadata.");let o=Number(r.getValue(n,"*"));a=Number(r.getValue(n+s,"*"));let u=r.HEAP32[a/4];if(u===0)return[o,0];let d=r.HEAPU32[a/4+1],f=[];for(let c=0;c<d;c++){let h=Number(r.getValue(a+8+c*s,"*"));f.push(h!==0?r.UTF8ToString(h):Number(r.getValue(a+8+(c+d)*s,"*")))}return[o,u,f]}finally{r.stackRestore(i),a!==0&&r._OrtFree(a)}},bn=e=>{let t=je(),r=t._malloc(e.byteLength);if(r===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${e.byteLength}.`);return t.HEAPU8.set(e,r),[r,e.byteLength]},Yo=async(e,t)=>{var c,h,y,g;let r,i,a=je();Array.isArray(e)?[r,i]=e:e.buffer===a.HEAPU8.buffer?[r,i]=[e.byteOffset,e.byteLength]:[r,i]=bn(e);let s=0,n=0,o=0,u=[],d=[],f=[];try{if([n,u]=await $d(t),(t==null?void 0:t.externalData)&&a.mountExternalData){let x=[];for(let P of t.externalData){let q=typeof P=="string"?P:P.path,L=typeof P=="string"?P:P.data;x.push(Bs(L).then(Y=>{a.mountExternalData(q,Y)}))}await Promise.all(x)}for(let x of(t==null?void 0:t.executionProviders)??[])if((typeof x=="string"?x:x.name)==="webnn"){if(a.shouldTransferToMLTensor=!1,typeof x!="string"){let P=x,q=P==null?void 0:P.context,L=P==null?void 0:P.gpuDevice,Y=P==null?void 0:P.deviceType,j=P==null?void 0:P.powerPreference;q?a.currentContext=q:L?a.currentContext=await a.webnnCreateMLContext(L):a.currentContext=await a.webnnCreateMLContext({deviceType:Y,powerPreference:j})}else a.currentContext=await a.webnnCreateMLContext();break}s=await a._OrtCreateSession(r,i,n),(c=a.webgpuOnCreateSession)==null||c.call(a,s),s===0&&Fe("Can't create a session."),(h=a.jsepOnCreateSession)==null||h.call(a),a.currentContext&&(a.webnnRegisterMLContext(s,a.currentContext),a.currentContext=void 0,a.shouldTransferToMLTensor=!0);let[v,A]=Hg(s),$=!!(t!=null&&t.enableGraphCapture),_=[],E=[],C=[],M=[],T=[];for(let x=0;x<v;x++){let[P,q,L]=Zo(s,x);P===0&&Fe("Can't get an input name."),d.push(P);let Y=a.UTF8ToString(P);_.push(Y),C.push(q===0?{name:Y,isTensor:!1}:{name:Y,isTensor:!0,type:wr(q),shape:L})}for(let x=0;x<A;x++){let[P,q,L]=Zo(s,x+v);P===0&&Fe("Can't get an output name."),f.push(P);let Y=a.UTF8ToString(P);E.push(Y),M.push(q===0?{name:Y,isTensor:!1}:{name:Y,isTensor:!0,type:wr(q),shape:L});{if($&&(t==null?void 0:t.preferredOutputLocation)===void 0){T.push("gpu-buffer");continue}let j=typeof(t==null?void 0:t.preferredOutputLocation)=="string"?t.preferredOutputLocation:((y=t==null?void 0:t.preferredOutputLocation)==null?void 0:y[Y])??"cpu",U=a.webnnIsGraphOutput;if(j==="cpu"&&U&&U(s,Y)){T.push("ml-tensor-cpu-output");continue}if(j!=="cpu"&&j!=="cpu-pinned"&&j!=="gpu-buffer"&&j!=="ml-tensor")throw new Error(`Not supported preferred output location: ${j}.`);if($&&j!=="gpu-buffer")throw new Error(`Not supported preferred output location: ${j}. Only 'gpu-buffer' location is supported when enableGraphCapture is true.`);T.push(j)}}let I=null;return T.some(x=>x==="gpu-buffer"||x==="ml-tensor"||x==="ml-tensor-cpu-output")&&(o=a._OrtCreateBinding(s),o===0&&Fe("Can't create IO binding."),I={handle:o,outputPreferredLocations:T,outputPreferredLocationsEncoded:T.map(x=>x==="ml-tensor-cpu-output"?"ml-tensor":x).map(x=>Ds(x))}),Rr.set(s,[s,d,f,I,$,!1]),[s,_,E,C,M]}catch(v){throw d.forEach(A=>a._OrtFree(A)),f.forEach(A=>a._OrtFree(A)),o!==0&&a._OrtReleaseBinding(o)!==0&&Fe("Can't release IO binding."),s!==0&&a._OrtReleaseSession(s)!==0&&Fe("Can't release session."),v}finally{a._free(r),n!==0&&a._OrtReleaseSessionOptions(n)!==0&&Fe("Can't release session options."),u.forEach(v=>a._free(v)),(g=a.unmountExternalData)==null||g.call(a)}},Qo=e=>{var u,d,f;let t=je(),r=Rr.get(e);if(!r)throw new Error(`cannot release session. invalid session id: ${e}`);let[i,a,s,n,o]=r;n&&(o&&t._OrtClearBoundOutputs(n.handle)!==0&&Fe("Can't clear bound outputs."),t._OrtReleaseBinding(n.handle)!==0&&Fe("Can't release IO binding.")),(u=t.jsepOnReleaseSession)==null||u.call(t,e),(d=t.webnnOnReleaseSession)==null||d.call(t,e),(f=t.webgpuOnReleaseSession)==null||f.call(t,e),a.forEach(c=>t._OrtFree(c)),s.forEach(c=>t._OrtFree(c)),t._OrtReleaseSession(i)!==0&&Fe("Can't release session."),Rr.delete(e)},Xo=async(e,t,r,i,a,s,n=!1)=>{if(!e){t.push(0);return}let o=je(),u=o.PTR_SIZE,d=e[0],f=e[1],c=e[3],h=c,y,g;if(d==="string"&&(c==="gpu-buffer"||c==="ml-tensor"))throw new Error("String tensor is not supported on GPU.");if(n&&c!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${s} when enableGraphCapture is true.`);if(c==="gpu-buffer"){let $=e[2].gpuBuffer;g=ta(ea(d),f);{let _=o.jsepRegisterBuffer;if(!_)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');y=_(i,s,$,g)}}else if(c==="ml-tensor"){let $=e[2].mlTensor;g=ta(ea(d),f);let _=o.webnnRegisterMLTensor;if(!_)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');y=_(i,$,ea(d),f)}else{let $=e[2];if(Array.isArray($)){g=u*$.length,y=o._malloc(g),r.push(y);for(let _=0;_<$.length;_++){if(typeof $[_]!="string")throw new TypeError(`tensor data at index ${_} is not a string`);o.setValue(y+_*u,Ft($[_],r),"*")}}else{let _=o.webnnIsGraphInput,E=o.webnnIsGraphOutput;if(d!=="string"&&_&&E){let C=o.UTF8ToString(a);if(_(i,C)||E(i,C)){let M=ea(d);g=ta(M,f),h="ml-tensor";let T=o.webnnCreateTemporaryTensor,I=o.webnnUploadTensor;if(!T||!I)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');let x=await T(i,M,f);I(x,new Uint8Array($.buffer,$.byteOffset,$.byteLength)),y=x}else g=$.byteLength,y=o._malloc(g),r.push(y),o.HEAPU8.set(new Uint8Array($.buffer,$.byteOffset,g),y)}else g=$.byteLength,y=o._malloc(g),r.push(y),o.HEAPU8.set(new Uint8Array($.buffer,$.byteOffset,g),y)}}let v=o.stackSave(),A=o.stackAlloc(4*f.length);try{f.forEach((_,E)=>o.setValue(A+E*u,_,u===4?"i32":"i64"));let $=o._OrtCreateTensor(ea(d),y,g,A,f.length,Ds(h));$===0&&Fe(`Can't create tensor for input/output. session=${i}, index=${s}.`),t.push($)}finally{o.stackRestore(v)}},Jo=async(e,t,r,i,a,s)=>{var Y,j,U,K;let n=je(),o=n.PTR_SIZE,u=Rr.get(e);if(!u)throw new Error(`cannot run inference. invalid session id: ${e}`);let d=u[0],f=u[1],c=u[2],h=u[3],y=u[4],g=u[5],v=t.length,A=i.length,$=0,_=[],E=[],C=[],M=[],T=[],I=n.stackSave(),x=n.stackAlloc(v*o),P=n.stackAlloc(v*o),q=n.stackAlloc(A*o),L=n.stackAlloc(A*o);try{[$,_]=yd(s),Yr("wasm prepareInputOutputTensor");for(let ee=0;ee<v;ee++)await Xo(r[ee],E,M,e,f[t[ee]],t[ee],y);for(let ee=0;ee<A;ee++)await Xo(a[ee],C,M,e,c[i[ee]],v+i[ee],y);Qr("wasm prepareInputOutputTensor");for(let ee=0;ee<v;ee++)n.setValue(x+ee*o,E[ee],"*"),n.setValue(P+ee*o,f[t[ee]],"*");for(let ee=0;ee<A;ee++)n.setValue(q+ee*o,C[ee],"*"),n.setValue(L+ee*o,c[i[ee]],"*");if(h&&!g){let{handle:ee,outputPreferredLocations:_e,outputPreferredLocationsEncoded:J}=h;if(f.length!==v)throw new Error(`input count from feeds (${v}) is expected to be always equal to model's input count (${f.length}).`);Yr("wasm bindInputsOutputs");for(let se=0;se<v;se++){let ie=t[se];await n._OrtBindInput(ee,f[ie],E[se])!==0&&Fe(`Can't bind input[${se}] for session=${e}.`)}for(let se=0;se<A;se++){let ie=i[se];(Y=a[se])!=null&&Y[3]?(T.push(C[se]),n._OrtBindOutput(ee,c[ie],C[se],0)!==0&&Fe(`Can't bind pre-allocated output[${se}] for session=${e}.`)):n._OrtBindOutput(ee,c[ie],0,J[ie])!==0&&Fe(`Can't bind output[${se}] to ${_e[se]} for session=${e}.`)}Qr("wasm bindInputsOutputs"),Rr.set(e,[d,f,c,h,y,!0])}(j=n.jsepOnRunStart)==null||j.call(n,d),(U=n.webnnOnRunStart)==null||U.call(n,d);let re;h?re=await n._OrtRunWithBinding(d,h.handle,A,q,$):re=await n._OrtRun(d,P,x,v,L,A,q,$),re!==0&&Fe("failed to call OrtRun().");let ce=[],Z=[];Yr("wasm ProcessOutputTensor");for(let ee=0;ee<A;ee++){let _e=Number(n.getValue(q+ee*o,"*"));if(_e===C[ee]||T.includes(C[ee])){ce.push(a[ee]),_e!==C[ee]&&n._OrtReleaseTensor(_e)!==0&&Fe("Can't release tensor.");continue}let J=n.stackSave(),se=n.stackAlloc(4*o),ie=!1,X,Ee=0;try{n._OrtGetTensorData(_e,se,se+o,se+2*o,se+3*o)!==0&&Fe(`Can't access output tensor data on index ${ee}.`);let at=o===4?"i32":"i64",We=Number(n.getValue(se,at));Ee=n.getValue(se+o,"*");let lt=n.getValue(se+o*2,"*"),Ue=Number(n.getValue(se+o*3,at)),ve=[];for(let we=0;we<Ue;we++)ve.push(Number(n.getValue(lt+we*o,at)));n._OrtFree(lt)!==0&&Fe("Can't free memory for tensor dims.");let Qe=ve.reduce((we,he)=>we*he,1);X=wr(We);let Ve=h==null?void 0:h.outputPreferredLocations[i[ee]];if(X==="string"){if(Ve==="gpu-buffer"||Ve==="ml-tensor")throw new Error("String tensor is not supported on GPU.");let we=[];for(let he=0;he<Qe;he++){let st=n.getValue(Ee+he*o,"*"),ae=n.getValue(Ee+(he+1)*o,"*"),ut=he===Qe-1?void 0:ae-st;we.push(n.UTF8ToString(st,ut))}ce.push([X,ve,we,"cpu"])}else if(Ve==="gpu-buffer"&&Qe>0){let we=n.jsepGetBuffer;if(!we)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let he=we(Ee),st=ta(We,Qe);if(st===void 0||!Rs(X))throw new Error(`Unsupported data type: ${X}`);ie=!0,ce.push([X,ve,{gpuBuffer:he,download:n.jsepCreateDownloader(he,st,X),dispose:()=>{n._OrtReleaseTensor(_e)!==0&&Fe("Can't release tensor.")}},"gpu-buffer"])}else if(Ve==="ml-tensor"&&Qe>0){let we=n.webnnEnsureTensor,he=n.webnnIsGraphInputOutputTypeSupported;if(!we||!he)throw new Error('preferredLocation "ml-tensor" is not supported without using WebNN.');if(ta(We,Qe)===void 0||!Ms(X))throw new Error(`Unsupported data type: ${X}`);if(!he(e,X,!1))throw new Error(`preferredLocation "ml-tensor" for ${X} output is not supported by current WebNN Context.`);let st=await we(e,Ee,We,ve,!1);ie=!0,ce.push([X,ve,{mlTensor:st,download:n.webnnCreateMLTensorDownloader(Ee,X),dispose:()=>{n.webnnReleaseTensorId(Ee),n._OrtReleaseTensor(_e)}},"ml-tensor"])}else if(Ve==="ml-tensor-cpu-output"&&Qe>0){let we=n.webnnCreateMLTensorDownloader(Ee,X)(),he=ce.length;ie=!0,Z.push((async()=>{let st=[he,await we];return n.webnnReleaseTensorId(Ee),n._OrtReleaseTensor(_e),st})()),ce.push([X,ve,[],"cpu"])}else{let we=rn(X),he=new we(Qe);new Uint8Array(he.buffer,he.byteOffset,he.byteLength).set(n.HEAPU8.subarray(Ee,Ee+he.byteLength)),ce.push([X,ve,he,"cpu"])}}finally{n.stackRestore(J),X==="string"&&Ee&&n._free(Ee),ie||n._OrtReleaseTensor(_e)}}h&&!y&&(n._OrtClearBoundOutputs(h.handle)!==0&&Fe("Can't clear bound outputs."),Rr.set(e,[d,f,c,h,y,!1]));for(let[ee,_e]of await Promise.all(Z))ce[ee][2]=_e;return Qr("wasm ProcessOutputTensor"),ce}finally{(K=n.webnnOnRunEnd)==null||K.call(n,d),n.stackRestore(I),E.forEach(re=>n._OrtReleaseTensor(re)),C.forEach(re=>n._OrtReleaseTensor(re)),M.forEach(re=>n._free(re)),$!==0&&n._OrtReleaseRunOptions($),_.forEach(re=>n._free(re))}},eu=e=>{let t=je(),r=Rr.get(e);if(!r)throw new Error("invalid session id");let i=r[0],a=t._OrtEndProfiling(i);a===0&&Fe("Can't get an profile file name."),t._OrtFree(a)},tu=e=>{let t=[];for(let r of e){let i=r[2];!Array.isArray(i)&&"buffer"in i&&t.push(i.buffer)}return t}}),Mr,Tt,Ca,_i,$i,vn,ru,_n,ua,la,Kg,Zg,Yg,Qg,Xg,Jg,ey,ty,ry=te(()=>{"use strict";Lt(),jg(),Xr(),Es(),Mr=()=>!!Ye.wasm.proxy&&typeof document<"u",Ca=!1,_i=!1,$i=!1,_n=new Map,ua=(e,t)=>{let r=_n.get(e);r?r.push(t):_n.set(e,[t])},la=()=>{if(Ca||!_i||$i||!Tt)throw new Error("worker not ready")},Kg=e=>{switch(e.data.type){case"init-wasm":Ca=!1,e.data.err?($i=!0,ru[1](e.data.err)):(_i=!0,ru[0]()),vn&&(URL.revokeObjectURL(vn),vn=void 0);break;case"init-ep":case"copy-from":case"create":case"release":case"run":case"end-profiling":{let t=_n.get(e.data.type);e.data.err?t.shift()[1](e.data.err):t.shift()[0](e.data.out);break}default:}},Zg=async()=>{if(!_i){if(Ca)throw new Error("multiple calls to 'initWasm()' detected.");if($i)throw new Error("previous call to 'initWasm()' failed.");if(Ca=!0,Mr())return new Promise((e,t)=>{Tt==null||Tt.terminate(),pd().then(([r,i])=>{try{Tt=i,Tt.onerror=s=>t(s),Tt.onmessage=Kg,ru=[e,t];let a={type:"init-wasm",in:Ye};!a.in.wasm.wasmPaths&&(r||Ts)&&(a.in.wasm.wasmPaths={wasm:new URL("ort-wasm-simd-threaded.jsep.wasm",self.location.href).href}),Tt.postMessage(a),vn=r}catch(a){t(a)}},t)});try{await Os(Ye.wasm),await jo(Ye),_i=!0}catch(e){throw $i=!0,e}finally{Ca=!1}}},Yg=async e=>{if(Mr())return la(),new Promise((t,r)=>{ua("init-ep",[t,r]);let i={type:"init-ep",in:{epName:e,env:Ye}};Tt.postMessage(i)});await Ko(Ye,e)},Qg=async e=>Mr()?(la(),new Promise((t,r)=>{ua("copy-from",[t,r]);let i={type:"copy-from",in:{buffer:e}};Tt.postMessage(i,[e.buffer])})):bn(e),Xg=async(e,t)=>{if(Mr()){if(t!=null&&t.preferredOutputLocation)throw new Error('session option "preferredOutputLocation" is not supported for proxy.');return la(),new Promise((r,i)=>{ua("create",[r,i]);let a={type:"create",in:{model:e,options:{...t}}},s=[];e instanceof Uint8Array&&s.push(e.buffer),Tt.postMessage(a,s)})}else return Yo(e,t)},Jg=async e=>{if(Mr())return la(),new Promise((t,r)=>{ua("release",[t,r]);let i={type:"release",in:e};Tt.postMessage(i)});Qo(e)},ey=async(e,t,r,i,a,s)=>{if(Mr()){if(r.some(n=>n[3]!=="cpu"))throw new Error("input tensor on GPU is not supported for proxy.");if(a.some(n=>n))throw new Error("pre-allocated output tensor is not supported for proxy.");return la(),new Promise((n,o)=>{ua("run",[n,o]);let u=r,d={type:"run",in:{sessionId:e,inputIndices:t,inputs:u,outputIndices:i,options:s}};Tt.postMessage(d,tu(u))})}else return Jo(e,t,r,i,a,s)},ty=async e=>{if(Mr())return la(),new Promise((t,r)=>{ua("end-profiling",[t,r]);let i={type:"end-profiling",in:e};Tt.postMessage(i)});eu(e)}}),au,ay,iy,jb=te(()=>{"use strict";Lt(),ry(),be(),vs(),xd(),au=(e,t)=>{switch(e.location){case"cpu":return[e.type,e.dims,e.data,"cpu"];case"gpu-buffer":return[e.type,e.dims,{gpuBuffer:e.gpuBuffer},"gpu-buffer"];case"ml-tensor":return[e.type,e.dims,{mlTensor:e.mlTensor},"ml-tensor"];default:throw new Error(`invalid data location: ${e.location} for ${t()}`)}},ay=e=>{switch(e[3]){case"cpu":return new rr(e[0],e[2],e[1]);case"gpu-buffer":{let t=e[0];if(!Rs(t))throw new Error(`not supported data type: ${t} for deserializing GPU tensor`);let{gpuBuffer:r,download:i,dispose:a}=e[2];return rr.fromGpuBuffer(r,{dataType:t,dims:e[1],download:i,dispose:a})}case"ml-tensor":{let t=e[0];if(!Ms(t))throw new Error(`not supported data type: ${t} for deserializing MLTensor tensor`);let{mlTensor:r,download:i,dispose:a}=e[2];return rr.fromMLTensor(r,{dataType:t,dims:e[1],download:i,dispose:a})}default:throw new Error(`invalid data location: ${e[3]}`)}},iy=class{async fetchModelAndCopyToWasmMemory(e){return Qg(await Bs(e))}async loadModel(e,t){ar();let r;typeof e=="string"?r=await this.fetchModelAndCopyToWasmMemory(e):r=e,[this.sessionId,this.inputNames,this.outputNames,this.inputMetadata,this.outputMetadata]=await Xg(r,t),Vt()}async dispose(){return Jg(this.sessionId)}async run(e,t,r){ar();let i=[],a=[];Object.entries(e).forEach(c=>{let h=c[0],y=c[1],g=this.inputNames.indexOf(h);if(g===-1)throw new Error(`invalid input '${h}'`);i.push(y),a.push(g)});let s=[],n=[];Object.entries(t).forEach(c=>{let h=c[0],y=c[1],g=this.outputNames.indexOf(h);if(g===-1)throw new Error(`invalid output '${h}'`);s.push(y),n.push(g)});let o=i.map((c,h)=>au(c,()=>`input "${this.inputNames[a[h]]}"`)),u=s.map((c,h)=>c?au(c,()=>`output "${this.outputNames[n[h]]}"`):null),d=await ey(this.sessionId,a,o,n,u,r),f={};for(let c=0;c<d.length;c++)f[this.outputNames[n[c]]]=s[c]??ay(d[c]);return Vt(),f}startProfiling(){}endProfiling(){ty(this.sessionId)}}}),ny={};Ta(ny,{OnnxruntimeWebAssemblyBackend:()=>nu,initializeFlags:()=>iu,wasmBackend:()=>sy});var iu,nu,sy,Kb=te(()=>{"use strict";Lt(),ry(),jb(),iu=()=>{(typeof Ye.wasm.initTimeout!="number"||Ye.wasm.initTimeout<0)&&(Ye.wasm.initTimeout=0);let e=Ye.wasm.simd;if(typeof e!="boolean"&&e!==void 0&&e!=="fixed"&&e!=="relaxed"&&(console.warn(`Property "env.wasm.simd" is set to unknown value "${e}". Reset it to \`false\` and ignore SIMD feature checking.`),Ye.wasm.simd=!1),typeof Ye.wasm.proxy!="boolean"&&(Ye.wasm.proxy=!1),typeof Ye.wasm.trace!="boolean"&&(Ye.wasm.trace=!1),typeof Ye.wasm.numThreads!="number"||!Number.isInteger(Ye.wasm.numThreads)||Ye.wasm.numThreads<=0)if(typeof self<"u"&&!self.crossOriginIsolated)Ye.wasm.numThreads=1;else{let t=typeof navigator>"u"?zw("node:os").cpus().length:navigator.hardwareConcurrency;Ye.wasm.numThreads=Math.min(4,Math.ceil((t||1)/2))}},nu=class{async init(e){iu(),await Zg(),await Yg(e)}async createInferenceSessionHandler(e,t){let r=new iy;return await r.loadModel(e,t),r}},sy=new nu});Lt(),Lt(),Lt();var Zb="1.29.0";{let e=(Kb(),si(ny)).wasmBackend;Sa("webgpu",e,5),Sa("webnn",e,5),Sa("cpu",e,10),Sa("wasm",e,10)}Object.defineProperty(Ye.versions,"web",{value:Zb,enumerable:!0});/**
 * @license
 * Copyright 2021 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 *//**
 * @license
 * Copyright 2020 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 *//**
 * @license
 * Copyright 2019 Google LLC. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 * http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 * =============================================================================
 */function Yb(){if(typeof crypto<"u"&&typeof crypto.randomUUID=="function")return crypto.randomUUID();const e=()=>Math.floor(Math.random()*256),t=new Array(16).fill(0).map(e);t[6]=t[6]&15|64,t[8]=t[8]&63|128;const r=t.map(i=>i.toString(16).padStart(2,"0"));return`${r.slice(0,4).join("")}-${r.slice(4,6).join("")}-${r.slice(6,8).join("")}-${r.slice(8,10).join("")}-${r.slice(10,16).join("")}`}const ur=class ur{static async logSession(t){try{let i=(await oe.storage.local.get(ur.STORAGE_KEY))[ur.STORAGE_KEY]??[];i.push(t),i.length>15&&(i=i.slice(-15));for(let a=0;a<Math.max(0,i.length-3);a++)i[a].maskedImageBase64&&(i[a]={...i[a],maskedImageBase64:""});try{await oe.storage.local.set({[ur.STORAGE_KEY]:i})}catch(a){console.warn("[SessionLogger] Storage quota exceeded, trimming sessions:",a),i=i.slice(-3).map(s=>({...s,maskedImageBase64:""})),await oe.storage.local.set({[ur.STORAGE_KEY]:i})}}catch(r){console.warn("[SessionLogger] Could not append session to storage:",r)}}static async getSessions(){try{return(await oe.storage.local.get(ur.STORAGE_KEY))[ur.STORAGE_KEY]??[]}catch{return[]}}static async clear(){try{await oe.storage.local.remove(ur.STORAGE_KEY)}catch{}}};Ut(ur,"STORAGE_KEY","agent_sessions");let su=ur;/*!
 * ONNX Runtime Web v1.29.0
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */var ou=Object.defineProperty,Qb=Object.getOwnPropertyDescriptor,Xb=Object.getOwnPropertyNames,Jb=Object.prototype.hasOwnProperty,ev=(e=>typeof require<"u"?require:typeof Proxy<"u"?new Proxy(e,{get:(t,r)=>(typeof require<"u"?require:t)[r]}):e)(function(e){if(typeof require<"u")return require.apply(this,arguments);throw Error('Dynamic require of "'+e+'" is not supported')}),qe=(e,t,r)=>()=>{if(r)throw r[0];try{return e&&(t=e(e=0)),t}catch(i){throw r=[i],i}},$n=(e,t)=>{for(var r in t)ou(e,r,{get:t[r],enumerable:!0})},tv=(e,t,r,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of Xb(t))!Jb.call(e,a)&&a!==r&&ou(e,a,{get:()=>t[a],enumerable:!(i=Qb(t,a))||i.enumerable});return e},uu=e=>tv(ou({},"__esModule",{value:!0}),e),xi,Dr,xn,oy,uy,ly=qe(()=>{"use strict";xi=new Map,Dr=[],xn=(e,t,r)=>{if(t&&typeof t.init=="function"&&typeof t.createInferenceSessionHandler=="function"){let i=xi.get(e);if(i===void 0)xi.set(e,{backend:t,priority:r});else{if(i.priority>r)return;if(i.priority===r&&i.backend!==t)throw new Error(`cannot register backend "${e}" using priority ${r}`)}if(r>=0){let a=Dr.indexOf(e);a!==-1&&Dr.splice(a,1);for(let s=0;s<Dr.length;s++)if(xi.get(Dr[s]).priority<=r){Dr.splice(s,0,e);return}Dr.push(e)}return}throw new TypeError("not a valid backend")},oy=async e=>{let t=xi.get(e);if(!t)return"backend not found.";if(t.initialized)return t.backend;if(t.aborted)return t.error;{let r=!!t.initPromise;try{return r||(t.initPromise=t.backend.init(e)),await t.initPromise,t.initialized=!0,t.backend}catch(i){return r||(t.error=`${i}`,t.aborted=!0),t.error}finally{delete t.initPromise}}},uy=async e=>{let t=e.executionProviders||[],r=t.map(u=>typeof u=="string"?u:u.name),i=r.length===0?Dr:r,a,s=[],n=new Set;for(let u of i){let d=await oy(u);typeof d=="string"?s.push({name:u,err:d}):(a||(a=d),a===d&&n.add(u))}if(!a)throw new Error(`no available backend found. ERR: ${s.map(u=>`[${u.name}] ${u.err}`).join(", ")}`);for(let{name:u,err:d}of s)r.includes(u)&&console.warn(`removing requested execution provider "${u}" from session options because it is not available: ${d}`);let o=t.filter(u=>n.has(typeof u=="string"?u:u.name));return[a,new Proxy(e,{get:(u,d)=>d==="executionProviders"?o:Reflect.get(u,d)})]}}),rv=qe(()=>{"use strict";ly()}),dy,av=qe(()=>{"use strict";dy="1.29.0"}),lu,yt,cy=qe(()=>{"use strict";av(),lu="warning",yt={wasm:{},webgl:{},webgpu:{},versions:{common:dy},set logLevel(e){if(e!==void 0){if(typeof e!="string"||["verbose","info","warning","error","fatal"].indexOf(e)===-1)throw new Error(`Unsupported logging level: ${e}`);lu=e}},get logLevel(){return lu}},Object.defineProperty(yt,"logLevel",{enumerable:!0})}),ot,iv=qe(()=>{"use strict";cy(),ot=yt}),py,fy,nv=qe(()=>{"use strict";py=(e,t)=>{let r=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);r.width=e.dims[3],r.height=e.dims[2];let i=r.getContext("2d");if(i!=null){let a,s;(t==null?void 0:t.tensorLayout)!==void 0&&t.tensorLayout==="NHWC"?(a=e.dims[2],s=e.dims[3]):(a=e.dims[3],s=e.dims[2]);let n=(t==null?void 0:t.format)!==void 0?t.format:"RGB",o=t==null?void 0:t.norm,u,d;o===void 0||o.mean===void 0?u=[255,255,255,255]:typeof o.mean=="number"?u=[o.mean,o.mean,o.mean,o.mean]:(u=[o.mean[0],o.mean[1],o.mean[2],0],o.mean[3]!==void 0&&(u[3]=o.mean[3])),o===void 0||o.bias===void 0?d=[0,0,0,0]:typeof o.bias=="number"?d=[o.bias,o.bias,o.bias,o.bias]:(d=[o.bias[0],o.bias[1],o.bias[2],0],o.bias[3]!==void 0&&(d[3]=o.bias[3]));let f=s*a,c=0,h=f,y=f*2,g=-1;n==="RGBA"?(c=0,h=f,y=f*2,g=f*3):n==="RGB"?(c=0,h=f,y=f*2):n==="RBG"&&(c=0,y=f,h=f*2);for(let v=0;v<s;v++)for(let A=0;A<a;A++){let $=(e.data[c++]-d[0])*u[0],_=(e.data[h++]-d[1])*u[1],E=(e.data[y++]-d[2])*u[2],C=g===-1?255:(e.data[g++]-d[3])*u[3];i.fillStyle="rgba("+$+","+_+","+E+","+C+")",i.fillRect(A,v,1,1)}if("toDataURL"in r)return r.toDataURL();throw new Error("toDataURL is not supported")}else throw new Error("Can not access image data")},fy=(e,t)=>{let r=typeof document<"u"?document.createElement("canvas").getContext("2d"):new OffscreenCanvas(1,1).getContext("2d"),i;if(r!=null){let a,s,n;(t==null?void 0:t.tensorLayout)!==void 0&&t.tensorLayout==="NHWC"?(a=e.dims[2],s=e.dims[1],n=e.dims[3]):(a=e.dims[3],s=e.dims[2],n=e.dims[1]);let o=t!==void 0&&t.format!==void 0?t.format:"RGB",u=t==null?void 0:t.norm,d,f;u===void 0||u.mean===void 0?d=[255,255,255,255]:typeof u.mean=="number"?d=[u.mean,u.mean,u.mean,u.mean]:(d=[u.mean[0],u.mean[1],u.mean[2],255],u.mean[3]!==void 0&&(d[3]=u.mean[3])),u===void 0||u.bias===void 0?f=[0,0,0,0]:typeof u.bias=="number"?f=[u.bias,u.bias,u.bias,u.bias]:(f=[u.bias[0],u.bias[1],u.bias[2],0],u.bias[3]!==void 0&&(f[3]=u.bias[3]));let c=s*a;if(t!==void 0&&(t.format!==void 0&&n===4&&t.format!=="RGBA"||n===3&&t.format!=="RGB"&&t.format!=="BGR"))throw new Error("Tensor format doesn't match input tensor dims");let h=4,y=0,g=1,v=2,A=3,$=0,_=c,E=c*2,C=-1;o==="RGBA"?($=0,_=c,E=c*2,C=c*3):o==="RGB"?($=0,_=c,E=c*2):o==="RBG"&&($=0,E=c,_=c*2),i=r.createImageData(a,s);for(let M=0;M<s*a;y+=h,g+=h,v+=h,A+=h,M++)i.data[y]=(e.data[$++]-f[0])*d[0],i.data[g]=(e.data[_++]-f[1])*d[1],i.data[v]=(e.data[E++]-f[2])*d[2],i.data[A]=C===-1?255:(e.data[C++]-f[3])*d[3]}else throw new Error("Can not access image data");return i}}),Tn,hy,my,gy,yy,wy,sv=qe(()=>{"use strict";cu(),Tn=(e,t)=>{if(e===void 0)throw new Error("Image buffer must be defined");if(t.height===void 0||t.width===void 0)throw new Error("Image height and width must be defined");if(t.tensorLayout==="NHWC")throw new Error("NHWC Tensor layout is not supported yet");let{height:r,width:i}=t,a=t.norm??{mean:255,bias:0},s,n;typeof a.mean=="number"?s=[a.mean,a.mean,a.mean,a.mean]:s=[a.mean[0],a.mean[1],a.mean[2],a.mean[3]??255],typeof a.bias=="number"?n=[a.bias,a.bias,a.bias,a.bias]:n=[a.bias[0],a.bias[1],a.bias[2],a.bias[3]??0];let o=t.format!==void 0?t.format:"RGBA",u=t.tensorFormat!==void 0&&t.tensorFormat!==void 0?t.tensorFormat:"RGB",d=r*i,f=u==="RGBA"?new Float32Array(d*4):new Float32Array(d*3),c=4,h=0,y=1,g=2,v=3,A=0,$=d,_=d*2,E=-1;o==="RGB"&&(c=3,h=0,y=1,g=2,v=-1),u==="RGBA"?E=d*3:u==="RBG"?(A=0,_=d,$=d*2):u==="BGR"&&(_=0,$=d,A=d*2);for(let C=0;C<d;C++,h+=c,g+=c,y+=c,v+=c)f[A++]=(e[h]+n[0])/s[0],f[$++]=(e[y]+n[1])/s[1],f[_++]=(e[g]+n[2])/s[2],E!==-1&&v!==-1&&(f[E++]=(e[v]+n[3])/s[3]);return u==="RGBA"?new Rt("float32",f,[1,4,r,i]):new Rt("float32",f,[1,3,r,i])},hy=async(e,t)=>{let r=typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement,i=typeof ImageData<"u"&&e instanceof ImageData,a=typeof ImageBitmap<"u"&&e instanceof ImageBitmap,s=typeof e=="string",n,o=t??{},u=()=>{if(typeof document<"u")return document.createElement("canvas");if(typeof OffscreenCanvas<"u")return new OffscreenCanvas(1,1);throw new Error("Canvas is not supported")},d=f=>typeof HTMLCanvasElement<"u"&&f instanceof HTMLCanvasElement||f instanceof OffscreenCanvas?f.getContext("2d"):null;if(r){let f=u();f.width=e.width,f.height=e.height;let c=d(f);if(c!=null){let h=e.height,y=e.width;if(t!==void 0&&t.resizedHeight!==void 0&&t.resizedWidth!==void 0&&(h=t.resizedHeight,y=t.resizedWidth),t!==void 0){if(o=t,t.tensorFormat!==void 0)throw new Error("Image input config format must be RGBA for HTMLImageElement");o.tensorFormat="RGBA",o.height=h,o.width=y}else o.tensorFormat="RGBA",o.height=h,o.width=y;c.drawImage(e,0,0),n=c.getImageData(0,0,y,h).data}else throw new Error("Can not access image data")}else if(i){let f,c;if(t!==void 0&&t.resizedWidth!==void 0&&t.resizedHeight!==void 0?(f=t.resizedHeight,c=t.resizedWidth):(f=e.height,c=e.width),t!==void 0&&(o=t),o.format="RGBA",o.height=f,o.width=c,t!==void 0){let h=u();h.width=c,h.height=f;let y=d(h);if(y!=null)y.putImageData(e,0,0),n=y.getImageData(0,0,c,f).data;else throw new Error("Can not access image data")}else n=e.data}else if(a){if(t===void 0)throw new Error("Please provide image config with format for Imagebitmap");let f=u();f.width=e.width,f.height=e.height;let c=d(f);if(c!=null){let h=e.height,y=e.width;return c.drawImage(e,0,0,y,h),n=c.getImageData(0,0,y,h).data,o.height=h,o.width=y,Tn(n,o)}else throw new Error("Can not access image data")}else{if(s)return new Promise((f,c)=>{let h=u(),y=d(h);if(!e||!y)return c();let g=new Image;g.crossOrigin="Anonymous",g.src=e,g.onload=()=>{h.width=g.width,h.height=g.height,y.drawImage(g,0,0,h.width,h.height);let v=y.getImageData(0,0,h.width,h.height);o.height=h.height,o.width=h.width,f(Tn(v.data,o))}});throw new Error("Input data provided is not supported - aborted tensor creation")}if(n!==void 0)return Tn(n,o);throw new Error("Input data provided is not supported - aborted tensor creation")},my=(e,t)=>{let{width:r,height:i,download:a,dispose:s}=t,n=[1,i,r,4];return new Rt({location:"texture",type:"float32",texture:e,dims:n,download:a,dispose:s})},gy=(e,t)=>{let{dataType:r,dims:i,download:a,dispose:s}=t;return new Rt({location:"gpu-buffer",type:r??"float32",gpuBuffer:e,dims:i,download:a,dispose:s})},yy=(e,t)=>{let{dataType:r,dims:i,download:a,dispose:s}=t;return new Rt({location:"ml-tensor",type:r??"float32",mlTensor:e,dims:i,download:a,dispose:s})},wy=(e,t,r)=>new Rt({location:"cpu-pinned",type:e,data:t,dims:r??[t.length]})}),da,Ti,du,by,ov=qe(()=>{"use strict";da=new Map([["float32",Float32Array],["uint8",Uint8Array],["int8",Int8Array],["uint16",Uint16Array],["int16",Int16Array],["int32",Int32Array],["bool",Uint8Array],["float64",Float64Array],["uint32",Uint32Array],["int4",Uint8Array],["uint4",Uint8Array]]),Ti=new Map([[Float32Array,"float32"],[Uint8Array,"uint8"],[Int8Array,"int8"],[Uint16Array,"uint16"],[Int16Array,"int16"],[Int32Array,"int32"],[Float64Array,"float64"],[Uint32Array,"uint32"]]),du=!1,by=()=>{if(!du){du=!0;let e=typeof BigInt64Array<"u"&&BigInt64Array.from,t=typeof BigUint64Array<"u"&&BigUint64Array.from,r=globalThis.Float16Array,i=typeof r<"u"&&r.from;e&&(da.set("int64",BigInt64Array),Ti.set(BigInt64Array,"int64")),t&&(da.set("uint64",BigUint64Array),Ti.set(BigUint64Array,"uint64")),i?(da.set("float16",r),Ti.set(r,"float16")):da.set("float16",Uint16Array)}}}),vy,_y,uv=qe(()=>{"use strict";cu(),vy=e=>{let t=1;for(let r=0;r<e.length;r++){let i=e[r];if(typeof i!="number"||!Number.isSafeInteger(i))throw new TypeError(`dims[${r}] must be an integer, got: ${i}`);if(i<0)throw new RangeError(`dims[${r}] must be a non-negative integer, got: ${i}`);t*=i}return t},_y=(e,t)=>{switch(e.location){case"cpu":return new Rt(e.type,e.data,t);case"cpu-pinned":return new Rt({location:"cpu-pinned",data:e.data,type:e.type,dims:t});case"texture":return new Rt({location:"texture",texture:e.texture,type:e.type,dims:t});case"gpu-buffer":return new Rt({location:"gpu-buffer",gpuBuffer:e.gpuBuffer,type:e.type,dims:t});case"ml-tensor":return new Rt({location:"ml-tensor",mlTensor:e.mlTensor,type:e.type,dims:t});default:throw new Error(`tensorReshape: tensor location ${e.location} is not supported`)}}}),Rt,cu=qe(()=>{"use strict";nv(),sv(),ov(),uv(),Rt=class{constructor(e,t,r){by();let i,a;if(typeof e=="object"&&"location"in e)switch(this.dataLocation=e.location,i=e.type,a=e.dims,e.location){case"cpu-pinned":{let n=da.get(i);if(!n)throw new TypeError(`unsupported type "${i}" to create tensor from pinned buffer`);if(!(e.data instanceof n))throw new TypeError(`buffer should be of type ${n.name}`);this.cpuData=e.data;break}case"texture":{if(i!=="float32")throw new TypeError(`unsupported type "${i}" to create tensor from texture`);this.gpuTextureData=e.texture,this.downloader=e.download,this.disposer=e.dispose;break}case"gpu-buffer":{if(i!=="float32"&&i!=="float16"&&i!=="int32"&&i!=="int64"&&i!=="uint32"&&i!=="uint8"&&i!=="bool"&&i!=="uint4"&&i!=="int4")throw new TypeError(`unsupported type "${i}" to create tensor from gpu buffer`);this.gpuBufferData=e.gpuBuffer,this.downloader=e.download,this.disposer=e.dispose;break}case"ml-tensor":{if(i!=="float32"&&i!=="float16"&&i!=="int32"&&i!=="int64"&&i!=="uint32"&&i!=="uint64"&&i!=="int8"&&i!=="uint8"&&i!=="bool"&&i!=="uint4"&&i!=="int4")throw new TypeError(`unsupported type "${i}" to create tensor from MLTensor`);this.mlTensorData=e.mlTensor,this.downloader=e.download,this.disposer=e.dispose;break}default:throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`)}else{let n,o;if(typeof e=="string")if(i=e,o=r,e==="string"){if(!Array.isArray(t))throw new TypeError("A string tensor's data must be a string array.");n=t}else{let u=da.get(e);if(u===void 0)throw new TypeError(`Unsupported tensor type: ${e}.`);if(Array.isArray(t)){if(e==="float16"&&u===Uint16Array||e==="uint4"||e==="int4")throw new TypeError(`Creating a ${e} tensor from number array is not supported. Please use ${u.name} as data.`);e==="uint64"||e==="int64"?n=u.from(t,BigInt):n=u.from(t)}else if(t instanceof u)n=t;else if(t instanceof Uint8ClampedArray)if(e==="uint8")n=Uint8Array.from(t);else throw new TypeError("A Uint8ClampedArray tensor's data must be type of uint8");else if(e==="float16"&&t instanceof Uint16Array&&u!==Uint16Array)n=new globalThis.Float16Array(t.buffer,t.byteOffset,t.length);else throw new TypeError(`A ${i} tensor's data must be type of ${u}`)}else if(o=t,Array.isArray(e)){if(e.length===0)throw new TypeError("Tensor type cannot be inferred from an empty array.");let u=typeof e[0];if(u==="string")i="string",n=e;else if(u==="boolean")i="bool",n=Uint8Array.from(e);else throw new TypeError(`Invalid element type of data array: ${u}.`)}else if(e instanceof Uint8ClampedArray)i="uint8",n=Uint8Array.from(e);else{let u=Ti.get(e.constructor);if(u===void 0)throw new TypeError(`Unsupported type for tensor data: ${e.constructor}.`);i=u,n=e}if(o===void 0)o=[n.length];else if(!Array.isArray(o))throw new TypeError("A tensor's dims must be a number array");a=o,this.cpuData=n,this.dataLocation="cpu"}let s=vy(a);if(this.cpuData&&s!==this.cpuData.length&&!((i==="uint4"||i==="int4")&&Math.ceil(s/2)===this.cpuData.length))throw new Error(`Tensor's size(${s}) does not match data length(${this.cpuData.length}).`);this.type=i,this.dims=a,this.size=s}static async fromImage(e,t){return hy(e,t)}static fromTexture(e,t){return my(e,t)}static fromGpuBuffer(e,t){return gy(e,t)}static fromMLTensor(e,t){return yy(e,t)}static fromPinnedBuffer(e,t,r){return wy(e,t,r)}toDataURL(e){return py(this,e)}toImageData(e){return fy(this,e)}get data(){if(this.ensureValid(),!this.cpuData)throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");return this.cpuData}get location(){return this.dataLocation}get texture(){if(this.ensureValid(),!this.gpuTextureData)throw new Error("The data is not stored as a WebGL texture.");return this.gpuTextureData}get gpuBuffer(){if(this.ensureValid(),!this.gpuBufferData)throw new Error("The data is not stored as a WebGPU buffer.");return this.gpuBufferData}get mlTensor(){if(this.ensureValid(),!this.mlTensorData)throw new Error("The data is not stored as a WebNN MLTensor.");return this.mlTensorData}async getData(e){switch(this.ensureValid(),this.dataLocation){case"cpu":case"cpu-pinned":return this.data;case"texture":case"gpu-buffer":case"ml-tensor":{if(!this.downloader)throw new Error("The current tensor is not created with a specified data downloader.");if(this.isDownloading)throw new Error("The current tensor is being downloaded.");try{this.isDownloading=!0;let t=await this.downloader();return this.downloader=void 0,this.dataLocation="cpu",this.cpuData=t,e&&this.disposer&&(this.disposer(),this.disposer=void 0),t}finally{this.isDownloading=!1}}default:throw new Error(`cannot get data from location: ${this.dataLocation}`)}}dispose(){if(this.isDownloading)throw new Error("The current tensor is being downloaded.");this.disposer&&(this.disposer(),this.disposer=void 0),this.cpuData=void 0,this.gpuTextureData=void 0,this.gpuBufferData=void 0,this.mlTensorData=void 0,this.downloader=void 0,this.isDownloading=void 0,this.dataLocation="none"}ensureValid(){if(this.dataLocation==="none")throw new Error("The tensor is disposed.")}reshape(e){if(this.ensureValid(),this.downloader||this.disposer)throw new Error("Cannot reshape a tensor that owns GPU resource.");return _y(this,e)}}}),nr,$y=qe(()=>{"use strict";cu(),nr=Rt}),pu,fu,Ia,Oa,za,Ra,xy=qe(()=>{"use strict";cy(),pu=(e,t)=>{(typeof yt.trace>"u"?!yt.wasm.trace:!yt.trace)||console.timeStamp(`${e}::ORT::${t}`)},fu=(e,t)=>{var a;let r=((a=new Error().stack)==null?void 0:a.split(/\r\n|\r|\n/g))||[],i=!1;for(let s=0;s<r.length;s++){if(i&&!r[s].includes("TRACE_FUNC")){let n=`FUNC_${e}::${r[s].trim().split(" ")[1]}`;t&&(n+=`::${t}`),pu("CPU",n);return}r[s].includes("TRACE_FUNC")&&(i=!0)}},Ia=e=>{(typeof yt.trace>"u"?!yt.wasm.trace:!yt.trace)||fu("BEGIN",e)},Oa=e=>{(typeof yt.trace>"u"?!yt.wasm.trace:!yt.trace)||fu("END",e)},za=e=>{(typeof yt.trace>"u"?!yt.wasm.trace:!yt.trace)||console.time(`ORT::${e}`)},Ra=e=>{(typeof yt.trace>"u"?!yt.wasm.trace:!yt.trace)||console.timeEnd(`ORT::${e}`)}}),Ty,lv=qe(()=>{"use strict";ly(),$y(),xy(),Ty=class Sw{constructor(t){this.handler=t}async run(t,r,i){Ia(),za("InferenceSession.run");let a={},s={};if(typeof t!="object"||t===null||t instanceof nr||Array.isArray(t))throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");let n=!0;if(typeof r=="object"){if(r===null)throw new TypeError("Unexpected argument[1]: cannot be null.");if(r instanceof nr)throw new TypeError("'fetches' cannot be a Tensor");if(Array.isArray(r)){if(r.length===0)throw new TypeError("'fetches' cannot be an empty array.");n=!1;for(let d of r){if(typeof d!="string")throw new TypeError("'fetches' must be a string array or an object.");if(this.outputNames.indexOf(d)===-1)throw new RangeError(`'fetches' contains invalid output name: ${d}.`);a[d]=null}if(typeof i=="object"&&i!==null)s=i;else if(typeof i<"u")throw new TypeError("'options' must be an object.")}else{let d=!1,f=Object.getOwnPropertyNames(r);for(let c of this.outputNames)if(f.indexOf(c)!==-1){let h=r[c];(h===null||h instanceof nr)&&(d=!0,n=!1,a[c]=h)}if(d){if(typeof i=="object"&&i!==null)s=i;else if(typeof i<"u")throw new TypeError("'options' must be an object.")}else s=r}}else if(typeof r<"u")throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");for(let d of this.inputNames)if(typeof t[d]>"u")throw new Error(`input '${d}' is missing in 'feeds'.`);if(n)for(let d of this.outputNames)a[d]=null;let o=await this.handler.run(t,a,s),u={};for(let d in o)if(Object.hasOwnProperty.call(o,d)){let f=o[d];f instanceof nr?u[d]=f:u[d]=new nr(f.type,f.data,f.dims)}return Ra("InferenceSession.run"),Oa(),u}async release(){return this.handler.dispose()}static async create(t,r,i,a){Ia(),za("InferenceSession.create");let s,n={};if(typeof t=="string"){if(s=t,typeof r=="object"&&r!==null)n=r;else if(typeof r<"u")throw new TypeError("'options' must be an object.")}else if(t instanceof Uint8Array){if(s=t,typeof r=="object"&&r!==null)n=r;else if(typeof r<"u")throw new TypeError("'options' must be an object.")}else if(t instanceof ArrayBuffer||typeof SharedArrayBuffer<"u"&&t instanceof SharedArrayBuffer){let f=t,c=0,h=t.byteLength;if(typeof r=="object"&&r!==null)n=r;else if(typeof r=="number"){if(c=r,!Number.isSafeInteger(c))throw new RangeError("'byteOffset' must be an integer.");if(c<0||c>=f.byteLength)throw new RangeError(`'byteOffset' is out of range [0, ${f.byteLength}).`);if(h=t.byteLength-c,typeof i=="number"){if(h=i,!Number.isSafeInteger(h))throw new RangeError("'byteLength' must be an integer.");if(h<=0||c+h>f.byteLength)throw new RangeError(`'byteLength' is out of range (0, ${f.byteLength-c}].`);if(typeof a=="object"&&a!==null)n=a;else if(typeof a<"u")throw new TypeError("'options' must be an object.")}else if(typeof i<"u")throw new TypeError("'byteLength' must be a number.")}else if(typeof r<"u")throw new TypeError("'options' must be an object.");s=new Uint8Array(f,c,h)}else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");let[o,u]=await uy(n),d=await o.createInferenceSessionHandler(s,u);return Ra("InferenceSession.create"),Oa(),new Sw(d)}startProfiling(){this.handler.startProfiling()}endProfiling(){this.handler.endProfiling()}get inputNames(){return this.handler.inputNames}get outputNames(){return this.handler.outputNames}get inputMetadata(){return this.handler.inputMetadata}get outputMetadata(){return this.handler.outputMetadata}}}),Sy,dv=qe(()=>{"use strict";lv(),Sy=Ty}),cv=qe(()=>{"use strict"}),pv=qe(()=>{"use strict"}),fv=qe(()=>{"use strict"}),hv=qe(()=>{"use strict"}),mv={};$n(mv,{InferenceSession:()=>Sy,TRACE:()=>pu,TRACE_EVENT_BEGIN:()=>za,TRACE_EVENT_END:()=>Ra,TRACE_FUNC_BEGIN:()=>Ia,TRACE_FUNC_END:()=>Oa,Tensor:()=>nr,env:()=>ot,registerBackend:()=>xn});var ca=qe(()=>{"use strict";rv(),iv(),dv(),$y(),cv(),pv(),xy(),fv(),hv()}),hu=qe(()=>{"use strict"}),ky={};$n(ky,{default:()=>Ay});var mu,gu,Ay,gv=qe(()=>{"use strict";var e;t0(),Ma(),$u(),mu="ort-wasm-proxy-worker",gu=((e=globalThis.self)==null?void 0:e.name)===mu,gu&&(self.onmessage=t=>{let{type:r,in:i}=t.data;try{switch(r){case"init-wasm":Su(i.wasm).then(()=>{Iu(i).then(()=>{postMessage({type:r})},a=>{postMessage({type:r,err:a})})},a=>{postMessage({type:r,err:a})});break;case"init-ep":{let{epName:a,env:s}=i;Ou(s,a).then(()=>{postMessage({type:r})},n=>{postMessage({type:r,err:n})});break}case"copy-from":{let{buffer:a}=i,s=Cn(a);postMessage({type:r,out:s});break}case"create":{let{model:a,options:s}=i;Ru(a,s).then(n=>{postMessage({type:r,out:n})},n=>{postMessage({type:r,err:n})});break}case"release":Mu(i),postMessage({type:r});break;case"run":{let{sessionId:a,inputIndices:s,inputs:n,outputIndices:o,options:u}=i;Bu(a,s,n,o,new Array(o.length).fill(null),u).then(d=>{d.some(f=>f[3]!=="cpu")?postMessage({type:r,err:"Proxy does not support non-cpu tensor location."}):postMessage({type:r,out:d},Pu([...n,...d]))},d=>{postMessage({type:r,err:d})});break}case"end-profiling":Nu(i),postMessage({type:r});break;default:}}catch(a){postMessage({type:r,err:a})}}),Ay=gu?null:t=>new Worker(t??Mt,{type:"module",name:mu})}),Ey={};$n(Ey,{default:()=>Iy});async function Cy(e={}){var Zi,Yi;var t=e,r=!!globalThis.window,i=!!globalThis.WorkerGlobalScope,a=i&&((Zi=self.name)==null?void 0:Zi.startsWith("em-pthread"));t.mountExternalData=(w,S)=>{w.startsWith("./")&&(w=w.substring(2)),(t.Rb||(t.Rb=new Map)).set(w,S)},t.unmountExternalData=()=>{delete t.Rb,delete t.kc,delete t.jc,delete t.lc},globalThis.SharedArrayBuffer??new WebAssembly.Memory({initial:0,maximum:0,shared:!0}).buffer.constructor;var s,n,o=(w,S)=>{throw S},u=self.location.href,d="";if(r||i){try{d=new URL(".",u).href}catch{}i&&(n=w=>{var S=new XMLHttpRequest;return S.open("GET",w,!1),S.responseType="arraybuffer",S.send(null),new Uint8Array(S.response)}),s=async w=>{if(M(w))return new Promise((z,O)=>{var B=new XMLHttpRequest;B.open("GET",w,!0),B.responseType="arraybuffer",B.onload=()=>{B.status==200||B.status==0&&B.response?z(B.response):O(B.status)},B.onerror=O,B.send(null)});var S=await fetch(w,{credentials:"same-origin"});if(S.ok)return S.arrayBuffer();throw Error(S.status+" : "+S.url)}}var f,c,h,y,g,v,A=console.log.bind(console),$=console.error.bind(console),_=A,E=$,C=!1,M=w=>w.startsWith("file://");function T(){Dt.buffer!=x.buffer&&Z()}if(a){let w=function(S){try{var z=S.data,O=z.Pb;if(O==="load"){let B=[];self.onmessage=W=>B.push(W),v=()=>{postMessage({Pb:"loaded"});for(let W of B)w(W);self.onmessage=w};for(let W of z.Zb)t[W]&&!t[W].proxy||(t[W]=(...ne)=>{postMessage({Pb:"callHandler",Yb:W,args:ne})},W=="print"&&(_=t[W]),W=="printErr"&&(E=t[W]));Dt=z.dc,Z(),c=z.ec,se(),xa()}else if(O==="run"){(function(B){var W=(T(),Y)[B+52>>>2>>>0];B=(T(),Y)[B+56>>>2>>>0],Yn(W,W-B),Te(W)})(z.Ob),Li(z.Ob,0,0,1,0,0),ht(),Et(z.Ob),I||(I=!0);try{La(z.bc,z.Tb)}catch(B){if(B!="unwind")throw B}}else z.target!=="setimmediate"&&(O==="checkMailbox"?I&&Wr():O&&(E(`worker: received unknown command ${O}`),E(z)))}catch(B){throw ri(),B}};var I=!1;self.onunhandledrejection=S=>{throw S.reason||S},self.onmessage=w}var x,P,q,L,Y,j,U,K,re,ce=!1;function Z(){var w=Dt.buffer;t.HEAP8=x=new Int8Array(w),q=new Int16Array(w),t.HEAPU8=P=new Uint8Array(w),t.HEAP32=L=new Int32Array(w),t.HEAPU32=Y=new Uint32Array(w),j=new Float32Array(w),U=new Float64Array(w),K=new BigInt64Array(w),new BigUint64Array(w)}function ee(){ce=!0,a?v():mr.Ta()}function _e(w){throw E(w="Aborted("+w+")"),C=!0,w=new WebAssembly.RuntimeError(w+". Build with -sASSERTIONS for more info."),g==null||g(w),w}function J(){return{a:{T:ul,f:$r,w:Oi,e:Ga,k:qa,h:Wa,L:Va,b:Nn,G:zi,ta:Fa,j:dr,M:ja,Ja:G,pa:Q,ra:de,Ka:Ae,Ha:Ze,Aa:Je,Ga:Be,Z:bt,qa:At,na:Lr,Ia:Gr,oa:qr,Pa:Ka,Da:Pn,la:Ri,ua:er,ia:Un,U:Zu,Ca:Et,Ma:Yu,xa:Ln,ya:Nt,za:Mi,va:Gn,wa:qn,ja:Wn,Ra:hr,Oa:Xu,W:Ju,V:el,Na:Qa,F:tl,La:rl,ma:al,u:Qu,H:il,R:Vr,ka:ei,ba:nl,Sa:sl,Ea:Fn,Fa:Hn,sa:we,I:va,Y:jn,Ba:tr,X:Ni,$:ls,N:ni,aa:Ki,O:kl,v:bl,d:pl,m:dl,n:ll,r:ss,ca:kr,E:Sl,o:as,P:ii,C:Al,J:Tl,da:xl,ea:$l,z:gl,Q:_l,fa:vl,y:Hi,D:us,c:cl,q:rs,i:ts,_:ds,l:hl,p:is,s:fl,t:ns,x:yl,S:os,A:El,K:wl,B:ji,ga:ml,ha:$a,g:ti,a:Dt,Qa:Qe}}}async function se(){function w(O,B){return mr=O.exports,mr=(function(){var W=mr,ne=Se=>()=>Se()>>>0,ge=Se=>Me=>Se(Me)>>>0;return(W=Object.assign({},W)).sb=ne(W.sb),W.ub=ge(W.ub),W.Ib=ge(W.Ib),W.Jb=ne(W.Jb),W.Nb=ge(W.Nb),W})(),ae.push(mr.vb),O=mr,t._OrtInit=O.Ua,t._OrtGetLastError=O.Va,t._OrtCreateSessionOptions=O.Wa,t._OrtAppendExecutionProvider=O.Xa,t._OrtAddFreeDimensionOverride=O.Ya,t._OrtAddSessionConfigEntry=O.Za,t._OrtReleaseSessionOptions=O._a,t._OrtCreateSession=O.$a,t._OrtReleaseSession=O.ab,t._OrtGetInputOutputCount=O.bb,t._OrtGetInputOutputMetadata=O.cb,t._OrtFree=O.db,t._OrtCreateTensor=O.eb,t._OrtGetTensorData=O.fb,t._OrtReleaseTensor=O.gb,t._OrtCreateRunOptions=O.hb,t._OrtAddRunConfigEntry=O.ib,t._OrtReleaseRunOptions=O.jb,t._OrtCreateBinding=O.kb,t._OrtBindInput=O.lb,t._OrtBindOutput=O.mb,t._OrtClearBoundOutputs=O.nb,t._OrtReleaseBinding=O.ob,t._OrtRunWithBinding=O.pb,t._OrtRun=O.qb,t._OrtEndProfiling=O.rb,Fr=O.sb,Pi=t._free=O.tb,Ui=t._malloc=O.ub,Li=O.xb,ri=O.yb,Kn=O.zb,Gi=O.Ab,qi=O.Bb,ai=O.Cb,Zn=O.Db,Oe=O.Eb,_a=O.Fb,Yn=O.Gb,Te=O.Hb,Wi=O.Ib,Ie=O.Jb,Qn=O.Kb,Vi=O.Lb,Xn=O.Mb,Jn=O.Nb,Fi=O.wb,c=B,mr}var S,z=J();return t.instantiateWasm?new Promise(O=>{t.instantiateWasm(z,(B,W)=>{O(w(B,W))})}):a?w(new WebAssembly.Instance(c,J()),c):(re??(re=t.locateFile?t.locateFile?t.locateFile("ort-wasm-simd-threaded.wasm",d):d+"ort-wasm-simd-threaded.wasm":new URL("ort-wasm-simd-threaded.wasm",self.location.href).href),S=await(async function(O){var B=re;if(!f&&!M(B))try{var W=fetch(B,{credentials:"same-origin"});return await WebAssembly.instantiateStreaming(W,O)}catch(ne){E(`wasm streaming compile failed: ${ne}`),E("falling back to ArrayBuffer instantiation")}return(async function(ne,ge){try{var Se=await(async function(Me){if(!f)try{var ct=await s(Me);return new Uint8Array(ct)}catch{}if(Me==re&&f)Me=new Uint8Array(f);else{if(!n)throw"both async and sync fetching of the wasm failed";Me=n(Me)}return Me})(ne);return await WebAssembly.instantiate(Se,ge)}catch(Me){E(`failed to asynchronously prepare wasm: ${Me}`),_e(Me)}})(B,O)})(z),w(S.instance,S.module))}class ie{constructor(S){Ut(this,"name","ExitStatus");this.message=`Program terminated with exit(${S})`,this.status=S}}var X=w=>{w.terminate(),w.onmessage=()=>{}},Ee=[],at=0,We=null,lt=w=>{he.length==0&&(dt(),lr(he[0]));var S=he.pop();if(!S)return 6;st.push(S),ut[w.Ob]=S,S.Ob=w.Ob;var z={Pb:"run",bc:w.ac,Tb:w.Tb,Ob:w.Ob};return S.postMessage(z,w.Xb),0},Ue=0,ve=(w,S,...z)=>{var O,B=16*z.length,W=Ie(),ne=Wi(B),ge=ne>>>3;for(O of z)typeof O=="bigint"?((T(),K)[ge++>>>0]=1n,(T(),K)[ge++>>>0]=O):((T(),K)[ge++>>>0]=0n,(T(),U)[ge++>>>0]=O);return w=Kn(w,0,B,ne,S),Te(W),w};function Qe(w){if(a)return ve(0,1,w);if(h=w,!(0<Ue)){for(var S of st)X(S);for(S of he)X(S);he=[],st=[],ut={},C=!0}o(0,new ie(w))}function Ve(w){if(a)return ve(1,0,w);we(w)}var we=w=>{if(h=w,a)throw Ve(w),"unwind";Qe(w)},he=[],st=[],ae=[],ut={},Xe=w=>{var S=w.Ob;delete ut[S],he.push(w),st.splice(st.indexOf(w),1),w.Ob=0,Gi(S)};function ht(){ae.forEach(w=>w())}var lr=w=>new Promise(S=>{w.onmessage=B=>{var W=B.data;if(B=W.Pb,W.Sb&&W.Sb!=Fr()){var ne=ut[W.Sb];ne?ne.postMessage(W,W.Xb):E(`Internal error! Worker sent a message "${B}" to target pthread ${W.Sb}, but that thread no longer exists!`)}else B==="checkMailbox"?Wr():B==="spawnThread"?lt(W):B==="cleanupThread"?Za(()=>{Xe(ut[W.cc])}):B==="loaded"?(w.loaded=!0,S(w)):W.target==="setimmediate"?w.postMessage(W):B==="uncaughtException"?w.onerror(W.error):B==="callHandler"?t[W.Yb](...W.args):B&&E(`worker sent an unknown command ${B}`)},w.onerror=B=>{throw E(`worker sent an error! ${B.filename}:${B.lineno}: ${B.message}`),B};var z,O=[];for(z of[])t.propertyIsEnumerable(z)&&O.push(z);w.postMessage({Pb:"load",Zb:O,dc:Dt,ec:c})});function dt(){var w=new Worker((()=>{let S=URL;return self.location.href>"file:"&&self.location.href<"file;"?new S("ort.wasm.bundle.min.mjs",self.location.href):new URL(self.location.href)})(),{type:"module",workerData:"em-pthread",name:"em-pthread"});he.push(w)}var Dt,ga=[],Ce=w=>{var S=ga[w];return S||(ga[w]=S=Fi.get(w)),S},La=(w,S)=>{Ue=0,w=Ce(w)(S),0<Ue?h=w:qi(w)},wt=[],kt=0;function $r(w){var S=new Ur(w>>>=0);return(T(),x)[S.Qb+12>>>0]==0&&(D(S,!0),kt--),tt(S,!1),wt.push(S),Jn(w)}var Bt=0,Oi=()=>{Oe(0,0);var w=wt.pop();Qn(w.Ub),Bt=0};function D(w,S){S=S?1:0,(T(),x)[w.Qb+12>>>0]=S}function tt(w,S){S=S?1:0,(T(),x)[w.Qb+13>>>0]=S}class Ur{constructor(S){this.Ub=S,this.Qb=S-24}}var Jt=w=>{var S=Bt;if(!S)return _a(0),0;var z=new Ur(S);(T(),Y)[z.Qb+16>>>2>>>0]=S;var O=(T(),Y)[z.Qb+4>>>2>>>0];if(!O)return _a(0),S;for(var B of w){if(B===0||B===O)break;if(Xn(B,O,z.Qb+16))return _a(B),S}return _a(O),S};function Ga(){return Jt([])}function qa(w){return Jt([w>>>0])}function Wa(w,S,z,O){return Jt([w>>>0,S>>>0,z>>>0,O>>>0])}var Va=()=>{var w=wt.pop();w||_e("no exception to throw");var S=w.Ub;throw(T(),x)[w.Qb+13>>>0]==0&&(wt.push(w),tt(w,!0),D(w,!1),kt++),Vi(S),Bt=S};function Nn(w,S,z){var O=new Ur(w>>>=0);throw S>>>=0,z>>>=0,(T(),Y)[O.Qb+16>>>2>>>0]=0,(T(),Y)[O.Qb+4>>>2>>>0]=S,(T(),Y)[O.Qb+8>>>2>>>0]=z,Vi(w),kt++,Bt=w}var zi=()=>kt;function _t(w,S,z,O){return a?ve(2,1,w,S,z,O):Fa(w,S,z,O)}function Fa(w,S,z,O){if(w>>>=0,S>>>=0,z>>>=0,O>>>=0,!globalThis.SharedArrayBuffer)return 6;var B=[];return a&&B.length===0?_t(w,S,z,O):(w={ac:z,Ob:w,Tb:O,Xb:B},a?(w.Pb="spawnThread",postMessage(w,B),0):lt(w))}function dr(w){throw Bt||(Bt=w>>>0),Bt}var xr=globalThis.TextDecoder&&new TextDecoder,Ha=(w,S=0,z,O)=>{var B=S>>>=0;if(z=B+z,O)O=z;else{for(;w[B]&&!(B>=z);)++B;O=B}if(16<O-S&&w.buffer&&xr)return xr.decode(w.buffer instanceof ArrayBuffer?w.subarray(S,O):w.slice(S,O));for(B="";S<O;)if(128&(z=w[S++])){var W=63&w[S++];if((224&z)==192)B+=String.fromCharCode((31&z)<<6|W);else{var ne=63&w[S++];65536>(z=(240&z)==224?(15&z)<<12|W<<6|ne:(7&z)<<18|W<<12|ne<<6|63&w[S++])?B+=String.fromCharCode(z):(z-=65536,B+=String.fromCharCode(55296|z>>10,56320|1023&z))}}else B+=String.fromCharCode(z);return B},cr=(w,S,z)=>(w>>>=0)?Ha((T(),P),w,S,z):"";function ja(w,S,z){return a?ve(3,1,w,S,z):0}function G(w,S){if(a)return ve(4,1,w,S)}function Q(w,S){if(a)return ve(5,1,w,S)}function de(w,S,z){if(a)return ve(6,1,w,S,z)}function Ae(w,S,z){return a?ve(7,1,w,S,z):0}function Ze(w,S){if(a)return ve(8,1,w,S)}function Je(w,S,z){if(a)return ve(9,1,w,S,z)}function Be(w,S,z,O){if(a)return ve(10,1,w,S,z,O)}function bt(w,S,z,O){if(a)return ve(11,1,w,S,z,O)}function At(w,S,z,O){if(a)return ve(12,1,w,S,z,O)}function Lr(w){if(a)return ve(13,1,w)}function Gr(w,S){if(a)return ve(14,1,w,S)}function qr(w,S,z){if(a)return ve(15,1,w,S,z)}var Ka=()=>_e("");function Pn(w){Li(w>>>0,!i,1,!r,131072,!1),ht()}var Za=w=>{if(!C)try{if(w(),!(0<Ue))try{a?Fr()&&qi(h):we(h)}catch(S){S instanceof ie||S=="unwind"||o(0,S)}}catch(S){S instanceof ie||S=="unwind"||o(0,S)}},Ku=!Atomics.waitAsync||((Yi=globalThis.navigator)==null?void 0:Yi.userAgent)&&91>Number((navigator.userAgent.match(/Chrom(e|ium)\/([0-9]+)\./)||[])[2]);function Et(w){w>>>=0,Ku||(Atomics.waitAsync((T(),L),w>>>2,w).value.then(Wr),w+=128,Atomics.store((T(),L),w>>>2,1))}var Wr=()=>Za(()=>{var w=Fr();w&&(Et(w),Zn())});function Ri(w,S){(w>>>=0)==S>>>0?setTimeout(Wr):a?postMessage({Sb:w,Pb:"checkMailbox"}):(w=ut[w])&&w.postMessage({Pb:"checkMailbox"})}var pr=[];function er(w,S,z,O,B){for(S>>>=0,B>>>=0,pr.length=0,z=B>>>3,O=B+O>>>3;z<O;){var W;W=(T(),K)[z++>>>0]?(T(),K)[z++>>>0]:(T(),U)[z++>>>0],pr.push(W)}return(S?es[S]:ol[w])(...pr)}var Un=()=>{Ue=0};function Zu(w){w>>>=0,a?postMessage({Pb:"cleanupThread",cc:w}):Xe(ut[w])}function Yu(w){}function Ln(w,S){w=-9007199254740992>w||9007199254740992<w?NaN:Number(w),S>>>=0,w=new Date(1e3*w),(T(),L)[S>>>2>>>0]=w.getUTCSeconds(),(T(),L)[S+4>>>2>>>0]=w.getUTCMinutes(),(T(),L)[S+8>>>2>>>0]=w.getUTCHours(),(T(),L)[S+12>>>2>>>0]=w.getUTCDate(),(T(),L)[S+16>>>2>>>0]=w.getUTCMonth(),(T(),L)[S+20>>>2>>>0]=w.getUTCFullYear()-1900,(T(),L)[S+24>>>2>>>0]=w.getUTCDay(),w=(w.getTime()-Date.UTC(w.getUTCFullYear(),0,1,0,0,0,0))/864e5|0,(T(),L)[S+28>>>2>>>0]=w}var fr=w=>w%4==0&&(w%100!=0||w%400==0),Ya=[0,31,60,91,121,152,182,213,244,274,305,335],xt=[0,31,59,90,120,151,181,212,243,273,304,334];function Nt(w,S){w=-9007199254740992>w||9007199254740992<w?NaN:Number(w),S>>>=0,w=new Date(1e3*w),(T(),L)[S>>>2>>>0]=w.getSeconds(),(T(),L)[S+4>>>2>>>0]=w.getMinutes(),(T(),L)[S+8>>>2>>>0]=w.getHours(),(T(),L)[S+12>>>2>>>0]=w.getDate(),(T(),L)[S+16>>>2>>>0]=w.getMonth(),(T(),L)[S+20>>>2>>>0]=w.getFullYear()-1900,(T(),L)[S+24>>>2>>>0]=w.getDay();var z=(fr(w.getFullYear())?Ya:xt)[w.getMonth()]+w.getDate()-1|0;(T(),L)[S+28>>>2>>>0]=z,(T(),L)[S+36>>>2>>>0]=-60*w.getTimezoneOffset(),z=new Date(w.getFullYear(),6,1).getTimezoneOffset();var O=new Date(w.getFullYear(),0,1).getTimezoneOffset();w=0|(z!=O&&w.getTimezoneOffset()==Math.min(O,z)),(T(),L)[S+32>>>2>>>0]=w}function Mi(w){w>>>=0;var S=new Date((T(),L)[w+20>>>2>>>0]+1900,(T(),L)[w+16>>>2>>>0],(T(),L)[w+12>>>2>>>0],(T(),L)[w+8>>>2>>>0],(T(),L)[w+4>>>2>>>0],(T(),L)[w>>>2>>>0],0),z=(T(),L)[w+32>>>2>>>0],O=S.getTimezoneOffset(),B=new Date(S.getFullYear(),6,1).getTimezoneOffset(),W=new Date(S.getFullYear(),0,1).getTimezoneOffset(),ne=Math.min(W,B);return 0>z?(T(),L)[w+32>>>2>>>0]=+(B!=W&&ne==O):0<z!=(ne==O)&&(B=Math.max(W,B),S.setTime(S.getTime()+6e4*((0<z?ne:B)-O))),(T(),L)[w+24>>>2>>>0]=S.getDay(),z=(fr(S.getFullYear())?Ya:xt)[S.getMonth()]+S.getDate()-1|0,(T(),L)[w+28>>>2>>>0]=z,(T(),L)[w>>>2>>>0]=S.getSeconds(),(T(),L)[w+4>>>2>>>0]=S.getMinutes(),(T(),L)[w+8>>>2>>>0]=S.getHours(),(T(),L)[w+12>>>2>>>0]=S.getDate(),(T(),L)[w+16>>>2>>>0]=S.getMonth(),(T(),L)[w+20>>>2>>>0]=S.getYear(),w=S.getTime(),BigInt(isNaN(w)?-1:w/1e3)}function Gn(w,S,z,O,B,W,ne){return a?ve(16,1,w,S,z,O,B,W,ne):-52}function qn(w,S,z,O,B,W){if(a)return ve(17,1,w,S,z,O,B,W)}var ya={},Qu=()=>performance.timeOrigin+performance.now();function Wn(w,S){if(a)return ve(18,1,w,S);if(ya[w]&&(clearTimeout(ya[w].id),delete ya[w]),!S)return 0;var z=setTimeout(()=>{delete ya[w],Za(()=>ai(w,performance.timeOrigin+performance.now()))},S);return ya[w]={id:z,mc:S},0}var Tr=(w,S,z)=>{var O=(T(),P);if(S>>>=0,0<z){var B=S;z=S+z-1;for(var W=0;W<w.length;++W){var ne=w.codePointAt(W);if(127>=ne){if(S>=z)break;O[S++>>>0]=ne}else if(2047>=ne){if(S+1>=z)break;O[S++>>>0]=192|ne>>6,O[S++>>>0]=128|63&ne}else if(65535>=ne){if(S+2>=z)break;O[S++>>>0]=224|ne>>12,O[S++>>>0]=128|ne>>6&63,O[S++>>>0]=128|63&ne}else{if(S+3>=z)break;O[S++>>>0]=240|ne>>18,O[S++>>>0]=128|ne>>12&63,O[S++>>>0]=128|ne>>6&63,O[S++>>>0]=128|63&ne,W++}}O[S>>>0]=0,w=S-B}else w=0;return w};function hr(w,S,z,O){w>>>=0,S>>>=0,z>>>=0,O>>>=0;var B=new Date().getFullYear(),W=new Date(B,0,1).getTimezoneOffset();B=new Date(B,6,1).getTimezoneOffset();var ne=Math.max(W,B);(T(),Y)[w>>>2>>>0]=60*ne,(T(),L)[S>>>2>>>0]=+(W!=B),w=(S=ge=>{var Se=Math.abs(ge);return`UTC${0<=ge?"-":"+"}${String(Math.floor(Se/60)).padStart(2,"0")}${String(Se%60).padStart(2,"0")}`})(W),S=S(B),B<W?(Tr(w,z,17),Tr(S,O,17)):(Tr(w,O,17),Tr(S,z,17))}var Qa=()=>Date.now();function Xu(w,S,z){return z>>>=0,0<=w&&3>=w?(w===0?w=Date.now():w=performance.timeOrigin+performance.now(),w=Math.round(1e6*w),(T(),K)[z>>>3>>>0]=BigInt(w),0):28}var Xa=[];function Ju(w,S,z){w>>>=0,S>>>=0,z>>>=0,Xa.length=0;for(var O;O=(T(),P)[S++>>>0];){var B=O!=105;z+=(B&=O!=112)&&z%8?4:0,Xa.push(O==112?(T(),Y)[z>>>2>>>0]:O==106?(T(),K)[z>>>3>>>0]:O==105?(T(),L)[z>>>2>>>0]:(T(),U)[z>>>3>>>0]),z+=B?8:4}return es[w](...Xa)}var el=()=>{};function tl(w,S){return E(cr(w>>>0,S>>>0))}var rl=()=>{throw Ue+=1,"unwind"};function al(){return 4294901760}var il=()=>navigator.hardwareConcurrency,Sr={},Di=w=>{for(var S=0,z=0;z<w.length;++z){var O=w.charCodeAt(z);127>=O?S++:2047>=O?S+=2:55296<=O&&57343>=O?(S+=4,++z):S+=3}return S},Ja=w=>{var S;return(S=/\bwasm-function\[\d+\]:(0x[0-9a-f]+)/.exec(w))?+S[1]:(S=/:(\d+):\d+(?:\)|$)/.exec(w))?2147483648|+S[1]:0},wa=w=>{for(var S of w)(w=Ja(S))&&(Sr[w]=S)};function nl(){var w=Error().stack.toString().split(`
`);return w[0]=="Error"&&w.shift(),wa(w),Sr.Vb=Ja(w[3]),Sr.$b=w,Sr.Vb}function Vr(w){if(!(w=Sr[w>>>0]))return 0;var S;if(S=/^\s+at .*\.wasm\.(.*) \(.*\)$/.exec(w))w=S[1];else if(S=/^\s+at (.*) \(.*\)$/.exec(w))w=S[1];else{if(!(S=/^(.+?)@/.exec(w)))return 0;w=S[1]}Pi(Vr.Wb??0),S=Di(w)+1;var z=Ui(S);return z&&Tr(w,z,S),Vr.Wb=z,Vr.Wb}function ei(w){w>>>=0;var S=(T(),P).length;if(w<=S||4294901760<w)return!1;for(var z=1;4>=z;z*=2){var O=S*(1+.2/z);O=Math.min(O,w+100663296);e:{O=(Math.min(4294901760,65536*Math.ceil(Math.max(w,O)/65536))-Dt.buffer.byteLength+65535)/65536|0;try{Dt.grow(O),Z();var B=1;break e}catch{}B=void 0}if(B)return!0}return!1}function sl(w,S,z){if(w>>>=0,S>>>=0,Sr.Vb==w)var O=Sr.$b;else(O=Error().stack.toString().split(`
`))[0]=="Error"&&O.shift(),wa(O);for(var B=3;O[B]&&Ja(O[B])!=w;)++B;for(w=0;w<z&&O[w+B];++w)(T(),L)[S+4*w>>>2>>>0]=Ja(O[w+B]);return w}var ba,Bi={},Vn=()=>{var O;if(!ba){var w,S={USER:"web_user",LOGNAME:"web_user",PATH:"/",PWD:"/",HOME:"/home/web_user",LANG:(((O=globalThis.navigator)==null?void 0:O.language)??"C").replace("-","_")+".UTF-8",_:"./this.program"};for(w in Bi)Bi[w]===void 0?delete S[w]:S[w]=Bi[w];var z=[];for(w in S)z.push(`${w}=${S[w]}`);ba=z}return ba};function Fn(w,S){if(a)return ve(19,1,w,S);w>>>=0,S>>>=0;var z,O=0,B=0;for(z of Vn()){var W=S+O;(T(),Y)[w+B>>>2>>>0]=W,O+=Tr(z,W,1/0)+1,B+=4}return 0}function Hn(w,S){if(a)return ve(20,1,w,S);w>>>=0,S>>>=0;var z=Vn();for(var O of((T(),Y)[w>>>2>>>0]=z.length,w=0,z))w+=Di(O)+1;return(T(),Y)[S>>>2>>>0]=w,0}function va(w){return a?ve(21,1,w):52}function jn(w,S,z,O){return a?ve(22,1,w,S,z,O):52}function tr(w,S,z,O){return a?ve(23,1,w,S,z,O):70}var qt=[null,[],[]];function Ni(w,S,z,O){if(a)return ve(24,1,w,S,z,O);S>>>=0,z>>>=0,O>>>=0;for(var B=0,W=0;W<z;W++){var ne=(T(),Y)[S>>>2>>>0],ge=(T(),Y)[S+4>>>2>>>0];S+=8;for(var Se=0;Se<ge;Se++){var Me=w,ct=(T(),P)[ne+Se>>>0],Ct=qt[Me];ct===0||ct===10?((Me===1?_:E)(Ha(Ct)),Ct.length=0):Ct.push(ct)}B+=ge}return(T(),Y)[O>>>2>>>0]=B,0}function ti(w){return w>>>0}a||(function(){for(var w=t.numThreads-1;w--;)dt();Ee.push(async()=>{var S=(async function(){if(!a)return Promise.all(he.map(lr))})();at++,await S,--at==0&&We&&(S=We,We=null,S())})})(),a||(Dt=new WebAssembly.Memory({initial:256,maximum:65536,shared:!0}),Z()),t.wasmBinary&&(f=t.wasmBinary),t.stackSave=()=>Ie(),t.stackRestore=w=>Te(w),t.stackAlloc=w=>Wi(w),t.setValue=function(w,S,z="i8"){switch(z.endsWith("*")&&(z="*"),z){case"i1":case"i8":(T(),x)[w>>>0]=S;break;case"i16":(T(),q)[w>>>1>>>0]=S;break;case"i32":(T(),L)[w>>>2>>>0]=S;break;case"i64":(T(),K)[w>>>3>>>0]=BigInt(S);break;case"float":(T(),j)[w>>>2>>>0]=S;break;case"double":(T(),U)[w>>>3>>>0]=S;break;case"*":(T(),Y)[w>>>2>>>0]=S;break;default:_e(`invalid type for setValue: ${z}`)}},t.getValue=function(w,S="i8"){switch(S.endsWith("*")&&(S="*"),S){case"i1":case"i8":return(T(),x)[w>>>0];case"i16":return(T(),q)[w>>>1>>>0];case"i32":return(T(),L)[w>>>2>>>0];case"i64":return(T(),K)[w>>>3>>>0];case"float":return(T(),j)[w>>>2>>>0];case"double":return(T(),U)[w>>>3>>>0];case"*":return(T(),Y)[w>>>2>>>0];default:_e(`invalid type for getValue: ${S}`)}},t.UTF8ToString=cr,t.stringToUTF8=Tr,t.lengthBytesUTF8=Di;var Fr,Pi,Ui,Li,ri,Kn,Gi,qi,ai,Zn,Oe,_a,Yn,Te,Wi,Ie,Qn,Vi,Xn,Jn,Fi,mr,ol=[Qe,Ve,_t,ja,G,Q,de,Ae,Ze,Je,Be,bt,At,Lr,Gr,qr,Gn,qn,Wn,Fn,Hn,va,jn,tr,Ni],es={1011284:(w,S,z,O,B)=>{if(t===void 0||!t.Rb)return 1;if((w=cr(Number(w>>>0))).startsWith("./")&&(w=w.substring(2)),!(w=t.Rb.get(w)))return 2;if(S=Number(S>>>0),z=Number(z>>>0),O=Number(O>>>0),S+z>w.byteLength)return 3;try{let W=w.subarray(S,S+z);switch(B){case 0:(T(),P).set(W,O>>>0);break;case 1:t.fc?t.fc(O,W):t.ic(O,W);break;default:return 4}return 0}catch{return 4}},1012108:()=>typeof wasmOffsetConverter<"u"};function ul(){return typeof wasmOffsetConverter<"u"}function ll(w,S,z,O){var B=Ie();try{return Ce(w)(S,z,O)}catch(W){if(Te(B),W!==W+0)throw W;Oe(1,0)}}function dl(w,S,z){var O=Ie();try{return Ce(w)(S,z)}catch(B){if(Te(O),B!==B+0)throw B;Oe(1,0)}}function cl(w){var S=Ie();try{Ce(w)()}catch(z){if(Te(S),z!==z+0)throw z;Oe(1,0)}}function pl(w,S){var z=Ie();try{return Ce(w)(S)}catch(O){if(Te(z),O!==O+0)throw O;Oe(1,0)}}function ts(w,S,z){var O=Ie();try{Ce(w)(S,z)}catch(B){if(Te(O),B!==B+0)throw B;Oe(1,0)}}function rs(w,S){var z=Ie();try{Ce(w)(S)}catch(O){if(Te(z),O!==O+0)throw O;Oe(1,0)}}function as(w,S,z,O,B,W,ne){var ge=Ie();try{return Ce(w)(S,z,O,B,W,ne)}catch(Se){if(Te(ge),Se!==Se+0)throw Se;Oe(1,0)}}function fl(w,S,z,O,B,W){var ne=Ie();try{Ce(w)(S,z,O,B,W)}catch(ge){if(Te(ne),ge!==ge+0)throw ge;Oe(1,0)}}function hl(w,S,z,O){var B=Ie();try{Ce(w)(S,z,O)}catch(W){if(Te(B),W!==W+0)throw W;Oe(1,0)}}function is(w,S,z,O,B){var W=Ie();try{Ce(w)(S,z,O,B)}catch(ne){if(Te(W),ne!==ne+0)throw ne;Oe(1,0)}}function ns(w,S,z,O,B,W,ne){var ge=Ie();try{Ce(w)(S,z,O,B,W,ne)}catch(Se){if(Te(ge),Se!==Se+0)throw Se;Oe(1,0)}}function $a(w,S,z,O,B,W,ne){var ge=Ie();try{Ce(w)(S,z,O,B,W,ne)}catch(Se){if(Te(ge),Se!==Se+0)throw Se;Oe(1,0)}}function ml(w,S,z,O,B,W,ne,ge){var Se=Ie();try{Ce(w)(S,z,O,B,W,ne,ge)}catch(Me){if(Te(Se),Me!==Me+0)throw Me;Oe(1,0)}}function ss(w,S,z,O,B){var W=Ie();try{return Ce(w)(S,z,O,B)}catch(ne){if(Te(W),ne!==ne+0)throw ne;Oe(1,0)}}function gl(w,S,z){var O=Ie();try{return Ce(w)(S,z)}catch(B){if(Te(O),B!==B+0)throw B;Oe(1,0)}}function yl(w,S,z,O,B,W,ne,ge){var Se=Ie();try{Ce(w)(S,z,O,B,W,ne,ge)}catch(Me){if(Te(Se),Me!==Me+0)throw Me;Oe(1,0)}}function wl(w,S,z,O,B,W,ne,ge,Se,Me,ct,Ct){var Wt=Ie();try{Ce(w)(S,z,O,B,W,ne,ge,Se,Me,ct,Ct)}catch(Pt){if(Te(Wt),Pt!==Pt+0)throw Pt;Oe(1,0)}}function Hi(w,S,z){var O=Ie();try{return Ce(w)(S,z)}catch(B){if(Te(O),B!==B+0)throw B;return Oe(1,0),0n}}function os(w,S,z,O,B,W,ne,ge,Se){var Me=Ie();try{Ce(w)(S,z,O,B,W,ne,ge,Se)}catch(ct){if(Te(Me),ct!==ct+0)throw ct;Oe(1,0)}}function bl(w){var S=Ie();try{return Ce(w)()}catch(z){if(Te(S),z!==z+0)throw z;Oe(1,0)}}function vl(w,S){var z=Ie();try{return Ce(w)(S)}catch(O){if(Te(z),O!==O+0)throw O;return Oe(1,0),0n}}function _l(w){var S=Ie();try{return Ce(w)()}catch(z){if(Te(S),z!==z+0)throw z;return Oe(1,0),0n}}function $l(w,S,z,O){var B=Ie();try{return Ce(w)(S,z,O)}catch(W){if(Te(B),W!==W+0)throw W;Oe(1,0)}}function xl(w,S,z,O,B){var W=Ie();try{return Ce(w)(S,z,O,B)}catch(ne){if(Te(W),ne!==ne+0)throw ne;Oe(1,0)}}function Tl(w,S,z,O,B,W){var ne=Ie();try{return Ce(w)(S,z,O,B,W)}catch(ge){if(Te(ne),ge!==ge+0)throw ge;Oe(1,0)}}function Sl(w,S,z,O,B,W){var ne=Ie();try{return Ce(w)(S,z,O,B,W)}catch(ge){if(Te(ne),ge!==ge+0)throw ge;Oe(1,0)}}function kr(w,S,z,O,B,W){var ne=Ie();try{return Ce(w)(S,z,O,B,W)}catch(ge){if(Te(ne),ge!==ge+0)throw ge;Oe(1,0)}}function ii(w,S,z,O,B,W,ne,ge){var Se=Ie();try{return Ce(w)(S,z,O,B,W,ne,ge)}catch(Me){if(Te(Se),Me!==Me+0)throw Me;Oe(1,0)}}function us(w,S,z,O,B){var W=Ie();try{return Ce(w)(S,z,O,B)}catch(ne){if(Te(W),ne!==ne+0)throw ne;return Oe(1,0),0n}}function kl(w,S,z,O){var B=Ie();try{return Ce(w)(S,z,O)}catch(W){if(Te(B),W!==W+0)throw W;Oe(1,0)}}function ni(w,S,z,O){var B=Ie();try{return Ce(w)(S,z,O)}catch(W){if(Te(B),W!==W+0)throw W;Oe(1,0)}}function Al(w,S,z,O,B,W,ne,ge,Se,Me,ct,Ct){var Wt=Ie();try{return Ce(w)(S,z,O,B,W,ne,ge,Se,Me,ct,Ct)}catch(Pt){if(Te(Wt),Pt!==Pt+0)throw Pt;Oe(1,0)}}function El(w,S,z,O,B,W,ne,ge,Se,Me,ct){var Ct=Ie();try{Ce(w)(S,z,O,B,W,ne,ge,Se,Me,ct)}catch(Wt){if(Te(Ct),Wt!==Wt+0)throw Wt;Oe(1,0)}}function ji(w,S,z,O,B,W,ne,ge,Se,Me,ct,Ct,Wt,Pt,cs,ps){var ze=Ie();try{Ce(w)(S,z,O,B,W,ne,ge,Se,Me,ct,Ct,Wt,Pt,cs,ps)}catch(Ar){if(Te(ze),Ar!==Ar+0)throw Ar;Oe(1,0)}}function Ki(w,S,z){var O=Ie();try{return Ce(w)(S,z)}catch(B){if(Te(O),B!==B+0)throw B;Oe(1,0)}}function ls(w,S,z){var O=Ie();try{return Ce(w)(S,z)}catch(B){if(Te(O),B!==B+0)throw B;Oe(1,0)}}function ds(w,S,z,O){var B=Ie();try{Ce(w)(S,z,O)}catch(W){if(Te(B),W!==W+0)throw W;Oe(1,0)}}function xa(){if(0<at)We=xa;else if(a)y==null||y(t),ee();else{for(var w=Ee;0<w.length;)w.shift()(t);0<at?We=xa:(t.calledRun=!0,C||(ee(),y==null||y(t)))}}return a||(mr=await se(),xa()),t.PTR_SIZE=4,ce?t:new Promise((w,S)=>{y=w,g=S})}var Iy,Oy,yv=qe(()=>{"use strict";var e,t;Iy=Cy,Oy=(t=(e=globalThis.self)==null?void 0:e.name)==null?void 0:t.startsWith("em-pthread"),Oy&&Cy()}),yu,wu,zy,Mt,Ry,Sn,My,Dy,bu,By,vu,Ny,_u,Py,$u=qe(()=>{"use strict";hu(),yu=typeof location>"u"?void 0:location.origin,wu=self.location.href>"file:"&&self.location.href<"file;",zy=()=>{if(wu){let e=URL;return new URL(new e("ort.wasm.bundle.min.mjs",self.location.href).href,yu).href}return self.location.href},Mt=zy(),Ry=()=>{if(Mt&&!Mt.startsWith("blob:"))return Mt.substring(0,Mt.lastIndexOf("/")+1)},Sn=(e,t)=>{try{let r=t??Mt;return(r?new URL(e,r):new URL(e)).origin===yu}catch{return!1}},My=(e,t)=>{let r=t??Mt;try{return(r?new URL(e,r):new URL(e)).href}catch{return}},Dy=(e,t)=>`${t??"./"}${e}`,bu=async e=>{let t=await(await fetch(e,{credentials:"same-origin"})).blob();return URL.createObjectURL(t)},By=async e=>(await import(e)).default,vu=(gv(),uu(ky)).default,Ny=async()=>{if(!Mt)throw new Error("Failed to load proxy worker: cannot determine the script source URL.");if(Sn(Mt))return[void 0,vu()];let e=await bu(Mt);return[e,vu(e)]},_u=(yv(),uu(Ey)).default,Py=async(e,t,r,i)=>{let a=_u&&!(e||t);if(a)if(Mt)a=Sn(Mt)||i&&!r;else if(i&&!r)a=!0;else throw new Error("cannot determine the script source URL.");if(a)return[void 0,_u];{let s="ort-wasm-simd-threaded.mjs",n=e??My(s,t),o=r&&n&&!Sn(n,t),u=o?await bu(n):n??Dy(s,t);return[o?u:void 0,await By(u)]}}}),xu,kn,Si,Tu,Uy,Ly,Gy,Su,rt,Ma=qe(()=>{"use strict";$u(),kn=!1,Si=!1,Tu=!1,Uy=()=>{if(typeof SharedArrayBuffer>"u")return!1;try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11]))}catch{return!1}},Ly=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,30,1,28,0,65,0,253,15,253,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,253,186,1,26,11]))}catch{return!1}},Gy=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,19,1,17,0,65,1,253,15,65,2,253,15,65,3,253,15,253,147,2,11]))}catch{return!1}},Su=async e=>{if(kn)return Promise.resolve();if(Si)throw new Error("multiple calls to 'initializeWebAssembly()' detected.");if(Tu)throw new Error("previous call to 'initializeWebAssembly()' failed.");Si=!0;let t=e.initTimeout,r=e.numThreads;if(e.simd!==!1){if(e.simd==="relaxed"){if(!Gy())throw new Error("Relaxed WebAssembly SIMD is not supported in the current environment.")}else if(!Ly())throw new Error("WebAssembly SIMD is not supported in the current environment.")}let i=Uy();r>1&&!i&&(typeof self<"u"&&!self.crossOriginIsolated&&console.warn("env.wasm.numThreads is set to "+r+", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."),console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."),e.numThreads=r=1);let a=e.wasmPaths,s=typeof a=="string"?a:void 0,n=a==null?void 0:a.mjs,o=(n==null?void 0:n.href)??n,u=a==null?void 0:a.wasm,d=(u==null?void 0:u.href)??u,f=e.wasmBinary,[c,h]=await Py(o,s,r>1,!!f||!!d),y=!1,g=[];if(t>0&&g.push(new Promise(v=>{setTimeout(()=>{y=!0,v()},t)})),g.push(new Promise((v,A)=>{let $={numThreads:r};if(f)$.wasmBinary=f,$.locateFile=_=>_;else if(d||s)$.locateFile=_=>d??s+_;else if(o&&o.indexOf("blob:")!==0)$.locateFile=_=>new URL(_,o).href;else if(c){let _=Ry();_&&($.locateFile=E=>_+E)}h($).then(_=>{Si=!1,kn=!0,xu=_,v(),c&&URL.revokeObjectURL(c)},_=>{Si=!1,Tu=!0,A(_)})})),await Promise.race(g),y)throw new Error(`WebAssembly backend initializing failed due to timeout: ${t}ms`)},rt=()=>{if(kn&&xu)return xu;throw new Error("WebAssembly is not initialized yet.")}}),Qt,An,Ke,ku=qe(()=>{"use strict";Ma(),Qt=(e,t)=>{let r=rt(),i=r.lengthBytesUTF8(e)+1,a=r._malloc(i);return r.stringToUTF8(e,a,i),t.push(a),a},An=(e,t,r,i)=>{if(typeof e=="object"&&e!==null){if(r.has(e))throw new Error("Circular reference in options");r.add(e)}Object.entries(e).forEach(([a,s])=>{let n=t?t+a:a;if(typeof s=="object")An(s,n+".",r,i);else if(typeof s=="string"||typeof s=="number")i(n,s.toString());else if(typeof s=="boolean")i(n,s?"1":"0");else throw new Error(`Can't handle extra config type: ${typeof s}`)})},Ke=e=>{let t=rt(),r=t.stackSave();try{let i=t.PTR_SIZE,a=t.stackAlloc(2*i);t._OrtGetLastError(a,a+i);let s=Number(t.getValue(a,i===4?"i32":"i64")),n=t.getValue(a+i,"*"),o=n?t.UTF8ToString(n):"";throw new Error(`${e} ERROR_CODE: ${s}, ERROR_MESSAGE: ${o}`)}finally{t.stackRestore(r)}}}),qy,wv=qe(()=>{"use strict";Ma(),ku(),qy=e=>{let t=rt(),r=0,i=[],a=e||{};try{if((e==null?void 0:e.logSeverityLevel)===void 0)a.logSeverityLevel=2;else if(typeof e.logSeverityLevel!="number"||!Number.isInteger(e.logSeverityLevel)||e.logSeverityLevel<0||e.logSeverityLevel>4)throw new Error(`log severity level is not valid: ${e.logSeverityLevel}`);if((e==null?void 0:e.logVerbosityLevel)===void 0)a.logVerbosityLevel=0;else if(typeof e.logVerbosityLevel!="number"||!Number.isInteger(e.logVerbosityLevel))throw new Error(`log verbosity level is not valid: ${e.logVerbosityLevel}`);(e==null?void 0:e.terminate)===void 0&&(a.terminate=!1);let s=0;return(e==null?void 0:e.tag)!==void 0&&(s=Qt(e.tag,i)),r=t._OrtCreateRunOptions(a.logSeverityLevel,a.logVerbosityLevel,!!a.terminate,s),r===0&&Ke("Can't create run options."),(e==null?void 0:e.extra)!==void 0&&An(e.extra,"",new WeakSet,(n,o)=>{let u=Qt(n,i),d=Qt(o,i);t._OrtAddRunConfigEntry(r,u,d)!==0&&Ke(`Can't set a run config entry: ${n} - ${o}.`)}),[r,i]}catch(s){throw r!==0&&t._OrtReleaseRunOptions(r),i.forEach(n=>t._free(n)),s}}}),Wy,Vy,Fy,pa,Hy,jy,bv=qe(()=>{"use strict";Ma(),ku(),Wy=e=>{switch(e){case"disabled":return 0;case"basic":return 1;case"extended":return 2;case"layout":return 3;case"all":return 99;default:throw new Error(`unsupported graph optimization level: ${e}`)}},Vy=e=>{switch(e){case"sequential":return 0;case"parallel":return 1;default:throw new Error(`unsupported execution mode: ${e}`)}},Fy=e=>{e.extra||(e.extra={}),e.extra.session||(e.extra.session={});let t=e.extra.session;t.use_ort_model_bytes_directly||(t.use_ort_model_bytes_directly="1"),e.executionProviders&&e.executionProviders.some(r=>(typeof r=="string"?r:r.name)==="webgpu")&&(e.enableMemPattern=!1)},pa=(e,t,r,i)=>{let a=Qt(t,i),s=Qt(r,i);rt()._OrtAddSessionConfigEntry(e,a,s)!==0&&Ke(`Can't set a session config entry: ${t} - ${r}.`)},Hy=async(e,t,r)=>{let i=t.executionProviders;for(let a of i){let s=typeof a=="string"?a:a.name,n=[];switch(s){case"webnn":if(s="WEBNN",pa(e,"session.disable_quant_qdq","1",r),pa(e,"session.disable_qdq_constant_folding","1",r),typeof a!="string"){let c=a==null?void 0:a.deviceType;c&&pa(e,"deviceType",c,r)}break;case"webgpu":if(s="JS",typeof a!="string"){let c=a;if(c!=null&&c.preferredLayout){if(c.preferredLayout!=="NCHW"&&c.preferredLayout!=="NHWC")throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${c.preferredLayout}`);pa(e,"preferredLayout",c.preferredLayout,r)}}break;case"wasm":case"cpu":continue;default:throw new Error(`not supported execution provider: ${s}`)}let o=Qt(s,r),u=n.length,d=0,f=0;if(u>0){d=rt()._malloc(u*rt().PTR_SIZE),r.push(d),f=rt()._malloc(u*rt().PTR_SIZE),r.push(f);for(let c=0;c<u;c++)rt().setValue(d+c*rt().PTR_SIZE,n[c][0],"*"),rt().setValue(f+c*rt().PTR_SIZE,n[c][1],"*")}await rt()._OrtAppendExecutionProvider(e,o,d,f,u)!==0&&Ke(`Can't append execution provider: ${s}.`)}},jy=async e=>{let t=rt(),r=0,i=[],a=e||{};Fy(a);try{let s=Wy(a.graphOptimizationLevel??"all"),n=Vy(a.executionMode??"sequential"),o=typeof a.logId=="string"?Qt(a.logId,i):0,u=a.logSeverityLevel??2;if(!Number.isInteger(u)||u<0||u>4)throw new Error(`log severity level is not valid: ${u}`);let d=a.logVerbosityLevel??0;if(!Number.isInteger(d)||d<0||d>4)throw new Error(`log verbosity level is not valid: ${d}`);let f=typeof a.optimizedModelFilePath=="string"?Qt(a.optimizedModelFilePath,i):0;if(r=t._OrtCreateSessionOptions(s,!!a.enableCpuMemArena,!!a.enableMemPattern,n,!!a.enableProfiling,0,o,u,d,f),r===0&&Ke("Can't create session options."),a.executionProviders&&await Hy(r,a,i),a.enableGraphCapture!==void 0){if(typeof a.enableGraphCapture!="boolean")throw new Error(`enableGraphCapture must be a boolean value: ${a.enableGraphCapture}`);pa(r,"enableGraphCapture",a.enableGraphCapture.toString(),i)}if(a.freeDimensionOverrides)for(let[c,h]of Object.entries(a.freeDimensionOverrides)){if(typeof c!="string")throw new Error(`free dimension override name must be a string: ${c}`);if(typeof h!="number"||!Number.isInteger(h)||h<0)throw new Error(`free dimension override value must be a non-negative integer: ${h}`);let y=Qt(c,i);t._OrtAddFreeDimensionOverride(r,y,h)!==0&&Ke(`Can't set a free dimension override: ${c} - ${h}.`)}return a.extra!==void 0&&An(a.extra,"",new WeakSet,(c,h)=>{pa(r,c,h,i)}),[r,i]}catch(s){throw r!==0&&t._OrtReleaseSessionOptions(r)!==0&&Ke("Can't release session options."),i.forEach(n=>t._free(n)),s}}}),Da,En,Ba,Ky,Zy,Au,Eu,Yy,Qy=qe(()=>{"use strict";Da=e=>{switch(e){case"int8":return 3;case"uint8":return 2;case"bool":return 9;case"int16":return 5;case"uint16":return 4;case"int32":return 6;case"uint32":return 12;case"float16":return 10;case"float32":return 1;case"float64":return 11;case"string":return 8;case"int64":return 7;case"uint64":return 13;case"int4":return 22;case"uint4":return 21;default:throw new Error(`unsupported data type: ${e}`)}},En=e=>{switch(e){case 3:return"int8";case 2:return"uint8";case 9:return"bool";case 5:return"int16";case 4:return"uint16";case 6:return"int32";case 12:return"uint32";case 10:return"float16";case 1:return"float32";case 11:return"float64";case 8:return"string";case 7:return"int64";case 13:return"uint64";case 22:return"int4";case 21:return"uint4";default:throw new Error(`unsupported data type: ${e}`)}},Ba=(e,t)=>{let r=[-1,4,1,1,2,2,4,8,-1,1,2,8,4,8,-1,-1,-1,-1,-1,-1,-1,.5,.5][e],i=typeof t=="number"?t:t.reduce((a,s)=>a*s,1);return r>0?Math.ceil(i*r):void 0},Ky=e=>{switch(e){case"float16":return typeof Float16Array<"u"?Float16Array:Uint16Array;case"float32":return Float32Array;case"uint8":return Uint8Array;case"int8":return Int8Array;case"uint16":return Uint16Array;case"int16":return Int16Array;case"int32":return Int32Array;case"bool":return Uint8Array;case"float64":return Float64Array;case"uint32":return Uint32Array;case"int64":return BigInt64Array;case"uint64":return BigUint64Array;default:throw new Error(`unsupported type: ${e}`)}},Zy=e=>{switch(e){case"verbose":return 0;case"info":return 1;case"warning":return 2;case"error":return 3;case"fatal":return 4;default:throw new Error(`unsupported logging level: ${e}`)}},Au=e=>e==="float32"||e==="float16"||e==="int32"||e==="int64"||e==="uint32"||e==="uint8"||e==="bool"||e==="uint4"||e==="int4",Eu=e=>e==="float32"||e==="float16"||e==="int32"||e==="int64"||e==="uint32"||e==="uint64"||e==="int8"||e==="uint8"||e==="bool"||e==="uint4"||e==="int4",Yy=e=>{switch(e){case"none":return 0;case"cpu":return 1;case"cpu-pinned":return 2;case"texture":return 3;case"gpu-buffer":return 4;case"ml-tensor":return 5;default:throw new Error(`unsupported data location: ${e}`)}}}),Cu,Xy=qe(()=>{"use strict";hu(),Cu=async e=>{if(typeof e=="string"){let t=await fetch(e);if(!t.ok)throw new Error(`failed to load external data file: ${e}`);let r=t.headers.get("Content-Length"),i=r?parseInt(r,10):0;if(i<1073741824)return new Uint8Array(await t.arrayBuffer());{if(!t.body)throw new Error(`failed to load external data file: ${e}, no response body.`);let a=t.body.getReader(),s;try{s=new ArrayBuffer(i)}catch(o){if(o instanceof RangeError){let u=Math.ceil(i/65536);s=new WebAssembly.Memory({initial:u,maximum:u}).buffer}else throw o}let n=0;for(;;){let{done:o,value:u}=await a.read();if(o)break;let d=u.byteLength;new Uint8Array(s,n,d).set(u),n+=d}return new Uint8Array(s,0,i)}}else return e instanceof Blob?new Uint8Array(await e.arrayBuffer()):e instanceof Uint8Array?e:new Uint8Array(e)}}),Jy,Iu,Ou,fa,e0,zu,Cn,Ru,Mu,Du,Bu,Nu,Pu,t0=qe(()=>{"use strict";ca(),wv(),bv(),Qy(),Ma(),ku(),Xy(),Jy=(e,t)=>{rt()._OrtInit(e,t)!==0&&Ke("Can't initialize onnxruntime.")},Iu=async e=>{Jy(e.wasm.numThreads,Zy(e.logLevel))},Ou=async(e,t)=>{var i,a;(a=(i=rt()).asyncInit)==null||a.call(i);let r=e.webgpu.adapter;if(t==="webgpu"){if(typeof navigator>"u"||!navigator.gpu)throw new Error("WebGPU is not supported in current environment");if(r){if(typeof r.limits!="object"||typeof r.features!="object"||typeof r.requestDevice!="function")throw new Error("Invalid GPU adapter set in `env.webgpu.adapter`. It must be a GPUAdapter object.")}else{let s=e.webgpu.powerPreference;if(s!==void 0&&s!=="low-power"&&s!=="high-performance")throw new Error(`Invalid powerPreference setting: "${s}"`);let n=e.webgpu.forceFallbackAdapter;if(n!==void 0&&typeof n!="boolean")throw new Error(`Invalid forceFallbackAdapter setting: "${n}"`);if(r=await navigator.gpu.requestAdapter({powerPreference:s,forceFallbackAdapter:n}),!r)throw new Error('Failed to get GPU adapter. You may need to enable flag "--enable-unsafe-webgpu" if you are using Chrome.')}}if(t==="webnn"&&(typeof navigator>"u"||!navigator.ml))throw new Error("WebNN is not supported in current environment")},fa=new Map,e0=e=>{let t=rt(),r=t.stackSave();try{let i=t.PTR_SIZE,a=t.stackAlloc(2*i);t._OrtGetInputOutputCount(e,a,a+i)!==0&&Ke("Can't get session input/output count.");let s=i===4?"i32":"i64";return[Number(t.getValue(a,s)),Number(t.getValue(a+i,s))]}finally{t.stackRestore(r)}},zu=(e,t)=>{let r=rt(),i=r.stackSave(),a=0;try{let s=r.PTR_SIZE,n=r.stackAlloc(2*s);r._OrtGetInputOutputMetadata(e,t,n,n+s)!==0&&Ke("Can't get session input/output metadata.");let o=Number(r.getValue(n,"*"));a=Number(r.getValue(n+s,"*"));let u=r.HEAP32[a/4];if(u===0)return[o,0];let d=r.HEAPU32[a/4+1],f=[];for(let c=0;c<d;c++){let h=Number(r.getValue(a+8+c*s,"*"));f.push(h!==0?r.UTF8ToString(h):Number(r.getValue(a+8+(c+d)*s,"*")))}return[o,u,f]}finally{r.stackRestore(i),a!==0&&r._OrtFree(a)}},Cn=e=>{let t=rt(),r=t._malloc(e.byteLength);if(r===0)throw new Error(`Can't create a session. failed to allocate a buffer of size ${e.byteLength}.`);return t.HEAPU8.set(e,r),[r,e.byteLength]},Ru=async(e,t)=>{var c,h,y;let r,i,a=rt();Array.isArray(e)?[r,i]=e:e.buffer===a.HEAPU8.buffer?[r,i]=[e.byteOffset,e.byteLength]:[r,i]=Cn(e);let s=0,n=0,o=0,u=[],d=[],f=[];try{if([n,u]=await jy(t),(t==null?void 0:t.externalData)&&a.mountExternalData){let T=[];for(let I of t.externalData){let x=typeof I=="string"?I:I.path,P=typeof I=="string"?I:I.data;T.push(Cu(P).then(q=>{a.mountExternalData(x,q)}))}await Promise.all(T)}for(let T of(t==null?void 0:t.executionProviders)??[])if((typeof T=="string"?T:T.name)==="webnn"){if(a.shouldTransferToMLTensor=!1,typeof T!="string"){let I=T,x=I==null?void 0:I.context,P=I==null?void 0:I.gpuDevice,q=I==null?void 0:I.deviceType,L=I==null?void 0:I.powerPreference;x?a.currentContext=x:P?a.currentContext=await a.webnnCreateMLContext(P):a.currentContext=await a.webnnCreateMLContext({deviceType:q,powerPreference:L})}else a.currentContext=await a.webnnCreateMLContext();break}s=await a._OrtCreateSession(r,i,n),(c=a.webgpuOnCreateSession)==null||c.call(a,s),s===0&&Ke("Can't create a session."),(h=a.jsepOnCreateSession)==null||h.call(a),a.currentContext&&(a.webnnRegisterMLContext(s,a.currentContext),a.currentContext=void 0,a.shouldTransferToMLTensor=!0);let[g,v]=e0(s),A=!!(t!=null&&t.enableGraphCapture),$=[],_=[],E=[],C=[],M=[];for(let T=0;T<g;T++){let[I,x,P]=zu(s,T);I===0&&Ke("Can't get an input name."),d.push(I);let q=a.UTF8ToString(I);$.push(q),E.push(x===0?{name:q,isTensor:!1}:{name:q,isTensor:!0,type:En(x),shape:P})}for(let T=0;T<v;T++){let[I,x,P]=zu(s,T+g);I===0&&Ke("Can't get an output name."),f.push(I);let q=a.UTF8ToString(I);_.push(q),C.push(x===0?{name:q,isTensor:!1}:{name:q,isTensor:!0,type:En(x),shape:P})}return fa.set(s,[s,d,f,null,A,!1]),[s,$,_,E,C]}catch(g){throw d.forEach(v=>a._OrtFree(v)),f.forEach(v=>a._OrtFree(v)),o!==0&&a._OrtReleaseBinding(o)!==0&&Ke("Can't release IO binding."),s!==0&&a._OrtReleaseSession(s)!==0&&Ke("Can't release session."),g}finally{a._free(r),n!==0&&a._OrtReleaseSessionOptions(n)!==0&&Ke("Can't release session options."),u.forEach(g=>a._free(g)),(y=a.unmountExternalData)==null||y.call(a)}},Mu=e=>{var u,d,f;let t=rt(),r=fa.get(e);if(!r)throw new Error(`cannot release session. invalid session id: ${e}`);let[i,a,s,n,o]=r;n&&(o&&t._OrtClearBoundOutputs(n.handle)!==0&&Ke("Can't clear bound outputs."),t._OrtReleaseBinding(n.handle)!==0&&Ke("Can't release IO binding.")),(u=t.jsepOnReleaseSession)==null||u.call(t,e),(d=t.webnnOnReleaseSession)==null||d.call(t,e),(f=t.webgpuOnReleaseSession)==null||f.call(t,e),a.forEach(c=>t._OrtFree(c)),s.forEach(c=>t._OrtFree(c)),t._OrtReleaseSession(i)!==0&&Ke("Can't release session."),fa.delete(e)},Du=async(e,t,r,i,a,s,n=!1)=>{if(!e){t.push(0);return}let o=rt(),u=o.PTR_SIZE,d=e[0],f=e[1],c=e[3],h=c,y,g;if(d==="string"&&(c==="gpu-buffer"||c==="ml-tensor"))throw new Error("String tensor is not supported on GPU.");if(n&&c!=="gpu-buffer")throw new Error(`External buffer must be provided for input/output index ${s} when enableGraphCapture is true.`);if(c==="gpu-buffer"){let $=e[2].gpuBuffer;g=Ba(Da(d),f);{let _=o.jsepRegisterBuffer;if(!_)throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');y=_(i,s,$,g)}}else if(c==="ml-tensor"){let $=e[2].mlTensor;g=Ba(Da(d),f);let _=o.webnnRegisterMLTensor;if(!_)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');y=_(i,$,Da(d),f)}else{let $=e[2];if(Array.isArray($)){g=u*$.length,y=o._malloc(g),r.push(y);for(let _=0;_<$.length;_++){if(typeof $[_]!="string")throw new TypeError(`tensor data at index ${_} is not a string`);o.setValue(y+_*u,Qt($[_],r),"*")}}else{let _=o.webnnIsGraphInput,E=o.webnnIsGraphOutput;if(d!=="string"&&_&&E){let C=o.UTF8ToString(a);if(_(i,C)||E(i,C)){let M=Da(d);g=Ba(M,f),h="ml-tensor";let T=o.webnnCreateTemporaryTensor,I=o.webnnUploadTensor;if(!T||!I)throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');let x=await T(i,M,f);I(x,new Uint8Array($.buffer,$.byteOffset,$.byteLength)),y=x}else g=$.byteLength,y=o._malloc(g),r.push(y),o.HEAPU8.set(new Uint8Array($.buffer,$.byteOffset,g),y)}else g=$.byteLength,y=o._malloc(g),r.push(y),o.HEAPU8.set(new Uint8Array($.buffer,$.byteOffset,g),y)}}let v=o.stackSave(),A=o.stackAlloc(4*f.length);try{f.forEach((_,E)=>o.setValue(A+E*u,_,u===4?"i32":"i64"));let $=o._OrtCreateTensor(Da(d),y,g,A,f.length,Yy(h));$===0&&Ke(`Can't create tensor for input/output. session=${i}, index=${s}.`),t.push($)}finally{o.stackRestore(v)}},Bu=async(e,t,r,i,a,s)=>{var Y,j,U;let n=rt(),o=n.PTR_SIZE,u=fa.get(e);if(!u)throw new Error(`cannot run inference. invalid session id: ${e}`);let d=u[0],f=u[1],c=u[2],h=u[3],y=u[4],g=u[5],v=t.length,A=i.length,$=0,_=[],E=[],C=[],M=[],T=[],I=n.stackSave(),x=n.stackAlloc(v*o),P=n.stackAlloc(v*o),q=n.stackAlloc(A*o),L=n.stackAlloc(A*o);try{[$,_]=qy(s),za("wasm prepareInputOutputTensor");for(let Z=0;Z<v;Z++)await Du(r[Z],E,M,e,f[t[Z]],t[Z],y);for(let Z=0;Z<A;Z++)await Du(a[Z],C,M,e,c[i[Z]],v+i[Z],y);Ra("wasm prepareInputOutputTensor");for(let Z=0;Z<v;Z++)n.setValue(x+Z*o,E[Z],"*"),n.setValue(P+Z*o,f[t[Z]],"*");for(let Z=0;Z<A;Z++)n.setValue(q+Z*o,C[Z],"*"),n.setValue(L+Z*o,c[i[Z]],"*");(Y=n.jsepOnRunStart)==null||Y.call(n,d),(j=n.webnnOnRunStart)==null||j.call(n,d);let K;K=await n._OrtRun(d,P,x,v,L,A,q,$),K!==0&&Ke("failed to call OrtRun().");let re=[],ce=[];za("wasm ProcessOutputTensor");for(let Z=0;Z<A;Z++){let ee=Number(n.getValue(q+Z*o,"*"));if(ee===C[Z]||T.includes(C[Z])){re.push(a[Z]),ee!==C[Z]&&n._OrtReleaseTensor(ee)!==0&&Ke("Can't release tensor.");continue}let _e=n.stackSave(),J=n.stackAlloc(4*o),se=!1,ie,X=0;try{n._OrtGetTensorData(ee,J,J+o,J+2*o,J+3*o)!==0&&Ke(`Can't access output tensor data on index ${Z}.`);let Ee=o===4?"i32":"i64",at=Number(n.getValue(J,Ee));X=n.getValue(J+o,"*");let We=n.getValue(J+o*2,"*"),lt=Number(n.getValue(J+o*3,Ee)),Ue=[];for(let Ve=0;Ve<lt;Ve++)Ue.push(Number(n.getValue(We+Ve*o,Ee)));n._OrtFree(We)!==0&&Ke("Can't free memory for tensor dims.");let ve=Ue.reduce((Ve,we)=>Ve*we,1);ie=En(at);let Qe=h==null?void 0:h.outputPreferredLocations[i[Z]];if(ie==="string"){if(Qe==="gpu-buffer"||Qe==="ml-tensor")throw new Error("String tensor is not supported on GPU.");let Ve=[];for(let we=0;we<ve;we++){let he=n.getValue(X+we*o,"*"),st=n.getValue(X+(we+1)*o,"*"),ae=we===ve-1?void 0:st-he;Ve.push(n.UTF8ToString(he,ae))}re.push([ie,Ue,Ve,"cpu"])}else if(Qe==="gpu-buffer"&&ve>0){let Ve=n.jsepGetBuffer;if(!Ve)throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');let we=Ve(X),he=Ba(at,ve);if(he===void 0||!Au(ie))throw new Error(`Unsupported data type: ${ie}`);se=!0,re.push([ie,Ue,{gpuBuffer:we,download:n.jsepCreateDownloader(we,he,ie),dispose:()=>{n._OrtReleaseTensor(ee)!==0&&Ke("Can't release tensor.")}},"gpu-buffer"])}else if(Qe==="ml-tensor"&&ve>0){let Ve=n.webnnEnsureTensor,we=n.webnnIsGraphInputOutputTypeSupported;if(!Ve||!we)throw new Error('preferredLocation "ml-tensor" is not supported without using WebNN.');if(Ba(at,ve)===void 0||!Eu(ie))throw new Error(`Unsupported data type: ${ie}`);if(!we(e,ie,!1))throw new Error(`preferredLocation "ml-tensor" for ${ie} output is not supported by current WebNN Context.`);let he=await Ve(e,X,at,Ue,!1);se=!0,re.push([ie,Ue,{mlTensor:he,download:n.webnnCreateMLTensorDownloader(X,ie),dispose:()=>{n.webnnReleaseTensorId(X),n._OrtReleaseTensor(ee)}},"ml-tensor"])}else if(Qe==="ml-tensor-cpu-output"&&ve>0){let Ve=n.webnnCreateMLTensorDownloader(X,ie)(),we=re.length;se=!0,ce.push((async()=>{let he=[we,await Ve];return n.webnnReleaseTensorId(X),n._OrtReleaseTensor(ee),he})()),re.push([ie,Ue,[],"cpu"])}else{let Ve=Ky(ie),we=new Ve(ve);new Uint8Array(we.buffer,we.byteOffset,we.byteLength).set(n.HEAPU8.subarray(X,X+we.byteLength)),re.push([ie,Ue,we,"cpu"])}}finally{n.stackRestore(_e),ie==="string"&&X&&n._free(X),se||n._OrtReleaseTensor(ee)}}h&&!y&&(n._OrtClearBoundOutputs(h.handle)!==0&&Ke("Can't clear bound outputs."),fa.set(e,[d,f,c,h,y,!1]));for(let[Z,ee]of await Promise.all(ce))re[Z][2]=ee;return Ra("wasm ProcessOutputTensor"),re}finally{(U=n.webnnOnRunEnd)==null||U.call(n,d),n.stackRestore(I),E.forEach(K=>n._OrtReleaseTensor(K)),C.forEach(K=>n._OrtReleaseTensor(K)),M.forEach(K=>n._free(K)),$!==0&&n._OrtReleaseRunOptions($),_.forEach(K=>n._free(K))}},Nu=e=>{let t=rt(),r=fa.get(e);if(!r)throw new Error("invalid session id");let i=r[0],a=t._OrtEndProfiling(i);a===0&&Ke("Can't get an profile file name."),t._OrtFree(a)},Pu=e=>{let t=[];for(let r of e){let i=r[2];!Array.isArray(i)&&"buffer"in i&&t.push(i.buffer)}return t}}),Br,St,Na,ki,Ai,In,Uu,On,ha,ma,r0,a0,i0,n0,s0,o0,u0,l0,d0=qe(()=>{"use strict";ca(),t0(),Ma(),$u(),Br=()=>!!ot.wasm.proxy&&typeof document<"u",Na=!1,ki=!1,Ai=!1,On=new Map,ha=(e,t)=>{let r=On.get(e);r?r.push(t):On.set(e,[t])},ma=()=>{if(Na||!ki||Ai||!St)throw new Error("worker not ready")},r0=e=>{switch(e.data.type){case"init-wasm":Na=!1,e.data.err?(Ai=!0,Uu[1](e.data.err)):(ki=!0,Uu[0]()),In&&(URL.revokeObjectURL(In),In=void 0);break;case"init-ep":case"copy-from":case"create":case"release":case"run":case"end-profiling":{let t=On.get(e.data.type);e.data.err?t.shift()[1](e.data.err):t.shift()[0](e.data.out);break}default:}},a0=async()=>{if(!ki){if(Na)throw new Error("multiple calls to 'initWasm()' detected.");if(Ai)throw new Error("previous call to 'initWasm()' failed.");if(Na=!0,Br())return new Promise((e,t)=>{St==null||St.terminate(),Ny().then(([r,i])=>{try{St=i,St.onerror=s=>t(s),St.onmessage=r0,Uu=[e,t];let a={type:"init-wasm",in:ot};!a.in.wasm.wasmPaths&&(r||wu)&&(a.in.wasm.wasmPaths={wasm:new URL("ort-wasm-simd-threaded.wasm",self.location.href).href}),St.postMessage(a),In=r}catch(a){t(a)}},t)});try{await Su(ot.wasm),await Iu(ot),ki=!0}catch(e){throw Ai=!0,e}finally{Na=!1}}},i0=async e=>{if(Br())return ma(),new Promise((t,r)=>{ha("init-ep",[t,r]);let i={type:"init-ep",in:{epName:e,env:ot}};St.postMessage(i)});await Ou(ot,e)},n0=async e=>Br()?(ma(),new Promise((t,r)=>{ha("copy-from",[t,r]);let i={type:"copy-from",in:{buffer:e}};St.postMessage(i,[e.buffer])})):Cn(e),s0=async(e,t)=>{if(Br()){if(t!=null&&t.preferredOutputLocation)throw new Error('session option "preferredOutputLocation" is not supported for proxy.');return ma(),new Promise((r,i)=>{ha("create",[r,i]);let a={type:"create",in:{model:e,options:{...t}}},s=[];e instanceof Uint8Array&&s.push(e.buffer),St.postMessage(a,s)})}else return Ru(e,t)},o0=async e=>{if(Br())return ma(),new Promise((t,r)=>{ha("release",[t,r]);let i={type:"release",in:e};St.postMessage(i)});Mu(e)},u0=async(e,t,r,i,a,s)=>{if(Br()){if(r.some(n=>n[3]!=="cpu"))throw new Error("input tensor on GPU is not supported for proxy.");if(a.some(n=>n))throw new Error("pre-allocated output tensor is not supported for proxy.");return ma(),new Promise((n,o)=>{ha("run",[n,o]);let u=r,d={type:"run",in:{sessionId:e,inputIndices:t,inputs:u,outputIndices:i,options:s}};St.postMessage(d,Pu(u))})}else return Bu(e,t,r,i,a,s)},l0=async e=>{if(Br())return ma(),new Promise((t,r)=>{ha("end-profiling",[t,r]);let i={type:"end-profiling",in:e};St.postMessage(i)});Nu(e)}}),Lu,c0,p0,vv=qe(()=>{"use strict";ca(),d0(),Qy(),hu(),Xy(),Lu=(e,t)=>{switch(e.location){case"cpu":return[e.type,e.dims,e.data,"cpu"];case"gpu-buffer":return[e.type,e.dims,{gpuBuffer:e.gpuBuffer},"gpu-buffer"];case"ml-tensor":return[e.type,e.dims,{mlTensor:e.mlTensor},"ml-tensor"];default:throw new Error(`invalid data location: ${e.location} for ${t()}`)}},c0=e=>{switch(e[3]){case"cpu":return new nr(e[0],e[2],e[1]);case"gpu-buffer":{let t=e[0];if(!Au(t))throw new Error(`not supported data type: ${t} for deserializing GPU tensor`);let{gpuBuffer:r,download:i,dispose:a}=e[2];return nr.fromGpuBuffer(r,{dataType:t,dims:e[1],download:i,dispose:a})}case"ml-tensor":{let t=e[0];if(!Eu(t))throw new Error(`not supported data type: ${t} for deserializing MLTensor tensor`);let{mlTensor:r,download:i,dispose:a}=e[2];return nr.fromMLTensor(r,{dataType:t,dims:e[1],download:i,dispose:a})}default:throw new Error(`invalid data location: ${e[3]}`)}},p0=class{async fetchModelAndCopyToWasmMemory(e){return n0(await Cu(e))}async loadModel(e,t){Ia();let r;typeof e=="string"?r=await this.fetchModelAndCopyToWasmMemory(e):r=e,[this.sessionId,this.inputNames,this.outputNames,this.inputMetadata,this.outputMetadata]=await s0(r,t),Oa()}async dispose(){return o0(this.sessionId)}async run(e,t,r){Ia();let i=[],a=[];Object.entries(e).forEach(c=>{let h=c[0],y=c[1],g=this.inputNames.indexOf(h);if(g===-1)throw new Error(`invalid input '${h}'`);i.push(y),a.push(g)});let s=[],n=[];Object.entries(t).forEach(c=>{let h=c[0],y=c[1],g=this.outputNames.indexOf(h);if(g===-1)throw new Error(`invalid output '${h}'`);s.push(y),n.push(g)});let o=i.map((c,h)=>Lu(c,()=>`input "${this.inputNames[a[h]]}"`)),u=s.map((c,h)=>c?Lu(c,()=>`output "${this.outputNames[n[h]]}"`):null),d=await u0(this.sessionId,a,o,n,u,r),f={};for(let c=0;c<d.length;c++)f[this.outputNames[n[c]]]=s[c]??c0(d[c]);return Oa(),f}startProfiling(){}endProfiling(){l0(this.sessionId)}}}),f0={};$n(f0,{OnnxruntimeWebAssemblyBackend:()=>qu,initializeFlags:()=>Gu,wasmBackend:()=>h0});var Gu,qu,h0,_v=qe(()=>{"use strict";ca(),d0(),vv(),Gu=()=>{(typeof ot.wasm.initTimeout!="number"||ot.wasm.initTimeout<0)&&(ot.wasm.initTimeout=0);let e=ot.wasm.simd;if(typeof e!="boolean"&&e!==void 0&&e!=="fixed"&&e!=="relaxed"&&(console.warn(`Property "env.wasm.simd" is set to unknown value "${e}". Reset it to \`false\` and ignore SIMD feature checking.`),ot.wasm.simd=!1),typeof ot.wasm.proxy!="boolean"&&(ot.wasm.proxy=!1),typeof ot.wasm.trace!="boolean"&&(ot.wasm.trace=!1),typeof ot.wasm.numThreads!="number"||!Number.isInteger(ot.wasm.numThreads)||ot.wasm.numThreads<=0)if(typeof self<"u"&&!self.crossOriginIsolated)ot.wasm.numThreads=1;else{let t=typeof navigator>"u"?ev("node:os").cpus().length:navigator.hardwareConcurrency;ot.wasm.numThreads=Math.min(4,Math.ceil((t||1)/2))}},qu=class{async init(e){Gu(),await a0(),await i0(e)}async createInferenceSessionHandler(e,t){let r=new p0;return await r.loadModel(e,t),r}},h0=new qu});ca(),ca(),ca();var $v="1.29.0";{let e=(_v(),uu(f0)).wasmBackend;xn("cpu",e,10),xn("wasm",e,10)}Object.defineProperty(ot.versions,"web",{value:$v,enumerable:!0});const m0=oe.runtime.getURL("/onnx/ui_detector.onnx");let xv="degraded";function Tv(){return xv}async function Sv(){console.log("[onnxEngine] Checking:",m0);try{const e=await fetch(m0,{method:"GET",headers:{Range:"bytes=0-0"}});return console.log("[onnxEngine] Response status:",e.status),e.ok||e.status===206}catch(e){return console.info("[onnxEngine] UI detector model not bundled (graceful degradation to DOM perception active):",e instanceof Error?e.message:e),!1}}const g0=oe.runtime.getURL("/onnx/ocr_det.onnx"),y0=oe.runtime.getURL("/onnx/ocr_rec.onnx");let kv="degraded";function Av(){return kv}async function Ev(){try{const e=oe.runtime.getURL("/onnx/ocr_dict.txt");console.log("[ocrEngine] Checking Sovereign OCR models:",g0,y0,e);const[t,r,i]=await Promise.all([fetch(g0,{method:"GET",headers:{Range:"bytes=0-0"}}),fetch(y0,{method:"GET",headers:{Range:"bytes=0-0"}}),fetch(e,{method:"GET",headers:{Range:"bytes=0-0"}})]),a=(t.ok||t.status===206)&&(r.ok||r.status===206)&&(i.ok||i.status===206);return console.log("[ocrEngine] Sovereign models available:",a,`(det=${t.status}, rec=${r.status}, dict=${i.status})`),a}catch(e){return console.warn("[ocrEngine] Sovereign OCR check failed:",e instanceof Error?e.message:e),!1}}function Cv(e){let t=2166136261;for(let r=0;r<e.length;r++)t^=e.charCodeAt(r),t=Math.imul(t,16777619);return(t>>>0).toString(16).padStart(8,"0")}function w0(e){const t=(e||"").replace(/agent-\d+/gi,"agent-N").replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g,"T").replace(/\b\d{1,3}\b/g,"N");return Cv(t)}function b0(e){const t=Math.max(0,(e|0)-1);return Math.min(1e3*2**t,4e3)}const v0=["start a post","create a post","write a post","start writing","new post","compose","new tweet","new message","start a discussion"],Iv=["post","send","submit","publish","tweet","share-actions"];function Ov(e){return e.totalMilestonesCount>1&&e.completedMilestonesCount<e.totalMilestonesCount&&!!e.activeMilestone&&!/post|send|submit|compose|verify/i.test(e.activeMilestone)}function zv(e){const{mode:t,submittedFieldKey:r,decision:i,step:a,subStep:s,stats:n,targetDesc:o}=e,u=(o||"").toLowerCase(),d=(i.action||"").toLowerCase();if(Ov(n))return{block:!1,reason:"pending-milestone"};if(t!=="workflow")return{block:!1,reason:`mode-${t}-owns-its-gate`};if(v0.some(h=>u.includes(h)))return{block:!0,reason:"reopen-composer"};if(d==="click"&&Iv.some(h=>u.includes(h)))return{block:!0,reason:"duplicate-submit"};if(d==="type"||d==="fill"){if(!r)return{block:!0,reason:"unknown-submitted-field"};const h=i.target||"";return h&&h===r?{block:!0,reason:"same-field-retype"}:h&&h!==r?{block:!1,reason:"different-field"}:{block:!0,reason:"unknown-target-field"}}return a>s?{block:!0,reason:"post-submission-step"}:{block:!1,reason:"no-rule"}}const Rv=/post|send|submit|publish|tweet|reply|share-actions/i;function _0(e){const t=(e||"").toLowerCase();return v0.some(r=>t.includes(r))}function Mv(e){for(let t=e.length-1;t>=0;t--){const r=e[t],i=(r.action||"").toLowerCase(),a=r.target||"",s=r.value||"";if(i==="click"&&Rv.test(`${a} ${s}`)&&!_0(`${a} ${s}`)){for(let n=t-1;n>=0;n--){const o=e[n],u=(o.action||"").toLowerCase(),d=(o.value||"").trim();if((u==="type"||u==="fill")&&d.length>15)return o.target||null}return null}}return null}const Dv=/\b(submit|submit solution|submit code|send|post|publish|turn in|finish exam|finish test|complete test|finish submission)\b/i;function zn(e){const t=(e||"").toLowerCase();return _0(t)?!1:Dv.test(t)}function Bv(e){if(!e)return!1;const t=e.toLowerCase();return/\b(submit only once|click submit only once|submit once|click only once|only once|only 1 time|just once)\b/i.test(t)}function Nv(e){if(!e)return null;const t=e.match(/\b(?:only\s+in|in\s+only|solve\s+in|write\s+(?:only\s+)?in|use\s+only)\s+([a-zA-Z0-9+#]+)\b/i);return t&&t[1]?t[1].toLowerCase():null}function Pv(e){const{action:t,targetDesc:r,submitCount:i}=e;return(t||"").toLowerCase()==="click"&&zn(r)&&i>=1?{block:!0,reason:"duplicate-submit-strictly-forbidden"}:{block:!1,reason:"allowed"}}const Pa=new Set,Ua=new Map;if(typeof chrome<"u"&&((I0=chrome==null?void 0:chrome.debugger)!=null&&I0.onEvent))try{chrome.debugger.onEvent.addListener((e,t)=>{if(!(e!=null&&e.tabId))return;const r=e.tabId,i=Ua.get(r)||0;t==="Network.requestWillBeSent"?Ua.set(r,i+1):(t==="Network.loadingFinished"||t==="Network.loadingFailed")&&Ua.set(r,Math.max(0,i-1))})}catch{}function Ei(){var e;return typeof chrome<"u"&&!!((e=chrome==null?void 0:chrome.debugger)!=null&&e.attach)}async function Ci(e){return!Ei()||!e?!1:Pa.has(e)?!0:new Promise(t=>{try{chrome.debugger.attach({tabId:e},"1.3",()=>{chrome.runtime.lastError?(console.warn(`[cdpDispatcher] Failed to attach CDP to tab ${e}:`,chrome.runtime.lastError.message),t(!1)):(Pa.add(e),Ua.set(e,0),chrome.debugger.sendCommand({tabId:e},"DOM.enable",{},()=>{}),chrome.debugger.sendCommand({tabId:e},"Network.enable",{},()=>{}),t(!0))})}catch(r){console.warn("[cdpDispatcher] Exception during attach:",r),t(!1)}})}async function Rn(e){if(Ua.delete(e),!(!Pa.has(e)||!Ei()))return new Promise(t=>{try{chrome.debugger.detach({tabId:e},()=>{Pa.delete(e),t()})}catch{Pa.delete(e),t()}})}async function Uv(e,t=250,r=2e3){if(!Ei()||!Pa.has(e))return!0;const i=Date.now();let a=null;for(;Date.now()-i<r;){if((Ua.get(e)||0)===0){if(a===null)a=Date.now();else if(Date.now()-a>=t)return!0}else a=null;await new Promise(n=>setTimeout(n,50))}return!0}async function Lv(e,t,r){return await Ci(e)?new Promise(a=>{try{chrome.debugger.sendCommand({tabId:e},"Input.dispatchMouseEvent",{type:"mouseMoved",x:Math.round(t),y:Math.round(r)},()=>{chrome.debugger.sendCommand({tabId:e},"Input.dispatchMouseEvent",{type:"mousePressed",button:"left",x:Math.round(t),y:Math.round(r),clickCount:1},()=>{setTimeout(()=>{chrome.debugger.sendCommand({tabId:e},"Input.dispatchMouseEvent",{type:"mouseReleased",button:"left",x:Math.round(t),y:Math.round(r),clickCount:1},()=>{a(!0)})},40)})})}catch(s){console.warn("[cdpDispatcher] Error dispatching click:",s),a(!1)}}):!1}async function $0(e,t){return await Ci(e)?new Promise(i=>{try{chrome.debugger.sendCommand({tabId:e},"Runtime.evaluate",{expression:t,returnByValue:!0,awaitPromise:!0},a=>{var s;chrome.runtime.lastError?(console.warn("[cdpDispatcher] Error in Runtime.evaluate:",chrome.runtime.lastError.message),i(null)):a!=null&&a.exceptionDetails?(console.warn("[cdpDispatcher] Runtime.evaluate exception:",a.exceptionDetails),i(null)):i(((s=a==null?void 0:a.result)==null?void 0:s.value)??null)})}catch(a){console.warn("[cdpDispatcher] Exception during Runtime.evaluate:",a),i(null)}}):null}async function Mn(e){await $0(e,`(() => {
      try {
        if (window.getSelection) window.getSelection()?.removeAllRanges();
        if (document.getSelection) document.getSelection()?.removeAllRanges();
      } catch (e) {}
    })()`)}async function Gv(e,t){if(!await Ci(e))return!1;const i=`(() => {
    try {
      // 1. Monaco Editor (getModels or getEditors)
      if (typeof window !== 'undefined' && (window as any).monaco?.editor) {
        const monaco = (window as any).monaco;
        const models = monaco.editor.getModels?.();
        if (models && models.length > 0) {
          models[0].setValue(${JSON.stringify(t)});
          return { success: true, editor: 'monaco-model' };
        }
        const editors = monaco.editor.getEditors?.();
        if (editors && editors.length > 0 && typeof editors[0].setValue === 'function') {
          editors[0].setValue(${JSON.stringify(t)});
          return { success: true, editor: 'monaco-editor' };
        }
      }

      // 2. Ace Editor (Gradstreet, Cloud9, etc.)
      const aceEls = document.querySelectorAll('.ace_editor');
      for (let i = 0; i < aceEls.length; i++) {
        const el = aceEls[i] as any;
        const ed = el.env?.editor || ((window as any).ace?.edit ? (window as any).ace.edit(el) : null);
        if (ed && typeof ed.setValue === 'function') {
          ed.setValue(${JSON.stringify(t)}, -1);
          if (typeof ed.clearSelection === 'function') ed.clearSelection();
          return { success: true, editor: 'ace' };
        }
      }

      // 3. CodeMirror 5
      const cm5 = document.querySelector('.CodeMirror') as any;
      if (cm5 && cm5.CodeMirror && typeof cm5.CodeMirror.setValue === 'function') {
        cm5.CodeMirror.setValue(${JSON.stringify(t)});
        return { success: true, editor: 'codemirror5' };
      }

      // 4. CodeMirror 6
      const cm6 = document.querySelector('.cm-editor') as any;
      if (cm6 && cm6.cmView?.view) {
        const view = cm6.cmView.view;
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: ${JSON.stringify(t)} }
        });
        return { success: true, editor: 'codemirror6' };
      }

      // 5. Dedicated editor textarea fallback (Ace / Monaco / CM)
      const ta = document.querySelector('.ace_text-input, .monaco-editor textarea.inputarea, .cm-editor textarea') as HTMLTextAreaElement | null;
      if (ta) {
        ta.focus();
        ta.select();
        ta.value = ${JSON.stringify(t)};
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.dispatchEvent(new Event('change', { bubbles: true }));
        return { success: true, editor: 'editor-textarea' };
      }
    } catch (e) {
      return { success: false, error: String(e) };
    } finally {
      try {
        if (window.getSelection) window.getSelection()?.removeAllRanges();
      } catch (e) {}
    }
    return { success: false };
  })()`,a=await $0(e,i);return a&&a.success?(await Mn(e),!0):!1}async function qv(e){if(!await Ci(e))return!1;const r=i=>new Promise(a=>{try{chrome.debugger.sendCommand({tabId:e},"Input.dispatchKeyEvent",i,()=>a())}catch{a()}});try{return await r({type:"rawKeyDown",windowsVirtualKeyCode:65,code:"KeyA",key:"a",modifiers:2}),await r({type:"keyUp",windowsVirtualKeyCode:65,code:"KeyA",key:"a",modifiers:0}),await r({type:"rawKeyDown",windowsVirtualKeyCode:8,code:"Backspace",key:"Backspace",modifiers:0}),await r({type:"keyUp",windowsVirtualKeyCode:8,code:"Backspace",key:"Backspace",modifiers:0}),await Mn(e),!0}catch(i){return console.warn("[cdpDispatcher] Error in dispatchCdpSelectAllAndDelete:",i),!1}}async function Wv(e,t,r){return await Ci(e)?(r!=null&&r.replace&&await qv(e),new Promise(a=>{try{chrome.debugger.sendCommand({tabId:e},"Input.insertText",{text:t},()=>{chrome.runtime.lastError?(console.warn("[cdpDispatcher] Error in insertText:",chrome.runtime.lastError.message),a(!1)):(Mn(e),a(!0))})}catch(s){console.warn("[cdpDispatcher] Error dispatching typing:",s),a(!1)}})):!1}class Vv{constructor(){Ut(this,"tabs",new Map);Ut(this,"primaryTabId",-1);Ut(this,"currentActiveTabId",-1);Ut(this,"listenersAttached",!1);Ut(this,"onCreatedTargetListener");Ut(this,"onTabCreatedListener");Ut(this,"onTabUpdatedListener");Ut(this,"onTabRemovedListener");Ut(this,"onTabActivatedListener")}init(t,r=0,i="",a=""){this.primaryTabId=t,this.currentActiveTabId=t,this.tabs.clear();const s={tabId:t,windowId:r,url:i,title:a,isPrimary:!0,createdAt:Date.now(),lastActiveAt:Date.now()};this.tabs.set(t,s)}registerTab(t,r=0,i="",a="",s){const n=this.tabs.get(t);if(n)return i&&(n.url=i),a&&(n.title=a),r&&(n.windowId=r),s!==void 0&&(n.openerTabId=s),n.lastActiveAt=Date.now(),n;const o=this.tabs.size===0||t===this.primaryTabId,u={tabId:t,windowId:r,url:i,title:a,isPrimary:o,openerTabId:s,createdAt:Date.now(),lastActiveAt:Date.now()};return o&&(this.primaryTabId=t),this.tabs.set(t,u),u}unregisterTab(t){if(this.tabs.delete(t),this.currentActiveTabId===t)if(this.tabs.has(this.primaryTabId))this.currentActiveTabId=this.primaryTabId;else{let r=-1,i=-1;for(const[a,s]of this.tabs.entries())s.lastActiveAt>i&&(i=s.lastActiveAt,r=a);this.currentActiveTabId=r}return this.currentActiveTabId}setActiveTab(t){const r=this.tabs.get(t);return r?(this.currentActiveTabId=t,r.lastActiveAt=Date.now(),!0):!1}getActiveTabId(){return this.currentActiveTabId}getPrimaryTabId(){return this.primaryTabId}getTab(t){return this.tabs.get(t)}hasTab(t){return this.tabs.has(t)}getTabCount(){return this.tabs.size}getSnapshot(){return Array.from(this.tabs.values()).sort((t,r)=>t.isPrimary!==r.isPrimary?t.isPrimary?-1:1:r.lastActiveAt-t.lastActiveAt)}getOpenTabsPayload(){return this.getSnapshot().map(t=>({tabId:t.tabId,title:t.title||"Untitled Tab",url:t.url||"about:blank",active:t.tabId===this.currentActiveTabId,isPrimary:t.isPrimary}))}resolveTab(t){if(typeof t=="number")return this.tabs.has(t)?t:null;const r=(t||"").trim().toLowerCase();if(!r)return null;if(r==="primary"||r==="main"||r==="parent"||r==="home")return this.primaryTabId!==-1?this.primaryTabId:null;const i=parseInt(r,10);if(!isNaN(i)){if(this.tabs.has(i))return i;const a=this.getSnapshot();if(i>=1&&i<=a.length)return a[i-1].tabId}for(const[a,s]of this.tabs.entries())if(s.title.toLowerCase().includes(r)||s.url.toLowerCase().includes(r))return a;return null}attachListeners(t,r,i){var a,s,n,o,u;if(!this.listenersAttached){this.listenersAttached=!0;try{typeof chrome<"u"&&((a=chrome.webNavigation)!=null&&a.onCreatedNavigationTarget)&&(this.onCreatedTargetListener=d=>{d&&d.tabId&&d.sourceTabId&&this.tabs.has(d.sourceTabId)&&this.registerTab(d.tabId,0,d.url||"","",d.sourceTabId)},chrome.webNavigation.onCreatedNavigationTarget.addListener(this.onCreatedTargetListener))}catch{}try{(s=t==null?void 0:t.tabs)!=null&&s.onCreated&&(this.onTabCreatedListener=d=>{if(d&&d.id){const f=d.openerTabId;f&&this.tabs.has(f)&&this.registerTab(d.id,d.windowId||0,d.url||"",d.title||"",f)}},t.tabs.onCreated.addListener(this.onTabCreatedListener))}catch{}try{(n=t==null?void 0:t.tabs)!=null&&n.onUpdated&&(this.onTabUpdatedListener=(d,f,c)=>{if(this.tabs.has(d)){const h=this.tabs.get(d);f.url&&(h.url=f.url),f.title&&(h.title=f.title),c!=null&&c.windowId&&(h.windowId=c.windowId),f.status==="complete"&&r&&r(d)}},t.tabs.onUpdated.addListener(this.onTabUpdatedListener))}catch{}try{(o=t==null?void 0:t.tabs)!=null&&o.onRemoved&&(this.onTabRemovedListener=d=>{if(this.tabs.has(d)){const f=this.unregisterTab(d);i&&i(d,f)}},t.tabs.onRemoved.addListener(this.onTabRemovedListener))}catch{}try{(u=t==null?void 0:t.tabs)!=null&&u.onActivated&&(this.onTabActivatedListener=d=>{d&&d.tabId&&this.tabs.has(d.tabId)&&this.setActiveTab(d.tabId)},t.tabs.onActivated.addListener(this.onTabActivatedListener))}catch{}}}detachListeners(t){var r,i,a,s,n;if(this.listenersAttached){this.listenersAttached=!1;try{typeof chrome<"u"&&((r=chrome.webNavigation)!=null&&r.onCreatedNavigationTarget)&&this.onCreatedTargetListener&&chrome.webNavigation.onCreatedNavigationTarget.removeListener(this.onCreatedTargetListener)}catch{}try{(i=t==null?void 0:t.tabs)!=null&&i.onCreated&&this.onTabCreatedListener&&t.tabs.onCreated.removeListener(this.onTabCreatedListener)}catch{}try{(a=t==null?void 0:t.tabs)!=null&&a.onUpdated&&this.onTabUpdatedListener&&t.tabs.onUpdated.removeListener(this.onTabUpdatedListener)}catch{}try{(s=t==null?void 0:t.tabs)!=null&&s.onRemoved&&this.onTabRemovedListener&&t.tabs.onRemoved.removeListener(this.onTabRemovedListener)}catch{}try{(n=t==null?void 0:t.tabs)!=null&&n.onActivated&&this.onTabActivatedListener&&t.tabs.onActivated.removeListener(this.onTabActivatedListener)}catch{}}}}Ye.wasm.numThreads=1,console.log("🛰 Background script initialized");const Wu="http://localhost:3000/api/step",Fv="http://localhost:3000/api/verify-task-completion",x0="141207",Hv=40,T0=75,S0=15,k0=1200;let Nr=!1;console.log("🌐 SERVER_URL:",Wu);const Ii={apiCalls:0,totalPayloadSent:0,lastLatency:0,loopStatus:"Idle"};let jv=0;const Pr={ui:"degraded",face:"degraded",ocr:"degraded",lastInferenceMs:0};let Vu=!1;async function Kv(){const e=oe.runtime.getURL("/mediapipe/face_landmarker.task");console.log("[background] Checking Face model:",e);try{const t=await fetch(e,{method:"GET",headers:{Range:"bytes=0-0"}});return console.log("[background] Face model response status:",t.status),t.ok||t.status===206}catch(t){return console.warn("[background] Face availability check failed:",t instanceof Error?t.message:t),!1}}function Zv(){return Pr.ui=Tv(),Pr.ocr=Av(),Pr.lastInferenceMs=jv,Pr}async function Fu(){console.log("[background] Running model availability checks...");try{const[e,t,r]=await Promise.all([Sv(),Kv(),Ev()]);e&&(Pr.ui="live"),t&&(Pr.face="live"),r&&(Pr.ocr="live"),Vu=!0,console.log("[background] Results - UI:",e,"Face:",t,"OCR:",r),console.log("[background] modelStatus after check:",JSON.stringify(Pr))}catch(e){console.warn("[background] Availability check error:",e instanceof Error?e.message:e)}}function vt(e){Ii.loopStatus=e}function Yv(e,t){const r=((e==null?void 0:e.length)??0)+((t==null?void 0:t.length)??0);Ii.totalPayloadSent+=r/1024}async function sr(e){return new Promise(t=>setTimeout(t,e))}function le(e){try{oe.runtime.sendMessage(e)}catch(t){console.warn("Failed to send runtime message (popup may be closed):",t instanceof Error?t.message:t)}}function Qv(e,t){const r=e||"",i=[],a=r.match(/"[^"]{2,80}"|'[^']{2,80}'/g)||[];for(const u of a.slice(0,6))i.push(u.replace(/^["']|["']$/g,"").trim());const s=r.match(/(?:under|below|within|budget|max(?:imum)?|up to|less than)\s*[₹$]?\s?[\d,]+(?:\.\d+)?/gi)||[],n=r.match(/rating\s*[>≥]\s*[\d.]+|[\d.]+\s*stars?(?:\s*&\s*up)?/gi)||[],o=r.match(/https?:\/\/[^\s"']+|(?:www\.)[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s"']*)?/gi)||[];return{raw:r,targetUrl:t||null,mode:E0(r),entities:i.slice(0,6),budgets:s.slice(0,4),ratings:n.slice(0,4),urls:o.slice(0,4)}}async function Xv(e,t,r="",i=[],a=null,s,n,o,u,d,f,c,h){console.log("🌐 Sending request to:",Wu);const y=3;let g=0;for(;;){g++;try{const v=new AbortController,A=setTimeout(()=>v.abort(),9e4),$=await fetch(Wu,{method:"POST",mode:"cors",headers:{"Content-Type":"application/json","x-secret-password":x0},body:JSON.stringify({task:e,maskedDom:t,redactedImage:r,redaction_legend:i,scratchpad:a,sessionId:s,step:n,vlmImage:f||r,subTasks:u,actionHistory:d,taskEnvelope:c,openTabs:h}),signal:v.signal});if(clearTimeout(A),!$.ok){let _=`Server responded with status ${$.status}`;try{const C=await $.json();C&&C.error&&(_=`${_}: ${C.error}`)}catch{}if($.status===400&&/UNSANITIZED_PAYLOAD_REJECTED/.test(_))return console.warn(`⚠ Server PII firewall rejected step payload — continuing with verification hold (${_})`),le({type:"LOG_UPDATE",payload:"⚠ Privacy firewall flagged this step's payload — holding and re-observing instead of aborting."}),{action:"wait",thought:`Payload blocked by server PII firewall (${_}). Holding for re-observation.`,summary:""};if(($.status===429||$.status>=500)&&g<y){const C=b0(g);console.warn(`⏳ Server status ${$.status} (attempt ${g}/${y}) — retrying in ${C}ms...`),await sr(C);continue}throw new Error(_)}return $.json()}catch(v){const A=v instanceof Error?v.name:"Unknown",$=v instanceof Error?v.message:String(v);if(!/Server responded with status/.test($)&&g<y){const M=b0(g);console.warn(`⏳ Network error (${A}: ${$}) attempt ${g}/${y} — retrying in ${M}ms...`),await sr(M);continue}const C=v instanceof Error&&v.message.match(/status (\d+)/)?RegExp.$1:"N/A";throw console.error(`❌ SERVER ERROR — name: ${A}, message: ${$}, httpStatus: ${C}`),v}}}function A0(e){return e?e.startsWith("chrome://")||e.startsWith("chrome-extension://")||e.startsWith("edge://")||e.startsWith("about:")||e.includes("chromewebstore.google.com")||e.includes("chrome.google.com/webstore"):!0}async function Xt(e,t=3){for(let r=0;r<t;r++){try{const i=await oe.tabs.sendMessage(e,{type:"PING"});if(i&&i.success)return!0}catch{}try{await oe.scripting.executeScript({target:{tabId:e},files:["content-scripts/content.js"]})}catch{}await sr(250)}try{const r=await oe.tabs.sendMessage(e,{type:"PING"});return!!(r&&r.success)}catch{return!1}}async function or(e,t=4e3){const r=Date.now();for(;Date.now()-r<t;){try{if((await oe.tabs.get(e)).status==="complete")break}catch{}await sr(250)}return await Xt(e,2)}function Hu(e,t,r,i){var a,s;if(r==="back")return"Search Results Catalog";if(r==="scroll")return i==="up"?"Scroll Up":"Scroll Down Page";if(r==="done")return"Mission Accomplished";if((r==="select"||r==="choose")&&i&&typeof i=="string")return`"${i.trim()}" in dropdown (${e||"select"})`;if(!e)return"Active Page";if(typeof e=="string"){const n=e.replace(/^#/,"");if(n.startsWith("agent-")){const o=n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),u=new RegExp(`\\[${o}\\][^
<]*<([a-zA-Z0-9]+)[^>]*>([^<
\r]{2,80})`,"i"),d=t.match(u);if(d&&((a=d[2])!=null&&a.trim())){const h=d[2].trim().replace(/\s+/g," ");if(h.length>0&&!h.startsWith("<"))return h.length>45?`"${h.slice(0,42)}..."`:`"${h}"`}const f=new RegExp(`\\[${o}\\][^
]*?(?:placeholder|aria-label|title)="([^"\r
]{2,60})"`,"i"),c=t.match(f);if(c&&((s=c[1])!=null&&s.trim())){const h=c[1].trim();return h.length>45?`"${h.slice(0,42)}..."`:`"${h}"`}return`#${n}`}}return e}function E0(e){const t=e.toLowerCase();if(["leetcode","hackerrank","codechef","hackerearth","codeforces","geeksforgeeks","palindrome","two sum","test case","testcase","sample input","run code","run the code","submit solution","submit code","coding problem","coding test","mock test","solve in python","solve in java","constraints:","in python","only in python","answer in python","code on screen"].some(y=>t.includes(y)))return"coding";if(["exam","quiz","question paper","test paper","assignment","answer sheet","write the answer","write your answer","write an answer","write answers","answer the question","answer all","answer each","response field","essay"].some(y=>t.includes(y)))return"formfill";const s=["amazon.","flipkart.","myntra.","walmart.","ebay.","bestbuy.","aliexpress.","target.","ajio.","meesho."].some(y=>t.includes(y)),o=["under ₹","under rs","under $","buy ","purchase","shoes","smartphone","phone under","laptop under","cheapest","best price","discount","rating >","stars & up","add to cart"].some(y=>t.includes(y)),u=["linkedin","twitter","x.com","tweet","mail.","gmail","outlook","hostinger","send email","send an email","compose","draft email","write email","google sheet","google doc","sheets.new","docs.new","notion","spreadsheet","post on","create post","write post","write a post","share a post","publish","submit form","fill form","sign up","register","apply now","create an account","new sheet","new doc","reply to","comment on","send message","direct message","shortlist","participate"],d=u.some(y=>h(t,u)),f=["sih","problem statement","research","search for","find details","gather details","scrape","extract","list all","find information","wikipedia","news","articles","bulletin","portal","results for","look up","lookup","what is","who is"],c=f.some(y=>h(t,f));function h(y,g){return g.some(v=>y.includes(v))}return s||o&&!d?"shopping":d?"workflow":c?"info":"workflow"}function Jv(e,t){const r=e.toLowerCase(),i=(t||"").toLowerCase(),a=[{triggers:["linkedin.com","linkedin"],url:"https://www.linkedin.com",hostMatch:"linkedin.com"},{triggers:["twitter.com","x.com","twitter"],url:"https://twitter.com",hostMatch:"x.com"},{triggers:["github.com","github"],url:"https://github.com",hostMatch:"github.com"},{triggers:["amazon.in","amazon.com","amazon"],url:"https://www.amazon.in",hostMatch:"amazon."},{triggers:["flipkart.com","flipkart"],url:"https://www.flipkart.com",hostMatch:"flipkart.com"},{triggers:["gmail.com","gmail","mail.google.com"],url:"https://mail.google.com",hostMatch:"mail.google.com"},{triggers:["sih.gov.in","sih portal","sih"],url:"https://sih.gov.in",hostMatch:"sih.gov.in"},{triggers:["bhuvan.nrsc.gov.in","isro bhuvan","bhuvan thematic","bhuvan"],url:"https://bhuvan.nrsc.gov.in",hostMatch:"bhuvan"},{triggers:["bhoonidhi.nrsc.gov.in","bhoonidhi"],url:"https://bhoonidhi.nrsc.gov.in",hostMatch:"bhoonidhi"},{triggers:["mosdac.gov.in","mosdac"],url:"https://www.mosdac.gov.in",hostMatch:"mosdac"},{triggers:["vedas.sac.gov.in","vedas"],url:"https://vedas.sac.gov.in",hostMatch:"vedas"},{triggers:["isro.gov.in","isro portal","isro website"],url:"https://www.isro.gov.in",hostMatch:"isro.gov.in"},{triggers:["leetcode.com","leetcode"],url:"https://leetcode.com",hostMatch:"leetcode.com"},{triggers:["hackerrank.com","hackerrank"],url:"https://www.hackerrank.com",hostMatch:"hackerrank.com"},{triggers:["youtube.com","youtube"],url:"https://www.youtube.com",hostMatch:"youtube.com"},{triggers:["reddit.com","reddit"],url:"https://www.reddit.com",hostMatch:"reddit.com"}],s=/^(?:go to|open|navigate to|visit|browse to|launch)\s+/i.test(r),n=!i||i.includes("google.com")||i.includes("google.co")||i.includes("bing.com")||i.includes("duckduckgo.com")||i.includes("newtab")||i.includes("chrome://")||i==="about:blank";for(const u of a)if(u.triggers.some(f=>r.includes(f))){if(i.includes(u.hostMatch))return null;if(s||n)return u.url}const o=r.match(/\b(?:https?:\/\/)?([a-z0-9-]+\.[a-z]{2,}(?:\/[^\s]*)?)\b/i);if(o&&(s||n)){const u=o[0];return u.startsWith("http")?u:`https://${u}`}return null}let Dn=null;function Gt(e){var f,c;if(Dn&&Dn.ref===e)return Dn.stats;let t=0,r=0,i=0;const a=[];let s="",n=0,o=0,u=!1;if(e&&typeof e=="object"){const h=e;if(Array.isArray(h.evaluatedCandidates)){t=h.evaluatedCandidates.length;for(const y of h.evaluatedCandidates)y.verdict==="rejected"?(r++,y.rejectionReason&&a.push(y.rejectionReason)):y.verdict==="candidate_matched"&&i++}if(Array.isArray(h.extractedItems)&&(t=Math.max(t,h.extractedItems.length),i=Math.max(i,h.extractedItems.length)),Array.isArray(h.milestones)){o=h.milestones.length,n=h.milestones.filter(g=>g.status==="completed").length;const y=h.milestones.find(g=>g.status==="in_progress");y&&y.name&&(s=y.name)}((f=h.verificationGate)!=null&&f.satisfied||(c=h.workflowGate)!=null&&c.actionConfirmed)&&(u=!0,i=Math.max(i,1))}const d={evaluatedCount:t,rejectedCount:r,matchedCount:i,rejectionReasons:a,activeMilestone:s,completedMilestonesCount:n,totalMilestonesCount:o,isGoalVerified:u};return Dn={ref:e,stats:d},d}async function C0(e){try{const t=new AbortController,r=setTimeout(()=>t.abort(),15e3),i=await fetch(Fv,{method:"POST",headers:{"Content-Type":"application/json","x-secret-password":x0},body:JSON.stringify(e),signal:t.signal});return clearTimeout(r),i.ok?(await i.json()).report||null:(console.warn(`[Verification Gate] HTTP error ${i.status}`),null)}catch(t){return console.warn("[Verification Gate] Task completion verification check failed:",t),null}}async function e_(e,t){var ee,_e,J,se,ie,X,Ee,at,We,lt,Ue,ve,Qe,Ve,we,he,st;console.log("🚀 runAgentLoop started");const r=Yb();let i=Date.now();const a=[];let s=[];const n=async(ae,ut)=>{const Xe={sessionId:r,timestamp:i,userPrompt:e,subTasks:a,maskedDomText:ae,maskedImageBase64:ut,returnedActions:s};await su.logSession(Xe)};let o=null;if(typeof((ee=oe==null?void 0:oe.tabs)==null?void 0:ee.get)=="function")try{const ae=await oe.tabs.get(t);o=Jv(e,ae==null?void 0:ae.url);const ut=A0(ae==null?void 0:ae.url),Xe=(_e=ae==null?void 0:ae.url)==null?void 0:_e.includes("dashboard.html");if(o){if(le({type:"LOG_UPDATE",payload:`🌐 Destination detected: Navigating directly to ${o}...`}),Xe&&typeof((J=oe==null?void 0:oe.tabs)==null?void 0:J.create)=="function"){const ht=await oe.tabs.create({url:o,active:!0});ht&&ht.id&&(t=ht.id)}else typeof((se=oe==null?void 0:oe.tabs)==null?void 0:se.update)=="function"&&await oe.tabs.update(t,{url:o});s.push({type:"navigate",value:o}),await or(t,6e3),await sr(800)}else if(ut){if(le({type:"LOG_UPDATE",payload:"🚀 Homepage/New Tab detected. Auto-launching search gateway to start mission..."}),Xe&&typeof((ie=oe==null?void 0:oe.tabs)==null?void 0:ie.create)=="function"){const ht=await oe.tabs.create({url:"https://www.google.com",active:!0});ht&&ht.id&&(t=ht.id)}else typeof((X=oe==null?void 0:oe.tabs)==null?void 0:X.update)=="function"&&await oe.tabs.update(t,{url:"https://www.google.com"});await or(t,6e3)}}catch(ae){console.warn("[background] Tab setup / destination check error:",ae)}if(le({type:"LOG_UPDATE",payload:"Checking content script injection..."}),!await Xt(t)){le({type:"LOG_UPDATE",payload:"Failed to inject content script. Make sure the tab is a normal web page (not chrome:// or a store page)."}),vt("Idle");return}le({type:"LOG_UPDATE",payload:"Content script ready."});const d=new Vv;try{const ae=await oe.tabs.get(t);d.init(t,(ae==null?void 0:ae.windowId)||0,(ae==null?void 0:ae.url)||"",(ae==null?void 0:ae.title)||"")}catch{d.init(t)}d.attachListeners(oe,async ae=>{await Xt(ae).catch(()=>{})},async(ae,ut)=>{t===ae&&ut>0&&(console.log(`[SessionTabRegistry] Active tab ${ae} closed. Reconciling to tab ${ut}`),t=ut,d.setActiveTab(t),await oe.tabs.update(t,{active:!0}).catch(()=>{}),await or(t).catch(()=>{}),await Xt(t).catch(()=>{}),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!0}}).catch(()=>{}))});let c=E0(e);const h=new Map;let y=0,g="",v=null,A="",$="",_=0,E=0,C=0,M=null;const T=[];let I="",x=null,P="",q=-1;const L={contentTyped:!1,typedContentSnippet:"",submissionInitiated:!1,submissionStep:-1,submissionButtonLabel:"",submittedFieldKey:null},Y=Bv(e);Nv(e);let j=0,U="",K=!1,re=!1,ce=1,Z=Hv;Nr=!1,le({type:"AGENT_STATUS",payload:{isRunning:!0}});try{await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!0}})}catch{}o&&le({type:"AGENT_ACTIVITY",payload:{step:1,maxSteps:Z,phase:"Executing",thought:`Navigated directly to destination from task: ${o}`,action:"navigate",targetLabel:o,value:o,statusText:`Navigated directly to ${o}`,taskMode:c,actionCount:1,...Gt(v)}});try{for(let ae=1;ae<=Z;ae++){if(ce=ae,Nr){le({type:"LOG_UPDATE",payload:"🛑 Agent stopped by user."});break}try{if(!await oe.tabs.get(t))throw new Error("Tab not found")}catch{const G=d.unregisterTab(t);if(G>0&&G!==t)le({type:"LOG_UPDATE",payload:`Tab ${t} was closed externally. Auto-reconciling to session tab ${G}...`}),t=G,d.setActiveTab(t),await oe.tabs.update(t,{active:!0}).catch(()=>{}),await or(t).catch(()=>{}),await Xt(t).catch(()=>{}),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!0}}).catch(()=>{});else{le({type:"LOG_UPDATE",payload:"All session tabs were closed. Aborting agent loop."});break}}vt("Scanning");const ut=Gt(v);le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Scanning",thought:U,statusText:`Step ${ae}/${Z}: Scanning DOM structure & visual frame...`,taskMode:c,actionCount:s.length,...ut}}),le({type:"LOG_UPDATE",payload:`Step ${ae}: Scanning DOM & capturing screen...`});let Xe="",ht=!1;for(let G=0;G<3;G++)try{const Q=await oe.tabs.sendMessage(t,{type:"GET_DOM"});if(Q&&Q.success&&Q.data){Xe=JSON.parse(Q.data).maskedText||"",A=Xe,ht=!0;break}}catch{await Xt(t,2),await sr(500)}if(!ht){le({type:"LOG_UPDATE",payload:`Step ${ae}: Reconnecting to page...`}),await or(t);continue}const lr=w0(Xe);if(lr===g&&lr!=="0_0"){if(y++,y>=12){le({type:"LOG_UPDATE",payload:"Agent paused: Page unchanged for 12 consecutive steps. Ending run."});break}}else y=0,h.clear();g=lr;const dt=Xe.toLowerCase(),Dt=["post successful","view post","post published","your post was shared","your post was sent","your tweet was sent","message sent","your message has been sent","email sent successfully","response has been recorded","form submitted successfully","thank you for your submission","submission confirmed","submission received"].some(G=>dt.includes(G)),ga=(dt.includes("start a post")||dt.includes("compose")||dt.includes("new tweet"))&&!dt.includes('contenteditable="true"')&&!dt.includes("share your thoughts"),La=(L.contentTyped||I.length>15)&&(L.submissionInitiated||P&&q>0||ae>=4&&I.length>30);if(c==="workflow"&&La&&(Dt||ga||ae>(L.submissionStep>0?L.submissionStep:q))){const G=L.submissionButtonLabel||"Post";console.log(`✅ [Universal Workflow Pre-Flight Terminator] Submission confirmed on page (${G}). Concluding mission.`),le({type:"LOG_UPDATE",payload:`✅ Universal Workflow Complete: ${G} submitted and confirmed on page. Mission accomplished!`});const Q="Workflow Executed & Verified",de="Workflow action executed successfully!",Ae=`Workflow successfully executed: Content submitted via ${G} and confirmed on page.`;le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Complete",thought:`Workflow submission verified on page (${G}). Concluding mission.`,action:"done",targetLabel:Q,statusText:de,summary:Ae,taskMode:c,actionCount:s.length,...Gt(v)}}),K=!0,re=!0,s.push({type:"done"}),await n(A,$),vt("Idle"),le({type:"AGENT_STATUS",payload:{isRunning:!1}});try{await oe.tabs.update(t,{active:!0}),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!1}})}catch{}break}if(c==="coding"||Y){const G=["accepted","all test cases passed","solution accepted","submission accepted"].some(Je=>dt.includes(Je)),Q=j>=1||T.some(Je=>{const Be=String(Je.action||"").toLowerCase(),bt=String(Je.target||"").toLowerCase(),At=String(Je.value||"").toLowerCase();return Be==="click"&&zn(`${bt} ${At}`)});if(Q&&G){console.log("✅ [Coding Pre-Flight Terminator] Submission accepted on page. Concluding mission."),le({type:"LOG_UPDATE",payload:"✅ Coding Complete: solution submitted and accepted on page. Mission accomplished!"}),le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Complete",thought:"Submission accepted on page. Concluding mission.",action:"done",targetLabel:"Solution Accepted",statusText:"Coding task completed successfully!",summary:"Solution submitted and accepted — all test cases passed.",taskMode:c,actionCount:s.length,...Gt(v)}}),K=!0,re=!0,s.push({type:"done"}),await n(A,$),vt("Idle"),le({type:"AGENT_STATUS",payload:{isRunning:!1}});try{await oe.tabs.update(t,{active:!0}),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!1}})}catch{}break}const de=["wrong answer","runtime error","compilation error","time limit exceeded","memory limit exceeded","failed"].some(Je=>dt.includes(Je));if(Q&&de){console.warn("⚠ [Coding Pre-Flight Guard] Submission produced failing verdict or errors. Concluding with manual handoff."),le({type:"LOG_UPDATE",payload:"⚠ Action Notice: Submission was executed once, but the platform reported errors or test failures. Please inspect and complete manually."}),le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Complete",thought:"Submission executed once. Platform reported test errors. Escalating to manual completion.",action:"done",targetLabel:"Manual Action Required",statusText:"Manual Action Required: Test errors detected.",summary:"Manual Action Required: Submission was performed once as instructed. Test failures or errors were detected on page. Please inspect and finish manually.",taskMode:c,actionCount:s.length,...Gt(v)}}),K=!0,re=!0,s.push({type:"done"}),await n(A,$),vt("Idle"),le({type:"AGENT_STATUS",payload:{isRunning:!1}});try{await oe.tabs.update(t,{active:!0}),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!1}})}catch{}break}const Ae=T.map(Je=>Je.action).lastIndexOf("click"),Ze=T.length-1-Ae;if(Q&&Ze>=1&&!G){console.warn("⚠ [Coding Pre-Flight Guard] Submission executed once but acceptance not confirmed. Concluding with manual handoff."),le({type:"LOG_UPDATE",payload:"⚠ Action Notice: Submission was executed once as instructed. Automatic verification is unconfirmed. Please verify and complete manually."}),le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Complete",thought:"Submission was executed once. Status is unverified on page. Handing off to user.",action:"done",targetLabel:"Manual Action Required",statusText:"Manual Action Required: Page state unverified.",summary:"Manual Action Required: Submission was triggered once as instructed. Page state is unconfirmed. Please check the page and finish manually.",taskMode:c,actionCount:s.length,...Gt(v)}}),K=!0,re=!0,s.push({type:"done"}),await n(A,$),vt("Idle"),le({type:"AGENT_STATUS",payload:{isRunning:!1}});try{await oe.tabs.update(t,{active:!0}),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!1}})}catch{}break}}vt("Redacting"),le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Redacting",thought:U,statusText:`Step ${ae}/${Z}: Shielding sensitive data locally in enclave...`,...Gt(v)}});let wt="",kt="",$r=[];try{const G=await Promise.race([oe.tabs.sendMessage(t,{type:"GET_SCREENSHOT"}),new Promise(Q=>setTimeout(()=>Q(null),8e3))]);G&&G.success&&G.image&&(kt=G.image.replace(/^data:image\/\w+;base64,/,""),G.rawImage&&(wt=G.rawImage.replace(/^data:image\/\w+;base64,/,"")),$r=G.legend||[],$=kt)}catch(G){const Q=G instanceof Error?G.message:String(G);console.warn("Content script GET_SCREENSHOT error:",Q),le({type:"LOG_UPDATE",payload:`⚠ Visual frame unavailable (${Q.slice(0,120)}). Proceeding with DOM-first perception.`})}if(!wt&&typeof((Ee=oe==null?void 0:oe.tabs)==null?void 0:Ee.captureVisibleTab)=="function")try{const G=await oe.tabs.captureVisibleTab(null,{format:"jpeg",quality:70});G&&(wt=G.replace(/^data:image\/\w+;base64,/,""),console.log(`📸 [Bulletproof Capture] Fallback direct capture succeeded for Step ${ae}`))}catch(G){console.warn("[Bulletproof Capture] Direct captureVisibleTab fallback failed:",G)}kt||(le({type:"LOG_UPDATE",payload:`Step ${ae}: Visual frame unavailable or timed out. Proceeding with DOM-first perception.`}),kt="",$="");const Bt=kt||"";vt("Thinking"),le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Thinking",thought:U,statusText:`Step ${ae}/${Z}: Zero-trust reasoning & decision in progress...`,...Gt(v)}}),le({type:"LOG_UPDATE",payload:`Step ${ae}: PII redacted locally. Querying hybrid VLM...`});const Oi=Qv(e,o);let D;try{const G=Date.now();D=await Xv(e,Xe,kt,$r,v,r,ae,wt,a,T.slice(-8),Bt,Oi,d.getOpenTabsPayload()),Ii.lastLatency=Date.now()-G,Ii.apiCalls+=1,Yv(Xe,kt)}catch(G){const Q=G instanceof Error?G.message:"Unknown error";le({type:"LOG_UPDATE",payload:`Step ${ae}: Server connection failed (${Q}). Aborting loop.`});break}if(D){if(!D.selector&&D.target&&(D.selector=String(D.target)),!D.id&&typeof D.selector=="string"){const G=D.selector.match(/data-agent-id=['"]([^'"]+)['"]/);G?D.id=G[1]:(D.selector.startsWith("agent-")||D.selector.startsWith("R"))&&(D.id=D.selector)}if(D.value||(typeof D.text=="string"?D.value=D.text:typeof D.url=="string"?D.value=D.url:typeof D.query=="string"&&(D.value=D.query)),D.action==="navigate"&&!D.value&&D.url&&(D.value=D.url),D.action==="type"&&typeof D.value=="string"){const G=D.value.trim().replace(/[\r\n]+$/,"");(/^https?:\/\/[^\s]+$/i.test(G)||/^(?:www\.)[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s]*)?$/i.test(G))&&(console.log(`🌐 [Auto-Navigate] Converting action: 'type' with URL "${G}" into action: 'navigate'`),le({type:"LOG_UPDATE",payload:`🌐 Auto-Navigating directly to ${G} instead of typing URL into input.`}),D.action="navigate",D.value=G.startsWith("http")?G:`https://${G}`,delete D.id,delete D.selector)}D.thought&&(U=D.thought),D.taskMode&&typeof D.taskMode=="string"&&(c=D.taskMode),D.updatedScratchpad&&(v=D.updatedScratchpad,le({type:"SCRATCHPAD_UPDATE",payload:v}))}const tt=Gt(v);if(c==="workflow"&&(L.submissionInitiated||P&&q>0)){const G=L.submissionStep>0?L.submissionStep:q,Q=Hu(D.id||D.selector,Xe,D.action,D.value),de=`${D.selector||""} ${D.id||""} ${Q} ${D.thought||""} ${typeof D.value=="string"?D.value:""}`.toLowerCase(),Ae=zv({mode:c,submittedFieldKey:L.submittedFieldKey??Mv(T),decision:{action:D.action,target:D.id||D.selector||"",value:typeof D.value=="string"?D.value:""},step:ae,subStep:G,stats:{totalMilestonesCount:tt.totalMilestonesCount,completedMilestonesCount:tt.completedMilestonesCount,activeMilestone:tt.activeMilestone},targetDesc:de});if(Ae.block){const Ze=L.submissionButtonLabel||"Post";console.log(`✅ [Universal Workflow Guard] (${Ae.reason}) Workflow submission verified (${Ze}). Overriding to action: "done".`),le({type:"LOG_UPDATE",payload:`✅ Workflow Complete: ${Ze} submitted and verified successfully. Concluding mission.`}),D.action="done",D.summary=`Workflow successfully executed: Content submitted via ${Ze} and confirmed on page.`,delete D.id,delete D.selector,delete D.value}}const Ur=Hu(D.id||D.selector,Xe,D.action,D.value),Jt=`${D.selector||""} ${D.id||""} ${Ur} ${D.thought||""}`.toLowerCase();D.action==="click"&&zn(Jt)&&(["wrong answer","runtime error","compilation error","time limit exceeded","failed"].some(Q=>dt.includes(Q))&&c==="coding"?(console.warn(`🛑 [Submit Guard] Blocked submit on failing code/errors: ${Jt}`),le({type:"LOG_UPDATE",payload:"⚠ Action Notice: Test run reported failures or errors. Halting without submitting. Please review and submit manually."}),D.action="done",D.summary="Manual Action Required: Test cases encountered errors or failures during run. Aborting automatic submission; please complete and submit manually.",delete D.id,delete D.selector,delete D.value):Pv({action:D.action,targetDesc:Jt,submitCount:j,forceSingleSubmit:Y&&j>=1}).block&&(console.warn(`🛑 [Single-Action Guard] Blocked duplicate submit click: ${Jt}`),["accepted","all test cases passed","solution accepted","submission accepted","form submitted successfully"].some(Ae=>dt.includes(Ae))?(le({type:"LOG_UPDATE",payload:"✅ Mission Complete: Submission already performed and confirmed on page."}),D.action="done",D.summary="Task completed: Solution submitted once and confirmed accepted."):(le({type:"LOG_UPDATE",payload:"⚠ Notice: Submit action was already executed once as instructed. Halting to avoid duplicate submissions. Please verify or finish manually."}),D.action="done",D.summary="Manual Action Required: Submit was clicked exactly once. Remaining checks or actions must be completed manually."),delete D.id,delete D.selector,delete D.value)),c==="shopping"&&D.action==="type"&&typeof D.value=="string"&&(D.value.includes(`
`)||_>=1)&&_++;const Wa=c==="shopping"&&tt.rejectedCount>0&&(!tt.activeMilestone||!tt.activeMilestone.toLowerCase().includes("navigate")&&!tt.activeMilestone.toLowerCase().includes("query")&&!tt.activeMilestone.toLowerCase().includes("search/filter"));let Va=!1;if(Wa&&D.action==="type"){const G=D.id||D.selector&&((at=D.selector.match(/data-agent-id=['"]([^'"]+)['"]/))==null?void 0:at[1]);if(G){const Q=G.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),de=Xe.match(new RegExp(`\\[${Q}\\]([^
\r]+)`,"i"));if(de){const Ae=de[1].toLowerCase(),Ze=Ae.includes('role="dialog"')||Ae.includes('role="textbox"')||Ae.includes("contenteditable")||Ae.includes("ql-editor")||Ae.includes("prosemirror")||Ae.includes("drafteditor");Va=(Ae.includes('type="search"')||Ae.includes('role="search"')||Ae.includes('name="q"')||Ae.includes('name="field-keywords"')||Ae.includes("twotabsearchtextbox")||Ae.includes("search-input")||Ae.includes('placeholder="search'))&&!Ze}}}c==="shopping"&&Wa&&Va&&(M==null?void 0:M.type)==="click"&&D.action==="type"&&typeof D.value=="string"&&D.value.length>2&&(console.log('🔄 [LoopGuard] Intercepted redundant search on product page. Overriding to "back" action to return to search catalog.'),le({type:"LOG_UPDATE",payload:"🔄 Anti-Loop Guard: Product rejected — backtracking to search catalog instead of re-searching."}),D.action="back",delete D.id,delete D.selector,delete D.value);const zi=D.id||D.selector||"",_t={action:D.action,target:zi,value:typeof D.value=="string"?D.value.slice(0,30):""};if(T.length>=2){const G=T[T.length-1],Q=T[T.length-2];if(G.action===_t.action&&G.target===_t.target&&G.value===_t.value&&Q.action===_t.action&&Q.target===_t.target&&Q.value===_t.value)if(c==="workflow"&&L.submissionInitiated)le({type:"LOG_UPDATE",payload:`✅ Workflow Stutter Breaker: Concluding repeated action on "${_t.action}". Mission complete.`}),D.action="done",D.summary=`Workflow action concluded after repeated execution on ${_t.target||"target"}.`,delete D.id,delete D.selector,delete D.value;else if(D.action==="click"&&c!=="coding"&&c!=="formfill")D.action="scroll",D.value="down",delete D.id,delete D.selector;else{const Ae=`Stutter: "${_t.action}" on "${_t.target||_t.value||"page"}" repeated 3x. Choose a different element, scroll the right panel into view first, or read the verdict panel before acting again.`;v&&typeof v=="object"?v.replanDirective=Ae:v={replanDirective:Ae},le({type:"LOG_UPDATE",payload:"🔁 Replan signal recorded — skipping repeated action."});continue}}if(c==="shopping"&&(ae<10&&tt.matchedCount===0?(v&&typeof v=="object"&&(v.explorationDirective="CONTINUE EXPLORING: The top items on screen are sponsored ads or out of budget. Do NOT stop or declare saturation. Scroll down to inspect organic results or click sidebar filters (Price / Rating) to locate qualifying items."),D.action==="done"&&(le({type:"LOG_UPDATE",payload:`🛍 Catalog Guard: Premature exit intercepted (step ${ae}/10, 0 matches). Scrolling down to inspect organic listings...`}),D.action="scroll",D.value="down",D.amount=800,delete D.id,delete D.selector)):ae>=16&&(C>=2||E>=4)&&v&&typeof v=="object"&&(v.saturationDirective=`CANDIDATE SATURATION (${tt.evaluatedCount} evaluated): After thorough exploration across multiple scrolls/inspections, conclude with action 'done' and present your comparative summary of best alternatives.`)),c==="shopping"&&ae>=22&&tt.evaluatedCount>=3&&D.action!=="done"&&(_>=3||E>=5||y>=2)){le({type:"LOG_UPDATE",payload:"🎯 Exploration threshold reached. Synthesizing comparative summary of evaluated options..."}),D.action="done";const G=(v==null?void 0:v.evaluatedCandidates)||[];D.summary=`Evaluated ${tt.evaluatedCount} candidate options against constraints. Comparative Summary:
`+G.map((Q,de)=>`${de+1}. ${Q.title||"Option"}: Price ${Q.price||"N/A"}, Rating ${Q.rating||"N/A"}${Q.rejectionReason?` (Note: ${Q.rejectionReason})`:" (Matched)"}`).join(`
`)+`

Recommendation: Evaluated top alternatives within budget.`}if(D.action==="done"){const G=await C0({task:e,taskMode:c,actionHistory:s,maskedDom:A,screenshot:$,scratchpad:v,step:ae,maxSteps:Z});if(G&&!G.isCompleted&&G.needsContinuation&&ae<Z){le({type:"LOG_UPDATE",payload:`⚠ VLM Completion Gate: Action 'done' rejected (${G.completionPercentage}% complete). Missing: ${G.missingRequirements}. Continuing execution...`}),v&&typeof v=="object"&&(v.verificationDirective=`Previous 'done' rejected: ${G.missingRequirements}. Suggested next step: ${G.suggestedNextAction||"Execute required completion steps."}`),await sr(k0);continue}K=!0,ce=ae;let Q="",de=!1;if(c==="shopping"){if(v&&typeof v=="object"){const Be=v,bt=Be.verificationGate||Be.matchedProduct||Be.selectedItem||Be.finalChoice;if(bt&&typeof bt=="object"){const At=bt.matchedTitle||bt.title||bt.name||"",Lr=bt.matchedPrice||bt.price||"",Gr=bt.matchedRating||bt.rating||"",qr=!At||At==="None"||At.toLowerCase().includes("none")||At.toLowerCase().includes("n/a");!qr&&bt.satisfied!==!1?(de=!0,Q=` Matched: ${[At,Lr,Gr].filter(Boolean).join(" | ")}`):qr||(Q=` Best Alternative: ${[At,Lr,Gr].filter(Boolean).join(" | ")}`)}}}else if(c==="workflow"){const Be=v;de=!!((We=Be==null?void 0:Be.workflowGate)!=null&&We.actionConfirmed||tt.isGoalVerified)}else if(c==="coding"){const Be=v;de=(Be==null?void 0:Be.submitted)===!0,!Q&&typeof(Be==null?void 0:Be.lastVerdict)=="string"&&Be.lastVerdict&&(Q=` Verdict: ${String(Be.lastVerdict).slice(0,120)}`)}else{const Be=v;de=!!((lt=Be==null?void 0:Be.verificationGate)!=null&&lt.satisfied||Be!=null&&Be.extractedItems&&Be.extractedItems.length>0)}const Ae=typeof D.summary=="string"&&D.summary.trim()?D.summary.trim():typeof D.value=="string"&&D.value.trim()?D.value.trim():Q||(c==="workflow"?"Workflow action completed successfully.":"Mission completed successfully.");le(c==="workflow"?{type:"LOG_UPDATE",payload:`✅ Workflow Complete! ${Ae.slice(0,140)}`}:c==="coding"?{type:"LOG_UPDATE",payload:`💻 Coding Complete! ${Ae.slice(0,140)}`}:c==="info"?{type:"LOG_UPDATE",payload:`📊 Research Complete! ${Ae.slice(0,140)}`}:de?{type:"LOG_UPDATE",payload:`✅ Task Complete!${Q}`}:Q?{type:"LOG_UPDATE",payload:`🎯 Exploration Concluded:${Q}`}:{type:"LOG_UPDATE",payload:"🎯 Exploration Concluded: Evaluated available options."});const Ze=c==="workflow"?"Workflow Executed & Verified":c==="coding"?"Solution Submitted & Verified":c==="info"?"Information Synthesized":de?"Mission Goal Certified":"Catalog Options Evaluated",Je=c==="workflow"?"Workflow action executed successfully!":c==="coding"?"Coding task completed and verified!":c==="info"?"Research and extraction completed.":de?"Task completed successfully!":"Exploration completed. See evaluated options.";le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Complete",thought:D.thought||U,action:"done",targetLabel:Ze,statusText:Je,summary:Ae,taskMode:c,actionCount:s.length,...tt}}),K=!0,re=!0,s.push({type:"done"}),await n(A,$),vt("Idle"),le({type:"AGENT_STATUS",payload:{isRunning:!1}});try{await oe.tabs.update(t,{active:!0}),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!1}})}catch{}break}const Fa=D.selector||D.id||(typeof D.value=="string"?D.value.slice(0,30):"action"),dr=`${D.action}:${Fa}`,xr=h.get(dr)||0;if(xr>=2){le({type:"LOG_UPDATE",payload:`⚠ Target "${dr}" failed ${xr} times consecutively. Skipping to allow alternative strategy.`});continue}if(D.action==="navigate"){if(re){console.log("[background] Task already completed; rejecting post-completion navigation.");break}let G=(typeof D.value=="string"?D.value.trim():"")||D.url||"";if(G.includes("google.com")&&(c==="workflow"||q>0||L.submissionInitiated)){console.log("[background] Guard: Rejecting navigation to google.com during workflow execution/completion.");continue}if(G){!G.startsWith("http://")&&!G.startsWith("https://")&&(G="https://"+G),vt("Executing"),s.push({type:"navigate",value:G}),a.push(`navigate: ${G}`),le({type:"LOG_UPDATE",payload:`Step ${ae}: Navigating to ${G}...`}),le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Executing",thought:D.thought||`Navigating to ${G}`,action:"navigate",targetLabel:G,value:G,statusText:`Step ${ae}: Navigating to ${G}...`,taskMode:c,actionCount:s.length,...tt}}),y=0,g="";try{await oe.tabs.update(t,{url:G}),await or(t),await sr(1e3),await Xt(t)}catch(Q){console.warn("[background] Direct navigation error:",Q)}continue}}if(D.action==="switch_tab"){const G=D.value||D.id||D.selector||"",Q=d.resolveTab(G);if(Q&&Q!==t){le({type:"LOG_UPDATE",payload:`Step ${ae}: Switching active tab to ${Q} ("${G}")...`}),le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Executing",thought:D.thought||`Switching to tab ${Q}`,action:"switch_tab",targetLabel:`Tab ${Q}`,value:String(G),statusText:`Step ${ae}: Switching tab to ${Q}...`,taskMode:c,actionCount:s.length+1,...tt}});try{await Rn(t),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!1}}).catch(()=>{})}catch{}try{await oe.tabs.update(Q,{active:!0});const de=await oe.tabs.get(Q);de!=null&&de.windowId&&await((ve=(Ue=oe.windows)==null?void 0:Ue.update)==null?void 0:ve.call(Ue,de.windowId,{focused:!0}).catch(()=>{})),t=Q,d.setActiveTab(t),await or(t),await Xt(t),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!0}}).catch(()=>{})}catch(de){console.warn("[background] switch_tab error:",de)}s.push({type:"switch_tab",value:String(G)}),T.push({action:"switch_tab",target:String(Q),value:String(G)});continue}else le({type:"LOG_UPDATE",payload:`Step ${ae}: switch_tab target "${G}" not found or already active. Continuing.`})}if(D.action==="new_tab"){let G=(typeof D.value=="string"?D.value.trim():"")||"about:blank";G&&!G.startsWith("http://")&&!G.startsWith("https://")&&G!=="about:blank"&&(G="https://"+G),le({type:"LOG_UPDATE",payload:`Step ${ae}: Opening auxiliary tab for ${G}...`});try{await Rn(t),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!1}}).catch(()=>{});const Q=await oe.tabs.create({url:G,active:!0});Q!=null&&Q.id&&(d.registerTab(Q.id,Q.windowId||0,G,"",t),t=Q.id,d.setActiveTab(t),await or(t),await Xt(t),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!0}}).catch(()=>{}))}catch(Q){console.warn("[background] new_tab error:",Q)}s.push({type:"new_tab",value:G}),T.push({action:"new_tab",target:"",value:G});continue}if(D.action==="close_tab"){const G=D.value||"",Q=G&&d.resolveTab(G)||t;le({type:"LOG_UPDATE",payload:`Step ${ae}: Closing tab ${Q}...`});try{await Rn(Q),await oe.tabs.remove(Q).catch(()=>{});const de=d.unregisterTab(Q);de&&de>0&&(t=de,await oe.tabs.update(t,{active:!0}),await or(t),await Xt(t),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!0}}).catch(()=>{}))}catch(de){console.warn("[background] close_tab error:",de)}s.push({type:"close_tab",value:String(Q)}),T.push({action:"close_tab",target:String(Q),value:""});continue}if(D.action==="wait")le({type:"LOG_UPDATE",payload:`Step ${ae}: Verification hold — re-observing page before next decision...`}),T.push({action:"wait",target:"",value:""}),T.length>20&&T.shift();else if(D.action==="click"||D.action==="select"||D.action==="zoom"||D.action==="type"||D.action==="navigate"||D.action==="scroll"||D.action==="back"){vt("Executing"),s.push({type:D.action,selector:D.selector,id:D.id,value:D.value}),a.push(D.id??D.selector??(typeof D.value=="string"?D.value:"action"));const G=Hu(D.id||D.selector,Xe,D.action,D.value),Q=D.action==="back";if(le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:Q?"Backtracking":"Executing",thought:D.thought||U,action:D.action,targetLabel:G,value:D.value,statusText:Q?c==="shopping"?`Step ${ae}: Backtracking to search catalog...`:`Step ${ae}: Navigating back...`:`Step ${ae}: Executing ${D.action} on ${G}`,taskMode:c,actionCount:s.length+1,...tt}}),le({type:"LOG_UPDATE",payload:`Step ${ae}: Executing ${D.action} on ${G}`}),M={type:D.action,id:D.id,selector:D.selector,value:D.value},T.push({action:D.action,target:D.id||D.selector||"",value:typeof D.value=="string"?D.value.slice(0,30):""}),T.length>20&&T.shift(),D.action==="type"&&typeof D.value=="string")I=D.value.trim().replace(/[\r\n]+$/,""),x=D.id||D.selector||null,I.length>15&&(L.contentTyped=!0,L.typedContentSnippet=I.slice(0,50)),!["post","compose","tweet","contenteditable","textbox","share-box","feed-shared"].some(Ae=>`${D.selector||""} ${D.id||""}`.toLowerCase().includes(Ae))&&(D.value.endsWith(`
`)||D.value.endsWith("\r"))&&I.length>15&&(P=I,q=ae,L.submissionInitiated=!0,L.submissionStep=ae,L.submissionButtonLabel="Enter",L.submittedFieldKey=x);else if(D.action==="click"){const de=`${D.selector||""} ${D.id||""} ${D.thought||""} ${G}`.toLowerCase(),Ze=!["start a post","create a post","write a post","start writing","new post","compose","new tweet","new message","start a discussion"].some(Be=>de.includes(Be))&&zn(de);Ze&&(j++,console.log(`📌 [Submit Guard] Submit click registered (${j} total).`));const Je=L.contentTyped||I.length>15;Ze&&Je&&(P=I||L.typedContentSnippet,q=ae,L.submissionInitiated=!0,L.submissionStep=ae,L.submissionButtonLabel=G||"Post",L.submittedFieldKey=x)}D.action==="scroll"?E++:D.action==="click"&&(tt.activeMilestone&&(tt.activeMilestone.toLowerCase().includes("inspect")||tt.activeMilestone.toLowerCase().includes("candidate")||tt.activeMilestone.toLowerCase().includes("spec"))||D.thought&&D.thought.toLowerCase().includes("candidate"))&&C++;try{let de=await oe.tabs.sendMessage(t,{type:"EXECUTE_ACTION",payload:D});if(Ei()&&D.action==="click"&&de&&typeof de.clientX=="number"&&typeof de.clientY=="number"&&de.clientX>0&&de.clientY>0&&Lv(t,de.clientX,de.clientY).catch(Ze=>{console.warn("[CDP] Hardware click notice:",Ze)}),Ei()&&D.action==="type"&&typeof D.value=="string"&&D.value.length>0&&((de==null?void 0:de.success)===!1||de!=null&&de.requiresCdpType)){console.log(`[CDP] Executing native hardware typing fallback on tab ${t}...`);const Ze=!!(de!=null&&de.requiresCdpType)||!!((Qe=D.selector)!=null&&Qe.includes("editor"))||!!((Ve=D.selector)!=null&&Ve.includes("code"))||!!((we=D.thought)!=null&&we.toLowerCase().includes("editor"))||!!((he=D.thought)!=null&&he.toLowerCase().includes("solution"));let Je=!1;Ze&&(Je=await Gv(t,D.value).catch(Be=>(console.warn("[CDP] Editor direct set notice:",Be),!1)),Je&&le({type:"LOG_UPDATE",payload:"⌨ Code injected into editor cleanly via CDP."})),Je||(Je=await Wv(t,D.value,{replace:Ze}).catch(Be=>(console.warn("[CDP] Hardware type notice:",Be),!1)),Je&&le({type:"LOG_UPDATE",payload:"⌨ Native hardware keystrokes injected via CDP."})),Mn(t),Je&&(de?(de.success=!0,delete de.error):de={success:!0})}const Ae=L.contentTyped||I.length>15;de&&de.isSubmitAction&&(j=Math.max(j,1),Ae&&(L.submissionInitiated=!0,L.submissionStep=ae,L.submissionButtonLabel=de.buttonLabel||L.submissionButtonLabel||"Post",L.submittedFieldKey||(L.submittedFieldKey=x))),de&&de.success===!1?(h.set(dr,xr+1),le({type:"LOG_UPDATE",payload:`⚠ Action notice: ${de.error||"Failed"}.`}),v&&typeof v=="object"&&(v.lastExecutionFailure=`Action '${D.action}' on '${dr}' failed: ${de.error}. Choose alternative element.`)):de&&de.success===!0&&(h.delete(dr),v&&typeof v=="object"&&delete v.lastExecutionFailure)}catch(de){console.log("Action triggered navigation / page transition:",de)}}const Ha=D.action==="select"||typeof D.selector=="string"&&(D.selector.includes("select")||D.selector.includes("theme")||D.selector.includes("state"))?400:250;await sr(Ha);const cr=D.action==="navigate"||D.action==="click"||D.action==="select"||D.action==="back";if(cr)try{await Promise.race([Promise.all([oe.tabs.sendMessage(t,{type:"WAIT_FOR_STABLE"}).catch(()=>null),Uv(t,200,1500)]),new Promise(G=>setTimeout(()=>G(null),1800))])}catch{}try{const G=await oe.tabs.query({active:!0,currentWindow:!0});if(G&&((st=G[0])!=null&&st.id)&&G[0].id!==t&&!A0(G[0].url)){const Q=G[0].id,de=G[0].openerTabId;(de===t||d.hasTab(de)||d.hasTab(Q))&&(d.registerTab(Q,G[0].windowId||0,G[0].url||"",G[0].title||"",de||t),d.setActiveTab(Q),t=Q,le({type:"LOG_UPDATE",payload:`Following child tab navigation (${t}).`}),await Xt(t))}}catch{}if(cr&&await or(t),(cr||D.action==="type"||D.action==="select")&&T.length>0)try{const G=await Promise.race([oe.tabs.sendMessage(t,{type:"GET_DOM"}),new Promise(Q=>setTimeout(()=>Q(null),3e3))]);if(G&&G.success&&G.data){const de=JSON.parse(G.data).maskedText||"",Ae=w0(de),Ze=T[T.length-1];Ze&&(Ze.effect=Ae===lr?"unchanged":"changed",Ze.effect==="unchanged"&&le({type:"LOG_UPDATE",payload:`⚠ Verification: last ${Ze.action} produced no page change — will replan.`}))}}catch{}if(await sr(k0),ae===Z&&!re&&!Nr){le({type:"LOG_UPDATE",payload:`🔍 Step Horizon Gate (${ae}/${Z}): Triggering VLM task completion evaluation...`});const G=await C0({task:e,taskMode:c,actionHistory:s,maskedDom:A,screenshot:$,scratchpad:v,step:ae,maxSteps:Z});if(G!=null&&G.isCompleted){K=!0,re=!0,le({type:"LOG_UPDATE",payload:`✅ VLM Horizon Gate: Task is verified 100% complete! Evidence: ${G.evidence}`}),le({type:"AGENT_ACTIVITY",payload:{step:ae,maxSteps:Z,phase:"Complete",thought:U,action:"done",targetLabel:"Task Verified Complete",statusText:"Task completed and verified by VLM completion gate.",summary:G.evidence,taskMode:c,actionCount:s.length,...Gt(v)}});break}else if(G&&G.needsContinuation&&Z+S0<=T0){const Q=Z;Z=Math.min(Z+S0,T0),le({type:"LOG_UPDATE",payload:`⚡ Dynamic Budget Extension: Task is ${G.completionPercentage}% complete (${G.missingRequirements}). Extended step budget from ${Q} to ${Z}!`}),v&&typeof v=="object"&&(v.verificationDirective=`Task incomplete (${G.completionPercentage}%): ${G.missingRequirements}. Suggestion: ${G.suggestedNextAction||"Execute next step."}`)}else le({type:"LOG_UPDATE",payload:`🛑 Step Limit Reached (${Z} steps): Task not fully completed (${(G==null?void 0:G.missingRequirements)||"limit reached"}). Concluding session.`})}}await n(A,$),vt("Idle"),le({type:"AGENT_ACTIVITY",payload:{step:ce,maxSteps:Z,phase:K?"Complete":Nr?"Aborted":"Incomplete",thought:U,statusText:K?"Task completed successfully!":Nr?"Agent stopped by user.":"Agent stopped: Task incomplete within step budget.",...Gt(v)}})}catch(ae){le({type:"LOG_UPDATE",payload:`Agent loop error: ${ae instanceof Error?ae.message:"Unknown error"}`}),await n(A,$),vt("Idle")}finally{le({type:"AGENT_STATUS",payload:{isRunning:!1}}),K||le({type:"AGENT_ACTIVITY",payload:{step:ce,maxSteps:Z,phase:Nr?"Aborted":"Incomplete",thought:U,statusText:Nr?"Agent stopped by user.":"Agent stopped: Task incomplete.",...Gt(v)}});try{await oe.tabs.update(t,{active:!0}),await oe.tabs.sendMessage(t,{type:"SHOW_SHIELD",payload:{active:!1}})}catch{}Rn(t).catch(()=>{}),d.detachListeners(oe)}}const t_=Kr(()=>{var t,r,i;Fu();try{(t=chrome==null?void 0:chrome.sidePanel)!=null&&t.setPanelBehavior&&chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:!0}).catch(a=>{console.warn("[background] sidePanel.setPanelBehavior error:",a)})}catch(a){console.warn("[background] sidePanel not available:",a)}try{typeof chrome<"u"&&((r=chrome.webNavigation)!=null&&r.onCreatedNavigationTarget)&&chrome.webNavigation.onCreatedNavigationTarget.addListener(a=>{a&&a.tabId&&console.log(`[TabRouter] Detected popup or child navigation target: tab ${a.tabId} (parent ${a.sourceTabId})`)})}catch{}let e=0;oe.runtime.onMessage.addListener((a,s,n)=>{if(console.log("📡 Received runtime message:",a),(a==null?void 0:a.type)==="GET_TELEMETRY")return Vu||Fu(),n(Ii),!1;if((a==null?void 0:a.type)==="GET_MODEL_STATUS")return(async()=>(Vu||await Fu(),n(Zv())))(),!0;if(a.type==="CAPTURE_TAB"){const u=Date.now()-e,d=u<500?500-u:0;return setTimeout(async()=>{try{e=Date.now();const f=await oe.tabs.captureVisibleTab(null,{format:"jpeg",quality:70});n(f)}catch{setTimeout(async()=>{try{e=Date.now();const c=await oe.tabs.captureVisibleTab(null,{format:"jpeg",quality:70});n(c)}catch{n(null)}},600)}},d),!0}if(a.type==="STOP_AGENT")return Nr=!0,vt("Idle"),oe.tabs.query({active:!0,currentWindow:!0}).then(o=>{var u;(u=o[0])!=null&&u.id&&oe.tabs.sendMessage(o[0].id,{type:"SHOW_SHIELD",payload:{active:!1}}).catch(()=>{})}).catch(()=>{}),n({success:!0}),!1;if(a.type==="START_AGENT"){const o=a.payload,u=a.targetTabId;return vt("Scanning"),le({type:"LOG_UPDATE",payload:"Agent started..."}),n({success:!0}),(async()=>{var d;try{let f=u;if(!f){const c=await oe.tabs.query({active:!0,currentWindow:!0});c&&((d=c[0])!=null&&d.id)&&(f=c[0].id)}if(!f){le({type:"LOG_UPDATE",payload:"No target tab found"}),vt("Idle"),le({type:"AGENT_STATUS",payload:{isRunning:!1}});return}try{await oe.tabs.update(f,{active:!0})}catch{}await e_(o,f)}catch{le({type:"LOG_UPDATE",payload:"Agent loop failed to start"}),vt("Idle"),le({type:"AGENT_STATUS",payload:{isRunning:!1}})}})(),!1}return!1});try{(i=chrome==null?void 0:chrome.sidePanel)!=null&&i.setPanelBehavior&&chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:!0}).catch(()=>{})}catch{}});function j_(){}function Bn(e,...t){}const r_={debug:(...e)=>Bn(console.debug,...e),log:(...e)=>Bn(console.log,...e),warn:(...e)=>Bn(console.warn,...e),error:(...e)=>Bn(console.error,...e)};let ju;try{ju=t_.main(),ju instanceof Promise&&console.warn("The background's main() function return a promise, but it must be synchronous")}catch(e){throw r_.error("The background crashed on startup!"),e}return ju})();
background;

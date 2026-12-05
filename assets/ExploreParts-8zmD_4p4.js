const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/AccountCard-DGKWiRYu.js","assets/jsx-runtime-2V5Pae_6.js","assets/index-DuV2XXTD.js","assets/i18n-CQmfxLNp.js","assets/types-CUUqq5A3.js","assets/icons-DQwX1wq6.js","assets/check-ByHjMgWO.js","assets/pen-tool-D4kkke_g.js","assets/crown-DiQT97T7.js","assets/dices-yW1W3WHo.js","assets/share-2-BaCgLmBQ.js","assets/x-Mnm_xUmV.js","assets/flags-B0XBhN2B.js","assets/gacha-D3esZpsN.js","assets/tokens-DRXvm6vc.js","assets/prng-B4GUvU9E.js","assets/storage-CFDrzOEe.js","assets/index-DQnr800w.css","assets/gameUi-AYDLBfM7.js","assets/anchor-CkEbxwz1.js"])))=>i.map(i=>d[i]);
import{r as e,t}from"./jsx-runtime-2V5Pae_6.js";import{t as n}from"./x-Mnm_xUmV.js";import{a as r,l as i,n as a,t as o}from"./tokens-DRXvm6vc.js";import{E as s,F as c,S as l}from"./i18n-CQmfxLNp.js";import{Vn as u}from"./index-DuV2XXTD.js";import{t as d}from"./backClose-DRJNsqtu.js";import{t as f}from"./focusTrap-Cim6Gnwo.js";var p=e(),m=u(),h=t(),g=(0,p.lazy)(()=>c(()=>import(`./AccountCard-DGKWiRYu.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]))),_=o.play;function v({title:e,onClose:t,children:r,wide:i=!1,focus:a,keyboard:o=!1}){let c=(0,p.useRef)(null),l=(0,p.useRef)(null),u=(0,p.useRef)(null),g=(0,p.useRef)(t);return g.current=t,d(t),(0,p.useEffect)(()=>{let e=document.activeElement;(a?.current??c.current)?.focus();let t=e=>{e.key===`Escape`?g.current():f(e,l.current)};document.addEventListener(`keydown`,t);let n=document.body.style.overflow;return document.body.style.overflow=`hidden`,()=>{document.removeEventListener(`keydown`,t),document.body.style.overflow=n,e?.focus?.()}},[]),(0,p.useEffect)(()=>{let e=window.visualViewport,t=u.current;if(!o||!e||!t)return;let n=()=>{let n=Math.abs(e.scale-1)>.01;t.style.top=n?``:`${e.offsetTop}px`,t.style.height=n?``:`${e.height}px`};return n(),e.addEventListener(`resize`,n),e.addEventListener(`scroll`,n),()=>{e.removeEventListener(`resize`,n),e.removeEventListener(`scroll`,n)}},[o]),(0,m.createPortal)((0,h.jsxs)(`div`,{ref:u,className:`ex-layer${o?` kb`:``}`,children:[(0,h.jsx)(`style`,{children:S}),(0,h.jsx)(`div`,{className:`ex-scrim`,onClick:()=>g.current(),"aria-hidden":`true`}),(0,h.jsxs)(`div`,{ref:l,role:`dialog`,"aria-modal":`true`,"aria-labelledby":`ex-sheet-title`,className:`ex-sheet${i?` wide`:``}`,children:[(0,h.jsxs)(`div`,{className:`ex-sheet-head`,children:[(0,h.jsx)(`h2`,{id:`ex-sheet-title`,ref:c,tabIndex:-1,children:typeof e==`string`?s(e):e}),(0,h.jsx)(`button`,{type:`button`,className:`ex-icon`,onClick:()=>g.current(),"aria-label":s(`Close`),children:(0,h.jsx)(n,{size:20,"aria-hidden":!0})})]}),(0,h.jsx)(`div`,{className:`ex-sheet-body`,children:r})]})]}),document.body)}function y({why:e}){return(0,h.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:12},children:[(0,h.jsx)(`p`,{className:`ex-p`,children:s(e)}),(0,h.jsx)(p.Suspense,{fallback:(0,h.jsx)(`p`,{className:`ex-p`,role:`status`,children:s(`Loading sign-in…`)}),children:(0,h.jsx)(g,{compact:!0})})]})}function b({children:e,onClick:t,danger:n=!1,busy:i=!1}){return(0,h.jsx)(`button`,{type:`button`,onClick:t,disabled:i,"aria-busy":i,className:`ex-text`,style:{color:n?r.danger:r.muted},children:e})}var x=e=>l(e),S=`
.ex-layer { position: fixed; inset: 0; z-index: 70; }
.ex-scrim { position: absolute; inset: 0; background: ${i(r.text,.45)}; }
.ex-sheet { position: absolute; left: 0; right: 0; bottom: 0; max-height: 92vh; overflow-y: auto; overscroll-behavior: contain;
  background: ${r.bg}; border: 1px solid ${r.line}; border-bottom: 0; border-radius: 16px 16px 0 0;
  padding: 0 16px calc(24px + env(safe-area-inset-bottom)); color: ${r.text}; }
.ex-layer.kb .ex-sheet { max-height: min(92vh, calc(100% - 16px)); scroll-padding-top: 72px; }
@media (min-width: 640px) {
  .ex-sheet { left: 50%; right: auto; top: 50%; bottom: auto; transform: translate(-50%, -50%); width: min(480px, calc(100% - 32px));
    max-height: calc(100vh - 48px); border-bottom: 1px solid ${r.line}; border-radius: 16px; padding-bottom: 24px; }
  .ex-sheet.wide { width: min(560px, calc(100% - 32px)); }
  .ex-layer.kb .ex-sheet { max-height: min(calc(100vh - 48px), calc(100% - 32px)); }
}
.ex-sheet-head { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: 12px; padding: 12px 0; background: ${r.bg}; }
.ex-sheet-head h2 { flex: 1; min-width: 0; margin: 0; font-family: ${a.display}; font-size: 20px; font-weight: 700; line-height: 1.2; outline: none; overflow-wrap: anywhere; }
.ex-sheet-body { display: flex; flex-direction: column; gap: 16px; }
.ex-icon { width: 44px; height: 44px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 999px;
  background: ${r.surface}; border: 1px solid ${r.line}; color: ${r.muted}; cursor: pointer; }
.ex-icon:hover { border-color: ${r.lineHi}; color: ${r.text}; }
.ex-text { align-self: center; min-height: 44px; padding: 0 16px; background: transparent; border: 1px solid transparent; border-radius: 8px;
  font-size: 13px; font-weight: 600; cursor: pointer; }
.ex-text:hover { border-color: ${r.line}; }
.ex-p { margin: 0; font-size: 14px; line-height: 1.6; color: ${r.text}; }
.ex-small { margin: 0; font-size: 12px; line-height: 1.6; color: ${r.muted}; }
.ex-big { display: flex; align-items: center; justify-content: center; aspect-ratio: 3 / 2; max-height: 48vh; padding: 12px;
  border-radius: 12px; background: ${r.surfaceHi}; border: 1px solid ${r.line}; }
.ex-flagimg { display: block; max-width: 100%; max-height: 100%; width: auto; height: auto; border-radius: 2px; box-shadow: 0 0 0 1px ${i(r.text,.1)}; }
.ex-confirm { display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: 12px; background: ${r.surface}; border: 1px solid ${r.line}; }
.ex-icon:focus-visible, .ex-text:focus-visible, .ex-tabs button:focus-visible, .ex-art:focus-visible, .ex-like:focus-visible, .ex-chip:focus-visible {
  outline: 2px solid ${r.cyan}; outline-offset: 2px; }
`;export{S as EXPLORE_CSS,_ as EX_ACCENT,v as Sheet,y as SignInPrompt,b as TextButton,x as fmt};
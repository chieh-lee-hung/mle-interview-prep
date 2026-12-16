const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nf=(v,d=0)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d});
const gb=x=>x<1?nf(x,2):x<10?nf(x,1):nf(x);
/* state lives only while the page is open */
const S={p:{},opened:{},folded:new Set(),hide:false};

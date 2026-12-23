const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* p_t, C_FN, h_{t−1}, (1−p)^γ in running text → real sub- and superscripts; names such as user_id stay as they are */
const MSUP=/(\)|[A-Za-z0-9α-ωΑ-Ω]+)\^(\{[^}]+\}|[A-Za-z0-9α-ω+−⊤]+)/g,MSUB=/(^|[^A-Za-z0-9_"'.])([A-Za-zα-ωΑ-Ω])_(\{[^}]+\}|[A-Za-z0-9π]+)(?![\w(])/g;
const mathT=(s,sub,sup)=>s.split(/(<[^>]*>)/).map(p=>p[0]==='<'?p:p.replace(MSUB,(_,a,b,c)=>a+sub(b,c.replace(/[{}]/g,''))).replace(MSUP,(_,b,c)=>b+sup(c.replace(/[{}]/g,'')))).join('');
const mathH=s=>mathT(String(s||''),(b,c)=>`<i>${b}</i><sub>${c}</sub>`,c=>`<sup>${c}</sup>`);
/* the same inside an svg text; the zero-width space takes the shift back */
const mathS=s=>mathT(esc(s),(b,c)=>`${b}<tspan dy="3" font-size="80%">${c}</tspan><tspan dy="-3">\u200b</tspan>`,c=>`<tspan dy="-4" font-size="80%">${c}</tspan><tspan dy="4">\u200b</tspan>`);
const nf=(v,d=0)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d});
const gb=x=>x<1?nf(x,2):x<10?nf(x,1):nf(x);
/* state lives only while the page is open */
const S={p:{},opened:{},folded:new Set(),hide:false};

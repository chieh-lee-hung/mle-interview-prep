/* =====================================================================
   TOOLS: search, light/dark, GitHub star. One node, moved into the header of the page on screen
   ===================================================================== */
const toolsEl=$('#tools'),NARROW=matchMedia('(max-width:999px)');
function placeTools(){const host=NARROW.matches?$('.bar'):$('.chd,.ph',main);if(host)host.appendChild(toolsEl)}

/* theme: light unless the reader picked dark; the choice is kept in this browser */
const root=document.documentElement,thB=$('.th',toolsEl);
const thL=()=>{const t=root.dataset.theme==='dark'?'Switch to light':'Switch to dark';thB.title=t;thB.setAttribute('aria-label',t)};
thB.onclick=()=>{const d=root.dataset.theme!=='dark';if(d)root.dataset.theme='dark';else delete root.dataset.theme;try{localStorage.setItem('mle-theme',d?'dark':'light')}catch(e){}thL()};thL();

/* star count: only on the published site, so the offline file never needs the network */
if(/\.github\.io$/.test(location.hostname)){const a=$('.gh',toolsEl);
 fetch('https://api.github.com/repos/'+a.pathname.slice(1)).then(r=>r.ok?r.json():null).then(d=>{if(d&&d.stargazers_count)$('span',a).textContent='Star · '+nf(d.stargazers_count)}).catch(()=>{})}

/* search: every page's title, text and code. Built on first use */
let IDX=null;
const strip=s=>String(s??'').replace(/ ?<i class="kn"[^>]*>\d<\/i>/g,'').replace(/<[^>]+>/g,' ').replace(/ ([,.;:)])/g,'$1').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&\w+;/g,' ').replace(/\s+/g,' ').trim();
const words=v=>typeof v==='string'?[v]:Array.isArray(v)?v.flatMap(words):v&&typeof v==='object'?Object.values(v).flatMap(words):[];
function buildIndex(){return SEQ.map(x=>{const[,k,a]=x.h.split('/');let body='',code='';
 if(k==='c'){const c=LES[a].cs[x.j];body=[c.one,c.an&&c.an.alt,c.num&&c.num.h,c.fx,c.say,...((c.fig&&c.fig.n)||[]).map(n=>n[3]+' '+(n[4]||''))].filter(Boolean).join(' · ');code=c.code?plain(c.code.src):''}
 else if(k==='o')body=x.mod.intro;
 else if(k==='x')body=EX[a].q+' · '+words([EX[a].s,EX[a].fu.map(f=>f.slice(0,2))]).join(' · ');
 else if(k==='p')body=PR[a].brief+' · '+PR[a].stages.map(s=>s.q).join(' · ');
 else if(a==='questions')body=QS.map(q=>q[2]).join(' · ');
 else if(a==='mock')body='timer 45 minutes practice · '+MOCK.map(m=>m[0]).join(' · ');
 else if(a==='drills')body=DRILLS.map(d=>d[0]).join(' · ');
 const t=strip(x.no||!x.mod?x.t:x.mod.t);body=strip(body);
 return{h:x.h,no:x.no||(x.mod?'Ch '+x.mod.n:''),t,tl:t.toLowerCase(),b:body,bl:body.toLowerCase(),c:code.toLowerCase(),w:x.opt?-.5:x.mod&&!x.no?1.5:0}})}
const reOf=w=>new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
function findPages(q){IDX=IDX||buildIndex();const ws=q.toLowerCase().split(/\s+/).filter(Boolean);if(!ws.length)return[];
 const rs=ws.map(reOf),all=ws.join(' ');
 return IDX.map(p=>{let s=p.w;if(p.no.toLowerCase()===all)s+=60;else for(let i=0;i<ws.length;i++){
   const v=rs[i].test(p.tl)?10:p.tl.includes(ws[i])&&ws[i].length>2?6:rs[i].test(p.bl)?3:rs[i].test(p.c)?1:0;if(!v)return null;s+=v+Math.min(2,p.bl.split(ws[i]).length*.2)}
  if(ws.length>1){if(p.tl.includes(all))s+=8;else if(p.bl.includes(all))s+=4}
  return{p,s}}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,12).map(x=>x.p)}
const markW=(s,ws)=>{let o=esc(s);const re=new RegExp('('+ws.map(w=>esc(w).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','gi');return o.replace(re,(m,a,i)=>/&[a-z]*$/.test(o.slice(0,i))?m:`<mark>${m}</mark>`)};
function snip(p,ws){let i=-1;for(const w of ws){const m=reOf(w).exec(p.bl);if(m){i=m.index;break}}
 if(i<0)return esc(p.b.slice(0,110));const a=i<40?0:p.b.indexOf(' ',i-36)+1;return(a?'… ':'')+markW(p.b.slice(a,a+120),ws)}
const dlg=$('#find'),inp=$('input',dlg),lst=$('ul',dlg),none=$('p',dlg);let hits=[],pick=0;
const sel=i=>{pick=i;$$('li',lst).forEach((l,j)=>{l.setAttribute('aria-selected',j===i);if(j===i){l.scrollIntoView({block:'nearest'});inp.setAttribute('aria-activedescendant',l.id)}})};
function runFind(){const q=inp.value.trim(),ws=q.toLowerCase().split(/\s+/).filter(Boolean);hits=findPages(q);
 lst.innerHTML=hits.map((p,i)=>`<li id="fr${i}" role="option"><a href="${p.h}" tabindex="-1">${p.no?`<span class="no">${p.no}</span>`:''}<b>${markW(p.t,ws)}</b><small>${snip(p,ws)}</small></a></li>`).join('');
 none.hidden=!q||!!hits.length;none.textContent=none.hidden?'':`No page matches “${q}”.`;inp.removeAttribute('aria-activedescendant');if(hits.length)sel(0)}
const openFind=()=>{if(dlg.open)return;hideTip();dlg.showModal();inp.select();if(inp.value)runFind()};
$('.sb',toolsEl).onclick=openFind;
$('kbd',toolsEl).textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘K':'Ctrl K';
inp.addEventListener('input',runFind);
inp.addEventListener('keydown',e=>{if(e.isComposing)return;const n=hits.length;
 if(e.key==='ArrowDown'&&n){e.preventDefault();sel((pick+1)%n)}else if(e.key==='ArrowUp'&&n){e.preventDefault();sel((pick+n-1)%n)}
 else if(e.key==='Enter'&&n){e.preventDefault();dlg.close();location.hash=hits[pick].h}});
lst.addEventListener('mousemove',e=>{const l=e.target.closest('li');if(l){const i=+l.id.slice(2);if(i!==pick)sel(i)}});
lst.addEventListener('click',e=>{if(e.target.closest('a')&&!e.metaKey&&!e.ctrlKey)dlg.close()});
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();openFind()}
 else if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest('input,textarea,select')){e.preventDefault();openFind()}});


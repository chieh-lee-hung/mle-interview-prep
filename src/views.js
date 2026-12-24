/* =====================================================================
   HELPERS
   ===================================================================== */
const main=$('#main'),treeEl=$('#tree'),tt=$('#tt');let cur={};
initTerms();
const modOf=n=>MODS.find(m=>m.n===+n);
const ctxOf=n=>`Chapter ${n} · ${modOf(n).t}`;
const noOf=h=>{const x=SEQ[at(h)];return x&&x.no?`<span class="no">${x.no}</span>`:''};

/* every page in one order: the tree lists it, the pager and the arrow keys walk it */
const XTRA={1:[['#/p/inc-1','Practice: '+PR['inc-1'].t]],3:EX.map((e,i)=>[`#/x/${i}`,'Example: '+e.t,i>5])};  /* third value: new in this version */
const REF=[['questions',`${QS.length} practice questions`],['mock','Mock design round'],['drills','From-scratch drills'],['sources','Sources']];  /* third value: changed in this version */
const SEQ=[];
MODS.forEach(M=>{const n=M.n;let k=0;SEQ.push({h:`#/o/${n}`,t:'Overview',mod:M,nw:!!M.nw});
 LES[n].cs.forEach((c,j)=>SEQ.push({h:`#/c/${n}/${j+1}`,t:c.t,j,mod:M,no:`${n}.${++k}`,opt:!!c.opt,nw:!!c.nw}));
 (XTRA[n]||[]).forEach(x=>SEQ.push({h:x[0],t:x[1],mod:M,no:`${n}.${++k}`,nw:!!x[2]}))});
REF.forEach(r=>SEQ.push({h:`#/r/${r[0]}`,t:r[1],nw:!!r[2]}));
/* a page marked nw shows a 'new' label until it is opened in this version */
const isNew=x=>x.nw&&!S.opened[x.h];
const NEW=' <small class="new">new</small>';
const at=h=>SEQ.findIndex(x=>x.h===h);
/* Previous/Next follow the core path: from a core page they skip optional pages; from an optional page they go to the page beside it */
const nb=(i,d)=>{let j=i+d;if(!(SEQ[i]&&SEQ[i].opt))while(SEQ[j]&&SEQ[j].opt)j+=d;return SEQ[j]};
const label=(x,from)=>!x.mod?x.t:x.t==='Overview'?`Ch ${x.mod.n}: ${x.mod.t}`:x.mod!==(from&&from.mod)?`${x.no} ${x.t}`:x.t;
/* one dot per page of the chapter, the current one filled */
const dots=(i)=>{const M=SEQ[i].mod;if(!M)return'';return`<span class="dots">${SEQ.filter(x=>x.mod===M).map(x=>`<a href="${x.h}" title="${esc((x.no?x.no+' ':'')+x.t+(x.opt?' (optional)':''))}" aria-label="${esc((x.no?x.no+' ':'')+x.t)}"${x.opt?' class="o"':''}${x===SEQ[i]?' aria-current="page"':''}></a>`).join('')}</span>`};
function pager(h,mid=''){
 const i=at(h),p=nb(i,-1),n=nb(i,1),l=SEQ[i];mid=mid||dots(i);
 return`<nav class="pn" aria-label="Previous and next page">${p?`<a class="btn pv" href="${p.h}" rel="prev" title="${esc(label(p,l))}">← ${esc(label(p,l))}</a>`:'<span></span>'}<span class="pm">${mid}</span>${n?`<a class="btn pri nx" href="${n.h}" rel="next" title="${esc(label(n,l))}">${esc(label(n,l))} →</a>`:'<span></span>'}</nav>`}
const arrows=h=>{const i=at(h),p=nb(i,-1),n=nb(i,1);return e=>{if(e.key==='ArrowRight'&&n)location.hash=n.h;else if(e.key==='ArrowLeft'&&p)location.hash=p.h}};
const chipsH=x=>(x||[]).map(c=>`<span class="chip ${c[2]}">${c[0]}: ${c[1]}</span>`).join('');

/* one screen per page on a computer: if a page is too tall, tighten it, never scroll the page */
const FITQ=matchMedia('(min-width:1000px) and (min-height:600px)');
function fitPage(){
 const pg=$('.page',main);if(!pg)return;refs(pg);terms(pg);pg.classList.remove('up2','up','d1','d2','t0','t1','t2','ovf','flow');main.classList.remove('flow');$$('.fbox',pg).forEach(b=>b.style.minHeight='');
 $$('.fe',pg).forEach(e=>{e.style.fontSize='';const k=e.clientWidth/e.scrollWidth;if(k<1)e.style.fontSize=Math.max(.7,k*.985*1.16).toFixed(3)+'em'});const pnT=()=>{const n=$('.pn',pg);return n?n.getBoundingClientRect().top:1e9};
 const spill=()=>{const t=pnT();for(const e of pg.querySelectorAll('.body *, .chd *')){if(!e.getClientRects().length)continue;if(e.getBoundingClientRect().bottom>t+1)return true}return false};
 if(!FITQ.matches)return;
 const over=()=>pg.scrollHeight>pg.clientHeight+1||spill()||$$('.ck',pg).some(e=>e.offsetParent&&e.scrollHeight>e.clientHeight+1)||$$('.fbox',pg).some(b=>b.offsetParent&&b.firstElementChild&&+b.firstElementChild.dataset.min>b.clientHeight+1);
 const size=()=>{for(const c of innerHeight>=900&&innerWidth>=1500?['up2','up','','d1','d2']:['up','','d1','d2']){pg.classList.remove('up2','up','d1','d2');if(c)pg.classList.add(c);if(c[0]==='u')fitCode(pg);if(!over())return true}return false};
 /* the text column first: the loosest spacing at which it ends above the page links */
 const cr=$('.cgrid>.cr',pg);if(cr&&$('.code',cr))for(const c of['t0','t1','t2']){pg.classList.remove('t0','t1','t2');pg.classList.add(c);fitCode(pg);if(cr.lastElementChild.getBoundingClientRect().bottom<=pnT()-12)break}
 if(size())return;
 /* last resort on short screens: the page scrolls as a normal document; a figure never shrinks below its minimum */
 pg.classList.replace('d2','d1');pg.classList.add('flow');main.classList.add('flow');$$('.fbox',pg).forEach(b=>{const m=b.firstElementChild&&+b.firstElementChild.dataset.min;if(m)b.style.minHeight=m+'px'})}

/* shrink code text (never below 11px) so the longest line fits its column instead of wrapping */
const CTX=document.createElement('canvas').getContext('2d');
function fitCode(pg){$$('.code pre',pg).forEach(pre=>{pre.style.fontSize='';const cs=getComputedStyle(pre),f0=parseFloat(cs.fontSize);
 const lines=$$('.ln',pre).map(l=>l.textContent.length-(l.querySelector('.kn')?1:0));if(!lines.length)return;const n=Math.max(...lines);
 CTX.font=f0+'px '+cs.fontFamily;const cw=CTX.measureText('0'.repeat(20)).width/20/f0;
 const f=(pre.clientWidth-46)/(cw*n+1.2);if(f<f0)pre.style.fontSize=Math.max(11,Math.floor(f*4)/4)+'px'})}
/* underline the first use of each known word on a page; hover or tap shows its meaning */
const SKIP='pre,svg,a,button,h1,h2,label,select,summary,.pin,.actl,.pbar,.fe,dt,.tm,.kn,.pn,.ctx,th,.il,.chips,.sbar';
function terms(pg){
 if(pg.classList.contains('rpage'))return;
 const walk=()=>document.createTreeWalker(pg,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(SKIP)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 /* most words are not on the page: look in its whole text first, walk the nodes only for the ones found */
 let all='';for(let w=walk(),n;n=w.nextNode();)all+=' '+n.data;
 for(const t of TM){
  if(!t.re.test(all)||pg.querySelector(`.tm[data-i="${t.i}"]`))continue;
  const w=walk();
  let n;while(n=w.nextNode()){const m=t.re.exec(' '+n.data);if(!m)continue;
   const at=m.index+m[1].length-1,r=n.splitText(Math.max(0,at));r.splitText(m[2].length);
   const s=document.createElement('span');s.className='tm';s.tabIndex=0;s.dataset.i=t.i;s.dataset.tip=t.d;s.textContent=r.data;r.replaceWith(s);break}}}
/* a page number in the text, like (4.4), "in 14.4" or "example of 15.3", becomes a link to that page */
const REF_RE=/(?:\(|, |\b[Ii]n |\bsee |\bexample of )([1-9]\d?\.[1-9]\d?)(?=[),:;.]*(?:\s|$))/;
function refs(pg){
 if(pg.classList.contains('rpage'))return;
 const w=document.createTreeWalker(pg,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest(SKIP+',.plot')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 for(let n;n=w.nextNode();){const m=REF_RE.exec(n.data);if(!m)continue;
  const x=SEQ.find(s=>s.no===m[1]);if(!x)continue;
  const a=document.createElement('a'),r=n.splitText(m.index+m[0].length-m[1].length);r.splitText(m[1].length);
  a.href=x.h;a.title=x.t;a.textContent=m[1];r.replaceWith(a);w.currentNode=a}}
const tipEl=document.createElement('div');tipEl.id='tip';tipEl.setAttribute('role','tooltip');document.body.appendChild(tipEl);let tipOn=null;
function showTip(el){if(tipOn===el)return;tipOn=el;tipEl.textContent=el.dataset.tip;tipEl.classList.add('on');
 const r=el.getBoundingClientRect(),w=tipEl.offsetWidth,h=tipEl.offsetHeight;
 tipEl.style.left=Math.min(Math.max(8,r.left),innerWidth-w-8)+'px';tipEl.style.top=(r.bottom+h+12>innerHeight?r.top-h-8:r.bottom+8)+'px'}
function hideTip(){tipOn=null;tipEl.classList.remove('on')}
document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('[data-tip]');el?showTip(el):hideTip()});
document.addEventListener('focusin',e=>{const el=e.target.closest('[data-tip]');el?showTip(el):hideTip()});
addEventListener('scroll',hideTip,true);

function tree(h){
 const it=SEQ[at(h)],curM=it&&it.mod;
 const short=t=>t.replace(/^Example: (.)/,(m,a)=>a.toUpperCase());
 const link=(x,i,all)=>`${/^#\/x\//.test(x.h)&&!/^#\/x\//.test((all[i-1]||x).h)?'<li class="t-sub">Worked examples</li>':''}<li><a href="${x.h}"${x.no?(x.opt?' class="is-opt"':''):''}${x.h===h?' aria-current="page"':''}><span class="t-i">${x.no||''}</span><span class="t-t">${esc(short(x.t))}${x.opt?' <small class="tag">optional</small>':''}${isNew(x)?NEW:''}</span></a></li>`;
 const mod=M=>{const ov=SEQ.find(x=>x.mod===M&&!x.no),pages=SEQ.filter(x=>x.mod===M&&x.no),here=ov.h===h;
  return`<details class="t-mod${M===curM?' cur':''}"${(curM?M===curM:M.n===0)?' open':''}><summary${here?' class="here"':''}><a class="t-ma" href="${ov.h}"${here?' aria-current="page"':''}><span class="t-n">Ch&nbsp;${M.n}</span><span class="t-t">${M.t}${isNew(ov)||pages.some(isNew)?NEW:''}</span></a></summary><ol class="t-cs">${pages.map(link).join('')}</ol></details>`};
 treeEl.innerHTML=`<div class="t-top"><a class="brand" href="#/">MLE Interview Prep</a><button class="hide" type="button" aria-label="Hide contents" title="Hide contents">«</button></div>
<nav aria-label="Contents">${TRACKS.map(T=>`<details class="t-tr" data-tr="${T.id}"${S.folded.has(T.id)&&!(curM&&curM.tr===T.id)?'':' open'}><summary class="t-th">${T.t}</summary>`+MODS.filter(m=>m.tr===T.id).map(mod).join('')+'</details>').join('')}
<div class="t-tr"><p class="t-th t-fix">Reference</p><ul class="t-ref">${REF.map(r=>`<li><a href="#/r/${r[0]}"${h==='#/r/'+r[0]?' aria-current="page"':''}>${r[1]}${isNew(SEQ[at('#/r/'+r[0])])?NEW:''}</a></li>`).join('')}</ul></div></nav><p class="t-ver">v${typeof VERSION==='string'?VERSION:''}</p>`;
 $('.hide',treeEl).onclick=()=>setHide(true);
 $$('details.t-tr',treeEl).forEach(d=>d.addEventListener('toggle',()=>d.open?S.folded.delete(d.dataset.tr):S.folded.add(d.dataset.tr)));
 const a=$('[aria-current]',treeEl);
 if(a&&getComputedStyle(treeEl).position!=='fixed'){const r=a.getBoundingClientRect(),t=treeEl.getBoundingClientRect();if(r.top<t.top+60||r.bottom>t.bottom-60)treeEl.scrollTop+=r.top-t.top-t.height/3}}

/* =====================================================================
   VIEWS: concept, summary, practice, worked example, reference
   ===================================================================== */
function conceptView(id,j){
 const L=LES[id],c=L.cs[j],h=`#/c/${id}/${j+1}`,n=c.num;
 const figC=c.an?'<section class="cell fc ck"><figure class="fig anim" id="anim"></figure></section>':!c.fig?'':`<section class="cell fc ck"><figure class="fig"><div class="fbox"><svg id="fig" role="img" aria-label="Diagram: ${esc(c.t)}"></svg></div></figure></section>`;
 const numC=`<section class="cell nc ck"><div class="hl">${n.h}${n.il?'<span class="il">illustrative</span>':''}${n.src?`<a class="src" href="${n.src[1]}" target="_blank" rel="noopener">${n.src[0]}</a>`:''}</div>${n.f?Formula(n):''}${c.plot?'<div class="plot" id="plot"></div>':''}</section>`;
 const fixC=`<section class="cell xc ck"><p class="prose">${mathH(c.fx)}</p></section>`;
 const sayC=!c.say?'':`<section class="cell say ck"><h2 class="lb">In the interview</h2><q class="say">${esc(c.say)}</q></section>`;
 main.innerHTML=`<div class="page cpage${c.code?'':' solo'}">
<header class="chd"><p class="ctx">${ctxOf(id)}${c.opt?' · <span class="tag">optional</span>':''}</p><h1>${noOf(h)}${c.t}</h1><p class="one">${mathH(c.one)}</p></header>
<div class="body cgrid${c.code?'':' nocode'}${!c.code&&!c.plot?' slim':''}">${c.code?`<div class="cl">${figC}${numC}${sayC}</div><div class="cr">${codeBlock(c.code)}${fixC}</div>`:!c.plot?`<div class="cf">${figC}</div><div class="cs">${numC}${fixC}${sayC}</div>`:`<div class="cf">${figC}</div><div class="cl">${numC}</div><div class="cr">${fixC}${sayC}</div>`}</div>
${pager(h)}</div>`;
 if(c.an)(c.an.still?Still:Anim)($('#anim'),c.an);
 if(c.fig)Fig($('#fig'),c.fig);
 if(c.plot)Plot($('#plot'),c.num&&c.num.il?{...c.plot,noil:1}:c.plot);
 if(c.code)bindCopy(c.code.src);
 /* point at a numbered part on either side: the matching parts light up together */
 const pg=$('.cpage',main);let lk=null;
 const light=k=>{if(k===lk)return;lk=k;pg.classList.toggle('lk',!!k);$$('[data-k]',pg).forEach(e=>e.classList.toggle('lit',!!k&&e.dataset.k===k))};
 pg.addEventListener('mouseover',e=>{const t=e.target.closest('[data-k]');light(t?t.dataset.k:null)});
 pg.addEventListener('mouseleave',()=>light(null));
 cur.key=arrows(h)}

function incidentView(id){
 const X=PR[id],P=S.p[id]=S.p[id]||{},tried=X.stages.map(()=>({})),last=X.stages.length-1,h=`#/p/${id}`;
 main.innerHTML=`<div class="page ipage">
<header class="ph"><p class="ctx">${ctxOf(X.ch)}</p><h1>Practice: ${X.t}</h1>${X.brief}</header>
<div class="body igrid"><section class="stage ck"><figure class="fig"><div class="fbox"><svg id="fig" role="img" aria-label="The ranking service during the incident"></svg></div></figure><div id="bar"></div><div class="chips" id="chips"></div></section>
<article class="qcard ck" id="card" aria-live="polite"></article></div>
${pager(h)}</div>`;
 const F=Fig($('#fig'),REQF),card=$('#card');
 const top=()=>{if(!FITQ.matches)card.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})};
 const show=fx=>{F.set(fx.d);$('#bar').innerHTML=sbar(ibar(fx.v));$('#chips').innerHTML=chipsH(fx.x)};
 function report(){show(X.stages[last].opts.find(o=>o.ok===2));
  card.innerHTML=`<h2>The incident report in three lines</h2><div class="report">${X.report.map(r=>`<div><b>${r[0]}</b><span>${r[1]}</span></div>`).join('')}</div>
<h2 class="h2b">Say it in the interview</h2><div class="says"><q class="say">${esc(X.say)}</q></div>
<div class="qnav"><button class="btn" type="button" id="bk">← Back to step ${last+1}</button><button class="btn" type="button" id="again">Start again</button></div>`;
  $('#bk',card).onclick=()=>stage(last);$('#again',card).onclick=()=>{tried.forEach(t=>Object.keys(t).forEach(x=>delete t[x]));stage(0)};fitPage()}
 function stage(k,pick){const G=X.stages[k],o=pick==null?null:G.opts[pick],fx=o&&o.v?o:G.start;
  if(o)tried[k][pick]=1;
  show(fx);
  const right=o&&o.ok===2?`<button class="btn pri" type="button" id="nx">${k<last?'Next step →':'See the incident report →'}</button>`:P.done&&!k?'<button class="btn" type="button" id="rp">See the incident report</button>':'';
  card.innerHTML=`<h2>${G.t}</h2><p>${G.q}</p>
<div class="opts">${G.opts.map((op,j)=>`<button type="button" class="opt${tried[k][j]?' t'+op.ok:''}${j===pick?' sel':''}" data-j="${j}">${op.t}</button>`).join('')}</div>
${o?`<div class="fb r${o.ok}" role="status"><b>${['Not this one','Partly right','Right'][o.ok]}</b>${o.why}</div>`:''}
<div class="qnav">${k?'<button class="btn" type="button" id="bk">← Previous step</button>':'<span></span>'}${right}</div>`;
  $$('.opt',card).forEach(b=>b.onclick=()=>{stage(k,+b.dataset.j)});
  const bk=$('#bk',card);if(bk)bk.onclick=()=>stage(k-1);
  const rp=$('#rp',card);if(rp)rp.onclick=report;
  const nb=$('#nx',card);if(nb)nb.onclick=()=>{if(k<last){stage(k+1);return top()}P.done=true;tree(h);report();top()};
  fitPage()}
 stage(0)}

function exampleView(k){
 const E=EX[k],h=`#/x/${k}`;
 main.innerHTML=`<div class="page xpage">
<header class="chd"><p class="ctx">${ctxOf(3)}</p><h1>${noOf(h)}Example: ${E.t}</h1><div class="xhd"><p class="one">Question ${E.q} in the seven steps of <a href="#/c/3/1">3.1</a>. Draw the strip: ${E.k||'blue runs on each request, grey offline.'}</p><div class="seg" role="group" aria-label="Show"><button type="button" aria-pressed="true">Seven steps</button><button type="button" aria-pressed="false">${E.fu.length} follow-ups</button></div></div></header>
<div class="body xgrid"><ol class="xflow ck">${E.flow.map(([a,b,l])=>`<li${l?' class="late"':''}><b>${a}</b><span>${b}</span></li>`).join('')}</ol><table class="tbl xsteps ck"><thead><tr><th>Step</th><th>Decision</th><th>In the interview</th></tr></thead><tbody>${E.s.map((s,i)=>`<tr><td><b>${i+1}. ${FST[i][1]}</b><span class="xk">${E.sub[i]}</span></td><td>${s[0]}</td><td><q class="say">${esc(s[1])}</q></td></tr>`).join('')}</tbody></table>
<div class="xfu ck" hidden>${E.fu.map(([q,a,p])=>`<details name="fu"><summary>${esc(q)}</summary><p>${esc(a)} <a class="pg" href="#/${p}">${SEQ[at('#/'+p)].no} ${esc(SEQ[at('#/'+p)].t)}</a></p></details>`).join('')}</div></div>
${pager(h)}</div>`;
 const bs=$$('.xhd .seg button',main);
 bs.forEach((b,i)=>b.onclick=()=>{bs.forEach(o=>o.setAttribute('aria-pressed',o===b));$('.xsteps',main).hidden=i===1;$('.xfu',main).hidden=i===0;fitPage()});
 $$('.xfu details',main).forEach(d=>d.addEventListener('toggle',fitPage));
 cur.key=arrows(h)}

/* chapter overview: why the chapter exists, then its pages in order */
function overviewView(n){
 const M=modOf(n),h=`#/o/${n}`,pages=SEQ.filter(x=>x.mod===M&&x.no);
 main.innerHTML=`<div class="page opage solo"><header class="chd"><p class="ctx">Chapter ${M.n}</p><h1>${M.t}</h1></header>
<div class="body ck"><div class="ov-t">${M.intro.split(/\n\n/).map(t=>`<p class="prose">${t}</p>`).join('')}</div><h2 class="ov-h">In this chapter</h2>
<ol class="ov-l${pages.length>8?' two':''}">${pages.map(x=>`<li${x.opt?' class="is-opt"':''}><a href="${x.h}"><span class="no">${x.no}</span>${esc(x.t)}${x.opt?' <small class="tag">optional</small>':''}</a></li>`).join('')}</ol></div>
${pager(h)}</div>`}

/* a timed round: draw a question, walk the seven steps, see where the time went. It keeps running while another page is open */
/* step, minutes, what to cover, page of chapter 3, self-check shown at the end */
const MOCK=[['Clarify',5,'Who uses it, and what should improve? What does an error cost? What is the hard part? End with one estimate: requests per second at the peak.',2,'Did you name the goal, the scale, the latency limit and the hard part, before any model?'],['Metrics',5,'One online metric, one offline metric, and a few guardrails.',2,'Does the online metric follow from the goal, and could a guardrail stop the launch?'],
 ['Data',5,'What is the label, when does it arrive, and how is it biased?',3,'Did you say what the logs do not show, and split by time?'],['Features',5,'What is known at request time? What must be fresh, and what can be nightly?',4,'Did every feature have a reason, and the same value in training and serving?'],
 ['Model',7,'A simple baseline first, then the model you would ship, and why.',4,'Did you spend your best minutes on the hard part, and compare two models by gain and cost?'],['Serving',8,'Online or batch? Finish the request path you drew, and split the latency budget.',5,'Did you give numbers: requests per second, milliseconds per stage, machines?'],
 ['Monitoring',5,'How do you launch: shadow, canary, A/B test? What can drift, and when do you retrain or roll back?',5,'Did you plan the A/B test, and say what can break, how you would see it and what you do then?'],['Q&A',5,'Their questions, then yours.',0,'Did you ask along the way what they want to hear more about, and answer with trade-offs?']];
let MK=null;
function mockView(){
 const h='#/r/mock',Q=QS.filter(q=>q[1]==='Full design'),LAST=MOCK.length;
 const fresh=q=>({q,i:0,used:MOCK.map(()=>0),t0:0});MK=MK||fresh(Math.floor(Math.random()*Q.length));
 const mm=ms=>{const s=Math.floor(Math.abs(ms)/1000);return`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
 const bank=()=>{if(MK.t0&&MK.i<LAST){const n=Date.now();MK.used[MK.i]+=n-MK.t0;MK.t0=n}};
 main.innerHTML=`<div class="page rpage mpage"><header class="ph"><h1>Mock design round</h1><p class="lead">Start the clock and answer aloud. The minutes are the example plan of <a href="#/c/3/1">3.1</a>.</p></header>
<div class="body ck"><div class="mk-q"><p id="mkq"></p><button class="btn" type="button" id="mkd">Another question</button></div>
<div class="mk-t"><b id="mkc" role="timer"></b><div class="mk-b" aria-hidden="true">${MOCK.map(m=>`<span style="flex:${m[1]}"><i></i></span>`).join('')}</div><button class="btn pri" type="button" id="mks"></button><button class="btn" type="button" id="mkn"></button><button class="btn" type="button" id="mkr">Reset</button></div>
<table class="tbl mk"><thead><tr><th>Step</th><th id="mkh">What to cover</th><th class="r">Plan</th><th class="r">Used</th></tr></thead><tbody>${MOCK.map((m,i)=>`<tr><td>${m[3]?`<a href="#/c/3/${m[3]}">${i+1}. ${m[0]}</a>`:m[0]}</td><td>${m[2]}</td><td class="r">${m[1]} min</td><td class="r"></td></tr>`).join('')}</tbody></table><p class="mk-o" id="mko" aria-live="polite"></p></div>${pager(h)}</div>`;
 const rows=$$('.mk tbody tr',main),segs=$$('.mk-b>span',main);
 /* clock only: runs every half second, and leaves the rest of the page alone */
 function tick(){bank();const tot=MK.used.reduce((a,b)=>a+b,0),c=$('#mkc');c.textContent=`${mm(tot)} / 45:00`;c.className=tot>27e5?'over':'';
  rows.forEach((r,i)=>{const u=MK.used[i],p=MOCK[i][1]*6e4,td=r.lastElementChild;td.textContent=u||i===MK.i&&MK.t0?mm(u):'–';td.classList.toggle('over',u>p);$('i',segs[i]).style.width=Math.min(100,100*u/p)+'%';segs[i].classList.toggle('over',u>p)})}
 function show(){const q=Q[MK.q],end=MK.i>=LAST,began=MK.used.some(u=>u)||MK.t0;$('#mkq').textContent=q[2];
  $('#mkd').hidden=!!began;$('#mkr').hidden=!began;$('#mks').hidden=end;$('#mkn').hidden=end||!began;$('#mks').textContent=MK.t0?'Pause':began?'Continue':'Start';$('#mkn').textContent=MK.i===LAST-1?'Finish':'Next step';
  rows.forEach((r,i)=>{if(i===MK.i&&began)r.setAttribute('aria-current','step');else r.removeAttribute('aria-current');r.cells[1].textContent=MOCK[i][end?4:2]});$('#mkh').textContent=end?'Check yourself':'What to cover';tick();
  if(end){const sk=MK.used.slice(0,7).filter(u=>u<6e4).length,x=MK.used.map((u,i)=>[u-MOCK[i][1]*6e4,MOCK[i][0]]).sort((a,b)=>b[0]-a[0])[0],l=SEQ[at(q[3])];
   $('#mko').innerHTML=`You finished in ${mm(MK.used.reduce((a,b)=>a+b,0))}. ${sk?`${sk===1?'One step':sk+' steps'} got less than a minute.`:x[0]>=1000?`You ran over most on <b>${x[1]}</b>, by ${mm(x[0])}.`:'Every step stayed within its plan.'} Now compare with <a href="${q[3]}">${l.no||'chapter '+l.mod.n} ${esc(l.no?l.t:l.mod.t)}</a> and answer its follow-ups.`}
  else $('#mko').textContent=began?'':'The page to compare with appears at the end.'}
 $('#mkd').onclick=()=>{MK=fresh((MK.q+1+Math.floor(Math.random()*(Q.length-1)))%Q.length);show()};
 $('#mks').onclick=()=>{if(MK.t0){bank();MK.t0=0}else MK.t0=Date.now();show()};
 $('#mkn').onclick=()=>{bank();MK.i++;if(MK.i>=LAST)MK.t0=0;show()};
 $('#mkr').onclick=()=>{MK=fresh(MK.q);show()};
 show();const page=$('.mpage',main),iv=setInterval(()=>{if(!page.isConnected)clearInterval(iv);else if(MK.t0)tick()},500)}

function refView(r){
 if(r==='mock')return mockView();
 const h=`#/r/${r}`;let t,lead,body;
 const lab=h=>{const x=SEQ[at(h)];return x?`<a href="${h}">${x.no?`<span class="no">${x.no}</span> `:''}${x.t==='Overview'?`Ch ${x.mod.n} · ${x.mod.t}`:esc(x.t)}</a>`:''};
 if(r==='sources'){t='Sources';lead='Every external source the pages cite, with the pages that cite it. All other numbers are examples or computed on the page, so do not quote them as facts.';
  const by=new Map(),add=(u,l,h)=>{if(!/^https?:/.test(u))return;const e=by.get(u)||{l,hs:[]};if(!e.hs.includes(h))e.hs.push(h);by.set(u,e)};
  SEQ.forEach(x=>{if(x.j==null)return;const c=LES[x.mod.n].cs[x.j];if(c.num&&c.num.src)add(c.num.src[1],c.num.src[0],x.h);
   for(const m of [c.one,c.fx,c.num&&c.num.h].join(' ').matchAll(/href="([^"]+)"[^>]*>([^<]+)</g))add(m[1],m[2],x.h)});
  const NAME={'https://huyenchip.com/ml-interviews-book/':'Chip Huyen, Introduction to ML Interviews','https://huyenchip.com/machine-learning-systems-design/toc.html':'Chip Huyen, ML systems design booklet','https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf':'Cormack et al. 2009 (RRF)','https://arxiv.org/abs/1706.04599':'Guo et al. 2017 (calibration)','https://arxiv.org/abs/2211.17192':'Leviathan et al. 2023 (speculative decoding)','https://arxiv.org/abs/2001.08361':'Kaplan et al. 2020 (scaling laws)','https://www.nvidia.com/en-us/data-center/a100/':'NVIDIA A100 specs'};
  const KIND=[['Papers',/arxiv|uwaterloo/],['Books and articles',/huyenchip|anthropic/],['Library and hardware docs',/pytorch|scikit-learn|huggingface|nvidia/],['Wikipedia',/wikipedia/],['Practice sites',/github|neetcode/]];
  const nm=(u,l)=>NAME[u]||(/wikipedia/.test(u)?'Wikipedia: '+l.replace(/^Wikipedia: |, Wikipedia$/g,''):l);
  body=`<div class="srcs">${KIND.map(([k,re])=>{const xs=[...by].filter(([u])=>re.test(u));return xs.length?`<section><h2 class="ov-h">${k}</h2><ul>${xs.map(([u,e])=>`<li><a href="${u}" target="_blank" rel="noopener">${nm(u,e.l)}</a> <span class="mut">${e.hs.map(h=>`<a class="pg" href="${h}">${SEQ[at(h)].no}</a>`).join(', ')}</span></li>`).join('')}</ul></section>`:''}).join('')}</div>`}
 else if(r==='drills'){t='From-scratch drills';lead='Write each one from memory, then compare it with the PyTorch built-in. <a href="https://github.com/duoan/TorchCode" target="_blank" rel="noopener">TorchCode</a> has graded versions of most.';
  body=`<table class="tbl stack qtbl"><thead><tr><th>Drill</th><th>Page</th><th>TorchCode</th></tr></thead><tbody>${DRILLS.slice().sort((a,b)=>at(`#/c/${a[1]}/${a[2]}`)-at(`#/c/${b[1]}/${b[2]}`)).map(d=>`<tr><td data-l="Drill">${d[0]}</td><td data-l="Page">${[[d[1],d[2]],...(d[4]||[])].map(p=>lab(`#/c/${p[0]}/${p[1]}`)).join('<br>')}</td><td data-l="TorchCode" class="mut">${d[3]||'–'}</td></tr>`).join('')}</tbody></table>`}
 else{t=`${QS.length} practice questions`;lead='Answer each one aloud with the seven steps of chapter 3, then compare with the page on the right.';
  body=`<table class="tbl stack qtbl"><thead><tr><th>#</th><th>Question</th><th>Compare with</th></tr></thead><tbody>${['Warm-up','Full design','Follow-up'].map(g=>`<tr class="grp"><td colspan="3">${g}</td></tr>`+QS.filter(q=>q[1]===g).map(q=>`<tr><td data-l="#">${q[0]}</td><td data-l="Question">${q[2]}</td><td data-l="Compare with">${lab(q[3])}</td></tr>`).join('')).join('')}</tbody></table>`}
 main.innerHTML=`<div class="page rpage"><header class="ph"><h1>${t}</h1>${lead?`<p class="lead">${lead}</p>`:''}</header><div class="body ck">${body}</div>${pager(h)}</div>`}

/* =====================================================================
   ROUTER
   ===================================================================== */
function go(){
 hideTip();
 ROs.forEach(r=>r.disconnect());ROs=[];cur={};
 let h=location.hash;
 if(at(h)<0){h=SEQ[0].h;try{history.replaceState(null,'',h)}catch(e){location.replace(h);return}}
 const[w,b,c]=h.slice(2).split('/');
 if(w==='o')overviewView(b);else if(w==='c')conceptView(b,+c-1);else if(w==='p')incidentView(b);else if(w==='x')exampleView(+b);else refView(b);
 S.opened[h]=1;
 if(!cur.key)cur.key=arrows(h);
 tree(h);
 treeEl.classList.remove('open');tt.setAttribute('aria-expanded','false');
 placeTools();scrollTo(0,0);fitPage()}
function setHide(v){S.hide=v;document.querySelector('.app').classList.toggle('closed',v);go()}
$('#show').onclick=()=>setHide(false);
addEventListener('hashchange',go);
FITQ.addEventListener('change',go);NARROW.addEventListener('change',placeTools);
/* a phone fires resize each time its toolbar hides or shows; only the one-screen layout needs refitting */
let rz=0;addEventListener('resize',()=>{if(!FITQ.matches)return;clearTimeout(rz);rz=setTimeout(fitPage,120)});
tt.onclick=e=>{e.stopPropagation();const o=treeEl.classList.toggle('open');tt.setAttribute('aria-expanded',o)};
document.addEventListener('click',e=>{if(treeEl.classList.contains('open')&&!e.target.closest('#tree')){treeEl.classList.remove('open');tt.setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){treeEl.classList.remove('open');tt.setAttribute('aria-expanded','false');return}if(dlg.open||e.target.closest('input,textarea,select,summary')||e.altKey||e.metaKey||e.ctrlKey)return;if(cur.key)cur.key(e)});
go();

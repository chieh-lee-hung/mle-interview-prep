/* =====================================================================
   ENGINE: diagram (zones, arrows, edge labels, code-number badges)
   ===================================================================== */
let ROs=[],UID=0;
function Fig(svg,def){
 const N=def.n.map(a=>({id:a[0],c:a[1],r:a[2],t:a[3],s:a[4]||'',st:a[5]||'',kind:a[6]||'',k:a[7]||0}));
 const E=def.e.map(a=>({f:a[0],t:a[1],m:a[2]||'',b:a[3]||0,l:a[4]||''}));
 const G=def.g||[];
 let st={on:N.filter(n=>n.st==='on').map(n=>n.id),hot:N.filter(n=>n.st==='hot').map(n=>n.id),dim:N.filter(n=>n.st==='dim').map(n=>n.id),fl:E.filter(e=>e.m).map(e=>`${e.f}-${e.t}:${e.m}`),sub:{}};
 let dots=[],raf=0,vis=true,W=0,Hv=0,nar=false,cw,rh,nw,nh=46,oy=0;
 /* zone labels need room: once at the top when every zone starts on the first row, else above every row */
 const box=svg.parentElement,fitH=()=>getComputedStyle(svg).position==='absolute',top=G.length&&G.every(g=>g[2]===0),gap=G.length&&!top?18:0,tg=top?18:0;
 box.style.setProperty('--fh',def.r*(80+gap)+tg+'px');
 const ro=new ResizeObserver(()=>{const w=Math.round(box.getBoundingClientRect().width),h=fitH()?box.clientHeight:0;if(w&&(w!==W||h!==Hv))build()});ro.observe(box);ROs.push(ro);
 /* the dots move only while the diagram is on screen */
 const io=new IntersectionObserver(es=>{const v=es[es.length-1].isIntersecting;if(v===vis)return;vis=v;v?start():cancelAnimationFrame(raf)});io.observe(box);ROs.push(io);
 const start=()=>{cancelAnimationFrame(raf);if(vis)raf=requestAnimationFrame(tick)};
 const pos=n=>{const c=nar?n.r:n.c,r=nar?n.c:n.r;return[(c+.5)*cw,(r+.5)*rh+oy+tg]};
 const clip=(p,q)=>{const dx=q[0]-p[0],dy=q[1]-p[1],t=Math.min(dx?(nw/2+3)/Math.abs(dx):1e9,dy?(nh/2+3)/Math.abs(dy):1e9);return[p[0]+dx*t,p[1]+dy*t]};
 const pt=p=>p.map(v=>v.toFixed(1)).join(' ');
 const head=(tip,from,e)=>{const dx=tip[0]-from[0],dy=tip[1]-from[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,b=[tip[0]-ux*8,tip[1]-uy*8];
  return`<path class="ah" data-e="${e}" d="M${pt(tip)} L${pt([b[0]-uy*4.2,b[1]+ux*4.2])} L${pt([b[0]+uy*4.2,b[1]-ux*4.2])}Z"/>`};
 function build(){
  const fh=fitH();W=Math.round(box.getBoundingClientRect().width)||640;Hv=fh?box.clientHeight:0;nar=!fh&&def.c>def.r&&W/def.c<(def.minc||96);
  const C=nar?def.r:def.c,R=nar?def.c:def.r,base=(nar?74:80)+gap,minR=46+gap;
  cw=W/C;rh=Hv?Math.max(minR,Math.min(base,(Hv-tg)/R)):base;nh=Math.min(48,Math.round(rh-8-gap));nw=Math.min(def.nw||176,cw-(cw>=240?56:cw*.1));oy=gap/2;
  {const nd=Object.fromEntries(N.map(n=>[n.id,n]));let need=0;for(const e of E){if(!e.l)continue;const a=nd[e.f],z=nd[e.t];if(!a||!z)continue;
    const dc=nar?Math.abs(a.r-z.r):Math.abs(a.c-z.c),dr=nar?Math.abs(a.c-z.c):Math.abs(a.r-z.r);if(dc===1&&dr===0)need=Math.max(need,String(e.l).length*6.4+22)}
   if(need)nw=Math.max(Math.min(nw,cw*.6),Math.min(nw,cw-need))}
  const H=Math.round(R*rh+tg);svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('height',H);svg.dataset.min=fh?R*minR+tg:0;if(fh&&!nar)box.style.height=Math.round(R*base+tg)+'px';
  {const off=Hv?Math.max(0,(Hv-H)/2):0;svg.style.top=off?off+'px':''}
  const P={};N.forEach(n=>P[n.id]=pos(n));
  let h='',el='';
  if(!nar)for(const[l,c0,r0,c1,r1]of G){const x=c0*cw+4,y=r0*rh+2+(r0?tg:0),w=(c1-c0+1)*cw-8,hh=(r1-r0+1)*rh-4+(r0?0:tg);
   h+=`<rect class="grp" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="6"/><text class="gt" x="${(x+10).toFixed(1)}" y="${(y+14).toFixed(1)}">${esc(l)}</text>`}
  for(const e of E){const a=P[e.f],z=P[e.t],id=`${e.f}-${e.t}`;let d,s0,s1,m,c;
   let at;
   if(e.b){const B=nar?-e.b:e.b,dx=z[0]-a[0],dy=z[1]-a[1],L=Math.hypot(dx,dy);c=[(a[0]+z[0])/2-dy/L*B,(a[1]+z[1])/2+dx/L*B];s0=clip(a,c);s1=clip(z,c);d=`M${pt(s0)} Q${pt(c)} ${pt(s1)}`;at=t=>[(1-t)**2*s0[0]+2*t*(1-t)*c[0]+t*t*s1[0],(1-t)**2*s0[1]+2*t*(1-t)*c[1]+t*t*s1[1]]}
   else{s0=clip(a,z);s1=clip(z,a);d=`M${pt(s0)} L${pt(s1)}`;at=t=>[s0[0]+(s1[0]-s0[0])*t,s0[1]+(s1[1]-s0[1])*t]}
   m=at(.5);const cand=[.5,.38,.62,.28,.72,.18,.82].map(at).map(q=>q.map(v=>+v.toFixed(1)));
   h+=`<path class="eg" data-e="${id}" d="${d}"/>`;
   const mode=(st.fl.find(f=>f.startsWith(id+':'))||':go').split(':')[1];
   if(mode!=='back')h+=head(s1,c||s0,id);if(mode==='both'||mode==='back')h+=head(s0,c||s1,id);
   if(e.l){const ex=s1[0]-s0[0],ey=s1[1]-s0[1],eL=Math.hypot(ex,ey)||1,nrm=[+(-ey/eL).toFixed(3),+(ex/eL).toFixed(3)];
    el+=`<text class="el" x="${m[0].toFixed(1)}" y="${m[1].toFixed(1)}" data-c="${JSON.stringify(cand)}" data-n="${JSON.stringify(nrm)}">${esc(e.l)}</text>`}}
  for(const n of N){const[x,y]=P[n.id],x0=x-nw/2,y0=y-nh/2;
   const tp=nodeTip(n.t,n.kind);h+=`<g class="nd" data-n="${n.id}"${tp?` data-tip="${esc(tp)}"`:''}${n.k?` data-k="${n.k}"`:''}><rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${nw.toFixed(1)}" height="${nh}" rx="4"/>`+
   `<text x="${x.toFixed(1)}" y="${y}">${esc(n.t)}</text><text class="s" x="${x.toFixed(1)}" y="${y+10}"></text>`+
   (n.k?`<g class="kb"><circle cx="${(x0+3).toFixed(1)}" cy="${(y0+3).toFixed(1)}" r="9"/><text x="${(x0+3).toFixed(1)}" y="${(y0+3.5).toFixed(1)}">${n.k}</text></g>`:'')+'</g>'}
  h+=`<g class="dots"></g><g class="els">${el}</g>`;svg.innerHTML=h;
  for(const t of svg.querySelectorAll('g.nd text')){t.style.fontSize='';const w=t.getComputedTextLength(),room=nw-12;if(w>room){const f=parseFloat(getComputedStyle(t).fontSize);t.style.fontSize=Math.max(10,Math.floor(f*room/w*4)/4)+'px'}}
  placeLabels(P);apply()}
 /* an edge label must not sit on a node, another label or its own edge (the moving dots run along it):
    try points along the edge, shifted to either side of it, and only then on the line itself */
 function placeLabels(P){
  const ov=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
  const vb=svg.viewBox.baseVal,boxes=N.map(n=>{const[x,y]=P[n.id];return{x:x-nw/2-2,y:y-nh/2-2,w:nw+4,h:nh+4}}),done=[];
  /* points along every edge: a label on a line would sit in the path of the moving dots */
  const line=[];for(const p of $$('path.eg',svg)){const L=p.getTotalLength(),k=Math.max(2,Math.ceil(L/5));for(let i=0;i<=k;i++){const q=p.getPointAtLength(L*i/k);line.push([q.x,q.y])}}
  const onLine=r=>line.reduce((n,[x,y])=>n+(x>r.x&&x<r.x+r.w&&y>r.y&&y<r.y+r.h?1:0),0);
  for(const t of $$('.els text',svg)){const cs=JSON.parse(t.dataset.c||'[]');if(!cs.length)continue;
   t.setAttribute('x',cs[0][0]);t.setAttribute('y',cs[0][1]);const b0=t.getBBox(),bw=b0.width/2+7,bh=b0.height;let best=null;
   const[nx,ny]=JSON.parse(t.dataset.n||'[0,-1]'),u=ny>0?-1:1,ext=Math.abs(nx)*(b0.width/2+4)+Math.abs(ny)*(bh/2+3);
   const offs=[[nx*u*ext,ny*u*ext],[-nx*u*ext,-ny*u*ext],[nx*u*ext*1.7,ny*u*ext*1.7],[-nx*u*ext*1.7,-ny*u*ext*1.7],[0,-bh*1.5],[0,bh*1.5],[bw,-bh*.8],[-bw,-bh*.8],[bw,bh*.8],[-bw,bh*.8],[0,0]];
   for(const[dx,dy]of offs)for(const q of cs){
    const x=q[0]+dx,y=q[1]+dy,r={x:x-b0.width/2-2,y:y-bh/2-1,w:b0.width+4,h:bh+2};
    let sc=boxes.reduce((s,o)=>s+ov(r,o),0)*2+done.reduce((s,o)=>s+ov(r,o),0)*3;
    if(r.x<0||r.x+r.w>vb.width||r.y<0||r.y+r.h>vb.height)sc+=1e4;sc+=Math.abs(dx)*.01+Math.abs(dy)*.01+onLine(r)*40;
    if(!best||sc<best.sc)best={sc,x,y,r};if(sc<1)break}
   t.setAttribute('x',best.x.toFixed(1));t.setAttribute('y',best.y.toFixed(1));done.push(best.r)}}
 function fit(t,base,room){t.style.fontSize='';let fs=base;while(fs>10.5&&t.getComputedTextLength()>room){fs-=.5;t.style.fontSize=fs+'px'}}
 function apply(){
  if(!W)return;
  for(const g of $$('.nd',svg)){const id=g.dataset.n,n=N.find(x=>x.id===id),y=+g.querySelector('rect').getAttribute('y')+nh/2;
   g.setAttribute('class','nd'+(st.hot.includes(id)?' hot':st.on.includes(id)?' on':st.dim.includes(id)?' dim':''));
   const[t1,t2]=g.querySelectorAll(':scope>text'),s=st.sub[id]??n.s,room=nw-12;t2.textContent=s;
   t1.setAttribute('y',s?y-8:y);t2.setAttribute('y',y+10);fit(t1,14,room);if(s)fit(t2,12.5,room)}
  const fl={};for(const f of st.fl){const[e,m]=f.split(':');fl[e]=m||'go'}
  for(const p of $$('.eg,.ah',svg)){const m=fl[p.dataset.e],b=p.classList.contains('ah')?'ah':'eg';p.setAttribute('class',b+(m==='cut'?' cut':m==='slow'?' sl':m==='off'?' off':m?' fl':''))}
  const g=$('.dots',svg);g.textContent='';dots=[];
  for(const[e,m]of Object.entries(fl)){if(m==='cut'||m==='off')continue;const p=$(`path.eg[data-e="${e}"]`,svg);if(!p)continue;
   const L=p.getTotalLength();if(L<44)continue;/* points along the edge, read once: asking the path in every frame forces a layout per dot */
   const k=p.getAttribute('d').includes('Q')?24:1,pts=[];for(let i=0;i<=k;i++){const q=p.getPointAtLength(L*i/k);pts.push([q.x,q.y])}
   const slow=m==='slow',dirs=m==='both'?[1,-1]:m==='back'?[-1]:[1];
   dirs.forEach((dir,j)=>{for(let i=0;i<2;i++){const c=document.createElementNS(NS,'circle');c.setAttribute('r',slow?4.5:3.2);c.setAttribute('class','dot'+(slow?' sl':''));g.appendChild(c);dots.push({c,pts,dir,o:i/2+j*.25,dur:Math.max(.9,L/(slow?36:120))})}})}
  start()}
 function tick(now){if(!svg.isConnected)return;const t=now/1000;
  for(const q of dots){let f=RM?(q.o+.25)%1:(t/q.dur+q.o)%1;if(q.dir<0)f=1-f;const n=q.pts.length-1,i=Math.min(n-1,Math.floor(f*n)),u=f*n-i,a=q.pts[i],b=q.pts[i+1];q.c.setAttribute('cx',(a[0]+(b[0]-a[0])*u).toFixed(1));q.c.setAttribute('cy',(a[1]+(b[1]-a[1])*u).toFixed(1))}
  if(!RM&&dots.length)raf=requestAnimationFrame(tick)}
 build();
 return{set(s){st={on:[],hot:[],dim:[],fl:[],sub:{},...s};build()}}}

/* stacked bar */
const SH=[100,80,64,50,38,28,20];
function sbar(b){
 let k=0;const it=b.items.map(([l,v,c])=>({l,v,c:c||'',col:c==='hot'?'var(--hot)':c==='hr'?'var(--line)':`color-mix(in srgb,var(--ac) ${SH[k++%SH.length]}%,var(--bg))`}));
 const used=it.filter(x=>x.c!=='hr').reduce((a,x)=>a+x.v,0),tot=it.reduce((a,x)=>a+x.v,0),max=Math.max(tot,b.budget||0);
 return`<div class="sbar"><div class="bt">${it.map(x=>`<i class="sg ${x.c}" style="width:${x.v/max*100}%;--c:${x.col}" title="${esc(x.l)} ${x.v} ${b.u}"></i>`).join('')}${b.budget?`<span class="bl${b.budget/max>.85?' end':''}" style="left:${b.budget/max*100}%"><span>budget ${b.budget} ${b.u}</span></span>`:''}</div>
<div class="lg">${it.map(x=>`<span class="${x.c}" style="--c:${x.col}">${esc(x.l)} ${x.v}</span>`).join('')}<span class="tot${b.budget&&used>b.budget?' over':''}">${b.tl||'Total'} ${used} ${b.u}</span></div></div>`}

/* =====================================================================
   ENGINE: interactive plot (sliders → chart → one line of result)
   spec: {in:[{k,l,min,max,step,v,u,f}|{k,l,opts:[[value,label]],v}], x:{min,max,l,log,t,f}, y:{min,max,l,log,t,f,hide},
          y2:{min,max,l,t,f} (optional right axis; items with ax:2 use it), d:v=>[items], out:v=>html}
   items: area{p} | line{p,l,dash,w} | band{p:[[x,lo,hi]]} | sc{p,r} (scatter) | bar{x,y,w,y0,l} | cell | vx{x,l} | hy{y,l} | dot{x,y,l} | txt{x,y,l,a}
   c: 1–5 (code colour), 'ac', 'hot', 'mut'. Inputs with opts are buttons; the others are sliders. An input with on:[key,value] shows only while the earlier input `key` has that value.
   ===================================================================== */
const col=c=>c==null?'var(--ac)':typeof c==='number'?`var(--k${c})`:c==='hot'?'var(--hot)':c==='mut'?'var(--faint)':'var(--ac)';
const nice=(a,b,n)=>{const raw=(b-a)/n,p=10**Math.floor(Math.log10(raw)),m=raw/p,st=(m<1.5?1:m<3?2:m<7?5:10)*p,o=[];for(let v=Math.ceil(a/st)*st;v<=b+st*1e-9;v+=st)o.push(+v.toPrecision(12));return o};
function Plot(box,spec){
 const ins=spec.in||[],id='p'+(++UID);
 box.innerHTML=(ins.length?`<div class="pin">${ins.map(x=>x.opts?`<div class="ci"><span>${x.l}</span><span class="seg" role="group" aria-label="${esc(x.l)}">${x.opts.map((o,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===x.v}">${o[1]}</button>`).join('')}</span></div>`
  :`<label class="ci"><span>${x.l}</span><input type="range" min="${x.min}" max="${x.max}" step="${x.step||1}" value="${x.v}" aria-label="${esc(x.l)}"><output></output></label>`).join('')}</div>`:'')+
  `<div class="pbox"><svg role="img" aria-label="${esc(spec.alt||'Chart')}"></svg></div><div class="po" aria-live="polite"></div>`;
 const C=$$('.pin>.ci',box),svg=$('svg',box),pb=$('.pbox',box),po=$('.po',box);let V={},W=0,H=0;const sel=ins.map(x=>x.v);
 const read=()=>{V={};ins.forEach((x,i)=>{if(x.on)C[i].hidden=V[x.on[0]]!==x.on[1];if(x.opts){V[x.k]=x.opts[sel[i]][0];$$('button',C[i]).forEach((b,j)=>b.setAttribute('aria-pressed',j===sel[i]))}
  else{const r=+$('input',C[i]).value;V[x.k]=r;$('output',C[i]).textContent=(x.f?x.f(r):nf(r,x.dp||0))+(x.u||'')}})};
 function draw(){
  W=Math.round(pb.clientWidth);H=Math.round(pb.clientHeight)||140;if(!W)return;
  const D=spec.d(V),X=spec.x,Y=spec.y||{},lx=!!X.log,ly=!!Y.log;
  const ys=[],ys2=[];D.forEach(o=>{const a=o.ax===2?ys2:ys;if(o.p)o.p.forEach(q=>{a.push(q[1]);if(q.length>2&&o.k==='band')a.push(q[2])});if(o.y!=null&&o.k!=='vx')a.push(o.y)});
  const Y2=spec.y2,y20=Y2?(Y2.min??0):0,y21=Y2?(Y2.max??Math.max(...ys2.filter(v=>isFinite(v)),1e-9)*1.15):1;
  const y0=Y.min??0,y1=Y.max??Math.max(...ys.filter(v=>isFinite(v)),1e-9)*1.15;
  const ml=Y.hide?6:46,mr=Y2?46:10,mt=16,mb=X.l?31:19,pw=W-ml-mr,ph=H-mt-mb;
  const tx=v=>lx?Math.log10(v):v,ty=v=>ly?Math.log10(Math.max(v,y0)):v;
  const sx=v=>ml+(tx(v)-tx(X.min))/(tx(X.max)-tx(X.min))*pw;
  const sy=v=>mt+(1-Math.max(-3,Math.min(4,(ty(v)-ty(y0))/(ty(y1)-ty(y0)))))*ph;
  const sy2=v=>mt+(1-Math.max(-3,Math.min(4,(v-y20)/(y21-y20))))*ph,SY=o=>o.ax===2?sy2:sy;
  const P=(p,f=sy)=>p.map(q=>`${sx(q[0]).toFixed(1)},${f(q[1]).toFixed(1)}`).join(' ');
  const fx=X.f||(v=>nf(v,2)),fy=Y.f||(v=>nf(v,2));
  let h=`<defs><clipPath id="${id}"><rect x="${ml}" y="${mt-6}" width="${pw}" height="${ph+6}"/></clipPath></defs>`;
  if(!Y.hide){const yt=Y.t||(ly?[...Array(Math.round(Math.log10(y1/y0))+1)].map((_,i)=>y0*10**i):nice(y0,y1,3));
   for(const t of yt){const[v,l]=Array.isArray(t)?t:[t,fy(t)];const y=sy(v);h+=`<line class="gr" x1="${ml}" x2="${W-mr}" y1="${y}" y2="${y}"/><text class="tk" x="${ml-6}" y="${y}" text-anchor="end" dominant-baseline="central">${l}</text>`}
   if(Y.l)h+=`<text class="tk yl" x="0" y="${mt-10}" text-anchor="start">${esc(Y.l)}</text>`}
  if(Y2){const f2=Y2.f||(v=>nf(v,2));for(const t of (Y2.t||nice(y20,y21,3))){const[v,l]=Array.isArray(t)?t:[t,f2(t)];h+=`<text class="tk" x="${W-mr+6}" y="${sy2(v)}" text-anchor="start" dominant-baseline="central">${l}</text>`}
   if(Y2.l)h+=`<text class="tk yl" x="${W}" y="${mt-10}" text-anchor="end">${esc(Y2.l)}</text>`}
  h+=`<line class="ax" x1="${ml}" x2="${W-mr}" y1="${mt+ph}" y2="${mt+ph}"/>`;
  const xt=X.t||(lx?[1,10,100,1000,1e4].filter(v=>v>=X.min&&v<=X.max):nice(X.min,X.max,Math.max(3,Math.min(8,Math.floor(pw/70)))));
  for(const t of xt){const[v,l]=Array.isArray(t)?t:[t,fx(t)];h+=`<text class="tk" x="${sx(v)}" y="${mt+ph+13}" text-anchor="middle">${l}</text>`}
  if(X.l)h+=`<text class="tk" x="${ml+pw/2}" y="${mt+ph+27}" text-anchor="middle">${esc(X.l)}</text>`;
  let g='',lb='',vxi=0;
  for(const o of D){const c=col(o.c),dk=typeof o.c==='number'?` data-k="${o.c}"`:'',S=SY(o);
   if(o.k==='area'){const p=o.p;g+=`<path${dk} d="M${sx(p[0][0])},${S(o.ax===2?y20:y0)} L${P(p,S)} L${sx(p[p.length-1][0])},${S(o.ax===2?y20:y0)}Z" fill="${c}" fill-opacity="${o.op??.16}" stroke="${c}" stroke-width="1.6"/>`}
   else if(o.k==='line'){g+=`<polyline${dk} points="${P(o.p,S)}" fill="none" stroke="${c}" stroke-width="${o.w||2.2}"${o.dash?' stroke-dasharray="5 4"':''} stroke-linejoin="round"/>`;
    if(o.l){const q=o.p[o.p.length-1];lb+=`<text${dk} x="${Math.min(sx(q[0]),W-mr)}" y="${S(q[1])-7}" text-anchor="end" fill="${c}">${o.l}</text>`}}
   else if(o.k==='band'){const p=o.p;g+=`<path${dk} d="M${p.map(q=>`${sx(q[0]).toFixed(1)},${S(q[2]).toFixed(1)}`).join(' L')} L${p.slice().reverse().map(q=>`${sx(q[0]).toFixed(1)},${S(q[1]).toFixed(1)}`).join(' L')}Z" fill="${c}" fill-opacity="${o.op??.15}" stroke="none"/>`}
   else if(o.k==='sc'){g+=o.p.map(q=>`<circle cx="${sx(q[0]).toFixed(1)}" cy="${S(q[1]).toFixed(1)}" r="${o.r||2.5}" fill="${q[2]!=null?col(q[2]):c}" fill-opacity="${o.op??.55}"/>`).join('')}
   else if(o.k==='txt'){lb+=`<text${dk} x="${sx(o.x).toFixed(1)}" y="${S(o.y).toFixed(1)}" text-anchor="${o.a||'middle'}" fill="${o.c==null?'var(--ink)':c}">${o.l}</text>`}
   else if(o.k==='bar'){const xa=sx(o.x-o.w/2),xb=sx(o.x+o.w/2),ya=sy(o.y0??y0),yb=sy(o.y);g+=`<rect${dk} x="${xa.toFixed(1)}" y="${Math.min(ya,yb).toFixed(1)}" width="${Math.max(1,xb-xa-1).toFixed(1)}" height="${Math.abs(ya-yb).toFixed(1)}" fill="${c}" fill-opacity="${o.op??.85}" rx="2"/>`;
    if(o.l)lb+=`<text x="${((xa+xb)/2).toFixed(1)}" y="${(Math.min(ya,yb)-5).toFixed(1)}" text-anchor="middle" fill="var(--ink)">${o.l}</text>`}
   else if(o.k==='vx'){const x=sx(o.x),r=vxi++%2,right=x>W-mr-60;g+=`<line${dk} x1="${x}" x2="${x}" y1="${mt-4}" y2="${mt+ph}" stroke="${c}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    lb+=`<text${dk} x="${right?x-5:x+5}" y="${mt+6+r*15}" text-anchor="${right?'end':'start'}" fill="${c}">${o.l||''}</text>`}
   else if(o.k==='hy'){const y=S(o.y);g+=`<line x1="${ml}" x2="${W-mr}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    lb+=`<text x="${W-mr}" y="${y-6}" text-anchor="end" fill="${c}">${o.l||''}</text>`}
   else if(o.k==='cell'){const xa=sx(o.x-(o.w||1)/2),xb=sx(o.x+(o.w||1)/2),ya=sy(o.y-(o.h||1)/2),yb=sy(o.y+(o.h||1)/2);g+=`<rect${dk} x="${Math.min(xa,xb).toFixed(1)}" y="${Math.min(ya,yb).toFixed(1)}" width="${Math.max(1,Math.abs(xb-xa)-1).toFixed(1)}" height="${Math.max(1,Math.abs(ya-yb)-1).toFixed(1)}" fill="${c}" fill-opacity="${(.06+.84*Math.max(0,Math.min(1,o.v??.5))).toFixed(2)}" rx="2"/>`;
    if(o.l!=null){const cwp=Math.abs(xb-xa),chp=Math.abs(ya-yb),fs=Math.min(12,chp*.7,cwp*.9/(.62*Math.max(1,String(o.l).length)));
     if(fs>=7)lb+=`<text class="cv" x="${((xa+xb)/2).toFixed(1)}" y="${((ya+yb)/2+fs*.35).toFixed(1)}" text-anchor="middle" fill="${(o.v??.5)>.55?'var(--onac)':'var(--ink)'}" style="font-family:ui-monospace,Menlo,monospace;font-size:${fs.toFixed(1)}px">${o.l}</text>`}}
   else if(o.k==='dot'){const x=sx(o.x),y=S(o.y);g+=`<circle${dk} cx="${x}" cy="${y}" r="${o.r||5}" fill="${c}" stroke="var(--bg)" stroke-width="2"/>`;
    if(o.l)lb+=`<text x="${x+(o.la==='l'?-9:9)}" y="${y-8}" text-anchor="${o.la==='l'?'end':'start'}" fill="${c}">${o.l}</text>`}}
  svg.innerHTML=h+`<g clip-path="url(#${id})">${g}</g><g class="pl">${lb}</g>`;declutter()}
 /* drop a tick label that collides with an earlier one; push a line label clear of the ones already placed */
 function declutter(){
  const hit=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
  const kept=[];for(const t of $$('text.tk',svg)){const b=t.getBBox();if(kept.some(o=>hit(b,o)))t.remove();else kept.push(b)}
  const placed=[...kept];for(const t of $$('.pl text:not(.cv)',svg)){let b=t.getBBox(),y0=+t.getAttribute('y'),n=0;
   if(b.x+b.width>W)t.setAttribute('x',+t.getAttribute('x')-(b.x+b.width-W));else if(b.x<0)t.setAttribute('x',+t.getAttribute('x')-b.x);b=t.getBBox();
   while(placed.some(o=>hit(b,o))&&n<6){n++;const dy=(n%2?1:-1)*Math.ceil(n/2)*(b.height+1);t.setAttribute('y',y0+dy);b=t.getBBox()}
   if(placed.some(o=>hit(b,o)))t.setAttribute('y',y0),b=t.getBBox();placed.push(b)}}
 const upd=()=>{read();draw();po.innerHTML=spec.out?spec.out(V):''};
 C.forEach((el,i)=>{const x=ins[i];if(x.opts)$$('button',el).forEach(b=>b.onclick=()=>{sel[i]=+b.dataset.i;upd()});else $('input',el).addEventListener('input',upd)});
 const ro=new ResizeObserver(()=>{if(Math.round(pb.clientWidth)!==W||Math.round(pb.clientHeight)!==H)draw()});ro.observe(pb);ROs.push(ro);
 upd()}

/* python highlighter; lines starting with "N|" belong to code block N (shown with the same number and colour as on the left) */
const KW=new Set('import from as def return for in with if else elif try except lambda not and or is None True False class while break continue pass yield raise'.split(' '));
function hl(src){const re=/(#[^\n]*)|([rbf]?"(?:[^"\\\n]|\\.)*"|[rbf]?'(?:[^'\\\n]|\\.)*')|\b(\d[\d_]*(?:\.\d+)?(?:e-?\d+)?)\b|([A-Za-z_]\w*)/g;
 let o='',last=0,m;while((m=re.exec(src))){o+=esc(src.slice(last,m.index));last=re.lastIndex;
  o+=m[1]?`<span class="hc">${esc(m[1])}</span>`:m[2]?`<span class="hs">${esc(m[2])}</span>`:m[3]?`<span class="hn">${m[3]}</span>`:KW.has(m[4])?`<span class="hk">${m[4]}</span>`:m[4]}
 return o+esc(src.slice(last))}
const plain=src=>src.replace(/^\d\|/gm,'');
function codeHTML(src){let prev=0;return src.split('\n').map(l=>{const m=l.match(/^(\d)\|/),k=m?+m[1]:0,t=m?l.slice(2):l,b=k&&k!==prev?K(k):'';prev=k;
 return`<span class="ln"${k?` data-k="${k}"`:''}>${b}${hl(t)||' '}</span>`}).join('')}
const codeBlock=c=>`<section class="code ck"><button class="cp" type="button" aria-label="Copy the code">Copy</button><pre><code>${codeHTML(c.src)}</code></pre></section>`;
function bindCopy(src){const b=$('.cp',main);if(!b)return;src=plain(src);b.onclick=()=>{const done=()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1500)};
 if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(src).then(done,fb);else fb();
 function fb(){const t=document.createElement('textarea');t.value=src;document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}catch(e){}t.remove()}}}

/* =====================================================================
   SCENES: animations for ideas that happen over time (played by Anim in engine.js)
   Each scene runs two ways of doing the same work on one clock, so the difference is what you watch.
   spec: {alt, end, dur (seconds), u:t=>clock text, in:[{k,l,opts,v}], h:(W)=>height, min, bg:(W,H,V,phase)=>svg, phase:t=>any, draw:(t,W,H,V)=>svg, out:V=>html}
   ===================================================================== */
const SCN=(()=>{
 const cl=x=>Math.max(0,Math.min(1,x)),out3=x=>1-(1-cl(x))**3,io=x=>{x=cl(x);return x*x*(3-2*x)},f=v=>(+v).toFixed(1);
 const rect=(x,y,w,h,fill,op=1,ex='')=>w<=0?'':`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${Math.min(3,h/3).toFixed(1)}" fill="${fill}" fill-opacity="${op}"${ex}/>`;
 const text=(x,y,s,o={})=>`<text class="at${o.b?' b':''}${o.h?' halo':''}" x="${f(x)}" y="${f(y)}"${o.a?` text-anchor="${o.a}"`:''}${o.c?` style="fill:${o.c}"`:''}>${s}</text>`;
 const line=(x1,y1,x2,y2,c,ex='')=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${c}"${ex}/>`;
 /* panel title, with the number of its code block */
 const title=(x,y,s,k)=>(k?`<g class="bdg" data-k="${k}"><circle cx="${x+9}" cy="${y}" r="9"/><text x="${x+9}" y="${y+.5}">${k}</text></g>`:'')+text(x+(k?24:0),y,s,{b:1});

 /* 12.2: the same 8 requests on static and continuous batching; the schedule comes from C12G */
 const batch={alt:'Two timelines of the same batch slots on one clock. Static batching leaves short requests’ slots idle until the longest one ends; continuous batching refills a slot at the next decode step',
  in:[{k:'S',l:'Batch slots',opts:[[2,'2'],[4,'4'],[8,'8']],v:1}],
  end:V=>C12G(0,V.S).T,rate:1.7,u:t=>`step ${Math.floor(t+1e-6)}`,h:()=>332,min:216,
  draw(t,W,H,V){
   const S=V.S,T=C12G(0,S).T,X=44,QW=78,U=(W-X-QW)/T,PH=(H-14)/2,rh=Math.min(32,(PH-26)/S),qh=Math.min(24,(PH-26)/Math.max(4,8-S)),ch=rh-3,cw=U-2,QX=W-QW+12,lab=rh>=14,one=U>=20;let h='';
   [['Static batching',2,0],['Continuous batching',3,1]].forEach(([name,k,m],pi)=>{
    const G=C12G(m,S),top=pi*(PH+14),y0=top+24,now=Math.min(t,G.T),col=`var(--k${k})`,fr=Array(S).fill(0);
    let busy=0,done=0;G.L.forEach((l,i)=>{busy+=cl((now-G.st[i])/l)*l;if(now>=G.en[i]-1e-6)done++});
    h+=title(0,top+9,name,k)+text(X+T*U-2,top+9,[W>=420&&`${done} of 8 done`,now>.5&&`${Math.round(100*busy/(now*S))}% busy`].filter(Boolean).join(' · '),{a:'end'});
    for(let s=0;s<S;s++){h+=rect(X,y0+s*rh,T*U-2,ch,'var(--soft2)');if(rh>=14||s%2===0)h+=text(0,y0+s*rh+ch/2,`slot ${s+1}`)}
    let ahead=0,fly='',idle=null;
    G.L.forEach((l,i)=>{const st=G.st[i],slot=m?fr.indexOf(Math.min(...fr)):i%S,y=y0+slot*rh;fr[slot]=G.hold[i];
     for(let c=0;c<G.hold[i]-st;c++){const g=out3((t-st-c)*1.25);if(!g)break;h+=rect(X+(st+c)*U,y,cw*g,ch,c<l?col:'var(--hot)',c<l?1:.2)}
     const w=Math.min(G.hold[i],t)-G.en[i];if(w>=2.9&&(!idle||G.hold[i]-G.en[i]>idle.n&&st===idle.st))idle={n:G.hold[i]-G.en[i],st,x:X+(G.en[i]+G.hold[i])/2*U,y:y+ch/2};
     if(lab&&t>st+(one?.25:1.3))h+=text(X+st*U+(one?cw/2:U-1),y+ch/2,`R${i+1}`,{a:'middle',b:1,c:'var(--onac)'});
     if(st>0){const q=io((t-st+.75)/.95);if(q<1){const x=QX+(X+st*U-QX)*q,yy=y0+ahead*qh,hh=qh-3+(ch-qh+3)*q,y1=yy+(y-yy)*q,ww=26+(cw-26)*q;
       fly+=rect(x,y1,ww,hh,'var(--bg)',1,` stroke="${col}"`)+(qh>=15?text(x+ww/2,y1+hh/2,`R${i+1}`,{a:'middle',c:'var(--ink)'}):'')}ahead+=1-q}});
    if(idle)h+=text(idle.x,idle.y,'idle',{a:'middle',b:1,c:'var(--hot)'});
    if(G.st.some(s=>s>0)&&(t<Math.max(...G.st)))h+=title(QX,top+9,'Queue',pi?0:1);
    h+=fly;
    if(t>=G.T-1e-6){const x=X+G.T*U-1;h+=line(x,y0-4,x,y0+S*rh,col,' stroke-width="2"')+text(x+7,y0+ch/2,`${G.T} steps`,{b:1,c:col})}});
   return h}};

 /* 1.5: one request, ten shard calls; the last shard pauses. Right: a replica is asked after 15 ms */
 const SH=[8,10,9,8,9,10,8,9,10,120],HEDGE=15,REPL=9;
 const fan={alt:'One request to ten shards on a clock in milliseconds. Nine shards answer within 10 ms and shard 10 takes 120 ms. Waiting for all ten takes 120 ms; asking a replica after 15 ms gives the answer at 24 ms',
  end:()=>120,rate:26,u:t=>`${Math.round(t)} ms`,h:W=>W<420?372:182,min:138,
  draw(t,W,H){
   const two=W>=420,pw=two?(W-28)/2:W,ph=two?H:(H-14)/2;let h='';
   [['Wait for all 10',1,0],['Hedge after 15 ms',0,1]].forEach(([name,k,hd],pi)=>{
    const ox=two?pi*(pw+28):0,oy=two?0:pi*(ph+14),X=ox+50,U=(pw-52)/125,y0=oy+24,lh=(ph-24-18)/11.6,end=hd?HEDGE+REPL:120,b=Math.max(4,lh-4),mid=i=>y0+lh*1.6+i*lh+b/2;
    h+=title(ox,oy+9,name,k)+(t>=end?text(ox+pw,oy+9,`answer at ${end} ms`,{a:'end',b:1,c:hd?'var(--ok)':'var(--hot)'}):text(ox+pw,oy+9,`${SH.filter(m=>m<=t).length} of 10 in`,{a:'end'}));
    /* what the user waits for */
    h+=text(X-6,y0+lh*.6,'request',{a:'end',b:1})+rect(X,y0,125*U,lh*1.2,'var(--soft2)')+rect(X,y0,Math.min(t,end)*U,lh*1.2,t>=end?(hd?'var(--ok)':'var(--hot)'):'var(--faint)',.85);
    SH.forEach((ms,i)=>{const y=mid(i)-b/2,slow=ms>50;if(i===0||i===9||lh>=11.5)h+=text(X-6,mid(i),i===0?'shard 1':i+1,{a:'end'});
     h+=rect(X,y,125*U,b,'var(--soft2)',.6);
     if(slow&&hd){const cut=Math.min(t,end);h+=rect(X,y,cut*U,b,'var(--hot)',t>=end?.35:.85);if(t>HEDGE)h+=rect(X+HEDGE*U,y+lh,(Math.min(t,end)-HEDGE)*U,b,'var(--ok)')}
     else h+=rect(X,y,Math.min(t,ms)*U,b,slow?'var(--hot)':'var(--ac)',slow?.85:1)});
    if(hd&&t>HEDGE)h+=text(X+(end+4)*U,mid(9)+Math.max(lh,14),t>=end?'answers in 9 ms':'asked',{c:'var(--ok)',b:1})+text(X-6,mid(9)+Math.max(lh,14),'replica',{a:'end'});
    if(t<end)h+=line(X+t*U,y0-2,X+t*U,mid(9)+b/2+2,'var(--faint)',' stroke-dasharray="3 3"')
   });
   return h}};

 /* 8.3: 240 points on a plane, searched for real: k-means lists for IVF, a two-layer neighbour graph for HNSW. The clock counts distance computations */
 let AW=null;const world=()=>{if(AW)return AW;
  const r=rnd(21),N=240,A=1.6,P=[],d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),C0=[...Array(14)].map(()=>[A*(.08+.84*r()),.08+.84*r()]);
  while(P.length<N){const c=C0[r()*14|0],u=r()<.35,p=u?[A*r(),r()]:[c[0]+.085*gauss(r),c[1]+.085*gauss(r)];if(p[0]>.015&&p[0]<A-.015&&p[1]>.02&&p[1]<.98&&P.every(q=>d(p,q)>.016))P.push(p)}
  const q=[.8,.47],K=16,TOP=5,byQ=ids=>[...ids].sort((a,b)=>d(P[a],q)-d(P[b],q)),truth=byQ(P.keys()).slice(0,TOP);
  /* IVF */
  let cen=P.filter((_,i)=>i%15===0).slice(0,K),lab;for(let s=0;s<25;s++){lab=P.map(p=>cen.reduce((b,c,j)=>d(p,c)<d(p,cen[b])?j:b,0));cen=cen.map((c,j)=>{const m=P.filter((_,i)=>lab[i]===j);return m.length?[m.reduce((a,p)=>a+p[0],0)/m.length,m.reduce((a,p)=>a+p[1],0)/m.length]:c})}
  const cell=cen.map((c,j)=>{let g=[[0,0],[A,0],[A,1],[0,1]];cen.forEach((e,k)=>{if(k===j)return;const s=p=>d(p,c)**2-d(p,e)**2,n=[];g.forEach((p,i)=>{const z=g[(i+1)%g.length],a=s(p),b=s(z);if(a<=0)n.push(p);if(a*b<0){const w=a/(a-b);n.push([p[0]+(z[0]-p[0])*w,p[1]+(z[1]-p[1])*w])}});g=n});return g});
  const probe=cen.map((c,j)=>j).sort((a,b)=>d(cen[a],q)-d(cen[b],q)).slice(0,3),scan=probe.flatMap(j=>P.map((_,i)=>i).filter(i=>lab[i]===j)),ivf={n:K+scan.length,top:byQ(scan).slice(0,TOP)};
  /* HNSW: links chosen by the paper's rule (skip a neighbour that is closer to one already linked) */
  const graph=(ids,M)=>{const G=new Map(ids.map(i=>[i,new Set()]));for(const i of ids){const o=ids.filter(x=>x!==i).sort((a,b)=>d(P[a],P[i])-d(P[b],P[i])),k=[];for(const c of o){if(k.length>=M)break;if(k.every(x=>d(P[c],P[x])>d(P[c],P[i])))k.push(c)}k.forEach(x=>{G.get(i).add(x);G.get(x).add(i)})}return G};
  const up=P.map((_,i)=>i).filter(()=>r()<.1),G1=graph(up,4),G0=graph(P.map((_,i)=>i),6),ev=[];
  /* ev: one entry per distance computation: [point, from, layer] */
  let c=up.reduce((a,b)=>d(P[b],[0,1])<d(P[a],[0,1])?b:a),path=[[c,1,1]];ev.push([c,-1,1]);
  const seen=new Set([c]);for(;;){let b=c;for(const x of G1.get(c)){if(seen.has(x))continue;seen.add(x);ev.push([x,c,1]);if(d(P[x],q)<d(P[b],q))b=x}if(b===c)break;c=b;path.push([c,ev.length,1])}
  const n1=ev.length,vis=new Set([c]);let cand=[c],W=[c];const EF=8;
  while(cand.length){cand=byQ(cand);const x=cand.shift();if(W.length>=EF&&d(P[x],q)>d(P[W[W.length-1]],q))break;path.push([x,ev.length,0]);for(const y of G0.get(x)){if(vis.has(y))continue;vis.add(y);ev.push([y,x,0]);if(W.length<EF||d(P[y],q)<d(P[W[W.length-1]],q)){cand.push(y);W=byQ([...W,y]).slice(0,EF)}}}
  const links=G=>{const o=[];for(const[a,s]of G)for(const b of s)if(a<b)o.push([a,b]);return o};
  return AW={N,A,P,q,cen,cell,probe,scan,lab,truth,ivf,up,L1:links(G1),L0:links(G0),ev,n1,path,hnsw:{n:ev.length,top:W.slice(0,TOP)}}};
 const geo=(W,H)=>{const w=world(),two=W>=300,gap=20,pw=two?(W-gap)/2:W,mh=H-24-38,s=Math.min(pw/w.A,mh);return{s,pan:[0,1].map(i=>{const ox=i*(pw+gap);return{ox,pw,x:p=>ox+p[0]*s,y:p=>24+p[1]*s,b:24+s}})}};
 const ann={alt:'The same query on 240 points. IVF compares it with 16 centroids, then scans the three nearest lists. HNSW takes long jumps in a sparse upper layer, then walks from neighbour to neighbour in layer 0',world,
  end:()=>Math.max(world().ivf.n,world().hnsw.n)+6,rate:9,u:t=>`${Math.min(Math.floor(t),Math.max(world().ivf.n,world().hnsw.n))} distances`,h:W=>Math.min(250,(W-20)/2/1.6+62),min:186,
  phase:t=>t<world().n1?1:0,
  bg(W,H,V,layer){const w=world(),{s,pan:[a,b]}=geo(W,H);let h='';const dot=(g,i,r,c,o)=>`<circle cx="${f(g.x(w.P[i]))}" cy="${f(g.y(w.P[i]))}" r="${r}" fill="${c}" fill-opacity="${o}"/>`;
   w.cell.forEach(c=>{h+=`<polygon points="${c.map(p=>f(a.x(p))+','+f(a.y(p))).join(' ')}" fill="none" stroke="var(--rule)" stroke-width="1"/>`});
   h+=`<rect x="${f(b.ox)}" y="24" width="${f(w.A*s)}" height="${f(s)}" fill="none" stroke="var(--rule)"/>`;
   for(const[i,j]of layer?w.L1:w.L0)h+=line(b.x(w.P[i]),b.y(w.P[i]),b.x(w.P[j]),b.y(w.P[j]),'var(--rule)',` stroke-width="${layer?1.2:.8}"`);
   const U=new Set(w.up);w.P.forEach((_,i)=>{h+=dot(a,i,1.9,'var(--faint)',.75)+(layer?dot(b,i,U.has(i)?3:1.6,U.has(i)?'var(--mut)':'var(--faint)',U.has(i)?1:.3):dot(b,i,1.9,'var(--faint)',.75))});return h},
  draw(t,W,H){const w=world(),{pan:[a,b]}=geo(W,H),K=w.cen.length,k2='var(--k2)',k4='var(--k4)';let h='';
   const pt=(g,p,r,c,ex='')=>`<circle cx="${f(g.x(p))}" cy="${f(g.y(p))}" r="${f(r)}" fill="${c}"${ex}/>`,star=(g)=>pt(g,w.q,5.5,'var(--hot)',' stroke="var(--bg)" stroke-width="2"');
   const ring=(g,ids,e)=>ids.map((i,j)=>{const z=out3((t-e-j*.6)/2);return z?pt(g,w.P[i],2.6+3.4*z,'none',` stroke="var(--ok)" stroke-width="2"`):''}).join('');
   /* IVF */
   const nI=w.ivf.n,si=Math.max(0,t-K);w.probe.forEach((j,o)=>{const z=out3((t-K+1-o*.5)/2);if(z)h+=`<polygon points="${w.cell[j].map(p=>f(a.x(p))+','+f(a.y(p))).join(' ')}" fill="${k2}" fill-opacity="${(.16*z).toFixed(2)}" stroke="${k2}" stroke-width="1.4"/>`});
   w.cen.forEach((c,j)=>{const on=t>j,x=a.x(c),y=a.y(c),near=w.probe.includes(j)&&t>=K;if(on&&t<j+3)h+=line(a.x(w.q),a.y(w.q),x,y,k2,` stroke-opacity="${(1-(t-j)/3).toFixed(2)}"`);h+=`<rect x="${f(x-3.4)}" y="${f(y-3.4)}" width="6.8" height="6.8" fill="${on?k2:'var(--bg)'}" stroke="${k2}" stroke-width="1.3" fill-opacity="${t>=K&&!near?.25:1}" stroke-opacity="${t>=K&&!near?.4:1}"/>`});
   w.scan.slice(0,Math.floor(si)).forEach(i=>{h+=pt(a,w.P[i],2.6,k2)});h+=ring(a,w.ivf.top,nI)+star(a);
   /* HNSW */
   const nH=w.hnsw.n,e=Math.min(nH,Math.floor(t+1e-6)),low=t>=w.n1;
   w.ev.slice(0,e).forEach(([i,fr,L],n)=>{if(low&&L)return;if(fr>=0)h+=line(b.x(w.P[fr]),b.y(w.P[fr]),b.x(w.P[i]),b.y(w.P[i]),k4,` stroke-width="1.3" stroke-opacity=".45"`);h+=pt(b,w.P[i],L?3.4:2.6,k4)});
   const go=w.path.filter(p=>p[1]<=t),jump=go.filter(p=>p[2]);
   if(jump.length>1)h+=`<polyline points="${jump.map(p=>f(b.x(w.P[p[0]]))+','+f(b.y(w.P[p[0]]))).join(' ')}" fill="none" stroke="${k4}" stroke-width="2.4" stroke-opacity="${low?.45:1}" stroke-linejoin="round"/>`;
   if(go.length&&t<nH)h+=pt(b,w.P[go[go.length-1][0]],6,'none',` stroke="${k4}" stroke-width="2"`);
   h+=ring(b,w.hnsw.top,nH)+star(b);
   const small=a.pw<250,leg=(g,items)=>{let x=g.ox;return items.map(([m,s,wd])=>{const o=m(x+5,g.b+29)+text(x+14,g.b+29,s);x+=wd;return o}).join('')};
   const sq=(x,y)=>`<rect x="${f(x-3.4)}" y="${f(y-3.4)}" width="6.8" height="6.8" fill="${k2}"/>`,dt=c=>(x,y)=>`<circle cx="${f(x)}" cy="${f(y)}" r="3.4" fill="${c}"/>`,rg=(x,y)=>`<circle cx="${f(x)}" cy="${f(y)}" r="4.6" fill="none" stroke="var(--ok)" stroke-width="2"/>`;
   const jl=(x,y)=>line(x-5,y,x+6,y,k4,' stroke-width="2.6" stroke-opacity=".5"');
   h+=leg(a,small?[[dt(k2),'compared',82],[rg,'top 5',0]]:[[sq,'list centre',86],[dt(k2),'compared',84],[rg,'top 5',0]])+leg(b,[[dt(k4),'compared',small?80:84],[rg,'top 5',small?56:62],...(W<440?[]:[[jl,'top layer',0]])]);
   const key=g=>small?'':`<circle cx="${f(g.ox+w.A*geo(W,H).s-39)}" cy="${f(g.b+12)}" r="4" fill="var(--hot)"/>`+text(g.ox+w.A*geo(W,H).s,g.b+12,'query',{a:'end'}),cap=(g,s,c)=>text(g.ox,g.b+12,s,{c}),num=(g,n)=>text(g.ox+w.A*geo(W,H).s,9,`${Math.min(n,Math.floor(t))}`+(t>=n?(W<440?' of 240':' distances, not 240'):''),{a:'end',b:t>=n,c:t>=n?'var(--ok)':''});
   h+=title(a.ox,9,'IVF',2)+num(a,nI)+cap(a,t<K?'compare with 16 centroids':t<nI||small?'scan the 3 nearest lists':'scan the 3 nearest lists → top 5')+key(a)+title(b.ox,9,'HNSW',0)+num(b,nH)+cap(b,!low?'top layer: long jumps':t<nH?'bottom layer: short steps':small?'long jumps, short steps':'long jumps, then short steps → top 5')+key(b);
   return h}};
 /* 1.1: one search with every part opened up. The ranker's table fills column by column; each column stands above the part it comes from, and that part above the job that prepares it.
    The clock is in seconds; MS maps it to the times of the budget in 1.2. Rows: name, orders in 7 days, rating, average price, score (computed here from the three features) */
 const RQ=[['Slice House',18,4.1,8],['Casa Roma',42,4.7,14],['Pasta Bar',9,4.4,15],['Napoli Grill',35,4.3,12],['Stone Oven',27,4.8,22]].map(r=>[...r,1/(1+Math.exp(-(.04*r[1]+1.2*(r[2]-4)-.05*r[3])))]);
 const RK=RQ.map((r,i)=>RQ.filter(o=>o[4]>r[4]).length),MS=[[0,0],[1.4,20],[3.4,50],[5.6,90],[7.8,150],[9,160],[10,170]],JOBS=[11,12.3,13.6];
 const RD=(()=>{const r=rnd(7),pts=[];while(pts.length<64){const p=[.03+.94*r(),.05+.9*r()];if(pts.every(q=>Math.hypot((p[0]-q[0])*2.2,p[1]-q[1])>.14))pts.push(p)}return{pts,cell:[...Array(9)].map(()=>[r(),r(),r()]),w:[[.9,.35,.6,.2,.75],[.5,.8,.3,.65,.95]],hit:[1,2,4,6,7]}})();
 const rqGeo=(W,H)=>{const wide=W>=440,low=H<370,L=wide?Math.min(150,Math.max(100,W*.205)):0,x0=L?L+16:0,R=W-x0-1,top=wide?0:50,cs=wide?[.33,.38,.29]:[.33,.42,.25],JH=low?34:40,GAP=low?24:30,
   free=H-top-JH-2*GAP-(wide?0:16),PH=Math.max(low?84:92,free*.38),TH=free-PH,rh=(TH-68)/5;let x=x0;const col=cs.map(c=>{const o={x,w:R*c-(8/3)*2};x+=R*c+(8/3);return o});
   const tb=top+TH,pt=tb+GAP,jt=pt+PH+GAP,f3=[0,1,2].map(i=>col[1].x+col[1].w*(i+.5)/3);
   return{wide,GAP,L,x0,R,top,TH,tb,pt,PH,jt,JH,col,f3,rh,ry:i=>top+48+(i+.5)*rh,size:s=>`<g style="--ats:${W>=560?13:12}px">${s}</g>`}};
 const fade=(o,s)=>o<=0?'':o>=1?s:`<g opacity="${o.toFixed(2)}">${s}</g>`;
 const req={alt:'One search for pizza. The vector index finds similar restaurants, which become the rows of the ranker’s table, in 30 ms. The feature store fills the feature columns in 40 ms. The model server adds a score per row in 60 ms. The ranker sorts the rows and the app gets the list after 170 ms. Offline, scheduled jobs add restaurants to the index, rewrite a feature column and train a new model',
  end:()=>15,poster:10.9,rate:1,steps:[0,1.4,3.4,5.6,7.8,9,...JOBS],h:W=>W>=440?392:486,min:316,
  u:t=>{if(t>=JOBS[0])return'offline · '+(t<JOBS[1]?'index job':t<JOBS[2]?'feature job':'training job');const i=Math.max(1,MS.findIndex(m=>m[0]>=t)),[a,p]=MS[i-1],[b,q]=MS[i]||MS[i-1];return`${Math.round(t>=10?170:p+(q-p)*(t-a)/(b-a))} ms · ${['send the query','find candidates','read features','score','sort','return the list','done'][t>=10?6:i-1]}`},
  phase:()=>0,
  bg(W,H){const g=rqGeo(W,H),{col,pt,PH,jt,JH}=g;let h='';const tip=(s,k,more='')=>`<g data-tip="${esc(nodeTip(s,k)+more)}">`;
   if(g.wide)h+=tip('App','user')+`<rect x="1" y="1" width="${f(g.L-2)}" height="${f(g.TH-2)}" rx="12" fill="var(--node)" stroke="var(--edge)" stroke-width="1.3"/>`+text(14,17,'App',{b:1})+'</g>';
   h+=tip('Ranker','svc')+`<rect x="${f(g.x0+.5)}" y="${f(g.top+.5)}" width="${f(g.R-1)}" height="${f(g.TH-1)}" rx="6" fill="var(--node)" stroke="var(--edge)" stroke-width="1.3"/>`+text(g.x0+12,g.top+15,'Ranker',{b:1})+text(g.x0+64,g.top+15,'service · works on this request only')+'</g>';
   h+=line(g.x0+1,g.top+48,g.x0+g.R-1,g.top+48,'var(--line)')+text(col[0].x+12,g.top+37,'candidate')+[col[1].w<150?'orders':'orders 7 d','rating','price'].map((s,i)=>text(g.f3[i],g.top+37,s,{a:'middle'})).join('')+text(g.x0+12,g.tb-10,'5 of 500 candidates, 3 of 50 features shown');
   [['Vector index','store: vectors','db',1,'Index job','new restaurants',' The dots are restaurants. Close together means similar, not nearby in the city.'],['Feature store','store: numbers','db',2,'Feature job','counts orders',' One row per restaurant, computed before the request.'],['Model server','model: weights','model',3,'Training job','fits new weights','']].forEach(([n,s,kd,k,j,js,more],i)=>{const{x,w}=col[i];
    h+=tip(n,kd,more)+rect(x,pt,w,PH,'var(--node)',1,` stroke="var(--k${k})" stroke-width="1.3"`)+title(x+8,pt+15,w<115&&i===2?'Model':n,k)+text(x+10,pt+32,i===2&&w<95?'weights':s)+'</g>';
    h+=tip(j,'fn')+`<rect x="${f(x)}" y="${f(jt)}" width="${f(w)}" height="${JH}" rx="3" fill="var(--soft)" stroke="var(--rule)" stroke-dasharray="4 3"/>`+text(x+10,jt+JH*.32,j,{b:1})+text(x+10,jt+JH*.71,i===2&&w<112?'new weights':js)+'</g>'});
   const ly=pt+PH+g.GAP/2;h+=line(0,ly,g.wide?g.L:W,ly,'var(--rule)',' stroke-dasharray="4 4"');
   if(g.wide)h+=text(0,ly-28,'Online',{b:1})+text(0,ly-12,'the user waits')+text(0,ly+14,'Offline',{b:1})+text(0,ly+30,'nobody waits');else h+=text(0,jt+JH+10,'Below the dashed line: offline, nobody waits');
   return g.size(h)},
  draw(t,W,H){const g=rqGeo(W,H),{col,pt,PH,jt,f3,rh}=g,z=(a,d)=>io((t-a)/d);let h='';
   const kc=k=>`var(--k${k})`,sorted=z(7.9,1),yr=i=>g.ry(i+(RK[i]-i)*sorted),dip=(i,s)=>fade(RK[i]>i?1-.85*Math.sin(Math.PI*sorted):1,s),dy=pt+42,dh=PH-50;
   const head=(x,y,d,c)=>`<path d="M${f(x-4.5)} ${f(y)}l4.5 ${7*d}l4.5 ${-7*d}z" fill="${c}"/>`;
   /* a call goes down and its answer comes up; a job only writes */
   [[1.5,3.4,'first, ≤ 30 ms',1],[3.5,5.6,'then ≤ 40 ms',2],[5.7,7.8,'then ≤ 60 ms',3]].forEach(([a,b,s,k],i)=>{const{x,w}=col[i],live=t>=a&&t<b,x1=x+16;
    h+=fade(z(a,.4),rect(x,g.top+49,w,g.TH-49-20,kc(k),.09)+line(x1,pt-8,x1,g.tb+8,kc(k),' stroke-width="1.6"')+head(x1,g.tb+9,-1,kc(k))+head(x1,pt-9,1,kc(k))+text(x+27,g.tb+g.GAP/2,W<440?s.replace(/^(first|then), ?|^then /,''):s,{b:live,c:live?kc(k):''}));
    if(live)h+=rect(x,pt,w,PH,'none',1,` stroke="${kc(k)}" stroke-width="2.6"`);
    const jy=pt+PH,j=JOBS[i],on=t>=j&&t<j+1.2,c=on?kc(4):'var(--edge)',lab=['every day','every hour','every day'][i];
    h+=line(x1,jt-2,x1,jy+9,c,` stroke-width="1.4" stroke-dasharray="4 3"`)+head(x1,jy+11,-1,c);
    if(!g.wide)h+=rect(x1+7,jy+g.GAP/2-7,lab.length*6+4,14,'var(--bg)');h+=text(x+27,jy+g.GAP/2,lab,{b:on,c:on?kc(4):''});
    if(on)h+=rect(x,jt,w,g.JH,kc(4),.1,` stroke="${kc(4)}" stroke-width="2"`)});
   /* 1 vector index: the query (a cross) and a circle that grows to the 5 nearest */
   {const{x,w}=col[0],px=p=>x+8+p[0]*(w-16),py=p=>dy+p[1]*dh,Q=[.47,.5],D=RD.pts.map(p=>Math.hypot(px(p)-px(Q),py(p)-py(Q))),near=[...D.keys()].sort((a,b)=>D[a]-D[b]),rr=(D[near[4]]+D[near[5]])/2*z(1.5,.8),fresh=[3,17,29,41,52].filter(i=>!near.slice(0,5).includes(i)).slice(0,3);
    RD.pts.forEach((p,i)=>{const hit=near.indexOf(i)<5&&D[i]<rr,nw=fresh.includes(i),s=nw?out3((t-JOBS[0]-.4)/.6):1;if(!s)return;h+=`<circle cx="${f(px(p))}" cy="${f(py(p))}" r="${f(hit?3.4:nw?1.8+2.2*s:1.9)}" fill="${hit?kc(1):nw?kc(4):'var(--faint)'}" fill-opacity="${hit||nw?1:.65}"/>`});
    if(t>1.1)h+=(rr?`<circle cx="${f(px(Q))}" cy="${f(py(Q))}" r="${f(rr)}" fill="${kc(1)}" fill-opacity=".1" stroke="${kc(1)}" stroke-width="1.3"/>`:'')+`<path d="M${f(px(Q)-4)} ${f(py(Q))}h8M${f(px(Q))} ${f(py(Q)-4)}v8" stroke="var(--head)" stroke-width="2"/>`;
    RQ.forEach((r,i)=>{h+=fade(z(2.4+i*.12,.4),dip(i,text(x+12,yr(i),r[0],{b:1})))})}
   /* 2 feature store: one stored row per restaurant; five rows are read into the table, column by column */
   {const{w}=col[1],n=RD.cell.length,ch=dh/n,cw=w/3-8,job=(t-JOBS[1])/1.1;
    RD.cell.forEach((c,r)=>c.forEach((v,j)=>{const hit=RD.hit.indexOf(r),on=hit>=0&&t>3.6+hit*.1,sw=j===0&&job>0&&job>r/n,now=sw&&job<(r+2)/n,u=sw?(v*7.3)%1:v;
     h+=rect(f3[j]-cw/2,dy+r*ch,cw,ch-2,now?kc(4):on?kc(2):sw?kc(4):'var(--faint)',on||now?.9:sw?.3+.45*u:.14+.34*u)}));
    [1,2,3].forEach((c,j)=>{h+=fade(z(4.2+j*.4,.4),RQ.map((r,i)=>dip(i,text(f3[j],yr(i),['',r[1],r[2].toFixed(1),'€'+r[3]][c],{a:'middle',c:'var(--ink)'}))).join(''))})}
   /* 3 model: one weight per input; the training job swaps the weights */
   {const{x,w}=col[2],m=z(JOBS[2]+.2,.9),ix=x+16,ox=x+w-(w>=100?40:26),oy=dy+dh/2,run=t>=5.8&&t<7.8,beat=run?(t-5.8)/.4%1:0;
    RD.w[0].forEach((a,i)=>{const v=a+(RD.w[1][i]-a)*m,y=dy+dh*(i+.5)/5,c=m>0&&m<1?kc(4):kc(3);h+=line(ix,y,ox,oy,c,` stroke-width="${f(.8+3*v)}" stroke-opacity="${(.3+.5*v).toFixed(2)}"`)+`<circle cx="${f(ix)}" cy="${f(y)}" r="3.4" fill="${kc(3)}"/>`+(run?`<circle cx="${f(ix+(ox-ix)*beat)}" cy="${f(y+(oy-y)*beat)}" r="2.4" fill="${kc(3)}"/>`:'')});
    h+=`<circle cx="${f(ox)}" cy="${f(oy)}" r="8" fill="var(--node)" stroke="${kc(3)}" stroke-width="2"/>`+text(w>=100?ox+13:ox,w>=100?oy:dy+6,m>.5?'v8':'v7',{a:w>=100?'':'middle',b:1,c:kc(m>.5?4:3)});
    h+=text(x+10,g.top+37,sorted>.5?'score ↓':'score');
    RQ.forEach((r,i)=>{const s=out3((t-6-i*.34)/.5),y=yr(i);if(s)h+=dip(i,rect(x+10,y-rh*.28,Math.max(8,w-52)*r[4]*s,rh*.56,kc(3),.85)+(s>.9?text(x+w-6,y,r[4].toFixed(2),{a:'end',b:1,c:'var(--ink)'}):''))})}
   /* the app: query out, sorted list back */
   {const word='pizza'.slice(0,Math.round(5*z(0,.7))),pos=RQ.map((r,i)=>i).sort((a,b)=>RK[a]-RK[b]),back=z(9.1,.6),lens=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="var(--mut)" stroke-width="1.5"/>`+line(x+3,y+3,x+6.5,y+6.5,'var(--mut)',' stroke-width="1.5"');
    const tri=(y,d,c)=>`<path d="M${f(g.L+8+4*d)} ${f(y)}l${-8*d} -5v10z" fill="${c}"/>`,done=text(g.wide?14:W-10,g.wide?g.TH-14:13,'after 170 ms',{a:g.wide?'':'end',b:1,c:'var(--ok)'});
    if(g.wide){const lh=Math.min(26,(g.TH-94)/4);h+=rect(8,30,g.L-16,24,'var(--soft2)')+lens(18,41)+text(31,42,word,{c:'var(--ink)'})+fade(z(.8,.3),tri(42,1,'var(--head)'));
     h+=fade(back,pos.slice(0,4).map((i,n)=>text(14,76+n*lh,`${n+1}  ${RQ[i][0]}`,{c:'var(--head)'})).join('')+tri(76+1.5*lh,-1,'var(--ok)')+done)}
    else h+=rect(0,0,W,42,'var(--node)',1,' stroke="var(--edge)" stroke-width="1.3"')+text(10,13,'App',{b:1})+lens(48,12)+text(60,13,word,{c:'var(--ink)'})+fade(back,done+text(10,30,pos.slice(0,3).map((i,n)=>`${n+1} ${RQ[i][0]}`).join(' · '),{c:'var(--head)'}))}
   /* while it plays, parts that have not been asked yet stay pale */
   [1.4,3.4,5.6].forEach((a,i)=>{h+=fade(.65*(1-z(a-.2,.3)),rect(col[i].x-2,pt-2,col[i].w+4,PH+4,'var(--bg)'))});
   h+=fade(.65*(1-z(10.1,.5)),rect(g.x0-2,pt+PH+2,g.R+4,g.GAP+g.JH,'var(--bg)'));
   return g.size(h)}};
 return{batch,fan,ann,req,kit:{rect,text,line,title,f}}})();

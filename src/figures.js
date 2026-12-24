/* =====================================================================
   FIGURES: still drawings that show the data of a page, not boxes with names (drawn by Still in engine.js)
   spec: {alt, h:(W)=>height, min: smallest height, still:(W,H)=>svg}
   All of chapter 1 uses one example: a search for pizza, with the times of the budget in 1.2.
   ===================================================================== */
const FIG=(()=>{
 const{rect,text,line,title,f}=SCN.kit;
 const size=(W,s)=>`<g style="--ats:${W>=560?13:12}px">${s}</g>`;
 const head=(x,y,dir,c)=>`<path d="M${f(x)} ${f(y)}${{down:'l-4.5 -7h9z',up:'l-4.5 7h9z',right:'l-7 -4.5v9z',left:'l7 -4.5v9z'}[dir]}" fill="${c}"/>`;
 const hatch=(x,y,w,h,c)=>{let d='';for(let i=-h;i<w;i+=7){const a=Math.max(0,i),b=Math.min(w,i+h);if(b>a)d+=`M${f(x+a)} ${f(y+h-(a-i))}L${f(x+b)} ${f(y+h-(b-i))}`}return`<path d="${d}" stroke="${c}" stroke-width="1" fill="none"/>`};
 const box=(x,y,w,h,c='var(--edge)',ex='',fill='var(--node)')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="6" fill="${fill}" stroke="${c}" stroke-width="1.3"${ex}/>`;
 const K=k=>`var(--k${k})`,HOT='var(--hot)',INK='var(--ink)',GREY='var(--faint)';

 /* 1.2: the budget as a trace: every stage starts when the one before it ends */
 const ST=[['Gateway',10,10],['Vector index',20,30],['Feature store',50,40],['Model server',90,60,1],['Sort',150,10]];
 const budget={alt:'A trace of one request. Network 10 ms, gateway 10, vector index 30, feature store 40, model server 60, sort 10, network 10: the user waits 170 ms, which leaves 30 ms of headroom under the 200 ms budget',
  h:W=>W>=440?280:250,min:206,
  still(W,H){
   const L=W>=440?112:92,U=(W-L-14)/206,x=ms=>L+ms*U,top=26,n=ST.length+2,rh=(H-top-24)/n,b=Math.min(20,rh-7),y=i=>top+rh*(i+.5);let h='';
   h+=rect(x(170),top,30*U,rh*n,'var(--ok)',.08)+hatch(x(170),top,30*U,rh*n,'color-mix(in srgb,var(--ok) 28%,transparent)');
   for(const t of[0,50,100,150,200])h+=line(x(t),top,x(t),top+rh*n,t===200?HOT:'var(--line)',t===200?' stroke-width="1.8" stroke-dasharray="5 4"':'')+text(x(t),H-9,t?t+' ms':'0',{a:'middle'});
   h+=text(0,10,'each stage’s share')+text(x(200)+4,10,'budget 200 ms',{a:'end',b:1,c:HOT});
   h+=text(0,y(0),'The user waits',{b:1})+rect(x(0),y(0)-b/2,170*U,b,INK,.8)+text(x(85),y(0),'up to 170 ms',{a:'middle',b:1,c:'var(--bg)'})+text(x(185),y(0),W>=440?'30 left':'30',{a:'middle',b:1,c:'var(--ok)'});
   h+=text(0,y(1),'Network')+rect(x(0),y(1)-b/2,10*U,b,GREY,.6)+rect(x(160),y(1)-b/2,10*U,b,GREY,.6)+text(x(12),y(1),'10 ms there')+text(x(158),y(1),'10 ms back',{a:'end'});
   ST.forEach(([name,at,ms,k],i)=>{const yy=y(i+2),call=ms>=30,c=k?K(k):'var(--ac)';
    h+=line(x(at),(i?y(i+1):y(1))+(i?b/2:b/2),x(at),yy-b/2,'var(--rule)',' stroke-dasharray="3 3"');
    h+=(k?title(0,yy,name,k):text(0,yy,name,{b:call}))+rect(x(at),yy-b/2,ms*U,b,call?c:GREY,call?.9:.6)+(ms*U>44?text(x(at+ms/2),yy,ms+' ms',{a:'middle',b:1,c:'var(--onac)'}):at>100?text(x(at)-5,yy,ms+' ms',{a:'end'}):text(x(at+ms)+5,yy,ms+' ms'))});
   h+=line(x(160),y(6)-b/2,x(160),y(1)+b/2,'var(--rule)',' stroke-dasharray="3 3"');
   return size(W,h)}};

 /* 1.3: 200,000 → 500 → 50, with the first two drawn to scale */
 const funnel={alt:'200 dots, each standing for 1,000 restaurants; the 500 candidates that retrieval keeps are half a dot. Enlarged, they are 500 dots, of which the ranker picks 50 to show. Scoring all 200,000 with the ranker would take 8 seconds, scoring 500 takes 30 ms',
  h:W=>W>=440?268:286,min:212,
  still(W,H){
   const wide=W>=440,wA=W*(wide?.36:.31),wB=W*.25,wC=W*(wide?.22:.275),gap=(W-wA-wB-wC)/2,xB=wA+gap,xC=xB+wB+gap,top=wide?42:44,ph=H-top-(wide?82:112),bot=top+ph;let h='';
   const T=(x,a,b)=>text(x,9,a,{b:1})+text(x,27,b);
   h+=T(0,'200,000 restaurants',wide?'1 dot = 1,000, blue half = 500':'1 dot = 1,000')+T(xB,'500 candidates',wide?'brown: the 50 picked':'brown: picked')+T(xC,wide?'50 on the page':'50 shown','in order');
   const sx=(wA-6)/19,sy=(ph-6)/9,r=Math.min(3.6,sx*.34,sy*.34),hx=3+13*sx,hy=3+top+4*sy;
   for(let i=0;i<200;i++){const x=3+(i%20)*sx,y=3+top+Math.floor(i/20)*sy;h+=i===4*20+13?`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r+.6)}" fill="var(--faint)" fill-opacity=".5"/><path d="M${f(x)} ${f(y-r-.6)}a${f(r+.6)} ${f(r+.6)} 0 0 1 0 ${f(2*r+1.2)}z" fill="${K(1)}"/>`:`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="var(--faint)" fill-opacity=".5"/>`}
   /* the half dot, enlarged */
   h+=`<path d="M${f(hx+r)} ${f(hy-r)}L${f(xB-5)} ${f(top-3)}V${f(bot+3)}L${f(hx+r)} ${f(hy+r)}z" fill="${K(1)}" fill-opacity=".1"/>`+`<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(r+4)}" fill="none" stroke="${K(1)}" stroke-width="1.6"/>`;
   h+=box(xB-5,top-3,wB+10,ph+6,K(1));
   const bx=(wB-4)/24,by=(ph-4)/19,rb=Math.min(2.4,bx*.36,by*.36),R=rnd(5),pick=new Set();while(pick.size<50)pick.add(R()*500|0);
   for(let i=0;i<500;i++)h+=`<circle cx="${f(xB+2+(i%25)*bx)}" cy="${f(top+2+Math.floor(i/25)*by)}" r="${f(pick.has(i)?rb+.6:rb)}" fill="${K(pick.has(i)?2:1)}" fill-opacity="${pick.has(i)?1:.35}"/>`;
   h+=`<path d="M${f(xB+wB+5)} ${f(top-3)}L${f(xC-5)} ${f(top-3)}V${f(bot+3)}L${f(xB+wB+5)} ${f(bot+3)}z" fill="${K(2)}" fill-opacity=".1"/>`+box(xC-5,top-3,wC+5,ph+6,K(2));
   const names=['Casa Roma','Napoli Grill','Stone Oven','Slice House','Pasta Bar'],m=Math.min(5,Math.floor((ph-16)/19)-1),lh=(ph-8)/(m+1);
   names.slice(0,m).forEach((s,i)=>h+=text(xC+4,top+4+lh*(i+.5),`${i+1}  ${s}`,{c:INK}));h+=text(xC+4,top+4+lh*(m+.5),'… 50');
   /* who does each cut, and what it costs */
   const y=bot+(wide?24:26),x2=wide?xB+wB*.42:W*.52,row=(x,k,t,a,b,c)=>title(x,y,t,k)+text(x,y+19,a)+text(x,y+36,b)+(c?text(x,y+(wide?36:53),c,{b:1,c:HOT}):'');
   h+=row(0,1,'Retrieval','one dot product each','all 200,000 in 30 ms')+title(x2,y,'Ranking',2)+text(x2,y+19,wide?'a model: 10 + 500 × 0.04 = 30 ms':'a model: 10 +')+(wide?'':text(x2,y+36,'500 × 0.04 = 30 ms'))+text(x2,y+(wide?36:53),'all 200,000 would take 8 s',{b:1,c:HOT});
   return size(W,h)}};

 /* 1.4: the store as a table: jobs write its columns, the ranker reads rows and logs what it read */
 const FR=[['Casa Roma',42,4.7,3,1],['Burger Hall',61,4.1,2,0],['Napoli Grill',35,4.3,1,1],['Stone Oven',27,4.8,0,1],['Sushi Bar',22,4.4,0,0]],LAB=['yes','no','no'];
 const store={alt:'A feature store drawn as a table: one row per restaurant, one column per feature. Jobs write the columns: orders in 7 days every hour, rating every day, orders in 30 minutes within seconds. The ranker reads the rows of its candidates in one call and logs exactly what it read. Orders are joined to that log later, and the next model trains on it; counting again later would give 45 instead of the served 42',
  h:W=>W>=540?334:500,min:284,
  still(W,H){
   const wide=W>=540,w=wide?W*.625:W-22,rx=wide?W*.675:0,rw=W-rx-1,k1=K(1),k2=K(2),k3=K(3);let h='';
   const askH=26,g=wide?26:28,jobH=40,hs=wide?H:H-150,tt=askH+g,th=hs-tt-g-jobH-2,rh=(th-46)/5,cx=[0,.33,.555,.745].map(p=>p*w),mid=i=>i?cx[i]+(((cx[i+1]||w)-cx[i])/2):0;
   /* the ranker asks */
   const aw=wide?w:W;h+=box(.7,.7,aw-1.4,askH,k2)+title(8,askH/2+.7,'Ranker',2)+text(92,askH/2+.7,aw>330&&W!==375?'needs the features of 500 candidates':'500 candidates');
   const ax=w*.2;h+=line(ax,askH+3,ax,tt-3,k2,' stroke-width="1.6"')+head(ax,tt-1,'down',k2)+head(ax,askH+2,'up',k2)+text(ax+12,askH+g/2,'500 keys in one call, 40 ms',{b:1,c:k2});
   /* the table */
   h+=box(.7,tt,w-1.4,th,k1)+title(8,tt+14,'Feature store',1)+text(w-10,tt+14,w>300?'one row per restaurant':'',{a:'end'});
   const y0=tt+44,yr=i=>y0+rh*(i+.5);
   h+=text(12,tt+34,'key')+['orders 7 d','rating',w>350?'orders 30 min':'30 min'].map((s,i)=>text(mid(i+1),tt+34,s,{a:'middle'})).join('')+line(1,y0,w-1,y0,'var(--line)');
   FR.forEach((r,i)=>{if(r[4])h+=rect(2,y0+rh*i+1,w-4,rh-2,k2,.14);h+=text(12,yr(i),r[0],{b:r[4],c:r[4]?INK:''})+[r[1],r[2].toFixed(1),r[3]].map((v,j)=>text(mid(j+1),yr(i),v,{a:'middle',c:r[4]?INK:''})).join('')});
   /* the jobs that write each column */
   const jt=tt+th+g,job=[['every hour','Batch job'],['every day','Batch job'],['in seconds','Stream job']];
   h+=text(0,jt+13,'Offline',{b:1})+text(0,jt+29,w>400?'jobs write columns':'jobs write');
   job.forEach(([when,n],i)=>{const x=cx[i+1]+3,ww=(cx[i+2]||w)-cx[i+1]-6,m=mid(i+1);h+=box(x,jt,ww,jobH,'var(--rule)',' stroke-dasharray="4 3"','var(--soft)')+text(m,jt+13,n,{a:'middle',b:1})+text(m,jt+29,when,{a:'middle'})+line(m,jt-2,m,tt+th+9,'var(--edge)',' stroke-width="1.4" stroke-dasharray="4 3"')+head(m,tt+th+3,'up','var(--edge)')});
   /* the served log, written by the ranker; the label comes later */
   const ly=wide?tt:hs+24,lh=wide?th*.74:84,lx=i=>[0,.475,.6,.7][i]*rw+rx,lr=(lh-(wide?48:30))/3,l0=ly+(wide?45:27);
   if(wide){const m=rx+rw/2;h+=`<path d="M${f(w+2)} ${f(askH/2)}H${f(m)}V${f(ly-8)}" fill="none" stroke="${k3}" stroke-width="1.6"/>`+head(m,ly-2,'down',k3)+text(m-8,askH+13,'logs what it read',{a:'end',b:1,c:k3,h:1})}
   else h+=line(W-9,askH+2,W-9,ly-8,k3,' stroke-width="1.6"')+head(W-9,ly-2,'down',k3)+text(W-18,hs+13,'the ranker logs what it read',{a:'end',b:1,c:k3});
   h+=box(rx+.7,ly,rw-.7,lh,k3)+title(rx+8,ly+14,'Served log',3);
   h+=wide?text(rx+10,ly+34,'as served')+text(rx+rw-8,ly+34,'ordered?',{a:'end'})+line(rx+1,ly+44,rx+rw-1,ly+44,'var(--line)'):text(rx+rw-8,ly+14,'ordered? (joined later)',{a:'end'});
   FR.filter(r=>r[4]).forEach((r,i)=>{const y=l0+lr*(i+.5);h+=text(rx+10,y,r[0],{c:INK})+[r[1],r[2].toFixed(1),r[3]].map((v,j)=>text(wide?lx(j+1):mid(j+1),y,v,{a:'middle',c:INK,b:!i&&!j})).join('')+text(rx+rw-8,y,LAB[i],{a:'end',b:1,c:i?'':k3})});
   if(wide)h+=text(rx+rw-1,ly+lh+14,'joined later',{a:'end'});
   /* training reads the log; counting again would not give the served number */
   const ty=wide?jt:ly+lh+16,mx=wide?rx+18:18;h+=line(mx,ly+lh+2,mx,ty-9,'var(--edge)',' stroke-width="1.4" stroke-dasharray="4 3"')+head(mx,ty-3,'down','var(--edge)');
   h+=box(rx+.7,ty,rw-.7,wide?jobH:24,'var(--rule)',' stroke-dasharray="4 3"','var(--soft)')+(wide?text(rx+10,ty+13,'train on orders 7 d: 42',{b:1,c:'var(--ok)'})+text(rx+10,ty+29,'counted again later: 45',{c:HOT}):text(10,ty+12.5,'train on the log: 42',{b:1,c:'var(--ok)'})+text(rw-10,ty+12.5,'recount: 45',{a:'end',c:HOT}));
   return size(W,h)}};

 /* 1.6: three ways the same request can go, and what the user sees */
 const timeout={alt:'Three timelines of one request. If the model answers in 20 ms, the ranked list is there after 130 ms. If the model hangs and there is no timeout, the user keeps waiting past the 200 ms budget. With a 60 ms timeout the ranker stops waiting, shows the candidates in retrieval order instead, and the request ends after 173 ms',
  h:W=>W>=440?270:352,min:212,
  still(W,H){
   const wide=W>=440,LW=wide?0:0,RW=wide?Math.min(142,W*.26):98,tw=W-RW-18,U=tw/262,x=ms=>LW+ms*U,top=22,bot=20,rh=(H-top-bot)/3,b=wide?22:20;let h='';
   const sees=[['Casa Roma','Napoli Grill','Stone Oven'],null,['Slice House','Casa Roma','Pasta Bar']],cap=['ranked for you','nothing yet','not ranked'];
   for(const t of[0,50,100,150])h+=line(x(t),top,x(t),H-bot,'var(--line)')+text(x(t),H-8,t?t+' ms':'0',{a:t?'middle':'start'});
   h+=line(x(200),top-4,x(200),H-bot,HOT,' stroke-width="1.8" stroke-dasharray="5 4"')+text(x(200),H-8,'200 ms',{a:'middle',c:HOT,b:1})+text(x(200)+(wide?0:6),8,'budget',{a:'middle',b:1,c:HOT})+text(W-RW,8,wide?'the user sees':'user sees',{b:1});
   const seg=(y,a,z,c,op,s,sc)=>rect(x(a),y,(z-a)*U,b,c,op)+(s?text(x((a+z)/2),y+b/2,s,{a:'middle',b:1,c:sc||'var(--onac)'}):'');
   [['The model answers in 20 ms',0],['It hangs, no timeout',1],[tw>400?'It hangs, 60 ms timeout':W>=440?'60 ms timeout':'60 ms limit',2]].forEach(([s,k],i)=>{
    const y0=top+rh*i,ty=y0+13,y=y0+27;
    if(i)h+=line(0,y0,W,y0,'var(--line)');
    h+=k?title(0,ty,s,k):text(0,ty,s,{b:1});
    h+=seg(y,0,90,GREY,.35,90*U>132?'other stages, 90 ms':'others 90 ms',INK);
    if(i===0)h+=seg(y,90,110,'var(--ac)',1,20*U>26?'20':'')+seg(y,110,130,GREY,.35,20*U>26?'+20':'',INK)+text(x(134),y+b/2,wide?'done, 130 ms':'130 ms',{b:1,c:'var(--ok)'});
    if(i===1){const e=x(250);h+=`<path d="M${f(x(90))} ${f(y)}H${f(e)}l-5 ${b/4}l5 ${b/4}l-5 ${b/4}l5 ${b/4}H${f(x(90))}z" fill="${HOT}" fill-opacity=".85"/>`+text(x(145),y+b/2,'still waiting',{a:'middle',b:1,c:'var(--onac)'})+text(e+3,y+b/2,'…',{b:1,c:HOT})}
    if(i===2){h+=rect(x(90),y,60*U,b,HOT,.18)+hatch(x(90),y,60*U,b,HOT)+text(x(120),y+b/2,'60 ms',{a:'middle',b:1,c:HOT,h:1})+line(x(150),y-5,x(150),y+b+5,HOT,' stroke-width="2.4"');
     h+=rect(x(150)+1.5,y,Math.max(5,3*U),b,K(3))+seg(y,154,173,GREY,.35,20*U>26?'+20':'',INK)+text(x(197),ty,'done, 173 ms',{a:'end',b:1,c:'var(--ok)'})+line(x(173),y+b/2,x(185),y+b/2,'var(--ok)',' stroke-width="1.6"')+line(x(185),y+b/2,x(185),ty+9,'var(--ok)',' stroke-width="1.6"');
     h+=text(x(150),y+b+13,'stop waiting',{a:'end',c:HOT})+rect(x(150)+5,y+b+3,wide?120:86,20,'var(--bg)')+title(x(150)+7,y+b+13,wide?'fallback, 3 ms':'fallback',3)}
    /* what the user sees */
    const px=W-RW,ph=rh-14,py=y0+7;h+=box(px,py,RW-1,ph,i===1?HOT:'var(--edge)');
    if(sees[i]){const lh=(ph-6)/4;sees[i].forEach((n,j)=>h+=text(px+9,py+3+lh*(j+.5),`${j+1}  ${n}`,{c:INK}));h+=text(px+9,py+3+lh*3.5,wide?cap[i]:i?'not ranked':'ranked',{c:i?K(3):'var(--ok)',b:1})}
    else{const cx=px+RW/2,cy=py+ph*.38;h+=`<circle cx="${f(cx)}" cy="${f(cy)}" r="9" fill="none" stroke="var(--line)" stroke-width="3"/><path d="M${f(cx)} ${f(cy-9)}a9 9 0 0 1 9 9" fill="none" stroke="${HOT}" stroke-width="3"/>`+text(cx,py+ph*.78,cap[1],{a:'middle',b:1,c:HOT})}});
   return size(W,h)}};

 /* 1.7: the same request before, after and with the fix; below, the rows one request reads, to scale */
 const slow={alt:'Three stacked bars on one time axis with a 200 ms budget: 123 ms before the release, 268 ms after it because features take 180 ms instead of 35, 123 ms again with the hourly job. Below, to scale: after the release one request reads 25,000 order rows; with the job it reads 500 numbers',
  h:W=>W>=440?364:386,min:286,
  still(W,H){
   const wide=W>=440,L=wide?104:0,U=(W-L-(wide?58:52))/275,x=ms=>L+ms*U,top=20,rh=wide?39:46,b=22;let h='';
   const S=[['Gateway',8],['Retrieval',25],['Features',35],['Model',30],['Re-rank',5],['Network',20]],rows=[['Before',35,'the old model'],['After',180,'the new feature'],['Fixed',35,'the hourly job']];
   h+=text(0,8,wide?'one slow request (p99)':'');
   rows.forEach(([n,fe,s],i)=>{const y=top+rh*i+(wide?4:20);let t=0;h+=wide?text(0,y+b/2-7,n,{b:1})+text(0,y+b/2+8,s):text(0,y-10,`${n}: ${s}`,{b:1});
    S.forEach(([nm,v])=>{const ms=nm==='Features'?fe:v,hot=nm==='Features'&&i===1,fx=nm==='Features'&&i===2,wd=ms*U;h+=rect(x(t),y,wd-1.5,b,hot?HOT:fx?K(1):nm==='Features'?'var(--ac)':GREY,hot||fx||nm==='Features'?.95:.3);
     const lab=hot?(wide?'features 180 ms':'180 ms'):nm==='Features'?'35':nm==='Retrieval'||nm==='Model'?(wd>58?nm.toLowerCase():''):'';if(lab)h+=text(x(t)+wd/2,y+b/2,lab,{a:'middle',b:nm==='Features',c:nm==='Features'?'var(--onac)':INK});t+=ms});
    h+=text(x(t)+6,y+b/2,`${t} ms`,{b:1,c:t>200?HOT:'var(--ok)'})});
   const by=top+rh*3+(wide?2:4);h+=line(x(200),12,x(200),by,HOT,' stroke-width="1.8" stroke-dasharray="5 4"')+text(x(200)-5,8,'budget 200 ms',{a:'end',b:1,c:HOT});
   /* rows read by one request: 500 candidates × 50 orders each, against 500 stored numbers; one cell = 50 rows */
   h+=text(0,by+13,wide?'grey: gateway 8, retrieval 25 | model 30, re-rank 5, network 20':'grey: gateway, retrieval | model, re-rank, network');
   const y0=by+30,pw=(W-20)/2,ph=H-y0-1,cols=50,cw=(pw-20)/cols,top2=y0+48,n=10,ch=Math.min(9,(H-top2-(wide?30:46))/n);
   [[0,0,'After: on every request','the 7-day orders of 500 candidates',500,[wide?'500 × 50 orders = 25,000 rows':'25,000 rows read']],[pw+20,1,wide?'Fixed: a job, once an hour':'Fixed: hourly job','one stored average per candidate',10,['500 numbers read']]].forEach(([ox,k,t,s,cells,c],i)=>{
    const col=k?K(k):HOT;h+=box(ox+.7,y0,pw-1.4,ph,col)+(k?title(ox+9,y0+15,wide?t:'Hourly job',k):text(ox+10,y0+15,wide?t:'Every request',{b:1}))+text(ox+10,y0+34,wide?s:i?'1 average each':'7 days of orders');
    for(let j=0;j<cells;j++)h+=`<rect x="${f(ox+10+(j%cols)*cw)}" y="${f(top2+Math.floor(j/cols)*ch)}" width="${f(cw-.8)}" height="${f(ch-1)}" fill="${col}" fill-opacity="${i?1:.6}"/>`;
    h+=i?title(ox+9,H-15,wide?'one multi-get: 500 numbers':'500 numbers read',2):text(ox+10,H-14,c[0],{b:1,c:col});if(i&&wide)h+=text(ox+10,top2+ch*3.2,'same scale: 1 cell = 50 rows')+text(ox+10,top2+ch*3.2+18,'the job writes 200,000 averages')});
   return size(W,h)}};
 
 /* 16.2: every shape of the two loss curves at once, each with its cause and what to do */
 const CV=[['H','Healthy','both flatten, small gap','keep this run',1],['O','Overfitting','train falls, validation rises','stop early, regularize'],['U','Underfitting','both stay high','bigger model, more features'],['N','Noisy validation','too few validation rows','more rows, wait longer'],
  ['L','Learning rate too high','jumps, no steady fall','lower it, clip gradients'],['D','Diverges','shoots up, then NaN','far lower rate, or a bug'],['F','Flat from the start','ln 2 ≈ 0.69 = guessing 50/50','a bug: labels, no opt.step()'],['V','Validation below train','dropout, or a leaked split','check the split first']];
 const curves={alt:'Eight small charts of training loss (dashed) and validation loss (solid) per epoch, each with its cause and what to do: healthy, overfitting, underfitting, noisy validation, learning rate too high, diverges, flat from the start, validation below train',
  h:W=>W>=680?400:W>=440?620:680,min:300,
  still(W,H){
   const n=W>=680?4:2,rows=8/n,gx=W>=680?26:18,cw=(W-gx*(n-1))/n,rh=(H-24)/rows,ph=rh-86;let h='';
   h+=line(0,9,22,9,GREY,' stroke-width="2" stroke-dasharray="5 4"')+text(28,9,'training loss')+line(122,9,144,9,'var(--ac)',' stroke-width="2.6"')+text(150,9,'validation loss')+(W>=440?text(W,9,'epochs 1 to 40, left to right',{a:'end'}):'');
   CV.forEach(([k,name,why,fix,good],i)=>{const x=(i%n)*(cw+gx),y=24+Math.floor(i/n)*rh,P=C16.cur(k).filter(r=>isFinite(r[1])&&isFinite(r[2])),X=e=>x+2+(e-1)/39*(cw-4),Y=v=>y+24+ph*(1-Math.min(1.6,Math.max(0,v))/1.6),c=good?'var(--ok)':HOT;
    const path=j=>{let d='',on=false;for(const r of P){if(r[j]>=1.6&&on){d+=`L${f(X(r[0]))} ${f(Y(1.6))}`;break}d+=`${on?'L':'M'}${f(X(r[0]))} ${f(Y(r[j]))}`;on=true}return d};
    h+=text(x,y+10,name,{b:1})+rect(x,y+24,cw,ph,'var(--soft)')+line(x,y+24+ph,x+cw,y+24+ph,'var(--rule)');
    if(k==='O'){const b=C16.best(P.map(r=>r[2]));h+=line(X(b),y+26,X(b),y+24+ph,HOT,' stroke-dasharray="3 3"')+text(X(b)+5,y+34,'stop here',{b:1,c:HOT})}
    const tr=`<path d="${path(1)}" fill="none" stroke="${GREY}" stroke-width="2" stroke-dasharray="5 4"/>`,va=`<path d="${path(2)}" fill="none" stroke="var(--ac)" stroke-width="2.4" stroke-linejoin="round"/>`;h+=k==='F'?va+tr:tr+va;
    h+=text(x,y+24+ph+15,why)+text(x,y+24+ph+33,fix,{b:1,c})});
   return size(W,h)}};
 return{budget,funnel,store,timeout,slow,curves,kit:{rect,text,line,title,f,size,head,hatch,box,K,HOT,INK,GREY}}})();

/* chapters 2 to 13: one drawing per page, always with the numbers of the page's own code */
Object.assign(FIG,(()=>{
 const{rect,text,line,title,f,size,head,hatch,box,K,HOT,INK,GREY}=FIG.kit;
 const OK='var(--ok)',AC='var(--ac)',SOFT='var(--soft)',RULE='var(--rule)',LINE='var(--line)',EDGE='var(--edge)',BG='var(--bg)',ON='var(--onac)';
 const mix=(c,p)=>`color-mix(in srgb,${c} ${p}%,var(--bg))`;
 const path=(d,c,w=1.6,ex='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${ex}/>`;
 const area=(d,c,op)=>`<path d="${d}" fill="${c}" fill-opacity="${op}"/>`;
 const dot=(x,y,r,c,op=1,ex='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" fill-opacity="${op}"${ex}/>`;
 const arr=(x1,y1,x2,y2,c=EDGE,ex='')=>{const h=Math.abs(x2-x1)>Math.abs(y2-y1),s=h?Math.sign(x2-x1)*6:0,t=h?0:Math.sign(y2-y1)*6;return line(x1,y1,x2-s,y2-t,c,` stroke-width="1.6"${ex}`)+head(x2,y2,h?(x2>x1?'right':'left'):(y2>y1?'down':'up'),c)};
 const DASH=' stroke-dasharray="4 3"';

 /* 2.3: 14 GB and 112 GB against one 80 GB card, to scale */
 const memory={alt:'Two bars to scale against one 80 GB GPU. Serving a 7B model needs 14 GB for the weights plus the KV cache. Full fine-tuning needs 112 GB: weights 14, gradients 14, fp32 copy 28 and two Adam states of 28 each, so 32 GB do not fit',
  h:W=>W>=440?206:216,min:178,
  still(W,H){
   const U=(W-4)/118,x=g=>2+g*U,wide=W>=540,top=24,rh=(H-top-6)/2,b=Math.min(40,rh-34);let h='';
   h+=rect(x(80),top,x(112)-x(80)+4,H-top-1,HOT,.06)+`<rect x="1" y="${top}" width="${f(80*U+1)}" height="${f(H-top-1)}" rx="8" fill="none" stroke="var(--ink)" stroke-width="1.8"/>`+title(2,11,'7B parameters',1)+text(x(80),11,'one GPU, 80 GB',{a:'end',b:1})+text(W,11,wide?'does not fit: 32 GB':'32 GB over',{a:'end',b:1,c:HOT});
   const y1=top+rh*0+26,y2=top+rh+26,seg=(a,g,y,c,op,s,sub)=>rect(x(a)+1,y,g*U-2,b,c,op)+text(x(a+g/2),y+b/2-8,s,{a:'middle',b:1,c:ON})+text(x(a+g/2),y+b/2+9,sub,{a:'middle',c:ON});
   h+=title(9,y1-13,'Serve',2)+text(80,y1-13,'2 bytes × 7B weights',{c:INK});
   h+=seg(0,14,y1,K(2),.95,W>=440?'weights':'w','14 GB')+rect(x(14)+1,y1,15*U,b,K(2),.1)+hatch(x(14)+1,y1,15*U,b,mix(K(2),45))+text(x(14)+15*U+9,y1+b/2,wide?'+ KV cache, grows with the requests':'+ KV cache');
   h+=title(9,y2-13,'Full fine-tune',3)+text(W>=440?137:132,y2-13,W>=440?'16 bytes × 7B weights = 112 GB':'16 bytes × 7B',{c:INK});
   [[14,W>=440?'weights':'w'],[14,wide?'gradients':W>=440?'grads':'grad'],[28,W>=440?'fp32 copy':'fp32'],[28,W>=440?'Adam m':'m']].reduce((a,[g,s],i)=>{h+=seg(a,g,y2,K(3),[.95,.8,.95,.8][i],s,g+(W>=440?' GB':''));return a+g},0);
   h+=rect(x(84)+1,y2,28*U-2,b,HOT)+text(x(98),y2+b/2-8,W>=440?'Adam v':'v',{a:'middle',b:1,c:ON})+text(x(98),y2+b/2+9,W>=440?'28 GB':'28',{a:'middle',c:ON})+rect(x(80),y2,x(84)-x(80)-1,b,HOT)+line(x(80),y2-7,x(80),y2+b+7,HOT,' stroke-width="2.6"');
   return size(W,h)}};

 /* 4.3: every fraud is a bar from the payment to its chargeback; today cuts through the late ones */
 const FD=[[-71,13],[-60,24],[-49,9],[-38,31],[-27,14],[-19,40],[-11,24],[-4,19]];
 const labels={alt:'Eight frauds on a time axis. Each bar runs from the payment to the day its chargeback arrives. For the four older than 30 days it has arrived. Of the four in the last 30 days only one has arrived; the other three still look like clean payments today. So the training set stops 30 days ago',
  h:W=>W>=440?262:270,min:206,
  still(W,H){
   const x=d=>4+(d+76)/114*(W-8),top=44,bot=22,rh=(H-top-bot)/8,wide=W>=540;let h='';
   h+=rect(x(-76),top-4,x(-30)-x(-76),rh*8+6,K(2),.1)+rect(x(-30),top-4,x(0)-x(-30),rh*8+6,HOT,.07)+hatch(x(-30),top-4,x(0)-x(-30),rh*8+6,mix(HOT,16));
   h+=title(x(-76),11,'Training set',2)+text(x(-76),30,wide?'older than 30 days: 95% of fraud labelled':W>=440?'95% of fraud labelled':'95% labelled')+text(x(0)-5,11,W>=440?'Too new: leave out':'Leave out',{a:'end',b:1})+text(x(0)-5,30,W>=440?'35% labelled':'35%',{a:'end'});
   for(const d of[-60,-30,0,30])h+=line(x(d),top-4,x(d),H-bot+3,d?LINE:INK,d?'':' stroke-width="2"')+text(x(d),H-9,d?(d<0?`${-d} days ago`:'in 30 days'):'today',{a:d>0&&W<440?'end':'middle',b:!d,c:d?'':INK}).replace(d>0&&W<440?`x="${f(x(d))}"`:'~',`x="${f(W)}"`);
   h+=text(x(0)+6,11,'arrives later',{c:HOT,b:1});
   FD.forEach(([d,l],i)=>{const y=top+rh*(i+.5),e=d+l,late=e>0,b=Math.min(9,rh*.42);
    h+=rect(x(d),y-b/2,(Math.min(e,0)-d)*(x(1)-x(0)),b,late?HOT:K(1),late?.75:.5)+(late?line(x(0),y,x(e)-7,y,HOT,' stroke-width="2" stroke-dasharray="3 3"'):'')+dot(x(d),y,4.5,INK)+`<path d="M${f(x(e)-6)} ${f(y)}l6 -6l6 6l-6 6z" fill="${late?BG:K(1)}" stroke="${late?HOT:K(1)}" stroke-width="1.6"/>`;
    if(late)h+=text(x(d)-9,y,W>=440||i>5?'looks clean':'clean?',{a:'end',b:1,c:HOT,h:1})});
   const k=top+rh*.5;h+=title(x(-71)+(x(1)-x(0))*13+12,k,'chargeback = fraud',1);
   return size(W,h)}};

 /* 9.1: the three chunks of the code, their real 256-slot vectors, the scores, and the prompt they end up in */
 const CH=[['refunds are possible within 30 days',[217,166,62,4,99,102],.55],['shipping takes 3 to 5 days',[36,209,155,196,174,102],.18],['reset your password in settings',[77,180,213,78,197],0]],QV=[217,4,125,100,102];
 const rag={alt:'Offline, three help-page chunks are each stored with a vector of 256 slots, one mark per word. Online, the question becomes a vector the same way. It shares three marks with the refund chunk, score 0.55, one with the shipping chunk, 0.18, and none with the password chunk. The best two chunks are pasted into the prompt and the LLM answers 30 days',
  h:W=>W>=540?296:W>=440?390:404,min:250,
  still(W,H){
   const wide=W>=540,pw=wide?W*.64:W,ph=wide?H:H-128,sw=46,vx=14,bw=pw-(wide?60:68),vw=bw-28,px=p=>vx+(p+.5)/256*vw;let h='';
   const top=26,rh=(ph-top-34-58)/3,qy=ph-50;
   h+=text(0,9,'Offline',{b:1})+title(54,9,W>=440?'chunk, embed':'chunk',1)+title(W>=440?178:122,9,'index',2);
   h+=box(.7,top,bw,rh*3+4,K(2))+title(bw+7,9,'match',3);
   CH.forEach(([s,v,sc],i)=>{const y=top+2+rh*i,on=i<2;if(on)h+=rect(3,y+1,bw-5,rh-2,K(3),i?.07:.14);if(i)h+=line(1,y,bw,y,LINE);
    h+=text(vx,y+rh*.32,s,{c:INK,b:!i,h:1})+rect(vx,y+rh*.62,vw,9,SOFT,1,` stroke="${LINE}"`);
    for(const p of v){const m=QV.includes(p);h+=rect(px(p)-1.6,y+rh*.62-(m?2:0),3.2,m?13:9,m?K(3):GREY,m?1:.6)}
    h+=text(bw+34,y+rh*.5,sc?sc.toFixed(2):'0',{a:'middle',b:1,c:on?K(3):''})});
   /* the question; green marks are its words */
   
   h+=box(.7,qy-6,bw,54,K(3))+path(`M${f(bw+3)} ${f(qy+20)}H${f(bw+34)}V${f(top+rh*3+4)}`,K(3),1.8)+head(bw+34,top+rh*3-1,'up',K(3))+text(vx,qy+10,'Question: “refunds within how many days”',{b:1,c:INK})+rect(vx,qy+26,vw,9,SOFT,1,` stroke="${LINE}"`);
   for(const p of QV)h+=rect(px(p)-1.6,qy+24,3.2,13,K(3));
   h+=text(0,qy-19,'Online',{b:1})+text(54,qy-19,wide?'toy vector: a mark per word, green if in both':W>=440?'a mark per word, green if in both':'green mark: a word in both');
   /* the prompt */
   const x=wide?pw+30:0,w=W-x-1,y=wide?top:ph+18,hh=wide?H-top-1:109;
   if(wide)h+=arr(pw+4,top+rh,x-4,top+rh,K(3))+title(x,9,'Prompt and answer',4);else h+=arr(W*.5,ph+1,W*.5,y-3,K(3));
   h+=box(x+.7,y,w-.7,wide?hh-62:hh,K(4));
   const L=wide?['Answer only from:','refunds are possible','within 30 days','shipping takes','3 to 5 days','Q: refunds within','how many days']:['Answer only from:','refunds are possible within 30 days','shipping takes 3 to 5 days','Q: refunds within how many days'],lh=(wide?hh-74:hh-30)/L.length;
   L.forEach((s,i)=>{const c=wide?i>0&&i<5:i>0&&i<3;h+=(c?rect(x+6,y+6+lh*i,w-13,lh,K(3),i<(wide?3:2)?.14:.07):'')+text(x+12,y+6+lh*(i+.5),s,{c:c?INK:'',b:0})});
   if(wide)h+=arr(x+w/2,H-62,x+w/2,H-44,K(4))+box(x+.7,H-42,w-.7,41,K(4),'',mix(K(4),12))+text(x+12,H-21,'LLM: “30 days”',{b:1,c:INK});else h+=title(4,y+hh-14,'LLM answers: “30 days”',4);
   return size(W,h)}};

 /* 10.3: what 20 calls send, block by block */
 const context={alt:'Two bar charts of the 20 LLM calls of one run. With full history every call carries the fixed 3,000 tokens plus one more block of 800 tokens than the call before, up to 18,200 tokens, 212,000 in all. Keeping only the last three steps, no call goes above 5,400 tokens, 103,000 in all',
  h:W=>W>=440?262:250,min:206,
  still(W,H){
   const gap=W>=540?34:W>=440?24:14,pw=(W-gap)/2,top=50,bot=22,ph=H-top-bot,u=ph/18.3,n=20,bw=pw/n,Y=t=>H-bot-t*u;let h='';
   [['Full history',0,W>=540?'212,000 tokens in all, without a cache':'212,000 tokens in all',HOT],['Last 3 steps',2,W>=540?'103,000 tokens, but the cache breaks':'103,000 tokens in all',OK]].forEach(([t,k,s,c],pi)=>{
    const x0=pi*(pw+gap);h+=(k?title(x0,9,W>=440?'Keep the last 3 steps':t,k):text(x0,9,t,{b:1}))+text(x0,28,s,{b:1,c});
    for(let i=0;i<n;i++){const x=x0+i*bw;h+=rect(x+.8,Y(3),bw-1.6,3*u,K(1),.85);
     for(let j=0;j<i;j++){const keep=!pi||j>=i-3,at=pi?(keep?j-Math.max(0,i-3):j):j;if(keep)h+=rect(x+.8,Y(3+.8*(at+1))+.6,bw-1.6,.8*u-1.2,pi?K(2):HOT,pi?.9:j===i-1?.9:.38)}
     if(pi&&i>3)h+=`<rect x="${f(x+1.2)}" y="${f(Y(3+.8*i))}" width="${f(bw-2.4)}" height="${f(.8*u*(i-3))}" fill="none" stroke="${GREY}" stroke-width=".8" stroke-dasharray="2 2.5" opacity=".6"/>`}
    h+=line(x0,H-bot+.5,x0+pw,H-bot+.5,EDGE)+text(x0,H-9,'step 1')+text(x0+pw,H-9,'step 20',{a:'end'});
    h+=text(x0+pw-1,Y(pi?5.4:18.2)-9,pi?'':'18,200',{a:'end',b:1,c:HOT});if(pi)h+=text(x0+pw*.5,Y(5.4)-10,'5,400 at most',{a:'middle',b:1,c:K(2),h:1})});
   h+=W>=440?title(6,Y(16.2),'fixed: 3,000',1).replace(/<text class="at b"/,'<text class="at b"')+text(8,Y(13.6),'one block = one old')+text(8,Y(11.6),'step, 800 tokens'):'';
   h+=text(pw+gap+(W>=440?8:4),Y(16.2),W>=440?'dashed: trimmed':'trimmed');
   return size(W,h)}};

 /* 12.1: one request on an A100, in ms: which part of the chip is busy */
 const phases={alt:'One request on a time axis: 2,000 prompt tokens, a 7B model in bf16, one A100 at ideal speed. Prefill takes 90 ms and keeps the compute units busy while memory is busy for 7 ms. Then every token takes 7 ms: memory is busy all the time and compute only 0.6% of it. The first token appears at 90 ms, the next ones 7 ms apart',
  h:W=>W>=440?236:236,min:196,
  still(W,H){
   const wide=W>=540,L=W>=440?96:66,T=90+7*(W>=440?10:8),U=(W-L-4)/T,x=t=>L+t*U,top=24,n=4,rh=(H-top-24)/n,b=Math.min(26,rh-12),y=i=>top+rh*(i+.5)-b/2,k3=K(3),k4=K(4),N=Math.round((T-90)/7);let h='';
   h+=title(x(0),9,W>=440?'Prefill: 2,000 tokens in one pass':'Prefill: 2,000 at once',3)+title(x(90)+4,9,wide?'Decode: 1 per pass':'Decode',4);
   h+=line(x(90),top-2,x(90),H-20,RULE,DASH);
   [['One pass','runs'],['Compute','312 TFLOP/s'],['Memory','2 TB/s'],['The user','sees']].forEach(([a,s],i)=>h+=text(0,y(i)+b/2-(W>=440?8:0),a,{b:1})+(W>=440?text(0,y(i)+b/2+8,i===0?'of the model':i===3?'gets tokens':s):''));
   h+=rect(x(0),y(0),90*U-1,b,k3,.9)+text(x(45),y(0)+b/2,'90 ms',{a:'middle',b:1,c:ON});
   for(const i of[1,2])h+=rect(x(0),y(i),(T)*U,b,SOFT,1,` stroke="${LINE}"`);
   h+=rect(x(0),y(1),90*U-1,b,k3,.9)+text(x(45),y(1)+b/2,'busy 100%',{a:'middle',b:1,c:ON})+rect(x(0),y(2),7*U,b,k3,.9)+text(x(7)+7,y(2)+b/2,W>=440?'reads the weights once: 7 ms':'busy 7 ms',{});
   for(let j=0;j<N;j++){const t=90+7*j;h+=rect(x(t)+1,y(0),7*U-2,b,k4,.9)+rect(x(t)+1,y(1),Math.max(1.4,.05*U),b,k4,.95)}h+=rect(x(90)+1,y(2),N*7*U-2,b,k4,.9);
   if(7*U>=17)for(let j=0;j<N;j++)h+=text(x(90+7*j+3.5),y(0)+b/2,'7',{a:'middle',b:1,c:ON});
   h+=text(x(90)+N*3.5*U,y(1)+b/2,W>=440?'busy 0.6%':'0.6%',{a:'middle',b:1,c:HOT,h:1})+text(x(90)+N*3.5*U,y(2)+b/2,W>=440?'busy 100%':'100%',{a:'middle',b:1,c:ON});
   /* tokens */
   const yt=y(3)+b/2;for(let j=0;j<=N;j++)h+=dot(Math.min(x(90+7*j),W-5),yt,4.5,j?k4:k3);
   {const s=W>=440?'wait for the first token: TTFT 90 ms':'TTFT 90 ms',g=s.length*(wide?3.55:3.3)+6;h+=line(x(0),yt,Math.max(x(0),x(43)-g),yt,k3,' stroke-width="1.4"')+line(Math.min(x(43)+g,x(90)-9),yt,x(90)-9,yt,k3,' stroke-width="1.4"')}h+=''+line(x(0),yt-6,x(0),yt+6,k3,' stroke-width="1.4"')+text(x(43),yt,W>=440?'wait for the first token: TTFT 90 ms':'TTFT 90 ms',{a:'middle',b:1,c:k3,h:1});
   for(const t of[0,30,60,90,120,150])if(t<T)h+=text(x(t),H-8,t?t+(W>=440?' ms':''):'0',{a:t?'middle':'start'});
   h+=text(W,H-8,W>=440?'':'ms',{a:'end'})+text(x(90)+N*3.5*U,yt+15,'TPOT 7 ms',{a:'middle',b:1,c:k4});
   return size(W,h)}};

 /* 13.1: three sources, one table of predictions, one weighted sum */
 const CD=[['tutorial',.12,.96,.002],['product',.10,.10,.020],['series',.15,.75,0],['clickbait',.30,.15,0]];
 const recsys={alt:'Millions of items go through three sources, two-tower, co-visits and trending, which leave about 1,000 candidates. The ranking model predicts click, watch minutes and purchase for each. Added with weights 1, 0.5 and 20, tutorial gets 0.64, product 0.55, series 0.53 and clickbait, which has the highest click rate, 0.38 and the last place',
  h:W=>W>=440?316:330,min:246,
  still(W,H){
   const wide=W>=540,m=W>=440,sh=m?66:62;let h='';
   /* the sources */
   const a=m?W*.17:W*.2,bx=m?W*.25:W*.27,bw=m?W*.42:W*.4,cx=m?W*.76:W*.75,cw=W-cx-1,r=sh/3;
   h+=box(.7,1,a,sh-2,RULE,'',SOFT)+text(a/2,sh/2-8,'millions',{a:'middle',b:1})+text(a/2,sh/2+9,'of items',{a:'middle'});
   [['Two-tower','close to the user'],['Co-visits','seen together'],['Trending','popular this hour']].forEach(([n,s],i)=>{const y=r*(i+.5);h+=box(bx,y-r/2+1.5,bw,r-3)+text(bx+9,y,n,{b:1})+(m?text(bx+(wide?86:78),y,s):'')+line(a+3,sh/2,bx-2,y,EDGE,' stroke-width="1.2"')+line(bx+bw+2,y,cx-3,sh/2,EDGE,' stroke-width="1.2"')});
   h+=box(cx,1,cw,sh-2,K(1))+text(cx+cw/2,sh/2-8,'≈ 1,000',{a:'middle',b:1})+text(cx+cw/2,sh/2+9,'candidates',{a:'middle'});
   /* the table */
   const t=sh+24,hh=44,foot=22,rh=(H-t-hh-foot)/4,X=m?[.255,.375,.495]:[.335,.46,.585],bx0=W*(m?.575:.69),U=(W-bx0-(m?38:34))/.64,C=[AC,mix(AC,62),mix(AC,34)];
   h+=path(`M${f(cx+cw/2)} ${f(sh+1)}V${f(sh+8)}H9V${f(t-7)}`,K(1),1.6)+head(9,t-2,'down',K(1))+title(0,t+8,'One model',1)+title(96,t+8,wide?'predicts for each candidate':'predicts',2);
   h+=title(bx0,t+8,m?'Weighted sum':'Sum',3);
   ['click',wide?'minutes':'min','buy'].forEach((s,i)=>h+=rect(X[i]*W-(m?26:20),t+hh-15,8,8,C[i])+text(X[i]*W-(m?14:9),t+hh-11,s,{b:1}));
   h+=text(0,t+hh-11,'')+text(bx0,t+hh-11,m?'click + 0.5 × min + 20 × buy':'1 : 0.5 : 20');
   CD.forEach(([n,p,w,b],i)=>{const y=t+hh+rh*(i+.5),bad=i===3,bh=Math.min(20,rh-8),v=[p,.5*w,20*b];let z=bx0;h+=line(0,y-rh/2,W,y-rh/2,LINE);
    h+=text(0,y,`${i+1}`,{c:bad?HOT:'',b:1})+text(m?16:13,y,n,{b:1,c:bad?HOT:INK});
    [p.toFixed(2),w.toFixed(2),b.toFixed(3)].forEach((s,j)=>h+=text(X[j]*W,y,s,{a:'middle',b:bad&&!j,c:bad&&!j?HOT:INK}));
    v.forEach((q,j)=>{h+=rect(z,y-bh/2,q*U-1,bh,C[j]);z+=q*U});h+=text(W,y,(p+.5*w+20*b).toFixed(2),{a:'end',b:1,c:bad?HOT:''})});
   h+=line(0,H-foot,W,H-foot,LINE)+text(0,H-9,m?'Most clicks, last place: little watch time, no purchases.':'Most clicks, last place.',{c:HOT,b:1})+(wide?text(W,H-9,'Then: at most 2 per seller, show, log',{a:'end'}):'');
   return size(W,h)}};

 /* 7.2: the three shifts next to each other, computed like the code of the page */
 const shifts={alt:'Three columns; the top panel shows what moves, the bottom panel what stays the same, training in grey and live in colour. Covariate shift: the inputs P(x) move, the rule P(y given x) stays. Label shift: the share of fraud P(y) falls from 50% to 10%, good and fraud each still look the same, P(x given y). Concept drift: the rule P(y given x) moves, the inputs P(x) stay',
  h:W=>W>=440?318:396,min:270,
  still(W,H){
   const col=W>=440,mixd=(x,p)=>p*npdf(x,1,1)+(1-p)*npdf(x,-1,1),post=(x,p,s)=>1/(1+Math.exp(-(2*(x-s)+Math.log(p/(1-p))))),X=rng(-4,5,90);let h='';
   const S=[['Covariate','younger users arrive','reweight, or retrain',1,.5,0],['Label','frauds fall 50% → 10%','correct the prior',0,.1,0],['Concept','fraudsters adapt','new labels, retrain',0,.5,1]];
   const gap=W>=540?22:14,lab=0,cw=col?(W-gap*2)/3:W*.5,rowH=(H-2)/3;
   const plot=(x,y,w,ph,fn,c,a)=>{const sx=v=>x+(v+4)/9*w,d=(g,m)=>X.map((v,i)=>`${i?'L':'M'}${f(sx(v))} ${f(y+ph-g(v)/m*(ph-3))}`).join('');return a?area(d(fn[0],.4)+`V${f(y+ph)}H${f(x)}z`,GREY,.28)+area(d(fn[1],.4)+`V${f(y+ph)}H${f(x)}z`,c,.35)+path(d(fn[1],.4),c,1.8):path(d(fn[0],1),GREY,1.8,DASH)+path(d(fn[1],1),c,2.4)};
   /* top panel: the part that moves; bottom panel: the part that stays the same */
   const T=['P(x)','P(y)','P(y | x)'],B=['P(y | x)','P(x | y)','P(x)'];
   const share=(x,y,w,ph,c)=>[[.5,GREY,.55],[.1,c,.95]].map(([v,q,o],j)=>{const u=w-16,b=Math.min(20,ph*.26),yy=y+ph*(j?.7:.3);return rect(x+8,yy-b/2,u,b,BG)+rect(x+8,yy-b/2,u*v,b,q,o)+text(x+14+u*v,yy,j?'10% fraud':'50% fraud',{b:j,c:j?c:INK})}).join('');
   const cls=(x,y,w,ph,c)=>{const sx=v=>x+(v+4)/9*w,d=mu=>X.map((v,j)=>`${j?'L':'M'}${f(sx(v))} ${f(y+ph-npdf(v,mu,1)/.4*(ph-5))}`).join('');return[-1,1].map(mu=>area(d(mu)+`V${f(y+ph)}H${f(x)}z`,GREY,.28)+path(d(mu),c,2)).join('')+text(sx(-1),y+ph*.68,'good',{a:'middle',b:1,h:1})+text(sx(1.1),y+ph*.68,'fraud',{a:'middle',b:1,c,h:1})};
   S.forEach(([n,ex,fix,dx,p,s],i)=>{const k=i+1,c=K(k),x=col?i*(cw+gap):0,y=col?0:rowH*i,ph=col?(H-162)/2:(rowH-34)/2-6,y1=y+(col?66:24),y2=y1+ph+(col?26:8),tx=col?x:cw+14;
    const px=yy=>plot(x,yy,cw,ph,[v=>mixd(v,.5),v=>mixd(v-dx,p)],c,1),pyx=yy=>plot(x,yy,cw,ph,[v=>post(v,.5,0),v=>post(v,.5,s)],c,0);
    if(i)h+=col?line(x-gap/2,0,x-gap/2,H,LINE):line(0,y-3,W,y-3,LINE);
    h+=title(x,y+9,n+(i<2?' shift':' drift'),k);if(col)h+=text(x,y+29,ex,{c:INK});else h+=text(tx,y+30,ex,{c:INK});
    const st=(m,yy)=>text(x+cw,yy,m?'moves':'same',{a:'end',b:1,c:m?HOT:OK});
    h+=rect(x,y1,cw,ph,SOFT)+(i===0?px(y1):i===1?share(x,y1,cw,ph,c):pyx(y1))+line(x,y1+ph,x+cw,y1+ph,RULE);
    h+=rect(x,y2,cw,ph,SOFT)+(i===0?pyx(y2):i===1?cls(x,y2,cw,ph,c):px(y2))+line(x,y2+ph,x+cw,y2+ph,RULE);
    if(col)h+=text(x,y1-12,T[i],{b:1})+st(1,y1-12)+text(x,y2-12,B[i],{b:1})+st(0,y2-12)+text(x,y2+ph+18,'Fix:',{b:1})+text(x,y2+ph+36,fix,{c:INK});
    else h+=text(tx,y+52,T[i]+': ',{b:1})+text(tx+60,y+52,'moves',{b:1,c:HOT})+text(tx,y+72,B[i]+': ',{b:1})+text(tx+60,y+72,'same',{b:1,c:OK})+text(tx,y+96,fix)});
   if(col)h+=text(0,H-7,'grey: training · colour: live');
   return size(W,h)}};

 /* 8.2: what training pulls together (a real corner of the score grid) and what serving searches */
 const TG=[[0.84, 0.01, 0, 0.03, -0.41, 0.18], [0.07, 0.74, 0.04, -0.18, -0.21, -0.03], [0.18, 0.3, 0.84, 0.24, 0.29, -0.24], [0, -0.02, -0.01, 0.93, -0.51, 0.36], [-0.42, -0.17, 0.06, -0.52, 0.87, -0.64], [0.3, 0.15, -0.13, 0.29, -0.59, 0.91]],
  TV=[[0.11, -0.33, 0.13, -0.08, 0.13, -0.63, -0.07, -0.3, -0.15, -0.03, -0.28, 0.02, 0.1, 0.47, 0.1, 0.03], [0.24, -0.21, 0.1, -0.19, 0.05, -0.58, 0.11, -0.29, 0.01, 0.04, 0.04, -0.07, 0.26, 0.48, 0.19, 0.28], [0.23, -0.1, 0.25, -0.12, 0.22, -0.15, 0.06, -0.24, 0.09, 0.13, -0.17, -0.07, 0.49, 0.48, 0.04, 0.46], [-0.19, -0.31, 0.35, -0.29, -0.2, -0.52, 0.37, -0.07, 0.06, 0.04, -0.07, -0.28, 0.08, 0.27, 0.12, 0.16]];
 const towers={alt:'Left, training: a 6 by 6 corner of the 256 by 256 grid of cosines after training. The diagonal, each query with its own item, is high, 0.74 to 0.93; the rest are the wrong answers, pushed down. Right, serving: the item tower stored 1,000 vectors of 16 numbers offline; the query tower makes one vector, it is compared with all of them and the best three come back, 0.84, 0.61 and 0.60',
  h:W=>W>=440?282:534,min:236,
  still(W,H){
   const two=W>=440,wide=W>=540,lw=two?W*.47:W,ph=two?H:246,n=6,L=wide?46:40,top=62,s=Math.min((lw-L-2)/n,(ph-top-24)/n),us=[873,708,57,47,605,411],it=[874,981,602,307,235,849];let h='';
   const cell=v=>v>=0?mix(K(3),8+v*88):SOFT,ink=v=>v>.5?ON:'';
   h+=text(0,9,'Training',{b:1})+text(0,28,two?'cosine of every query and item':'cosine of every query with every item')+text(L,top-13,'items →',{b:1})+text(0,top-13,'query',{});
   for(let i=0;i<n;i++){h+=text(L-6,top+s*(i+.5),`q${us[i]}`,{a:'end'});for(let j=0;j<n;j++){const v=TG[i][j];h+=`<rect x="${f(L+j*s+1)}" y="${f(top+i*s+1)}" width="${f(s-2)}" height="${f(s-2)}" rx="3" fill="${cell(v)}"${i===j?` stroke="${K(3)}" stroke-width="2"`:` stroke="${LINE}"`}/>`+text(L+(j+.5)*s,top+(i+.5)*s,v.toFixed(s>=34?2:1).replace(/^(-?)0\./,s>=30?'$10.':'$1.').replace('-','−').replace(/^−(\$?)(0?\.0+)$/,'$1$2'),{a:'middle',b:i===j,c:ink(v)})}}
   h+=title(two?0:L,top+n*s+14,wide?'pull the diagonal up, push the rest down':'diagonal up, rest down',3);
   const x=two?lw+(wide?26:18):0,w=W-x,y0=two?0:ph+22;if(two)h+=line(x-(wide?13:9),0,x-(wide?13:9),H,LINE);else h+=line(0,ph+8,W,ph+8,LINE);
   h+=text(x,y0+9,'Serving',{b:1})+text(x,y0+28,wide?'one query against all stored items':'one query, all items');
   /* a vector as 16 small bars, up or down */
   const lb=wide?52:44,sc=wide?40:36,vw=w-lb-sc-6,vec=(v,yy,c,hh)=>{const b=vw/16;let o=line(x+lb,yy,x+lb+vw,yy,LINE);v.forEach((q,i)=>o+=rect(x+lb+i*b+.6,q>0?yy-q*hh*2:yy,b-1.2,Math.max(.6,Math.abs(q)*hh*2),c,.9));return o};
   const qy=y0+(two?70:68),rh=(two?H-y0-154:120)/3,hh=Math.min(15,rh*.42);
   h+=title(x,qy-21,'query vector: 16 numbers',1).replace('query vector: 16 numbers',wide?'query tower → 16 numbers':'query tower')+text(x,qy,'q873',{b:1,c:INK})+vec(TV[0],qy,K(5),hh);
   const t=qy+24;h+=box(x-.3,t,w-.7,rh*3+(two?56:52),K(4))+title(x+7,t+14,wide?'item tower → 1,000 vectors':'1,000 item vectors',4);
   [[874,.84],[604,.61],[976,.60]].forEach(([id,v],i)=>{const y=t+30+rh*(i+.5);h+=rect(x+3,y-rh/2+1,w-7,rh-2,K(5),i?.07:.16)+text(x+7,y,`i${id}`,{b:!i,c:INK})+vec(TV[i+1],y,K(4),hh)+text(x+w-7,y,v.toFixed(2),{a:'end',b:1,c:K(5)})});
   h+=text(x+10,t+rh*3+42,'… 997 more')+title(x+w-(wide?88:80),t+rh*3+42,'top 3',5);
   return size(W,h)}};

 /* 8.4: two ranked lists, merged by rank, with k = 60 and k = 1 */
 const fusion={alt:'BM25 ranks A, C, D, B; vector search ranks E, F, G, B. Merged with k = 60, B comes first with 0.0312 because it is in both lists, before A and E with 0.0164. With k = 1, A and E with 0.50 come before B with 0.40',
  h:W=>W>=440?262:286,min:222,
  still(W,H){
   const wide=W>=540,m=W>=440,w1=m?W*.21:W*.24,x2=m?W*.35:W*.36,w2=m?W*.36:W*.37,x3=m?W*.78:W*.8,w3=W-x3-1,L=[['A','C','D','B'],['E','F','G','B']],top=48,g=26,rh=(H-top-g-2)/8;let h='';
   const pos=[[],[]],fin=(k)=>{const s={};L.forEach(l=>l.forEach((d,i)=>(s[d]=s[d]||[]).push(1/(k+i+1))));return Object.entries(s).map(([d,v])=>[d,v,v.reduce((a,b)=>a+b,0)]).sort((a,b)=>b[2]-a[2])};
   const R=fin(60),R1=fin(1),r2=(H-top-2)/7,U=(w2-(wide?102:m?96:82))/R[0][2],C=[K(2),K(4)];
   L.forEach((l,q)=>{const y=q?top+rh*4+g:top;h+=box(.7,y,w1,rh*4,C[q])+text(1,y-11,q?'Vector search':'BM25',{b:1,c:C[q]});l.forEach((d,i)=>{const yy=y+rh*(i+.5);pos[q].push(yy);if(d==='B')h+=rect(3,yy-rh/2+2,w1-5,rh-4,K(1),.16);h+=text(10,yy,`${i+1}`)+text(w1*.5,yy,d,{b:1,c:INK})})});
   h+=text(1,18,m?'exact words':'')+'';
   R.forEach(([d,v,s],i)=>{const yy=top+r2*(i+.5),both=v.length>1;L.forEach((l,q)=>{const j=l.indexOf(d);if(j>=0){const a=w1+3,b=x2-4;h+=path(`M${f(a)} ${f(pos[q][j])}C${f((a+b)/2)} ${f(pos[q][j])} ${f((a+b)/2)} ${f(yy)} ${f(b)} ${f(yy)}`,both?K(1):RULE,both?2.4:1.2)}});
    if(both)h+=rect(x2,yy-r2/2+1,w2,r2-2,K(1),.14);h+=text(x2+7,yy,`${i+1}`)+text(x2+(m?26:22),yy,d,{b:1,c:INK});let z=x2+(m?44:36);const srcs=L.map((l,q)=>l.includes(d)?q:-1).filter(q=>q>=0);v.forEach((p,j)=>{h+=rect(z,yy-6,p*U-1,12,C[srcs[j]],.85);z+=p*U});h+=text(x2+w2-4,yy,s.toFixed(4).replace('0.',m?'0.':'.'),{a:'end',b:both,c:both?K(1):''})});
   h+=title(x2,9,m?'RRF merge, k = 60':'RRF, k = 60',1)+text(x2,30,wide?'each list adds 1 / (60 + rank)':m?'adds 1 / (60 + rank)':'1/(60 + rank)');
   h+=line(x3-(m?12:8),0,x3-(m?12:8),H,LINE)+text(x3,9,'k = 1',{b:1})+text(x3,30,wide?'the top counts more':m?'top counts more':'top wins');
   R1.forEach(([d,v,s],i)=>{const yy=top+r2*(i+.5),both=v.length>1;if(both)h+=rect(x3,yy-r2/2+1,w3,r2-2,K(1),.14);h+=text(x3+7,yy,`${i+1}`)+text(x3+(m?26:20),yy,d,{b:1,c:INK})+text(W-6,yy,s.toFixed(2),{a:'end',b:both,c:both?K(1):''})});
   return size(W,h.replace('>exact words<','><'))}};

 /* 9.2: 800 tokens cut into chunks, and three places where an 80-token answer can start */
 const cuts={alt:'A ruler of 800 tokens with chunks 0 to 299, 250 to 549 and 500 to 799, which overlap by 50. An answer at token 100 lies whole in chunk 1. An answer at token 255 is cut at the end of chunk 1 but lies whole in chunk 2, thanks to the overlap. An answer at token 230 lies whole in no chunk. With overlap 50, 88% of positions are whole; without, 73%',
  h:W=>W>=440?232:262,min:200,
  still(W,H){
   const m=W>=440,wide=W>=540,U=(W-2)/800,x=t=>1+t*U,top=26,cb=Math.min(34,(H-60)/6),y1=top,y2=top+cb+7,yr=y2+cb+16;let h='';
   h+=title(0,9,m?'Chunks of 300 tokens, each starts 250 after the last':'300 tokens, one every 250',1);
   [[0,y1],[250,y2],[500,y1]].forEach(([a,y],i)=>h+=box(x(a),y,300*U,cb,K(1),'',mix(K(1),11))+text(x(a)+(a?x(50)-x(0):0)+9,y+cb/2,`chunk ${i+1}`,{b:1,c:INK})+(m?text(x(a)+(a?x(50)-x(0):0)+66,y+cb/2,`${a}–${a+299}`):''));
   for(const a of[250,500])h+=rect(x(a),y1-2,50*U,y2+cb-y1+4,K(1),.22);
   h+=line(x(0),yr,x(800),yr,EDGE);for(let t=0;t<=800;t+=50)h+=line(x(t),yr,x(t),yr+(t%100?4:7),EDGE);
   for(const t of m?[0,100,200,300,400,500,600,700,800]:[0,200,400,600,800])h+=text(x(t)+(t===800?0:0),yr+17,t,{a:t?(t===800?'end':'middle'):'start'});
   const ya=yr+40,rr=(H-ya-2)/3,bb=Math.min(18,rr-6);
   [[100,OK,m?'whole in chunk 1':'whole in chunk 1'],[255,OK,wide?'cut in chunk 1, whole in chunk 2: the overlap saves it':m?'whole in chunk 2, saved by the overlap':'whole in chunk 2 (overlap)'],[230,HOT,wide?'whole in no chunk: 80 is longer than the overlap, 50':'whole in no chunk: 80 > 50']].forEach(([a,c,s],i)=>{const y=ya+rr*(i+.5);
    h+=line(x(300),y-rr/2+1,x(300),y+bb/2+2,RULE,DASH)+line(x(250),y-rr/2+1,x(250),y+bb/2+2,RULE,DASH);h+=rect(x(a),y-bb/2,80*U,bb,c,.9)+(m?text(x(a+40),y,'80',{a:'middle',b:1,c:ON}):'')+text(x(a+80)+9,y,s,{b:1,c,h:1})});
   h+=m?title(0,ya+rr*1.5,'an answer',2)+text(0,ya+rr*2.5,'at 3 places'):title(0,ya+rr*.5,'',2);
   return size(W,h)}};

 /* 9.6: the ranked list the bot really saw, and the same list with the version filter */
 const OLD=[['refund policy v1','14 days',.83],['refund policy v1','14 days',.81],['refund policy v1','14 days',.80],['refund policy v1','14 days',.79],['refund policy v1','14 days',.77],['refund policy v2','30 days',.74],['another page','',.40],['another page','',.30]];
 const stale={alt:'The eight best chunks for the refund question. Five old copies of the policy, 14 days, score 0.83 to 0.77 and fill the top 5; the new policy, 30 days, scores 0.74 and comes sixth, so the LLM never sees it. With a filter on the latest version the new policy is first and the answer is right',
  h:W=>W>=440?288:392,min:236,
  still(W,H){
   const m=W>=440,wide=W>=540,lw=m?W*.55:W,rh=m?(H-88)/8:22,top=30;let h='';
   const list=(x,w,rows,cut,y0)=>{let o='';rows.forEach(([a,b,s],i)=>{const y=y0+rh*(i+.5)+(i>=cut?10:0),good=b==='30 days',bad=b==='14 days',c=good?OK:bad?HOT:GREY,bw=w*.17;
     o+=(b?rect(x,y-rh/2+1.5,w,rh-3,c,i<cut?.15:.06):'')+text(x+7,y,`${i+1}`)+text(x+24,y,a,{c:b?INK:''})+text(x+w*(m?.57:.56),y,b,{a:'middle',b:1,c})+rect(x+w-bw-(m?34:36),y-4,s*bw,8,c,.75)+text(x+w-5,y,s.toFixed(2),{a:'end'})});return o};
   h+=title(0,9,wide?'What the retriever found':'Retrieved',1);h+=text(lw-5,9,'score',{a:'end'})+list(0,lw,OLD,5,top)+line(0,top+rh*5+5,lw,top+rh*5+5,INK,' stroke-width="1.6" stroke-dasharray="6 4"')+text(lw-5,top+rh*5+5,'the LLM gets the top 5',{a:'end',b:1,c:INK,h:1});
   const y=top+rh*8+(m?18:18);h+=box(.7,y,lw-1.4,38,HOT,'','var(--hotbg)')+text(10,y+19,m?'LLM: “Refunds close after 14 days”':'LLM: “14 days”',{b:1,c:HOT})+(wide?text(lw-10,y+19,'wrong',{a:'end',b:1,c:HOT}):'');
   const x=m?lw+(wide?26:18):0,w=W-x-1,y0=m?0:y+60;if(m)h+=line(x-(wide?13:9),0,x-(wide?13:9),H,LINE);else h+=line(0,y0-13,W,y0-13,LINE);
   h+=title(x,y0+9,'Latest version only',2);
   [['refund v2','30 days',.74],['another page','',.40],['another page','',.30]].forEach(([a,b,s],i)=>{const yy=y0+top+rh*(i+.5);h+=(b?rect(x,yy-rh/2+1.5,w,rh-3,OK,.15):'')+text(x+7,yy,`${i+1}`)+text(x+24,yy,a,{c:b?INK:''})+(b?text(x+w*.66,yy,b,{a:'middle',b:1,c:OK}):'')+text(x+w-5,yy,s.toFixed(2),{a:'end'})});
   if(m){const q=y0+top+rh*3.9;['The index job adds chunks','but never deletes old ones.','Fix: delete all chunks of the','document, then insert v2.'].forEach((s,i)=>h+=text(x,q+18*i,s,i>1?{c:INK,b:1}:{}));h+=box(x,y,w,38,OK,'',mix(OK,10))+text(x+10,y+19,'LLM: “30 days”',{b:1,c:OK})}
   return size(W,h)}};

 /* 10.2: the three calls of the code, check by check */
 const calls={alt:'The tool schema, search_hotels with a required string city, is part of every prompt. Three calls the LLM may write: city Delft in quotes passes all four checks, the function runs and returns hotel A for 95. City Delft without quotes stops at the JSON check. City 7 stops at the type check. Both errors go back to the LLM as plain text, so it can write the call again',
  h:W=>W>=440?272:322,min:232,
  still(W,H){
   const m=W>=440,wide=W>=540;let h='';const sh=38,by=sh+34,foot=30,rh=(H-by-foot)/3,cx0=m?W*.4:W*.5,cs=m?W*.068:W*.115,rx=m?W*.69:0;
   h+=box(.7,.7,W-1.4,sh,K(1))+title(9,sh/2,'Tool schema',1)+text(W>=540?122:116,sh/2,m?'search_hotels(city: string, required)':'search_hotels(city)',{c:INK})+(wide?text(W-10,sh/2,'in every prompt',{a:'end'}):'');
   h+=text(0,by-13,'The LLM writes',{b:1});const ck=['tool','JSON','city','type'];ck.forEach((s,i)=>h+=text(cx0+cs*(i+.5),by-13,s,{a:'middle',b:1}));if(m)h+=title(rx,by-13,'Goes back as text',3);
   [['{"city": "Delft"}',4,'[["A", 95]]','search_hotels ran'],['{"city": Delft}',1,'error: bad JSON','quotes missing'],['{"city": 7}',3,'error: city','must be string']].forEach(([c,stop,res,r2],i)=>{const y=by+rh*(i+.5),ok=stop===4,col=ok?OK:HOT,yy=m?y:y-rh*.18;
    h+=line(0,by+rh*i,W,by+rh*i,LINE)+`<g style="font-family:ui-monospace,Menlo,monospace">${text(0,yy,esc(c),{c:INK})}</g>`;
    h+=line(cx0+cs*.5,yy,cx0+cs*(Math.min(stop,3)+.5),yy,col,' stroke-width="1.6"');
    for(let j=0;j<4;j++){const x=cx0+cs*(j+.5),pass=j<stop,on=j<=stop;h+=on?dot(x,yy,9,pass?OK:HOT)+(pass?path(`M${f(x-4)} ${f(yy)}l3 3.4l5 -6.6`,ON,1.9):path(`M${f(x-3.4)} ${f(yy-3.4)}l6.8 6.8M${f(x+3.4)} ${f(yy-3.4)}l-6.8 6.8`,ON,1.9)):`<circle cx="${f(x)}" cy="${f(yy)}" r="8" fill="none" stroke="${RULE}" stroke-width="1.4"/>`}
    if(m)h+=arr(cx0+cs*(Math.min(stop,3)+.5)+12,yy,rx-6,yy,col)+text(rx,yy-9,res,{b:1,c:col})+(ok?title(rx,yy+10,wide?'the function ran':'function ran',2):text(rx,yy+9,r2+(i===2?'':''),i===2?{b:1,c:col}:{}));
    else h+=text(0,y+rh*.24,ok?res:i===2?'error: city must be string':res,{b:1,c:col})});
   h+=line(0,by+rh*3,W,by+rh*3,LINE)+text(0,H-10,m?'A bad call costs one step: the LLM reads the error and writes the call again.':'The LLM reads the error and tries again.',{b:1,c:INK});
   return size(W,h)}};

 /* 14.2: the expected cost of the four actions; the lowest line is the policy */
 const policy={alt:'Expected cost of four actions against the fraud probability p, on a log scale. Approve costs 200p and is cheapest below 0.6%. A step-up check, 1 + 40p, is cheapest from 0.6 to 5%. Manual review, 3 euros, from 5 to 70%. Block, 10(1 − p), above 70%. Of 200,000 payments a day 169,415 are approved, 23,582 get a step-up, 6,588 go to review although analysts manage 3,000, and 415 are blocked',
  h:W=>W>=440?290:318,min:240,
  still(W,H){
   const m=W>=440,wide=W>=540,L=30,x=p=>L+(Math.log10(p)+3)/3*(W-L-2),top=24,ph=H-top-(m?104:122),y=c=>top+ph*(1-c/11),A=[['Approve',p=>200*p,.001,.00625,OK,'169,415'],['Step-up',p=>1+40*p,.00625,.05,K(4),'23,582'],['Review',p=>3,.05,.7,K(2),'6,588'],['Block',p=>10*(1-p),.7,1,HOT,'415']],X=rng(-3,0,160).map(e=>10**e);let h='';
   h+=title(0,9,m?'Expected cost of each action, in €: the lowest line wins':'Cost of each action, €',1);
   for(const c of[0,3,10])h+=line(L,y(c),W,y(c),LINE)+text(L-6,y(c),c,{a:'end'});
   A.forEach(([n,g,a,b,c])=>{h+=rect(x(a),top,x(b)-x(a),ph,c,.07);const seg=(P,w,o)=>path(P.filter(p=>g(p)<=11).map((p,i)=>`${i?'L':'M'}${f(x(p))} ${f(y(g(p)))}`).join(''),c,w,` opacity="${o}"`);h+=seg(X,1.4,.45)+seg([a,...X.filter(p=>p>a&&p<b),b],4,1)});
   const lb=(p,c,s,k,a)=>text(x(p),y(c),s,{b:1,c:A[k][4],h:1,a:a||'start'});h+=lb(.0335,8.2,m?'approve: 200 p':'200 p',0,'end')+lb(m?.085:.08,m?4.5:5.6,wide?'step-up: 1 + 40 p':'1 + 40 p',1,'end')+lb(m?.12:.1,2.3,m?'review: always 3':'review: 3',2)+lb(.0013,9.2,m?'block: 10 (1 − p)':'block: 10 (1−p)',3);
   const yb=top+ph;for(const[p,s]of[[.001,'0.1%'],[.00625,'0.6%'],[.05,'5%'],[.7,'70%']])h+=line(x(p),yb,x(p),yb+5,EDGE)+text(x(p),yb+15,s,{a:p<.002?'start':'middle',b:p>.002,c:p>.002?INK:''});h+=text(W,yb+15,m?'p':'',{a:'end'})+(m?text((x(.05)+x(.7))/2,yb+15,'probability of fraud',{a:'middle'}):'');
   /* where one day of payments goes */
   const y0=yb+30,bh=30;h+='';A.forEach(([n,g,a,b,c,q],i)=>{const x1=i?x(a):x(a),w=x(b)-x1,sm=w<56;h+=rect(x1+1,y0,w-2,bh,c,i===2?1:.85)+(sm?'':text(x1+w/2,y0+bh/2,n.toLowerCase(),{a:'middle',b:1,c:ON}));h+=text(sm?W:x1+w/2,y0+bh+14,q,{a:sm?'end':'middle',b:i===2,c:i===2?HOT:INK})});
   h+=title(0,y0+bh/2,'',2)+text(W,y0-2,'',{});
   h+=title(0,H-11,m?'200,000 payments a day: 6,588 reviews, but the analysts manage 3,000':'6,588 reviews, analysts manage 3,000',3);
   return size(W,h)}};

 /* 14.4: which frauds ever get a label */
 const selective={alt:'Two bell curves of the live model’s score, good payments and fraud, with a cut at the top 2%. Everything right of the cut is blocked and never gets a label: 62 of 100 frauds. Only the 38 frauds on the left are ever labelled. Below, 200 blocked payments as dots; a random 5%, ten of them, is let through and gets a label, each with weight 20',
  h:W=>W>=440?300:322,min:250,
  still(W,H){
   const m=W>=440,wide=W>=540,x=s=>(s+3.2)/9*W,cut=x(2.2),top=44,low=m?96:114,ph=H-top-low,X=rng(-3.2,5.8,140),d=(mu,k)=>X.map((v,i)=>`${i?'L':'M'}${f(x(v))} ${f(top+ph-npdf(v,mu,1)/.4*(ph-8)*k)}`).join('');let h='';
   h+=rect(cut,top-6,W-cut,ph+6,HOT,.06)+hatch(cut,top-6,W-cut,ph+6,mix(HOT,22));
   h+=area(d(0,1)+`V${f(top+ph)}H0z`,GREY,.25)+path(d(0,1),GREY,1.8)+area(d(2.5,1)+`V${f(top+ph)}H0z`,HOT,.16)+path(d(2.5,1),HOT,2.2);
   h+=line(0,top+ph,W,top+ph,EDGE)+line(cut,top-14,cut,top+ph,INK,' stroke-width="2"');
   h+=text(0,9,m?'Approved: a label comes later':'Approved: labelled',{b:1})+text(0,28,m?'38 of 100 frauds':'38 of 100 frauds',{c:HOT})+title(cut+7,9,m?'Blocked: no label, ever':'Blocked: no label',1)+text(cut+7,28,'62 of 100 frauds',{b:1,c:HOT});
   h+=text(x(0),top+ph*.62,'good',{a:'middle',b:1,h:1})+text(x(3.05),top+ph*.62,'fraud',{a:'middle',b:1,c:HOT,h:1})+text(0,top+ph+14,m?'score of the live model (curves not to scale: fraud is 1%)':'live model score →')+text(m?cut:W,top+ph+14,m?'':'blocks the top 2%',{a:'end'})+(wide?text(W,top+ph+14,'cut: top 2%',{a:'end'}):'');
   /* 200 blocked payments, ten let through */
   const y0=top+ph+34,dw=m?W*.47:W,cols=50,p=(dw-4)/cols,r=Math.min(2.7,p*.34),R=rnd(4),S=new Set();while(S.size<10)S.add(R()*200|0);
   h+=title(0,y0,'let a random 5% of the blocks through',3).replace('let a random 5% of the blocks through',m?'Let a random 5% of blocks through':'let a random 5% of blocks through');
   for(let i=0;i<200;i++)h+=dot(3+(i%cols)*p,y0+18+Math.floor(i/cols)*Math.min(8,p*1.15),S.has(i)?r+1.4:r,S.has(i)?K(3):HOT,S.has(i)?1:.35);
   const tx=m?W*.53:0,ty=m?y0:y0+62;
   if(m)h+=title(tx,ty,'AUC of a new model',2)+[['all rows, the truth','0.977',OK],['approved only','0.955',HOT],[wide?'with the 5%, each counted 20 times':'with the 5%, weight 20','0.975',K(3)]].map(([s,v,c],i)=>text(tx,ty+18+16*i,s)+text(W,ty+18+16*i,v,{a:'end',b:1,c})).join('');
   else h+=title(0,ty,'AUC 0.955 biased, 0.975 with it',2);
   return size(W,h)}};

 /* 15.1: the backtest of the code, and which lag is known at the origin */
 const backtest={alt:'Backtest: 19 forecast origins, 14 days apart. At each origin the model trains on the history before it and is scored on the next 14. Below, one origin: to forecast day 10, lag 14 points to day −4, which is known; lag 7 points to day 3, which is still in the future, so using it would leak',
  h:W=>W>=440?294:306,min:236,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?82:62,x=d=>L+d/730*(W-L-2),top=24,rows=[[450,'origin 1'],[464,'origin 2'],[478,'origin 3'],null,[702,'origin 19']],zh=m?128:136,rh=(H-top-zh-12)/rows.length,b=Math.min(14,rh-5);let h='';
   h+=title(0,9,m?'Backtest: train on the past, score the next 14 days, move on':'Train on the past, score 14 days',3);
   rows.forEach((r,i)=>{const y=top+rh*(i+.5);if(!r){h+=text(x(0),y,'… every 14 days');return}const[o,n]=r;h+=text(0,y,n,{b:!i})+rect(x(0),y-b/2,x(730)-x(0),b,SOFT,1,` stroke="${LINE}"`)+rect(x(0),y-b/2,x(o)-x(0)-1,b,K(4),.45)+rect(x(o),y-b/2,Math.max(5,x(o+14)-x(o)),b,K(3))+(i?'':text(x(o/2),y,'history up to day 449',{a:'middle',b:1,c:INK}))+(i===4?'':'');if(!i&&m)h+=text(x(o+14)+8,y,'score 14 days',{c:K(3),b:1})});
   /* one origin, day by day */
   const y0=H-zh+(m?4:4);h+=line(0,y0-8,W,y0-8,LINE)+title(0,y0+8,m?'One origin: which lag may forecast day 10?':'Which lag may forecast day 10?',2);
   const D0=-9,D1=13,n=D1-D0+1,cw=(W-2)/n,cx=d=>1+(d-D0+.5)*cw,cy=y0+74,cs=Math.min(cw-3,20);
   for(let d=D0;d<=D1;d++){const fut=d>=0,t=d===10;h+=`<rect x="${f(cx(d)-cs/2)}" y="${f(cy-cs/2)}" width="${f(cs)}" height="${f(cs)}" rx="3" fill="${fut?BG:mix(K(4),40)}" stroke="${t?K(3):fut?RULE:K(4)}" stroke-width="${t?2.4:1.2}"${fut&&!t?DASH:''}/>`+(cw>=17?text(cx(d),cy+cs/2+11,String(d).replace('-','−'),{a:'middle',b:t||d===-4||d===3,c:t?K(3):''}):t||d===-4||d===3?text(cx(d),cy+cs/2+11,String(d).replace('-','−'),{a:'middle',b:1}):'')}
   h+=line((cx(-1)+cx(0))/2,cy-cs/2-24,(cx(-1)+cx(0))/2,cy+cs/2+18,INK,' stroke-width="1.8"')+text((cx(-1)+cx(0))/2-6,H-9,m?'known, before the origin':'known',{a:'end',b:1})+text((cx(-1)+cx(0))/2+6,H-9,m?'the future: not known yet':'not known yet',{});
   const arc=(a,b,hh,c)=>path(`M${f(cx(a))} ${f(cy-cs/2-3)}C${f(cx(a)-cw)} ${f(cy-cs/2-hh)} ${f(cx(b)+cw)} ${f(cy-cs/2-hh)} ${f(cx(b))} ${f(cy-cs/2-7)}`,c,2)+head(cx(b),cy-cs/2-2,'down',c);
   h+=arc(10,-4,46,OK)+arc(10,3,26,HOT)+text(cx(-4)-8,cy-cs/2-26,'lag 14: known',{b:1,c:OK,h:1,a:m?'middle':'middle'}).replace(/x="[^"]*"/,`x="${f(Math.max(48,cx(-4)-(m?30:0)))}"`)+text(Math.min(W,cx(10)+cw*(m?.6:.4)),cy-cs/2-26,'lag 7: leak',{b:1,c:HOT,h:1,a:'start'}).replace(/x="[^"]*"/,`x="${f(W)}"`).replace('text-anchor="start"','text-anchor="end"');
   return size(W,h)}};

 /* 18.1: precision and recall share the same true positives (the counts the code prints) */
 const pr={alt:'Two bars that share one part. The model flags 295 items: 168 are real positives, 127 are false alarms, so precision is 168 of 295, 0.57. There are 200 real positives: 168 are found and 32 missed, so recall is 168 of 200, 0.84. A higher threshold shrinks the flagged bar',
  h:W=>W>=440?216:230,min:184,
  still(W,H){
   const m=W>=440,U=(W-2)/327,x0=32*U+1,top=m?40:44,b=Math.min(44,(H-top-60)/2),y1=top,y2=top+b+34,TP=168*U,FP=127*U,FN=32*U;let h='';
   h+=rect(x0,y1-6,TP,y2+b-y1+12,OK,.12);
   h+=text(x0,m?22:24,m?'Flagged by the model at t = 1: 295':'Flagged at t = 1: 295',{b:1})+rect(x0,y1,TP-1,b,OK,.9)+rect(x0+TP+1,y1,FP-1,b,HOT,.85)+text(x0+TP/2,y1+b/2,m?'168 true positives':'168 TP',{a:'middle',b:1,c:ON})+text(x0+TP+FP/2,y1+b/2,m?'127 false alarms':'127 FP',{a:'middle',b:1,c:ON});
   h+=text(1,y2-15,'Real positives: 200',{b:1,h:1})+rect(1,y2,FN-1,b,HOT,.45)+rect(x0,y2,TP-1,b,OK,.9)+text(1+FN/2,y2+b/2,'32',{a:'middle',b:1,c:INK})+text(x0+TP/2,y2+b/2,m?'the same 168, found':'the same 168',{a:'middle',b:1,c:ON});
   h+=text(x0+TP+10,y2+b/2-(m?9:9),m?'32 missed: FN':'32 missed',{c:HOT,b:1})+text(x0+TP+10,y2+b/2+9,m?'673 rightly left alone: TN':'673 left alone');
   h+=title(m?1:1,H-11,m?'Precision = 168 / 295 = 0.57':'P = 168/295 = .57',2)+title(W*.53,H-11,m?'Recall = 168 / 200 = 0.84':'R = 168/200 = .84',2);
   return size(W,h)}};

 /* 18.2: the same model and threshold on common and on rare positives, per 1,000 items */
 const rare={alt:'1,000 items as dots, twice, with the same model and threshold: it finds 84% of the positives and flags 16% of the negatives. With 200 positives, 168 true and 127 false flags: precision 57%. With 10 positives, 8 true and 157 false flags: precision 5%. ROC-AUC is 0.92 both times, PR-AUC falls',
  h:W=>W>=440?296:280,min:240,
  still(W,H){
   const m=W>=440,wide=W>=540,sp=22,gap=m?28:16,pw=(W-gap)/2,cols=40,p=(pw-2)/cols,top=48,bot=m?64:64,rows=29,q=Math.min(p*1.05,(H-top-bot-sp)/rows),r=Math.min(p,q)*.36;let h='';
   [[.2,168,127,32,'20% positives'],[.01,8,157,2,'1% positives']].forEach(([pi,tp,fp,fn,t],i)=>{const x0=i*(pw+gap),fl=tp+fp,n=[],put=(a,c,o,y0,k)=>{for(let j=0;j<a;j++){const z=k+j;h+=dot(x0+r+1+(z%cols)*p,y0+Math.floor(z/cols)*q,r,c,o)}return k+a};
    h+=text(x0,9,t,{b:1})+text(x0,29,`${fl} flagged:`)+text(x0+(wide?82:74),29,`${tp} right`,{b:1,c:OK})+(m?text(x0+(wide?146:130),29,`${fp} wrong`,{b:1,c:HOT}):'');
    put(fp,HOT,.9,top,put(tp,OK,1,top,0));const y1=top+Math.ceil(295/cols)*q+sp;h+=text(x0,y1-12,wide?'not flagged:':m?'left alone:':'missed')+text(x0+(m?wide?78:66:52),y1-12,m?`${fn} missed`:String(fn),{b:1,c:INK});put(1000-fl-fn,GREY,.38,y1,put(fn,INK,.75,y1,0));
    if(i)h+=line(x0-gap/2,0,x0-gap/2,H,LINE);
    h+=title(x0,H-36,m?'ROC-AUC 0.92':'ROC 0.92',1)+(wide?text(x0+pw,H-36,i?'finds 8 of 10, FPR 16%':'recall 84%, FPR 16%',{a:'end'}):'')+title(x0,H-11,`PR-AUC ${C18.ap(pi).toFixed(2)}`,2).replace('PR-AUC',m?'PR-AUC':'PR')+text(x0+pw,H-11,`${m?'precision ':''}${Math.round(100*tp/fl)}%`,{a:'end',b:1,c:i?HOT:OK})});
   return size(W,h)}};

 /* 23.5: the scores computed for six tokens, with and without the cache */
 const kv={alt:'Generating six tokens. Without a cache every step computes the whole square of scores again: 1, 4, 9, 16, 25 and 36, 91 in all. With a KV cache each step adds one row, 1 to 6 scores, 21 in all, and reads the keys and values stored by the earlier steps. For 4,096 tokens the totals are 23 billion against 8.4 million per head',
  h:W=>W>=540?296:W>=440?268:280,min:224,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?96:0,g=m?14:9,n=6,s=Math.min((W-L-g*5-2)/21,(H-(m?96:128))/12),top=m?28:44;let h='',X=[],x=L;for(let t=1;t<=n;t++){X.push(x);x+=t*s+g}
   const y1=top,y2=y1+n*s+(m?26:46),cell=(a,b,c,o,ex='')=>`<rect x="${f(a+.8)}" y="${f(b+.8)}" width="${f(s-1.6)}" height="${f(s-1.6)}" rx="2" fill="${c}" fill-opacity="${o}"${ex}/>`;
   if(m)h+=title(0,y1+10,'No cache',3)+text(0,y1+32,'all pairs again')+text(0,y1+50,'91 scores',{b:1,c:HOT})+title(0,y2+10,'KV cache',1)+text(0,y2+32,'one new row')+text(0,y2+50,'21 scores',{b:1,c:OK});
   else h+=title(0,y1-14,'No cache: 91 scores',3)+title(0,y2-14,'KV cache: 21 scores',1);
   X.forEach((a,i)=>{const t=i+1;if(m||t>2)h+=text(a+t*s/2,m?9:9,wide&&t>2?`token ${t}`:`${t}`,{a:'middle'});
    for(let r=0;r<t;r++)for(let c=0;c<t;c++){h+=cell(a+c*s,y1+r*s,r===i?K(2):HOT,r===i?.9:.42);if(r===i)h+=cell(a+c*s,y2+r*s,K(2),.9);else if(!c)h+=`<rect x="${f(a+.8)}" y="${f(y2+r*s+.8)}" width="${f(t*s-1.6)}" height="${f(s-1.6)}" rx="2" fill="none" stroke="${RULE}" stroke-dasharray="2 3"/>`}});
   const yk=y2+n*s+(m?14:14);h+=m?rect(L,yk-5,10,10,K(2),.9)+text(L+16,yk,'new')+rect(L+52,yk-5,10,10,HOT,.42)+text(L+68,yk,'done before')+`<rect x="${L+(wide?152:144)}" y="${f(yk-5)}" width="10" height="10" rx="2" fill="none" stroke="${RULE}" stroke-dasharray="2 3"/>`+text(L+(wide?168:160),yk,wide?'not computed again: its keys and values are stored':'not computed: K, V are stored'):'';
   h+=text(0,H-9,m?'A whole 4,096-token answer, per head: 23 billion scores, or 8.4 million cached.':'4,096 tokens: 23 billion vs 8.4 million',{b:1,c:INK});
   return size(W,h)}};

 /* 13.4: how the 20,000 impressions of the code's three runs were spread over the 20 items */
 const XQ=[.131,.061,.018,.013,.165,.183,.125,.149,.113,.188,.165,.011,.173,.016,.149,.043,.174,.113,.067,.09],
  XS=[[20000,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[484,115,93,95,542,115,104,109,122,16004,117,108,182,112,103,117,1199,93,83,103],[281,86,40,34,781,6705,319,446,84,8006,539,37,997,39,103,34,1120,128,86,135]];
 const explore={alt:'Three bar charts of who got the 20,000 impressions; the 20 items are sorted by their true click rate. Top only gives all of them to one item with a click rate of 0.131. ε-greedy gives 16,004 to the best item, 0.188, and at least 83 to every other. Thompson sampling gives 8,006 to the best and 6,705 to the second best',
  h:W=>W>=440?288:316,min:236,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?W*.3:0,ids=[...Array(20).keys()].sort((a,b)=>XQ[a]-XQ[b]),cw=(W-L)/20,axis=m?54:58,rh=(H-axis)/3,x=i=>L+i*cw;let h='';
   const T=[['Top only','one item gets everything','click rate 0.131',HOT],['ε-greedy, 10%','every item gets 80 or more','click rate 0.179',OK],['Thompson','the two best share most','click rate 0.174',OK]];
   T.forEach(([n,s,r,c],j)=>{const y=rh*j,b=y+rh-6,mx=rh-(m?22:38);if(j)h+=line(0,y,W,y,LINE);
    h+=title(0,y+(m?18:11),n,j+1);if(m)h+=text(0,y+38,wide?s:['one item gets all','all get ≥ 80','two best get most'][j])+text(0,y+56,r,{b:1,c});else h+=text(W,y+11,r,{a:'end',b:1,c});
    ids.forEach((id,i)=>{const v=XS[j][id];h+=v?rect(x(i)+1,b-Math.max(2,v/20000*mx),cw-2,Math.max(2,v/20000*mx),K(j+1),.9):rect(x(i)+1,b-1,cw-2,1,RULE);if(v>5000)h+=i===18?text(x(i)-4,b-v/20000*mx+4,nf(v),{a:'end',b:1,c:K(j+1)}):text(x(i)+(i>17?cw-1:cw/2),b-v/20000*mx-9,nf(v),{a:i>17?'end':'middle',b:1,c:K(j+1)})});
    h+=line(L,b,W,b,EDGE)});
   /* the true click rate under every column */
   const y0=H-axis+6,u=26/.188;ids.forEach((id,i)=>h+=rect(x(i)+1,y0+30-XQ[id]*u,cw-2,XQ[id]*u,id===9?OK:GREY,id===9?.9:.35));
   h+=text(m?0:0,m?y0+18:H-7,m?'true click rate':'true click rate →',{b:m})+(m?text(0,y0+36,'the model cannot see it'):'')+text(x(0),H-7,m?'0.011':'')+text(W,H-7,'best: 0.188',{a:'end',b:1,c:OK});const i0=ids.indexOf(0);h+=text(x(i0)+cw/2,H-7,'0.131',{a:'middle',b:1,c:HOT});
   return size(W,h)}};

 /* 14.3: the seven payments of the code on a time axis, one lane per device */
 const velocity={alt:'Seven payments on a time axis. Device d1 has four, all with card A, at 10:00, 10:03, 10:06 and 11:30. In the ten minutes before 10:06 card A paid three times, 292 euros in all; at 11:30 the window holds only one. Device d9 has three payments with three different cards, B, C and D, within four minutes',
  h:W=>W>=440?266:300,min:220,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?84:0,cut=W*.8,x=t=>L+26+t/9*(cut-L-60),xe=W-(m?40:28),xl=x(0)-25,C={A:K(1),B:K(2),C:K(3),D:K(4)};let h='';
   const y1=m?H*.3:H*.31,y2=m?H*.76:H*.77,r=m?15:13;
   const lane=(y,n,s)=>(m?text(0,y-9,n,{b:1})+text(0,y+9,s):text(0,y-r-(n==='Device d1'?10:10),''))+line(L,y,W,y,RULE,' stroke-width="1.4"')+rect(cut-4,y-6,14,12,BG)+path(`M${f(cut-2)} ${f(y+6)}l4 -12M${f(cut+4)} ${f(y+6)}l4 -12`,EDGE,1.4);
   /* the ten-minute windows */
   h+=box(xl,y1-r-22,x(6)+r+5-xl,r*2+44,K(1),'',mix(K(1),9))+box(xe-r-7,y1-r-22,r*2+14,r*2+44,K(1),DASH,BG);
   h+=lane(y1,'Device d1','one card')+lane(y2,'Device d9','three cards');
   h+=title(xl,y1-r-34,m?'Velocity: card A in the 10 minutes up to 10:06':'Velocity: card A, last 10 min',1);
   const P=(t,y,c,e,tm)=>{const X=t>9?xe:x(t);return dot(X,y,r,C[c])+text(X,y,c,{a:'middle',b:1,c:ON})+text(X,y-r-10,'€'+e,{a:'middle',c:INK,h:1})+text(X,y+r+11,tm,{a:'middle',h:1})};
   h+=P(0,y1,'A',12,'10:00')+P(3,y1,'A',30,'10:03')+P(6,y1,'A',250,'10:06')+P(99,y1,'A',40,'11:30')+P(4,y2,'B',5,'10:04')+P(7,y2,'C',7,'10:07')+P(8.35,y2,'D',9,'10:08');
   h+=text(xl,y1+r+38,m?'3 payments, €292: unusual':'3 payments, €292',{b:1,c:HOT})+text(W,y1+r+38,m?'at 11:30: only 1':'only 1',{a:'end',b:1,c:OK});
   h+=title(m?0:0,y2-r-34,m?'Graph: how many cards has this device used?':'Graph: cards per device',2)+text(W,y2-r-34,m?'':'',{a:'end'})+text(m?xl:0,H-10,m?'3 different cards in 4 minutes: a ring, or a stolen batch':'Device d9: 3 cards in 4 minutes',{b:1,c:HOT});
   return size(W,h)}};

 /* 17.5: 1,000 payments, one fraud */
 const imbalance={alt:'1,000 payments as dots, one of them red: the fraud. A model that flags nobody is right 999 times, accuracy 99.9%, and finds 0 of 1 frauds. The first fix is the cut-off: set it from the costs, for example 4.8 percent. Counted by weight there are 999 good rows and 1 fraud; with pos_weight 999 both sides weigh the same',
  h:W=>W>=440?250:432,min:210,
  still(W,H){
   const m=W>=440,wide=W>=540,gw=m?W*.46:W,gh=m?H-30:170,cols=m?32:40,rows=Math.ceil(1000/cols),p=Math.min((gw-2)/cols,(gh-24)/rows),q=(gh-24)/rows,px=(gw-4)/cols,r=Math.min(px,q)*.34;let h='';
   h+=text(0,9,'1,000 payments',{b:1});const F=cols*Math.floor(rows*.38)+Math.floor(cols*.62);
   for(let i=0;i<1000;i++)h+=i===F?'':dot(3+(i%cols)*px,28+Math.floor(i/cols)*q,r,GREY,.42);
   const fx=3+(F%cols)*px,fy=28+Math.floor(F/cols)*q;h+=dot(fx,fy,r+2.2,HOT)+`<circle cx="${f(fx)}" cy="${f(fy)}" r="11" fill="none" stroke="${HOT}" stroke-width="1.8"/>`+text(fx+(m&&!wide?-16:16),fy-1,'the one fraud',{b:1,c:HOT,h:1,...(m&&!wide?{a:'end'}:{})});
   const x=m?gw+(wide?30:20):0,w=W-x,y=m?0:gh+18,st=m?(H-6)/3:(H-y)/3;
   h+=title(x,y+9,wide?'Always say p = 0.001':'Always p = 0.001',1)+text(x,y+30,'loss 0.0079: the one to beat',{c:INK});const yb=y+st*.72;h+=title(x,yb+9,wide?'Cut-off 0.5: it flags nobody':'Cut-off 0.5: no flags',2)+text(x,yb+30,m&&!wide?'99.9% right, 0 frauds':'999 of 1,000 right, 0 frauds found',{b:1,c:HOT});
   const y2=y+st*1.44;h+=text(x,y2+9,'First fix: the cut-off',{b:1,c:OK})+text(x,y2+30,wide?'set it from the costs, e.g. 4.8% (ch. 14)':m?'from the costs, e.g. 4.8%':'set it from the costs, e.g. 4.8% (ch. 14)',{c:INK});
   const y3=y+st*2.22;h+=title(x,y3-1,wide?'pos_weight 999: rows, by weight':'pos_weight 999',3)+rect(x,y3+11,w-4,18,GREY,.3)+rect(W-3,y3+11,3,18,HOT)+text(x+8,y3+20,m&&!wide?'999 good, 1 fraud':'before: 999 good, 1 fraud',{c:INK})+rect(x,y3+33,w/2-1,18,GREY,.3)+rect(x+w/2+1,y3+33,w/2-1,18,HOT,.9)+text(x+8,y3+42,m&&!wide?'999':'after: 999',{c:INK})+text(x+w/2+9,y3+42,'fraud 999',{b:1,c:'var(--onac)'});
   return size(W,h)}};

 /* 24.4: the six steps of the code (seed 0): which of the 8 tokens the grammar allows, and which one was picked */
 const TK=['{','}','"age"',': ','7','42','hi','EOS'],GS=[[[0],0,'{'],[[2],2,'{"age"'],[[3],3,'{"age": '],[[4,5],5,'{"age": 42'],[[1],1,'{"age": 42}'],[[7],7,'stop']];
 const grammar={alt:'Six steps, one row each, and the eight tokens of the vocabulary as columns. The grammar allows one token in most steps; every other cell is masked with minus infinity. In step 4 both 7 and 42 are allowed, with probability 0.11 and 0.89, and 42 is picked. The text grows to {"age": 42} and EOS stops it',
  h:W=>W>=440?270:290,min:220,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?52:22,gw=m?W*.66-L:W-L,cw=gw/8,top=50,rh=(H-top-(m?26:70))/6,tx=L+gw+(wide?22:14),mono=s=>`<g style="font-family:ui-monospace,Menlo,monospace">${s}</g>`;let h='';
   h+=title(0,9,m?'Grammar mask: which tokens may come next':'Grammar mask',1)+(m?title(tx,9,wide?'Text so far':'Text',2):'');
   TK.forEach((t,i)=>h+=mono(text(L+cw*(i+.5),36,esc(t).replace(': ',':'),{a:'middle',b:1})));
   GS.forEach(([al,pk,s],r)=>{const y=top+rh*r,b=Math.min(rh-4,30),yy=y+rh/2;h+=text(0,yy,m?`step ${r+1}`:r+1);
    for(let c=0;c<8;c++){const x=L+cw*c+1.5,ok=al.includes(c),on=pk===c;h+=`<rect x="${f(x)}" y="${f(yy-b/2)}" width="${f(cw-3)}" height="${f(b)}" rx="4" fill="${ok?mix(on?K(2):K(1),on?88:16):SOFT}" stroke="${ok?(on?K(2):K(1)):LINE}"/>`+text(x+cw/2-1.5,yy,ok?(al.length>1?(on?'.89':'.11'):'1'):'−∞',{a:'middle',b:ok,c:on?ON:ok?K(1):''})}
    if(m){h+=r===5?title(tx,yy,wide?'EOS: stop':'stop',3):mono(text(tx,yy,esc(s),{c:INK,b:r===4}))}});
   h+=m?rect(L,H-15,12,12,mix(K(2),88))+text(L+18,H-9,'picked')+rect(L+76,H-15,12,12,mix(K(1),16),1,` stroke="${K(1)}"`)+text(L+94,H-9,'allowed')+text(L+156,H-9,wide?'−∞ masked: probability 0':'−∞: masked, p = 0'):text(0,H-50,'Picked: { "age" : 42 } EOS',{b:1,c:INK})+title(0,H-26,'EOS stops it: {"age": 42}',3);
   return size(W,h)}};

 /* 22.2: real crc32 rows of real ids, and the two table sizes to scale */
 const hashing={alt:'Three user ids go through crc32 mod 1,000,000. u_83721 and u_1079027 land in the same row, 896,966, and must share its 64 numbers; u_131 has row 655,931. With 10 million IDs in 1 million rows, about 10 IDs share each row. To scale: a table with one row for each of 10 million ids takes 2.56 GB, the hashed table 256 MB',
  h:W=>W>=440?296:316,min:240,
  still(W,H){
   const m=W>=440,wide=W>=540,R=rnd(8),iw=m?W*.23:W*.3,tx=m?W*.44:W*.44,tw=W-tx-1,sH=66,top=28,gh=H-top-sH-(m?20:20),rows=['655,931','…','896,966','…'],rh=gh/4;let h='';
   h+=text(0,9,'user_id',{b:1})+title(m?iw+(wide?22:12):iw-2,9,'crc32',1)+text((m?iw+(wide?22:12):iw-2)+24,26,'mod 1 M')+title(tx+(m?0:22),9,m?'Embedding table: 1 M rows × 64':'1 M rows × 64',2);
   h+=box(tx,top,tw,gh,K(2));
   const vec=(x,y,w,n,c,sd)=>{const r=rnd(sd),b=w/n;let o='';for(let i=0;i<n;i++)o+=`<rect x="${f(x+i*b)}" y="${f(y-7)}" width="${f(b-1)}" height="14" fill="${c}" fill-opacity="${(.12+.8*r()).toFixed(2)}"/>`;return o},nx=tx+(m?66:58);
   rows.forEach((s,i)=>{const y=top+rh*(i+.5),sh=i===2;if(sh)h+=rect(tx+3,y-rh/2+2,tw-6,rh-4,HOT,.12);h+=text(tx+8,y,s,{b:sh,c:sh?HOT:''})+(i===3?text(nx,y,m?'about 10 IDs share each row':'10 IDs per row',{b:1,c:HOT}):i%2?'':vec(nx,y,W-nx-8,m?24:14,sh?HOT:K(2),i+3))});
   const ids=[['u_131',0,K(1)],['u_83721',2,HOT],['u_1079027',2,HOT]],ys=[top+rh*.5,top+rh*1.9,top+rh*3.1];
   ids.forEach(([s,t,c],i)=>{const y=ys[i],yt=top+rh*(t+.5)+(t?(i===1?-5:5):0);h+=box(.7,y-14,iw,28,c)+text(iw/2,y,s,{a:'middle',b:1,c:INK})+path(`M${f(iw+3)} ${f(y)}C${f((iw+tx)/2)} ${f(y)} ${f((iw+tx)/2)} ${f(yt)} ${f(tx-8)} ${f(yt)}`,c,1.8)+head(tx-1,yt,'right',c)});
   /* sizes */
   const y0=H-sH+4,L=m?W*.3:W*.36,U=(W-L-(m?64:58));h+=line(0,y0-10,W,y0-10,LINE);
   [['one row per ID, 10 M',1,'2.56 GB',GREY,.55],['hashed, 1 M rows',.1,'256 MB',K(2),.9]].forEach(([s,v,t,c,o],i)=>{const y=y0+10+i*24;h+=text(0,y,m?s:['10 M rows','1 M rows'][i],{b:i})+rect(L,y-8,U*v,16,c,o)+text(L+U*v+7,y,t,{b:1,c:i?K(2):''})});
   if(m)h+=text(W,y0+34,wide?'better: own rows for frequent IDs':'better: own rows if frequent',{a:'end',b:1,c:OK});
   return size(W,h)}};

 /* 25.3: W, A and B to scale, and the memory of a 7B model */
 const lora={alt:'The frozen matrix W, 4,096 by 4,096, is a square with 16.8 million weights. At the same scale the two trained matrices B, 4,096 by 8, and A, 8 by 4,096, would be lines thinner than a pixel, drawn a little thicker here, 65,536 weights together, 0.39%. Memory to fine-tune a 7B model: full 112 GB, LoRA about 14, QLoRA about 4',
  h:W=>W>=440?296:320,min:242,
  still(W,H){
   const m=W>=440,wide=W>=540,low=86,s=Math.min(m?W*.25:W*.3,H-low-44),y=30,cy=y+s/2;let h='',x=0;
   h+=title(0,9,m?'W: frozen':'W frozen',1)+`<rect x="1" y="${y}" width="${f(s)}" height="${f(s)}" rx="3" fill="${mix(K(1),16)}" stroke="${K(1)}" stroke-width="1.4"/>`+hatch(1,y,s,s,mix(K(1),28))+text(1+s/2,cy-9,'16.8 M',{a:'middle',b:1,c:INK,h:1})+text(1+s/2,cy+10,m?'4,096 × 4,096':'weights',{a:'middle',c:INK,h:1});
   x=s+(wide?18:12);h+=text(x,cy,m?'+ α/r ×':'+',{b:1})+(m?title(x+(wide?14:10),cy-22,'',3):'');x+=m?(wide?58:52):16;
   h+=title(x,9,m?'B and A: trained':'B, A trained',2)+rect(x+2,y,1.1,s,K(2))+text(x+10,y+s-9,m?'B: 4,096 × 8':'B',{b:1,c:K(2)})+rect(x+18,y,s,1.1,K(2))+text(x+18,y+15,m?'A: 8 × 4,096':'A',{b:1,c:K(2)});
   h+=text(x+18,cy-9,'65,536: 0.39%',{b:1,c:INK})+text(x+18,cy+9,'not to scale');
   const sx=W-s-1;if(m){h+=title(sx,9,'Merged',4)+`<rect x="${f(sx)}" y="${y}" width="${f(s)}" height="${f(s)}" rx="3" fill="${mix(K(4),18)}" stroke="${K(4)}" stroke-width="1.4"/>`+text(sx+s/2,cy-9,'same shape',{a:'middle',b:1,c:INK})+text(sx+s/2,cy+10,'no extra cost',{a:'middle',c:INK})+arr(sx-(wide?28:20),cy,sx-5,cy,K(4))}
   /* memory */
   const y0=H-low+14,L=m?104:62,U=(W-L-60)/112;h+=line(0,y0-16,W,y0-16,LINE);
   [['Full',0,HOT],['LoRA',1,K(2)],['QLoRA',2,K(3)]].forEach(([n,k,c],i)=>{const g=C25.mem(7e9,k,8),yy=y0+4+i*23;h+=text(0,yy,m?`7B, ${n}`:n,{b:1})+rect(L,yy-8,g*U,16,c,.85)+text(L+g*U+7,yy,`${g<10?g.toFixed(1):Math.round(g)} GB`,{b:1,c})});
   h+=text(W,y0+50,m?'without activations, r = 8':'r = 8',{a:'end'});
   return size(W,h)}};
 const cell=(x,y,w,h,v,c,s,o={})=>rect(x+.6,y+.6,w-1.2,h-1.2,c,Math.max(.04,v))+(s===''||s==null?'':text(x+w/2,y+h/2,s,{a:'middle',b:o.b,c:v>.62?ON:INK}));
 const n1=v=>(v<-.04?'−':'')+Math.abs(v).toFixed(1),frame=(x,y,w,h,c)=>rect(x,y,w,h,'none',1,` stroke="${c}" stroke-width="2"`);

 /* 2.2: the arithmetic for one vector, then three indexes to scale against one machine */
 const index={alt:'One vector is 768 numbers of 4 bytes, 3,072 bytes. Three indexes to scale against one 256 GB machine: 10 million items in float32 need 31 GB plus 3 GB of graph and fit; 100 million need 307 plus 26 GB and do not fit; the same 100 million in int8 need 77 plus 26 GB and fit',
  h:W=>214,min:176,
  still(W,H){
   const wide=W>=540,m=W>=440,U=(W-4)/340,x=g=>2+g*U,top=62,rh=(H-top-4)/3,b=Math.min(24,rh-25);let h='';
   h+=title(0,10,'One vector',1);const n=wide?48:m?36:26,cw=(W-2)/(n+3);
   for(let i=0;i<n+1;i++)h+=i===n-3?text(1+cw*(i+1.5),32,'…',{a:'middle',b:1}):i>n-3&&i<n?'':rect(1+cw*(i>n-3?i+2:i)+.5,24,cw-1.4,16,K(1),.35+.5*Math.abs(Math.sin(i*2.7)));
   h+=text(W,10,m?'768 numbers × 4 bytes = 3,072 bytes':'768 × 4 bytes = 3 KB',{a:'end',c:INK});
   h+=rect(x(0)-1,top-6,256*U+1,H-top+5,'none',1,` rx="8" stroke="var(--ink)" stroke-width="1.8"`)+rect(x(256)+1,top-6,W-x(256)-2,H-top+5,HOT,.06)+text(x(256)-7,top+7,'one machine, 256 GB',{a:'end',b:1});
   [['10M items',0,30.72,2.56,1],['100M items',0,307.2,25.6,1],['100M items, int8',3,76.8,25.6,3]].forEach(([s,k,v,g,c],i)=>{const y=top+rh*i,yb=y+22,t=v+g,over=t>256;
    h+=(k?title(9,y+9,s,k):text(9,y+9,s,{b:1}))+rect(x(0)+7,yb,(over?256:v)*U-7,b,K(c),.9);
    if(over)h+=rect(x(256),yb,(v-256)*U,b,HOT,.9)+rect(x(v)+1,yb,g*U-1,b,HOT,.5);else h+=rect(x(v)+1,yb,g*U-1,b,GREY,.6);
    h+=over?text(x(120),yb+b/2,m?'307 GB of vectors + 26 GB of graph':'307 + 26 GB',{a:'middle',b:1,c:ON})+text(W-4,y+9,'does not fit',{a:'end',b:1,c:HOT}):text(x(t)+8,yb+b/2,m?`${nf(v)} GB of vectors + ${nf(g)} GB of graph`:`${nf(v)} + ${nf(g)} GB`,{c:INK})});
   return size(W,h)}};

 /* 4.2: which rows train and which rows test, day by day */
 const split={alt:'Two grids with 100 days from left to right. In the random split the test rows are scattered over every day, next to training rows of the same day: AUC 0.84. In the time split days 0 to 79 train and days 80 to 99 test: AUC 0.68',
  h:W=>206,min:170,
  still(W,H){
   const m=W>=440,n=m?100:50,rows=5,cw=W/n,ph=(H-24)/2,g=Math.min(11,(ph-36)/rows);let h='',s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
   [['Random split',1,'AUC 0.84: too good',HOT],['Time split',2,'AUC 0.68: honest',OK]].forEach(([t,k,a,c],p)=>{const y=p*(ph+4)+27;
    h+=title(0,y-17,t,k)+text(W,y-17,m?a:a.slice(0,8),{a:'end',b:1,c});
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const te=p?i>=n*.8:R()<.2;h+=rect(cw*i+.4,y+g*j+.4,cw-.8,g-.8,te?K(p+1):GREY,te?1:.28)}
    if(p)h+=line(W*.8,y-6,W*.8,y+g*rows+5,INK,' stroke-width="1.8"')});
   h+=text(0,H-8,'day 0')+text(W*.8,H-8,'day 80',{a:'middle'})+text(W,H-8,'day 99',{a:'end'})+rect(W*.27,H-13,9,9,GREY,.4)+text(W*.27+14,H-8,'train')+rect(W*.43,H-13,9,9,K(1))+rect(W*.43+11,H-13,9,9,K(2))+text(W*.43+25,H-8,'test');
   return size(W,h)}};

 /* 4.5: four rows of the feature log, one event, three joins */
 const joins={alt:'The feature log of user a on a time axis: orders_7d is 1 on day 0, 4 on day 2, 5 on day 4 and 9 on day 8. The labelled event is on day 4 and writes the value 5 itself. A plain join picks 9, from four days later. An as-of join up to and including t picks 5, the event’s own order. A join strictly before t picks 4, the value serving saw',
  h:W=>W>=440?262:276,min:216,
  still(W,H){
   const wide=W>=540,m=W>=440,x0=wide?112:m?64:12,x=d=>x0+16+d/9.4*(W-x0-26),yl=50,bw=wide?56:m?44:36,rh=(H-102)/3;let h='';
   h+=rect(x(4)+2,16,W-x(4)-3,H-17,HOT,.06)+hatch(x(4)+2,16,W-x(4)-3,H-17,mix(HOT,15))+text(W-5,H-10,'after the event',{a:'end',b:1,c:HOT})+text(0,yl+9,wide?'orders_7d log':m?'log':'',{b:1});
   for(const[d,v]of[[0,1],[2,4],[4,5],[8,9]])h+=box(x(d)-bw/2,yl-8,bw,34,d===4?INK:EDGE,'',BG)+text(x(d),yl+9,String(v),{a:'middle',b:1,c:INK})+text(x(d),28,m?`day ${d}`:`d${d}`,{a:'middle',b:d===4,c:d===4?INK:'',h:1});
   h+=line(x(4),yl+27,x(4),H-2,INK,' stroke-width="2"')+text(x(4)+7,6,m?'the event is an order: 4 becomes 5':'event t',{b:1,c:INK,a:m?'middle':'start'});
   [['Join on user',1,8,9,HOT,wide?'latest value, 4 days in the future':m?'from 4 days later':'the future'],['As-of ≤ t',2,4,5,HOT,m?'counts the event itself':'itself'],['Before t',3,2,4,OK,m?'what serving saw':'as served']].forEach(([t,k,d,v,c,s],i)=>{const y=92+rh*i+rh*.5;
    h+=title(0,y-9,t+(m?': '+v:''),k)+text(0,y+10,`${s}`,{c:INK,h:1});
    const xe=x(d);h+=d===4?'':line(x(4),y,xe,y,c,' stroke-width="2"');h+=line(xe,y,xe,yl+34,c,' stroke-width="2" stroke-dasharray="4 3"')+head(xe,yl+28,'up',c)+dot(x(4),y,4,INK);
    h+=rect(xe-15,y-12,30,24,c,1,' rx="6"')+text(xe,y,String(v),{a:'middle',b:1,c:ON})});
   return size(W,h)}};

 /* 4.6: every column scored alone, then the honest model */
 const suspect={alt:'Bars of test AUC. All six columns together score 0.99. Alone, the columns score 0.84, 0.67, 0.49, 0.50, 0.49 and refund_issued 0.95. Without refund_issued the model scores 0.88. Below, a time line: the prediction happens at the payment, the refund is written days later, after the fraud report',
  h:W=>W>=440?276:290,min:226,
  still(W,H){
   const m=W>=440,wide=W>=540,lw=m?148:112,x=a=>lw+Math.max(0,a-.5)/.5*(W-lw-40),rows=[['All 6 columns',.99,1],['column 0',.84,2],['column 1',.67,2],['column 2',.49,2],['column 3',.5,2],['column 4',.49,2],['refund_issued',.95,2],['Without it',.88,3]],bot=66,rh=(H-bot-20)/8.6;let h='',y=20;
   h+=line(x(.5),14,x(.5),H-bot-4,EDGE,DASH)+text(x(.5),6,m?'0.5 = coin flip':'0.5',{a:m?'start':'middle'})+text(W,6,'test AUC',{a:'end'});
   rows.forEach(([s,a,k],i)=>{if(i===1||i===7)y+=rh*.3;const c=i===0||i===6?HOT:i===7?OK:K(2),b=Math.min(16,rh-4),alone=i>0&&i<7;
    h+=(i===0||i===7?title(0,y+rh/2,s,k):text(alone?20:0,y+rh/2,s,{b:i===6,c:i===6?HOT:INK}))+rect(x(.5),y+(rh-b)/2,x(a)-x(.5),b,c,alone&&i<6?.45:.95)+text(x(a)+6,y+rh/2,a.toFixed(2),{b:1,h:1,c:alone&&i<6?'':c});y+=rh});
   h+=line(8,20+rh*1.4,8,20+rh*7.2,K(2),' stroke-width="2"')+dot(8,20+rh*4.3,8,K(2))+text(8,20+rh*4.3,'2',{a:'middle',b:1,c:ON});
   const t=H-34;h+=line(4,t,W-4,t,EDGE,' stroke-width="1.6"');
   [[4,'payment','predict here',INK,'start'],[W*.5,m?'fraud report':'report',m?'days later':'later',GREY,'middle'],[W-4,m?'refund_issued written':'refund_issued',m?'not known at prediction time':'too late to use',HOT,'end']].forEach(([X,a,b,c,s])=>{h+=dot(X,t,5,c)+text(X,t-14,a,{a:s,b:1,c:c===GREY?INK:c})+text(X,t+16,b,{a:s})});
   return size(W,h)}};

 /* 6.2: an example of three hours of one key, at the hit rate of the page */
 const RQ=[[1,'M'],[5,'H'],[11,'H'],[16,'H'],[20,'H'],[45,'M'],[60,'H'],[73,'H'],[82,'M'],[88,'H'],[101,'S'],[107,'S'],[119,'M'],[124,'H'],[146,'H'],[151,'M'],[155,'H'],[160,'H'],[172,'H']];
 const cache={alt:'An example of three hours of one user, 19 requests. Five miss, call the model and store the score for 30 minutes; the 14 requests inside those 30 minutes are hits, 74%. At minute 93 the input changes, so the hits at minutes 101 and 107 return an old score. The next request after the 30 minutes misses and gets a fresh one',
  h:W=>W>=440?190:196,min:158,
  still(W,H){
   const m=W>=440,wide=W>=540,end=m?182:128,x=t=>6+t/end*(W-12),ym=30,yc=H*.5,yr=H-40;let h='';
   h+=text(0,8,'Model calls',{b:1})+title(m?88:0,m?8:yc-32,'Cache: kept 30 min',1);
   RQ.forEach(([t,k])=>{if(k!=='M'||t>end-3)return;const e=Math.min(end,t+30),st=e;
    h+=rect(x(t),yc-14,x(e)-x(t),28,K(1),.16,` stroke="${K(1)}" stroke-width="1.4" rx="5"`);if(t===82)h+=rect(x(93),yc-13,x(112)-x(93),26,HOT,.2)+hatch(x(93),yc-13,x(112)-x(93),26,mix(HOT,35));
    h+=line(x(t),yr-7,x(t),ym+8,K(1),' stroke-width="1.8"')+dot(x(t),ym,6.5,K(1))});
   h+=text(x(102.5),yc,wide?'old score':'old',{a:'middle',b:1,c:HOT,h:1})+line(x(93),16,x(93),yc+14,HOT,' stroke-width="2"')+text(x(93)-2,8,'input changes',{b:1,c:HOT,h:1});
   h+=line(0,yr,W,yr,EDGE);RQ.forEach(([t,k])=>{if(t>end-3)return;h+=k==='M'?dot(x(t),yr,4.6,BG,1,` stroke="${INK}" stroke-width="1.8"`):line(x(t),yr-6,x(t),yc+16,k==='S'?HOT:OK,' stroke-width="1.6"')+dot(x(t),yr,4.6,k==='S'?HOT:OK)});
   const L=[[BG,'miss: call the model',INK],[OK,'hit',OK],[HOT,'stale hit',HOT]];let X=m?W-(wide?318:312):0;h+=m?text(0,H-10,wide?'requests over 3 hours':'requests, 3 hours'):'';
   L.forEach(([c,s,st],i)=>{h+=dot(X+6,H-10,5,c,1,` stroke="${st}" stroke-width="1.6"`)+(i===2?title(X+16,H-10,s,2):text(X+16,H-10,s,{c:INK}));X+=s.length*6.4+36});
   return size(W,h)}};

 /* 8.1: the five documents of the code, scored word by word */
 const BM=[[['red',0],['running',0],['shoes',2]],[['trail',1],['running',0],['shoes',2]],[['red',0],['dress',0]],[['blue',0],['trail',1],['shoes',2],['size',0],['42',0]],[['shoes ×3',2],['sale ×5',0]]],BS=[[0,.33],[.99,.33],[0,0],[.81,.27],[0,.38]],BT=['0.33','1.32','0','1.08','0.38'];
 const bm25={alt:'Five documents scored for the query trail shoes. The word trail is in 2 of 5 documents, IDF 0.88; shoes is in 4 of 5, IDF 0.29. Trail running shoes scores 0.99 for trail plus 0.33 for shoes, 1.32. The longer document with both words scores 1.08. Shoes three times scores only 0.38',
  h:W=>W>=440?216:300,min:178,
  still(W,H){
   const m=W>=440,wide=W>=540,top=46,rh=(H-top)/5,xb=m?W*.52:0,U=(W-xb-(m?42:46))/1.32;let h='';
   h+=title(0,10,'Query',1)+rect(66,0,34,20,K(1),.18,' rx="4"')+text(83,10,'trail',{a:'middle',b:1,c:INK})+rect(104,0,44,20,K(2),.18,' rx="4"')+text(126,10,'shoes',{a:'middle',b:1,c:INK})+text(0,30,wide?'trail: in 2 of 5, IDF 0.88 · shoes: in 4 of 5, 0.29':m?'IDF: trail 0.88 · shoes 0.29':'trail 0.88 · shoes 0.29',{c:INK})+title(xb||W*.5,10,m?'IDF × TF part':'IDF × TF part',2)+title(W-60,m?10:30,'score',3);
   BM.forEach((d,i)=>{const y=top+rh*i,yt=m?y+rh/2:y+rh*.3,yb=m?y+rh/2-9:y+rh*.52,b=m?18:15;let x=0;h+=line(0,y,W,y,LINE);
    for(const[w,k]of d){const l=w.length*6.6+8;if(k)h+=rect(x,yt-10,l,20,k===1?K(1):K(2),.18,' rx="4"');h+=text(x+l/2,yt,w,{a:'middle',b:k>0,c:k?INK:''});x+=l+3}
    const[a,s]=BS[i];if(a)h+=rect(xb,yb,a*U-1,b,K(1),.9)+text(xb+a*U/2,yb+b/2,'trail '+a.toFixed(2),{a:'middle',b:1,c:ON});if(s)h+=rect(xb+a*U,yb,s*U-1,b,K(2),.9)+(s*U>30?text(xb+a*U+s*U/2,yb+b/2,s.toFixed(2),{a:'middle',b:1,c:ON}):'');
    h+=text(W,m?yt:yb+b/2,BT[i],{a:'end',b:1,c:i===1?K(3):INK})});
   return size(W,h)}};

 /* 9.3: the six best chunks of the code against the 1,500-token budget */
 const pack={alt:'The best chunks in score order, drawn by their token counts: 406, 293, 193, 359 and 198 tokens fill 1,449 of 1,500 tokens. The sixth chunk has 330 tokens and would pass the budget, so it stays out. With 500 tokens of question and rules the prompt has 1,949 tokens, 5.85 dollars per 1,000 questions, and 300-token answers add 4.50',
  h:W=>W>=440?186:196,min:150,
  still(W,H){
   const m=W>=440,wide=W>=540,x=t=>1+t/1810*(W-3),y=48,b=Math.min(44,H*.25),T=[[406,'0.98'],[293,'0.96'],[193,'0.94'],[359,'0.94'],[198,'0.93'],[330,'0.89']];let h='',a=0;
   h+=title(0,10,m?'Best score first, up to 1,500 tokens':'Best score first',1)+text(0,33,m?'reranker score, tokens below it':'score');
   T.forEach(([t,s],i)=>{const o=i===5;h+=o?rect(x(a)+1,y,x(a+t)-x(a)-2,b,HOT,.08,` stroke="${HOT}" stroke-width="1.5" stroke-dasharray="4 3" rx="4"`):rect(x(a)+1,y,x(a+t)-x(a)-2,b,K(1),.95-i*.1,' rx="4"');
    h+=text(x(a+t/2)+(o&&m?8:0),y+b/2-(m?8:0),s,{a:'middle',b:1,c:o?HOT:ON})+(m?text(x(a+t/2)+(o?8:0),y+b/2+9,String(t),{a:'middle',c:o?HOT:ON}):'');a+=t});
   h+=line(x(1500),y-10,x(1500),y+b+10,HOT,' stroke-width="2.6"')+text(x(1500),y-19,'1,500',{a:'middle',b:1,c:HOT})+text(W,y+b+18,m?'left out: 1,779 > 1,500':'left out',{a:'end',b:1,c:HOT});
   const y2=H-40,u=(m?W*.5:W*.52)/1949;h+=title(0,y2-17,m?'What the prompt of one question costs':'The prompt',2)+rect(0,y2,1449*u,24,K(1),.85)+rect(1449*u+1,y2,500*u,24,GREY,.75)+text(1449*u/2,y2+12,m?'5 chunks: 1,449':'1,449',{a:'middle',b:1,c:ON})+text(1449*u+250*u,y2+12,'500',{a:'middle',b:1,c:ON})+text(1949*u+10,y2+3,m?'$5.85 per 1,000 questions':'$5.85 per 1,000',{b:1,c:INK})+text(1949*u+10,y2+21,wide?'+ $4.50 for 300-token answers (12.5)':m?'+ $4.50 for the answers':'+ $4.50 output');
   return size(W,h)}};

 /* 11.2: 300 answers as areas, and where 84% sits between chance and perfect */
 const kappa={alt:'300 answers as areas. Humans pass 210: the judge passes 189 of them and fails 21. Humans fail 90: the judge passes 27 and fails 63. So they agree on 252, 84%. On a scale from 0 to 100% agreement, chance alone reaches 59%; 84% is 0.61 of the way from there to 100%',
  h:W=>W>=540?216:W>=440?206:350,min:182,
  still(W,H){
   const wide=W>=540,m=W>=440,pw=m?W*.44:W,ph=m?H:186,top=38,gh=ph-top-2,x2=pw*.7;let h='';
   h+=title(0,10,m?'LLM judge vs humans':'LLM judge vs humans',1)+text(x2/2,28,'humans pass 210',{a:'middle'})+text((x2+pw)/2,28,'fail 90',{a:'middle'});
   const B=(x,y,w,hh,c,n,s,o)=>rect(x+1,y+1,w-2,hh-2,c,o,' rx="4"')+(hh>34?text(x+w/2,y+hh/2-9,n,{a:'middle',b:1,c:o>.6?ON:INK})+text(x+w/2,y+hh/2+9,s,{a:'middle',c:o>.6?ON:INK}):text(x+w/2,y+hh/2,n+' '+s,{a:'middle',b:1,c:o>.6?ON:INK}));
   h+=B(0,top,x2,gh*.9,OK,'189','both pass',.85)+B(0,top+gh*.9,x2,gh*.1,HOT,'21',m?'failed by the judge':'failed',.85)+B(x2,top,pw-x2,gh*.3,HOT,'27','passed',.85)+B(x2,top+gh*.3,pw-x2,gh*.7,OK,'63','both fail',.85);
   const x=m?pw+(wide?36:22):0,w=W-x-(m?6:6),y0=m?0:ph+18,X=v=>x+v*w,yb=y0+(m?74:52),bh=26;
   h+=title(x,y0+10,m?'Agreement: 252 of 300':'Agreement: 252 of 300',3)+rect(X(0),yb,w*.59,bh,GREY,.4)+rect(X(.59),yb,w*.25,bh,K(3),.95)+rect(X(.84),yb,w*.16,bh,K(3),.14)+text(X(.295),yb+bh/2,'chance',{a:'middle',b:1,c:INK});
   h+=text(X(.59),yb-12,'59%',{a:'middle',b:1})+text(X(.84),yb-12,'84%',{a:'middle',b:1,c:K(3)})+text(X(1)-4,yb+bh/2,wide?'100%':'100',{a:'end'})+path(`M${f(X(.59))} ${yb+bh+6}v7h${f(w*.25)}v-7`,K(3),1.6)+text(X(.715),yb+bh+26,'25',{a:'middle',b:1,c:K(3)})+path(`M${f(X(.59))} ${yb+bh+36}v7h${f(w*.41)}v-7`,INK,1.6)+text(X(.795),yb+bh+56,'41',{a:'middle',b:1})+text(x,yb+bh+41,wide?'κ = 25 / 41 = 0.61':'κ = 25 / 41',{b:1,c:INK})+(wide?'':text(x,yb+bh+58,'= 0.61',{b:1,c:INK}));
   if(m)h+=title(x,H-12,wide?'Swap A and B: 70% keep the verdict':'Order swapped: 70% same',2);
   return size(W,h)}};

 /* 11.4: all 200 items, and the two intervals */
 const FX=[2,7,9,12,22,26,32,34,43,47,53,56,59,66],BR=[0,1,3,4],FA=[73,81,85,89,95,100,101,103,108,111,115,131,137,142,146,152,165,167,176,177,178,182,186,194,196,197];
 const paired={alt:'200 eval items as squares. 156 pass with both versions and 26 fail with both. Version B fixes 14 items and breaks 4. On an axis of points gained, the paired difference is 5 plus or minus 4.1, clear of zero; the unpaired one is 5 plus or minus 7.4 and crosses zero',
  h:W=>W>=440?226:304,min:186,
  still(W,H){
   const m=W>=440,wide=W>=540,nc=m?25:25,nr=8,gw=m?W*.56:W,cs=Math.min(gw/nc,m?(H-62)/nr:12),g0=26;let h='';
   h+=title(0,10,m?'200 items, both versions':'200 items',1);
   for(let i=0;i<200;i++){const x=i%nc*cs,y=g0+(i/nc|0)*cs,c=FX.includes(i)?OK:BR.includes(i)?HOT:FA.includes(i)?GREY:K(1),o=FX.includes(i)||BR.includes(i)?1:FA.includes(i)?.55:.2;h+=rect(x+.8,y+.8,cs-1.6,cs-1.6,c,o,' rx="2"')}
   const yl=g0+cs*nr+13;let X=0;[[K(1),.2,'156 both pass'],[GREY,.55,'26 both fail'],[OK,1,'14 fixed'],[HOT,1,'4 broken']].forEach(([c,o,s],i)=>{const row=i>1?18:0;if(i===2)X=0;h+=rect(X,yl+row-5,10,10,c,o)+text(X+15,yl+row,s,{b:i>1,c:i>1?c:''});X+=m?118:118});
   const x0=m?gw+(wide?34:20):0,w=W-x0-4,y0=m?0:yl+40,x=v=>x0+(v+4)/17.5*w,Y1=y0+(m?H*.3:32),Y2=y0+(m?H*.62:72);
   h+=title(x0,y0+10,'B − A, in points',2)+line(x(0),y0+26,x(0),m?H-22:H-14,INK,' stroke-width="1.6"')+text(x(0),H-8,'0',{a:'middle',b:1})+text(x(5),H-8,'+5',{a:'middle'})+(m?text(x(10),H-8,'+10',{a:'middle'}):'')+line(x(5),y0+26,x(5),H-18,LINE,DASH);
   [[Y1,.9,9.1,K(2),'paired: ± 4.1, a gain'],[Y2,-2.4,12.4,GREY,m?'unpaired: ± 7.4, unclear':'unpaired: ± 7.4']].forEach(([y,a,b,c,s],i)=>{h+=line(x(a),y+(m?20:16),x(b),y+(m?20:16),c,' stroke-width="4" stroke-linecap="round"')+dot(x(5),y+(m?20:16),6,c)+text(x(0)+6,y,s,{b:1,c:i?INK:c,h:1})});
   return size(W,h)}};

 /* 20.1: shapes to scale, one square per number */
 const shapes={alt:'Shapes drawn to scale, one square per number. A batch of 32 rows by 50 features through a linear layer becomes 32 by 16. Below or beside it, a prediction of shape 32 by 1 minus labels of shape 32 is stretched to a 32 by 32 square: only the 32 on the diagonal are real differences, 992 are wrong. After squeeze the result has 32 numbers',
  h:W=>W>=540?226:W>=440?196:300,min:160,
  still(W,H){
   const m=W>=440,wide=W>=540;let h='';const grid=(x,y,c,nx,ny,col,o)=>{let g=rect(x,y,c*nx,c*ny,col,o);if(c>=3){for(let i=0;i<=nx;i++)g+=line(x+i*c,y,x+i*c,y+ny*c,BG,' stroke-width=".7"');for(let j=0;j<=ny;j++)g+=line(x,y+j*c,x+nx*c,y+j*c,BG,' stroke-width=".7"')}return g};
   const g1=wide?46:30,c=Math.min((W-(m?g1*2+(wide?96:72):60))/(m?50+16+32+2:68),m?(H-64)/32:3.4),y=42,dv=m?0:0;
   let x=0;h+=title(0,10,m?'Linear(50, 16)':'Linear(50, 16)',1)+text(0,30,'x (32, 50)',{c:INK})+grid(0,y,c,50,32,K(1),.4);x=50*c;h+=arr(x+5,y+16*c,x+g1-7,y+16*c,K(1));x+=g1-2;h+=text(x,30,wide?'h (32, 16)':'(32, 16)',{c:INK})+grid(x,y,c,16,32,K(1),.85);
   const X=m?x+16*c+(wide?40:28):0,Y=m?y:y+32*c+66,dg=(a,b,cc)=>{let s='';for(let i=0;i<32;i++)s+=rect(a+i*cc,b+i*cc,cc,cc,OK);return s};
   const cc=m?c:3.4;h+=title(X,Y-32,'pred − y',2)+text(X,Y-12,m?wide?'(32, 1) − (32,) = (32, 32)!':'gives (32, 32)!':'(32, 1) − (32,) = (32, 32)!',{b:1,c:HOT})+grid(X,Y,cc,32,32,HOT,.45)+dg(X,Y,cc);
   const Z=X+32*cc+(wide?26:20);h+=title(m?Z:Z+4,Y-32,wide?'squeeze':m?'fix':'squeeze(-1)',3)+text(m?Z:Z+4,Y-12,m?wide?'':'':'(32,)',{c:INK})+grid(Z+4,Y,cc,1,32,OK,1)+(m?wide?text(Z+14,Y+16*cc,'(32,)',{c:INK}):'':'');
   h+=m?text(X,Y+32*cc+14,wide?'32 real, 992 wrong':'992 are wrong',{b:1,c:HOT}):text(Z+26,Y+40,'diagonal: 32 real',{c:OK,b:1})+text(Z+26,Y+60,'the rest: 992 wrong',{c:HOT,b:1});
   return size(W,h)}};

 /* 21.4: the batch of the code before and after each norm */
 const NX=[['x',[[1,4,0,2,8],[3,2,1,2,6],[0,5,1,3,9],[2,1,2,1,5]]],['BatchNorm',[[-.447,.632,-1.414,0,.632],[1.342,-.632,0,0,-.632],[-1.342,1.265,0,1.414,1.265],[.447,-1.265,1.414,-1.414,-1.265]]],['LayerNorm',[[-.707,.354,-1.061,-.354,1.768],[.116,-.465,-1.046,-.465,1.86],[-1.125,.437,-.812,-.187,1.687],[-.136,-.816,-.136,-.816,1.905]]],['RMSNorm',[[.243,.97,0,.485,1.94],[.913,.609,.304,.609,1.826],[0,1.038,.208,.623,1.869],[.756,.378,.756,.378,1.89]]]];
 const norms={alt:'The batch of the code, 4 rows by 5 features, and its values after each norm. BatchNorm works on each column: every column gets mean 0 and std 1, so the large fifth feature becomes like the others. LayerNorm works on each row: every row gets mean 0 and std 1. RMSNorm divides each row by its RMS and does not subtract the mean',
  h:W=>W>=540?196:290,min:166,
  still(W,H){
   const nc=W>=540?4:2,gap=nc===4?14:18,gw=(W-gap*(nc-1)-2)/nc,ph=H/(4/nc),cw=gw/5,rh=Math.min(30,(ph-52)/4);let h='';
   NX.forEach(([t,M],i)=>{const x=1+(i%nc)*(gw+gap),y0=(i/nc|0)*ph,y=y0+24;h+=i?title(x,y0+10,t,i):text(x,y0+10,'Input: rows × features',{b:1});
    M.forEach((r,a)=>r.forEach((v,b)=>{h+=cell(x+b*cw,y+a*rh,cw,rh,i?Math.min(.9,Math.max(.05,(v+1.6)/3.8)):.06+v/14,i?K(i):GREY,i?n1(v):String(v))}));
    h+=i===1?frame(x+4*cw,y,cw,rh*4,INK):i?frame(x,y,gw,rh,INK):'';
    h+=text(x,y+rh*4+12,['feature 5 is large','column mean 0, std 1','row mean 0, std 1','row ÷ its RMS'][i],{c:i?INK:''})});
   return size(W,h)}};

 /* 23.2: the real matrices of the code */
 const AT={S:[[-1.25,3.25,-2,1.625],[-.625,-1,-2.75,.125],[1.875,-1.25,2.5,-.625],[-1.875,1.5,-2.75,.75]],A:[[.009,.824,.004,.162],[.2549,.1752,.03,.54],[.334,.015,.624,.027],[.022,.658,.009,.311]],V:[[-2,-.5,1,0],[1.5,-2,-.5,1],[-.5,1,2.5,-1],[0,-1.5,-.5,.5]],O:[[1.216,-1.892,-.473,.901],[-.262,-1.257,-.026,.414],[-.958,.386,1.873,-.596],[.937,-1.783,-.438,.803]]};
 const attn={alt:'The real matrices of the code for four tokens. Scores: every query against every key. Softmax turns each row into weights that sum to 1; the first row is 0.01, 0.82, 0.00, 0.16. Multiplied with the four value rows, the first output is mostly value row 2 plus some of row 4',
  h:W=>W>=540?224:W>=440?214:330,min:180,
  still(W,H){
   const nc=W>=440?4:2,gap=nc===4?(W>=540?28:17):30,gw=(W-gap*(nc-1)-2)/nc,cw=gw/4,ph=nc===4?H-26:(H-24)/2,rh=Math.min(34,(ph-50)/4);let h='';
   const P=[['S','QKᵀ / √d_k',2,v=>(v+3)/7,n1,''],['A','softmax',3,v=>v,v=>v.toFixed(2).replace('0.','.'),'→'],['V','V',1,v=>(v+2.2)/5.6,n1,'×'],['O','output',4,v=>(v+2.2)/5,n1,'=']];
   P.forEach(([k,t,b,s,fm,op],i)=>{const x=1+(i%nc)*(gw+gap),y0=(i/nc|0)*ph,y=y0+44;
    h+=title(x,y0+10,t,b)+text(x,y0+30,['query × key','rows sum to 1','one row per token','one row per token'][i]);
    AT[k].forEach((r,a)=>r.forEach((v,c)=>{h+=cell(x+c*cw,y+a*rh,cw,rh,Math.min(.92,Math.max(.05,s(v)))*(k==='A'||a===(k==='V'?1:0)?1:.55),K(b),fm(v),{b:a===(k==='V'?1:0)})}));
    h+=frame(x,y+(k==='V'?rh:0),gw,rh,INK);if(op&&(nc===4||i%2))h+=text(x-gap/2,y+rh*2,op,{a:'middle',b:1,c:INK})});
   h+=text(0,H-9,W>=540?'Token 1 gives token 2 a weight of 0.82, so its output is mostly the value row of token 2':W>=440?'Token 1: weight .82 on token 2, so its output is mostly value row 2':'Token 1 → mostly the values of token 2',{c:INK,b:1});
   return size(W,h)}};

 /* 23.3: 16 numbers cut into 4 heads, four real masked weight tables, joined again */
 const HD=[[[1],[.248,.752],[.378,.288,.334],[.194,.228,.187,.391],[.249,.174,.164,.179,.235]],[[1],[.678,.322],[.212,.431,.357],[.349,.161,.23,.26],[.179,.053,.126,.327,.314]],[[1],[.155,.845],[.192,.493,.315],[.412,.259,.267,.062],[.378,.185,.209,.052,.176]],[[1],[.679,.321],[.199,.531,.27],[.218,.249,.309,.225],[.182,.256,.09,.279,.193]]];
 const heads={alt:'One token of 16 numbers is cut into 4 heads of 4. Each head has its own 5 by 5 table of attention weights over the 5 tokens, taken from the code. Everything above the diagonal, the future, is masked to 0. The four results are joined to 16 numbers again and multiplied by W_O',
  h:W=>W>=440?262:250,min:216,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?22:12,gw=(W-gap*3-2)/4,cs=Math.min((m?gw-20:gw)/5,(H-160)/5),sw=gw/4,y1=24,y2=78,y3=y2+cs*5+38;let h='';
   h+=title(0,10,m?'5 tokens; each one’s 16 numbers go to 4 heads of 4':'16 numbers per token: 4 heads of 4',1);
   HD.forEach((M,i)=>{const x=1+i*(gw+gap),x2=x+(gw-cs*5)/2+(m?8:0),op=[1,.75,.5,.3][i];
    for(let j=0;j<4;j++){h+=rect(x+j*sw+.8,y1,sw-1.6,16,K(1),op,' rx="2"')+rect(1+(W-2-16*sw)/2+(i*4+j)*sw+.8,y3,sw-1.6,16,K(3),op,' rx="2"')}
    h+=arr(x+gw/2,y1+19,x+gw/2,y2-(cs>13?18:6),K(1));if(cs>13)for(let a=0;a<5;a++)h+=text(x2+(a+.5)*cs,y2-8,String(a+1),{a:'middle'})+(m?text(x2-3,y2+(a+.5)*cs,String(a+1),{a:'end'}):'');
    for(let a=0;a<5;a++)for(let b=0;b<5;b++)h+=b>a?rect(x2+b*cs+.6,y2+a*cs+.6,cs-1.2,cs-1.2,HOT,.09)+(cs>13?text(x2+(b+.5)*cs,y2+(a+.5)*cs,'×',{a:'middle',c:HOT}):''):rect(x2+b*cs+.6,y2+a*cs+.6,cs-1.2,cs-1.2,K(2),.1+.85*M[a][b]);
    h+=line(x+gw/2,y2+cs*5+3,1+(W-2-16*sw)/2+(i*4+2)*sw,y3-3,K(3),' stroke-width="1.4"')});
   h+=title(0,H-10,m?wide?'Per head: row reads column, no future (×)':'Row reads column, no future (×)':'no future (×)',2)+title(m?W*(wide?.56:.55):W*.42,H-10,m?wide?'Join to 16 numbers, then W_O':'Join to 16, W_O':'join, then W_O',3);
   return size(W,h)}};

 /* 23.6: the leak test on the real tables of the code */
 const LW=[[[.215,.065,.157,.354,.166,.043],[.122,.219,.299,.204,.131,.026],[.137,.337,.048,.269,.147,.062],[.146,.101,.26,.137,.313,.043],[.13,.156,.115,.187,.233,.18],[.069,.015,.7,.117,.047,.052]],[[1,0,0,0,0,0],[.357,.643,0,0,0,0],[.262,.645,.092,0,0,0],[.227,.157,.403,.213,0,0],[.159,.19,.14,.228,.284,0],[.069,.015,.7,.117,.047,.052]]];
 const future={alt:'Two 6 by 6 tables of real attention weights: which token reads which. Without a mask, tokens 1 to 5 also read token 6, so when token 6 is changed all six outputs change: a leak. With the causal mask everything right of the diagonal is 0, and only the output of token 6 changes',
  h:W=>W>=440?258:236,min:206,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=wide?48:m?30:16,pw=(W-gap)/2,ow=wide?64:m?54:34,cs=Math.min((pw-ow-18)/6,(H-88)/6),y=62;let h='';
   [['No causal mask',2,HOT,'5 earlier outputs move: a leak'],['With the mask',0,OK,'earlier outputs stay the same']].forEach(([t,k,c,s],p)=>{const x0=p*(pw+gap),x=x0+16;
    h+=(k?title(x0,10,m?t:'No mask',k):text(x0,10,t,{b:1}))+(m?text(x,30,wide?'reads token':'reads'):'')+title(x+(wide?78:m?44:-4),30,'change token 6',1)+text(x+cs*6+(m?24:17),y-10,m?'output':'out',{a:'middle',b:1});
    for(let i=0;i<6;i++){h+=text(x+cs*(i+.5),y-10,String(i+1),{a:'middle',b:i===5,c:i===5?INK:''})+text(x-9,y+cs*(i+.5),String(i+1),{a:'middle'});
     for(let j=0;j<6;j++){const v=LW[p][i][j],fu=j>i;h+=rect(x+cs*j+.7,y+cs*i+.7,cs-1.4,cs-1.4,fu?p?GREY:HOT:K(2),fu?p?.1:.18+1.6*v:.1+.85*v)}
     const mv=!p||i===5,yy=y+cs*(i+.5);h+=line(x+cs*6+3,yy,x+cs*6+(m?16:10),yy,mv?c===OK?INK:c:LINE,' stroke-width="1.6"')+dot(x+cs*6+(m?24:17),yy,5.5,mv?i===5?INK:HOT:BG,1,mv?'':` stroke="${EDGE}" stroke-width="1.5"`)+(wide?text(x+cs*6+34,yy,mv?'moves':'same',{b:mv&&i<5,c:mv?i===5?'':HOT:''}):'')}
    h+=frame(x+cs*5,y,cs,cs*6,INK);
    h+=text(x0,H-9,wide?s:m?p?'only output 6 moves':'outputs 1–5 move: leak':p?'1–5 stay':'1–5 move: leak',{b:1,c})});
   return size(W,h)}};

 /* 24.2: the eight tokens of the code through the three cuts */
 const nucleus={alt:'Eight tokens with probabilities 0.53, 0.20, 0.12, 0.08, 0.04, 0.02, 0.01 and 0.00 after dividing by the temperature 0.8. Top-k with k = 5 drops the last three and rescales the rest to 0.55, 0.20, 0.12, 0.08 and 0.04. Of the five left, the running sum is 0.55, 0.75, 0.88, 0.96; top-p 0.9 stops there, so the fifth goes too. The four that stay are rescaled to 0.57, 0.21, 0.13 and 0.09',
  h:W=>W>=440?256:290,min:212,
  still(W,H){
   const m=W>=440,wide=W>=540,lw=wide?120:m?78:0,cw=(W-lw)/8,P=[.532,.196,.119,.082,.039,.023,.007,.004],C=['.55','.75','.88','.96','1.00'],Z=[.573,.211,.128,.088],y0=m?30:46,rb=22,b1=H-y0-(m?96:154),X=i=>lw+cw*i;let h='';
   const yb=y0+b1,row=m?26:44,y2=yb+row,y3=y2+row,y4=y3+(m?28:47),L=m?0:0;
   h+=rect(X(5),16,W-X(5),yb+14-16+row,GREY,.13)+text(X(6.5),8,m?'k = 5 cuts these':'k = 5 cuts',{a:'middle',b:1,c:K(2)})+line(X(5),14,X(5),y2+9,K(2),' stroke-width="2.4"');
   h+=title(0,m?y0+b1/2:8,wide||!m?'after τ = 0.8':'τ = 0.8',1);
   P.forEach((p,i)=>{const bh=Math.max(1.5,p/.56*(b1-16)),on=i<4;h+=rect(X(i)+cw*.14,yb-bh,cw*.72,bh,on?K(1):GREY,on?.9:.55,' rx="2"')+text(X(i)+cw/2,yb-bh-9,p<.01?'<.01':p.toFixed(2).replace('0.','.'),{a:'middle',b:on,c:on?INK:''})});
   h+=line(lw,yb,W,yb,EDGE);
   h+=title(0,m?y2:y2-15,wide?'top-k, rescaled':m?'top-k':'top-k = 5, rescaled',2)+title(0,m?y3:y3-15,wide?'running sum':m?'sum':'running sum, top_p = 0.9',3)+title(0,m?y4:y4-15,wide?'rescaled':m?'new p':'rescaled again',4);
   for(let i=0;i<8;i++){h+=text(X(i)+cw/2,m?y2:y2+4,i<5?['.55','.20','.12','.08','.04'][i]:m?'drop':'✕',{a:'middle',c:i<5?INK:'',b:0});if(i<5)h+=(i===3?rect(X(i)+4,(m?y3:y3+4)-10,cw-8,20,K(3),.22,' rx="5"'):'')+text(X(i)+cw/2,m?y3:y3+4,C[i],{a:'middle',b:i===3,c:i<4?INK:HOT});if(i<4)h+=rect(X(i)+4,(m?y4:y4+4)-11,cw-8,22,K(4),.9,' rx="5"')+text(X(i)+cw/2,m?y4:y4+4,Z[i].toFixed(2).replace('0.','.'),{a:'middle',b:1,c:ON})}
   h+=line(X(4),y3-(m?13:8),X(4),(m?y4:y4+4)+12,K(3),' stroke-width="2.4"')+text(X(5)+4,m?y3:y3+4,wide?'0.96 ≥ 0.9: stop after 4':m?'≥ .9: stop':'stop: ≥ .9',{b:1,c:K(3)});
   return size(W,h)}};

 /* 25.2: one training example, token by token */
 const SF=['Capital','of','France?','It','is','Paris','EOS'];
 const sft={alt:'One training example of seven tokens: Capital, of, France?, It, is, Paris, EOS. Each position has to predict the next token. The targets inside the prompt are set to minus 100 and ignored. Four targets count: It, is, Paris and EOS. Without the EOS target the model never learns to stop',
  h:W=>W>=440?214:226,min:180,
  still(W,H){
   const m=W>=440,wide=W>=540,lw=m?72:0,cw=(W-lw-2)/7,X=i=>lw+1+cw*i,ch=34,y1=m?36:48,y2=H-(m?76:80);let h='';
   const go=(x1,ya,x2,yb,c)=>{const a=Math.atan2(yb-ya,x2-x1),u=Math.cos(a),v=Math.sin(a),bx=x2-8*u,by=yb-8*v;return line(x1,ya,bx,by,c,' stroke-width="1.6"')+`<path d="M${f(x2)} ${f(yb)}L${f(bx-4.5*v)} ${f(by+4.5*u)}L${f(bx+4.5*v)} ${f(by-4.5*u)}z" fill="${c}"/>`};
   const brk=(a,b,c)=>path(`M${f(a)} ${f(y2+ch+5)}v6H${f(b)}v-6`,c,1.8);
   h+=rect(X(0),y1-9,cw*3-3,ch+18,GREY,.14,' rx="8"')+rect(X(3),y1-9,cw*4,ch+18,K(3),.1,' rx="8"')+text(X(1.5),12,'prompt',{a:'middle',b:1})+text(X(5),12,'answer',{a:'middle',b:1,c:K(3)})+text(0,m?y1+ch/2:32,'input',{b:1})+(m?title(0,y2+ch/2,'target',2):'');
   SF.forEach((s,i)=>{h+=box(X(i)+3,y1,cw-6,ch,i<3?EDGE:K(3),'',BG)+text(X(i)+cw/2,y1+ch/2,m||s.length<6?s:s.slice(0,3)+'.',{a:'middle',b:1,c:INK});
    if(i===6)return;const ig=i<2;
    h+=go(X(i+1)+cw/2-5,y1+ch+12,X(i)+cw/2+6,y2-3,ig?EDGE:K(3));
    h+=box(X(i)+3,y2,cw-6,ch,ig?EDGE:K(3),'',ig?BG:mix(K(3),20))+text(X(i)+cw/2,y2+ch/2,ig?'−100':m||SF[i+1].length<6?SF[i+1]:SF[i+1].slice(0,3)+'.',{a:'middle',b:!ig,c:ig?'':INK})});
   h+=brk(X(0)+4,X(2)-5,EDGE)+brk(X(2)+4,X(6)-5,K(3))+title(X(0)+4,H-13,wide?'ignored in the loss':'ignored',1)+title(X(2)+4,H-13,m?'4 targets count, EOS included':'4 count, EOS too',3);
   return size(W,h)}};
 /* 10.1: one run of the code as a sequence. The messages ride on the arrows, so you see the LLM get 1, then all 3 */
 const agent={alt:'One run of the loop, from top to bottom. Step 1: the loop sends one message, the question Weather in Delft, to the LLM. The LLM asks for a tool call, so the loop goes on: it runs weather of Delft and gets 12 degrees and rain. Step 2: the loop sends all messages again, now three: the question, the call and the result. The LLM gives an answer, take a coat, so the loop stops. It also stops after 5 steps',
  h:W=>W>=440?232:236,min:200,
  still(W,H){
   const m=W>=440,wide=W>=540,xl=wide?66:m?60:50,xm=wide?W*.6:m?W*.635:W*.66,xt=W-(wide?46:m?26:20),r=(H-46)/5.95,Y=i=>46+r*(i+(i>3?.45:0)),bar=9;let h='';
   const band=(a,b,s)=>rect(0,Y(a)-r*.6,W,Y(b)-Y(a)+r*1.1,GREY,.09,' rx="7"')+text(8,Y(a),s,{b:1});
   h+=band(0,3,'step 1')+band(4,5,'step 2');
   for(const x of[xl,xm,xt])h+=line(x,22,x,H-2,EDGE,' stroke-width="1.4"'+(x===xl?'':DASH));
   h+=title(xl-10,10,'Your loop',1)+title(xm-24,10,'LLM',2)+title(xt-(m?36:30),10,'Tool',3);
   const on=(x,a,b,c)=>rect(x-bar/2,Y(a)-8,bar,Y(b)-Y(a)+16,c,1,' rx="3"');
   h+=on(xl,0,5,K(1))+on(xm,0,1,K(2))+on(xt,2,3,K(3))+on(xm,4,5,K(2));
   const L=xl+bar/2+2,go=(i,x2,c)=>{const y=Y(i),right=i%2===0,z=x2-bar/2-2;return line(L+(right?0:6),y,z-(right?6:0),y,c,' stroke-width="1.8"')+(right?head(z,y,'right',c):head(L,y,'left',c))};
   const say=(i,s,c)=>text(L+(m?16:10),Y(i)-10,s,{b:1,c,h:1});
   /* a message is a chip that sits on the arrow */
   const C=[['question',GREY],['call',K(2)],['result',K(3)]],cw=m?[70,40,52]:[60,32,44];
   const send=(i,n)=>{let x=L+(m?16:8),s='';for(let j=0;j<n;j++){const w=j||n>1||!m?cw[j]:Math.min(138,xm-x-26);s+=rect(x,Y(i)-10,w,20,'var(--bg)',1,' rx="5"')+rect(x,Y(i)-10,w,20,C[j][1],.22,' rx="5"')+text(x+w/2,Y(i),j||n>1||!m?C[j][0]:'“Weather in Delft?”',{a:'middle',b:1,c:INK});x+=w+4}return s};
   h+=go(0,xm,INK)+send(0,1)+go(1,xm,K(2))+say(1,m?'call weather(“Delft”)':'call weather()',K(2))+go(2,xt,INK)+text(L+(m?16:10),Y(2)-10,m?'run weather(“Delft”)':'run weather()',{c:INK,h:1})+go(3,xt,K(3))+say(3,'“12°C and rain”',K(3))+go(4,xm,INK)+send(4,3)+go(5,xm,K(2))+say(5,m?'“Take a coat: 12°C and rain”':'“Take a coat…”',K(2));
   /* what the loop does with each reply */
   const nx=xm+(m?14:10);
   h+=text(nx,Y(1),wide?'a tool call: go on':m?'a call: go on':'go on',{h:1})+title(nx,Y(4),wide?'all messages, again':m?'all messages':'all 3',4)+text(nx,Y(5),wide?'an answer: stop':m?'answer: stop':'stop',{b:1,c:OK,h:1});
   return size(W,h)}};

 /* ---- shared by the tables below: a row of cells, a chip, a tick and a cross ---- */
 const cells=(xs,y,A,o={})=>A.map((c,i)=>{const[s,q]=Array.isArray(c)?c:[c,{}],p=(o.a||'')[i];return s===''?'':text(xs[i],y,s,{a:p==='e'?'end':p==='m'?'middle':undefined,...o.t,...q})}).join('');
 const chip=(x,y,w,s,c,op=.2,tc=INK)=>rect(x,y-10,w,20,c,op)+text(x+w/2,y,s,{a:'middle',b:1,c:tc});
 const yes=(x,y,c=OK)=>path(`M${f(x-5)} ${f(y)}l3.5 4 6.5 -8`,c,2.2),no=(x,y,c=HOT)=>path(`M${f(x-4)} ${f(y-4)}l8 8m0 -8l-8 8`,c,2.2);

 /* 0.3: the four answers of three problems, and what each answer does to the design */
 const families={alt:'Five problems, one row each, with the four answers and the design they lead to. Search: label after 1 minute, answer in 200 ms, a mistake costs a lost click, 500 items per request, so retrieve, then rank, and retrain often. Recommendations: label after 1 hour, answer in 200 ms, a weak list, 1,000 items. Forecast: label after a day, a nightly batch for all products. Fraud: label after 30 days or more, answer in 100 ms, a mistake costs the payment, one item, so a label window and rules for new attacks. LLM app: label after 7 days, answer in 3 seconds, a mistake is a wrong answer, one prompt, so a golden set and streaming',
  h:()=>332,min:290,
  still(W,H){
   const m=W>=440,x0=m?78:60,cw=(W-x0)/4,xs=m?[0,1,2,3].map(i=>x0+i*cw):[62,124,180,264],t=20,rh=(H-t)/5,
    P=[['Search','1 minute','200 ms','a lost click','500 items','retrieve, then rank; retrain often'],['Recs','1 hour','200 ms','a weak list','1,000 items','like search, and keep some random slots'],['Fraud','30 days +','100 ms','the payment','1 payment','a label window; rules for new attacks'],['Forecast','1 day','1 night','empty shelves','all products','a nightly batch; backtest over many weeks'],['LLM app','7 days','3 s','a bad answer','1 prompt','test on a golden set; stream the answer']];
   let h=cells(xs,7,m?['label after','answer in','a mistake costs','to score']:['label','answer','mistake','to score']);
   P.forEach((p,i)=>{const y=t+i*rh;h+=rect(0,y,W,rh-6,GREY,.09)+text(8,y+rh*.28,p[0],{b:1})+cells(xs,y+rh*.28,p.slice(1,5),{t:{c:INK}})+arr(x0-24,y+rh*.62,x0-6,y+rh*.62,K(1))+text(x0,y+rh*.62,p[5],{b:1,c:K(1)})});
   return size(W,h)}};

 /* 2.1: the estimate as one chain of numbers, and why one core counts for 10 requests */
 const capacity={alt:'A chain of numbers: 10 million users times 10 is 100 million requests a day, divided by 86,400 seconds is 1,157 per second, times 3 is 3,472 at the peak, divided by 10 per core is 347 cores. One core has 20 slots of 50 ms in a second; half stay free, so it serves 10 requests. In flight at the peak: 3,472 times 0.2 seconds is 694 requests',
  h:W=>W>=440?160:250,min:140,
  still(W,H){
   const m=W>=440,wide=W>=540,V=[['10M','users'],['100M','requests a day'],['1,157','per second',1],['3,472','at the peak',2],['347','cores',3]],O=['× 10','÷ 86,400','× 3','÷ 10'];let h='',y;
   if(m){const x=i=>30+i*(W-62)/4;V.forEach(([a,b,k],i)=>{h+=(k?title(x(i)-9,10,'',k):'')+text(x(i),32,a,{a:'middle',b:1})+text(x(i),49,b,{a:'middle'});if(i)h+=arr(x(i-1)+26,32,x(i)-26,32,INK)+text((x(i)+x(i-1))/2,19,O[i-1],{a:'middle',b:1,c:i===3?HOT:INK})});y=82}
   else{V.forEach(([a,b,k],i)=>{const yy=10+i*26;h+=(k?title(0,yy,'',k):'')+text(78,yy,a,{a:'end',b:1})+text(88,yy,b)+(i?text(W,yy,O[i-1]+['',' requests each',' seconds',' in the evening',' per core'][i],{a:'end',b:1,c:i===3?HOT:INK}):'')});y=150}
   const sw=wide?14:m?11:Math.min(15,(W-4)/20),g=(H-y-18)/2;
   h+=text(0,y,'One core, one second: 20 slots of 50 ms');for(let i=0;i<20;i++)h+=i%2?hatch(i*sw,y+13,sw-2,16,EDGE)+rect(i*sw,y+13,sw-2,16,GREY,.12):rect(i*sw,y+13,sw-2,16,K(3));
   h+=text(m?20*sw+8:0,y+(m?21:42),'half kept free: 10 requests a second',{b:1,c:K(3)});
   h+=title(0,H-10,m?'Requests open at the peak: 3,472 × 0.2 s each = 694':'Open at the peak: 3,472 × 0.2 s = 694',4);
   return size(W,h)}};

 /* 2.4: where the two copies live, and one real swap from the code */
 const rescore={alt:'The int8 copy of 77 GB fits in 256 GB of memory; the float32 vectors, 307 GB, stay on disk. The rough search in memory returns 500 candidates; only their full vectors are read from disk, 1.5 MB, and the order is corrected: candidate D moves above candidate C and into the top 3',
  h:W=>W>=440?208:330,min:186,
  still(W,H){
   const m=W>=440,wide=W>=540,lw=m?W*.44:W,U=(lw-6)/320,bh=26,B=m?H:178,y1=46,y2=B*.66;let h='';
   h+=title(0,10,wide?'In memory: the int8 copy':'In memory: int8',1)+box(0,y1-20,256*U,bh+14,EDGE)+rect(6,y1-13,77*U,bh,K(1))+text(77*U+14,y1,'77 GB of 256',{b:1});
   h+=text(0,y2-26,'On disk: the full float32 vectors',{b:1})+rect(0,y2-13,307*U,bh,GREY,.45)+text(10,y2,'307 GB',{b:1,c:INK});
   h+=text(0,y2+31,'read only 500 of them: 1.5 MB',{b:1,c:K(3)});
   const x0=m?W*.52:0,t=m?0:190,A=[['A','.1418','.1418'],['B','.1414','.1417'],['C','.1413','.1409'],['D','.1407','.1410']],to=[0,1,3,2],xa=x0+(m?0:4),xb=x0+(W-x0)*.56,rh=(H-t-44)/4,Y=i=>t+42+rh*(i+.4);
   h+=title(x0,t+10,wide?'Rough: top 500':'Rough',2)+title(xb,t+10,wide?'Re-score':'Re-score',3);
   A.forEach((a,i)=>{const s=to[i]!==i,c=s?(i===3?OK:HOT):EDGE;h+=text(xa+4,Y(i),a[0],{b:1})+text(xa+26,Y(i),a[1])+path(`M${f(xa+68)} ${f(Y(i))}C${f(xb-40)} ${f(Y(i))} ${f(xa+96)} ${f(Y(to[i]))} ${f(xb-10)} ${f(Y(to[i]))}`,c,s?2:1.3)+text(xb,Y(to[i]),a[0],{b:1,c:s?c:INK})+text(xb+22,Y(to[i]),a[2],{c:s?c:''})});
   h+=line(x0,(Y(2)+Y(3))/2,W,(Y(2)+Y(3))/2,INK,DASH)+text(W,(Y(2)+Y(3))/2-9,wide?'top 3':'',{a:'end'});
   return size(W,h)}};

 /* 3.1 and 3.6: the 45 minutes as a waterfall, with what you would have on the board */
 const RT=[['Clarify',5,'200,000 restaurants, 200 ms, ≈ 3,500 requests/s'],['Metrics',5,'orders per search; NDCG@10 offline'],['Data',5,'order 3, click 1, nothing 0'],['Features',5,'orders_7d, rating, distance'],['Model',7,'baseline first, then GBDT'],['Serving',8,'shadow, canary 5%, A/B test'],['Monitoring',5,'alert when PSI > 0.2'],['Questions',5,'']],RR=[5,5,5,9,13,3,3,2];
 const route=(late)=>({h:()=>late?226:212,min:late?200:188,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?82:70,gw=late?(m?W*.5:W*.44):(m?W*.33:W*.24),U=gw/45,x=t=>L+t*U,top=20,rh=(H-top-(late?0:0))/8,b=Math.min(15,rh-7);let h='',p=0,r=0;
   for(const t of[0,15,30,45])h+=line(x(t),top-4,x(t),H,LINE)+(late&&!m&&t===30?'':text(x(t),7,t===45?(m?'45 min':'45'):t,{a:'middle'}));
   if(late)h+=line(x(37),top-4,x(37),H,HOT,' stroke-width="1.8"'+DASH)+text(x(37)-5,7,'37',{a:'end',b:1,c:HOT});
   RT.forEach(([n,d,s],i)=>{const y=top+rh*(i+.5),q=i===7;h+=text(0,y,n,{b:!q});
    if(!late)h+=rect(x(p),y-b/2,d*U-1.5,b,q?GREY:K(1),q?.45:1)+text(L+gw+(wide?22:14),y,m||s.length<34?s:s.replace('200,000 restaurants, 200 ms, ≈ 3,500 requests/s','200 ms, 3,500 req/s').replace('; NDCG@10 offline','; NDCG@10'),{c:INK});
    else{const e=RR[i]-d,c=i===3||i===4?HOT:q?GREY:K(1);h+=box(x(p),y-b/2,d*U-1.5,b,EDGE,DASH,'none')+rect(x(r),y-b/2+2.5,RR[i]*U-1.5,b-5,c,q?.45:1);
     const say=['','','',m?'+4: the question':'+4: question',m?'+6: stayed on the model':'+6: stayed on',m?'2 or 3 sentences':'2–3 sentences',m?'2 or 3 sentences':'2–3 sentences',''][i];if(say)h+=text(L+gw+(wide?22:12),y,say,{b:1,c:i<5?HOT:K(1)})}
    p+=d;r+=RR[i]});
   if(late)h+=text(L+gw+(wide?22:12),top+rh*.5,'dashed: the plan')+text(L+gw+(wide?22:12),top+rh*1.5,'filled: today',{c:INK});
   return size(W,h)}});
 const stations={alt:'The 45 minutes of a round as a waterfall, each step starting when the one before it ends, with what you write on the board for a food search: clarify 5 minutes, metrics 5, data 5, features 5, model 7, serving 8, monitoring 5 and questions 5',...route(0)};
 const overrun={alt:'The planned round against what happened. The question on features took 4 extra minutes and the model 6 more, so the model ends at minute 37 instead of 27. Serving and monitoring get 3 minutes each, two or three sentences, and 2 minutes stay for questions',...route(1)};

 /* 3.2: NDCG for the six results of the code, one column per rank */
 const ndcg={alt:'Six results in the order of the model. Rank 3 was clicked, gain 1; rank 5 was ordered, gain 7. Times the discount of each rank this gives 0.50 and 2.71, in total 3.21. The best possible order gives 7.63, so NDCG is 0.42. The order at rank 1 would keep all 7 points',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,L=m?128:92,cw=(W-L)/6,xs=[0,1,2,3,4,5].map(i=>L+cw*(i+.5)),rh=(H-2)/6.5,y=i=>rh*(i+.5);let h='';
   h+=rect(L+cw*2+2,0,cw-4,rh*5,K(2),.1)+rect(L+cw*4+2,0,cw-4,rh*5,K(2),.2);
   h+=cells(xs,y(0),['rank 1','2','3','4','5','6'].map((s,i)=>i||m?s:'1'),{a:'mmmmmm'})+(m?'':text(0,y(0),'rank'));
   h+=title(0,y(1),m?'Model ranking':'Ranking',1)+cells(xs,y(1),['–','–',['click',{b:1,c:INK}],'–',['order',{b:1,c:INK}],'–'],{a:'mmmmmm'});
   h+=title(0,y(2),'Gain',2)+cells(xs,y(2),['0','0','1','0','7','0'],{a:'mmmmmm',t:{c:INK}});
   h+=title(0,y(3),m?'× discount':'× disc.',3)+cells(xs,y(3),['1.00','.63','.50','.43','.39','.36'],{a:'mmmmmm',t:{c:INK}});
   h+=line(0,y(3)+rh/2,W,y(3)+rh/2,RULE)+text(24,y(4),'= points',{b:1})+cells(xs,y(4),['0','0',['.50',{b:1,c:INK}],'0',['2.71',{b:1,c:INK}],'0'],{a:'mmmmmm'});
   h+=title(0,y(5)+rh*.35,m?'3.21 points ÷ 7.63 for the best ranking = NDCG 0.42':'3.21 ÷ 7.63 (best order) = NDCG 0.42',4)+(W>=540?text(W,y(5)+rh*.35,'at rank 1: 7, not 2.71',{a:'end',c:HOT,b:1}):'');
   return size(W,h)}};

 /* 3.3: one logged search becomes labels */
 const loglab={alt:'The log of one search for pizza. Rank 1, Casa Roma, was clicked and ordered: label 3. Rank 2, Napoli Grill, was clicked: label 1. Rank 3, Stone Oven, was seen but not clicked: label 0. Rank 40, Pasta Bar, was never on the screen, so it gets no label and the row is dropped',
  h:()=>168,min:150,
  still(W,H){
   const m=W>=440,wide=W>=540,X=[8,m?46:32,m?W*.42:W*.44,m?W*.56:W*.62,m?W*.7:W*.8],rh=(H-24)/5.2,y=i=>24+rh*(i+.5);let h='';
   h+=title(0,9,m?'Search log, request r1: “pizza”':'Log of “pizza”',1)+title(X[4]-(m?0:6),9,'Label',2);
   h+=cells(X,y(0),['#','restaurant','clicked','ordered',''],{});
   [['1','Casa Roma',1,1,'3',m?'an order':''],['2','Napoli Grill',1,0,'1',m?'a click':''],['3','Stone Oven',0,0,'0',m?'seen, not clicked':'']].forEach((r,i)=>{const yy=y(i+1);h+=rect(0,yy-rh/2+1.5,W,rh-3,GREY,.09)+text(X[0],yy,r[0],{c:INK})+text(X[1],yy,r[1],{c:INK})+(r[2]?yes(X[2]+18,yy):text(X[2]+15,yy,'–'))+(r[3]?yes(X[3]+20,yy):text(X[3]+17,yy,'–'))+chip(X[4],yy,26,r[4],K(2),.1+.28*i%1?[.6,.32,.12][i]:.6)+(r[5]?text(X[4]+34,yy,wide||r[5].length<9?r[5]:'seen only',{}):'')});
   const yy=y(4)+rh*.2;h+=line(0,yy-rh/2-1,W,yy-rh/2-1,HOT,DASH)+text(X[0]-2,yy,'40')+text(X[1],yy,'Pasta Bar')+text(X[2],yy,m?'below the screen: never seen':'never seen',{b:1,c:HOT})+text(m?W:W,yy,wide?'no label, not 0':'no label',{a:'end',b:1,c:HOT});
   return size(W,h)}};

 /* 3.4: one row of features, then what each bigger model buys */
 const ladder={alt:'Four feature groups with an example: user, 3 visits in 7 days; item, rating 4.7; context, 19:00; user and item, 1.2 km apart. Then three models on the same validation set, illustrative: logistic regression has NDCG 0.38 in 5 ms, GBDT 0.43 in 15 ms, worth it; a neural net 0.435 in 60 ms, not worth it',
  h:()=>206,min:180,
  still(W,H){
   const m=W>=440,wide=W>=540,cw=(W+6)/4,G=[['user','visits_7d 3'],['item','rating 4.7'],['context',m?'hour 19':'hour 19'],[m?'user × item':'both','1.2 km']];let h='';
   G.forEach(([a,b],i)=>{const x=i*cw;h+=text(x+2,8,a)+rect(x,18,cw-6,24,i===3?K(1):GREY,i===3?.2:.14)+text(x+(cw-6)/2,30,b,{a:'middle',b:1,c:INK})});
   const t=58,L=wide?158:m?146:112,U=(m?W*.36:W*.3)/.45,rh=(H-t-18)/3,X=L+.45*U+(m?16:8);
   h+=text(L,t+6,m?'NDCG@10, same validation set':'NDCG@10')+text(X+(m?44:38),t+6,'latency',{a:'end'});
   [['Logistic regression',.38,'5 ms','the baseline',1,K(1)],['GBDT',.43,'15 ms',m?'+0.05: take it':'+0.05',0,OK],['Neural net',.435,'60 ms',wide?'+0.005: not worth it':m?'+0.005: no':'+0.005',0,HOT]].forEach(([n,v,ms,s,k,c],i)=>{const y=t+18+rh*(i+.5);
    h+=(k?title(0,y,m?n:'Logistic',k):text(24,y,n,{b:1}))+rect(L,y-8,.38*U,16,K(1),.75)+(v>.38?rect(L+.38*U,y-8,.05*U,16,OK,i===2?.35:1):'')+(v>.43?rect(L+.43*U,y-8,Math.max(3,(v-.43)*U),16,HOT):'')+text(L+6,y,String(v),{b:1,c:'var(--onac)'})+text(X+(m?44:38),y,ms,{a:'end',b:1})+text(X+(m?56:46),y,wide||k<1||!m?s:s,{b:1,c:k?'':c})});
   return size(W,h)}};

 /* 3.5: how much of the traffic sees the new model at each step, and the question the step answers */
 const rollout={alt:'Four steps, each a bar of all traffic. Shadow: the old model answers everything, the new one runs on a copy; does it work? Canary: 5 percent get the new model; is it safe? A/B test: 50 percent; is it better? Full: 100 percent. Then monitor drift: PSI above 0.2 means find the cause, then maybe retrain',
  h:()=>196,min:172,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?72:58,bw=m?W*.4:W*.36,rh=(H-20)/5,X=L+bw+(m?16:10),y=i=>20+rh*(i+.5),b=Math.min(18,rh-9);let h=text(L,7,m?'who answers the users':'who answers')+text(X,7,'what you learn');
   [['Shadow',0,m?'does it run? answers thrown away':'does it run?'],['Canary',.05,m?'5%: is it safe? errors, p99':'5%: is it safe?'],['A/B test',.5,m?'50%: is it better? orders':'50%: is it better?'],['Full',1,'100%']].forEach(([n,q,s],i)=>{
    h+=text(0,y(i),n,{b:1})+rect(L,y(i)-b/2,bw,b,GREY,.35)+(q?rect(L,y(i)-b/2,Math.max(5,bw*q),b,OK):box(L,y(i)-b/2,bw,b,OK,DASH,'none'))+text(X,y(i),s,{c:INK});
    if(q<1)h+=text(L+bw-8,y(i),m?'old model':'old',{a:'end'});if(q===1||q===.5)h+=text(L+8,y(i),'new',{b:1,c:'var(--onac)'});if(!q)h+=text(L+8,y(i),m?'new, hidden':'hidden',{b:1,c:OK})});
   h+=title(0,y(4),wide?'Then monitor drift: PSI > 0.2 → find the cause, then maybe retrain':m?'Monitor drift: PSI > 0.2 → find the cause':'PSI > 0.2 → find the cause',3);
   return size(W,h)}};

 /* 4.1: ten eval items with two wrong labels, scored by a perfect model */
 const evalnoise={alt:'Ten eval items. A perfect model equals the truth on all ten, but two of the eval labels are wrong, so it gets 8 of 10. Measured in the code: with 20 percent wrong training labels accuracy stays at 0.84; with 20 percent wrong eval labels the same model measures 0.70',
  h:()=>196,min:172,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?132:92,cw=Math.min(34,(W-L)/10),T=[1,0,1,1,0,0,1,0,1,0],bad=[2,7],rh=(H-52)/4.1,y=i=>rh*(i+.5)+2,R=L+cw*10+14;let h='';
   const R3=[[m?'The truth':'Truth',T,0],[m?'Eval labels':'Labels',T.map((v,i)=>bad.includes(i)?1-v:v),1],[m?'A perfect model':'Perfect',T,0]];
   R3.forEach(([n,V,k],r)=>{h+=k?title(0,y(r),n,3):text(24,y(r),n,{b:1});V.forEach((v,i)=>{const w=k&&bad.includes(i);h+=rect(L+i*cw+1.5,y(r)-rh/2+1.5,cw-3,rh-3,w?HOT:v?K(1):GREY,w?.9:v?.32:.13)+text(L+(i+.5)*cw,y(r),v,{a:'middle',b:1,c:w?'var(--onac)':INK})})});
   T.forEach((_,i)=>{h+=bad.includes(i)?no(L+(i+.5)*cw,y(3)):yes(L+(i+.5)*cw,y(3))});h+=text(24,y(3),m?'counted as':'Counted')+(wide?text(R,y(3),'8 of 10',{b:1,c:HOT}):'');
   const z=H-34;h+=line(0,z-13,W,z-13,RULE);
   [[2,m?'20% random flips in training':'20% flipped in training','0.841 → 0.840',OK],[3,m?'20% random flips in the eval set':'20% flipped in the eval set','0.841 → 0.704',HOT]].forEach(([k,s,v,c],i)=>{const yy=z+3+i*21;h+=title(0,yy,s,k)+text(W,yy,(wide?'accuracy ':'')+v,{a:'end',b:1,c})});
   return size(W,h)}};

 /* 4.4: the formula as counts: drop negatives, then put them back */
 const downs={alt:'1,000 rows of items with a true rate of 2 percent: 20 positives and 980 negatives. Keep all positives and 5 percent of the negatives: 20 and 49, so the model learns 29 percent. Divide the 49 by 0.05 to put the negatives back: 980, and the rate is 2 percent again',
  h:W=>W>=440?186:220,min:164,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?0:0,bw=W-(wide?176:m?150:0),U=bw/1000,A=[['All rows',20,980,'20 / 1,000 = 2%',0,INK],[wide?'Keep every positive, 5% of negatives':m?'Keep 5% of the negatives':'Keep 5% of the negatives',20,49,'20 / 69 = 29%',1,HOT],[wide?'Put the negatives back: 49 ÷ 0.05 = 980':'Back: 49 ÷ 0.05 = 980',20,980,'20 / 1,000 = 2%',3,OK]],rh=H/3;let h='';
   A.forEach(([n,p,q,s,k,c],i)=>{const y=rh*i;h+=k?title(0,y+10,n,k):text(0,y+10,n,{b:1});const by=y+24,bh=Math.min(24,rh-34);
    h+=rect(0,by,p*U,bh,K(1))+(i===2?rect(p*U,by,49*U,bh,GREY,.55)+hatch((p+49)*U,by,(q-49)*U,bh,EDGE)+box((p+49)*U,by,(q-49)*U,bh,EDGE,DASH,'none'):rect(p*U,by,q*U,bh,GREY,.55));
    h+=text((p+q)*U/2+(i===1?70*U:0),by+bh/2,i===1?'':i===2?'980 negatives':'980 negatives',{a:'middle',b:1,c:INK,h:i===2});
    if(i===1)h+=text((p+q)*U+8,by+bh/2,'20 positives, 49 negatives',{c:INK});
    if(m){if(i===1)h+=title(bw+(wide?14:10),by+bh/2,wide?s:'29%',2).replace('class="at b"',`class="at b" fill-opacity="1"`);else h+=text(bw+(wide?38:34),by+bh/2,wide?s:'2%',{b:1,c})}
    else h+=i===1?title(W-62,y+10,'29%',2):text(W,y+10,'2%',{a:'end',b:1,c})});
   return size(W,h)}};

 /* 5.2: one A/A test of the code, looked at ten times */
 const PZ=[.41,.66,2.35,.7,.22,1,.56,.45,.34,.12];
 const peek={alt:'One A/A test from the simulation, with no real effect. Its z value at ten looks is 0.41, 0.66, 2.35, 0.70, 0.22, 1.00, 0.56, 0.45, 0.34 and 0.12. At look 3 it crosses 1.96: who peeks stops there and ships a false win. At the planned end z is 0.12, no effect. Of 100 such tests, 19 cross at some look and 5 at the last one',
  h:()=>204,min:178,
  still(W,H){
   const m=W>=440,wide=W>=540,R=m?W*.66:W,B=m?H-22:H-66,L=26,x=i=>L+8+i*(R-L-22)/9,y=v=>B-2-(v+.12)*(B-30)/2.62;let h='';
   h+=rect(L,16,R-L,y(1.96)-16,HOT,.09)+line(L,y(1.96),R,y(1.96),HOT,DASH)+line(L,y(0),R,y(0),EDGE)+text(L-6,y(0),'0',{a:'end'})+text(L-3,y(1.96),'1.96',{a:'end'}).replace('1.96','2')+title(L-4,8,m?'z of one A/A test: no real effect':'z of one A/A test',1);
   h+=path('M'+PZ.map((v,i)=>f(x(i))+' '+f(y(v))).join('L'),K(1),2);PZ.forEach((v,i)=>{h+=dot(x(i),y(v),i===2||i===9?6:3.4,i===2?HOT:i===9?K(2):K(1))});
   h+=title(x(2)+12,y(2.35),m?'p < 0.05: stop, “it wins”':'stop, “it wins”',3)+line(x(9),y(.12)-9,x(9),y(1.42)+10,K(2),DASH)+title(x(9)-(m?146:92),y(1.42),m?'planned end: no effect':'planned end',2);
   h+=text(x(0),B+8,'look 1',{a:'middle'})+text(x(9),B+8,'look 10',{a:'end'});
   if(m){const X=W*.72,g=11,n=Math.min(10,Math.floor((W-X)/g));[['Peek: 19','false alarms',19,HOT,14],['One look: 5','false alarms',5,K(2),H/2+10]].forEach(([a,b,q,c,t])=>{h+=text(X,t,a+(wide?' '+b:' wrong'),{b:1,c});const r=Math.min(g,(H/2-28)/10);for(let i=0;i<100;i++)h+=rect(X+(i%20)*((W-X)/20),t+14+Math.floor(i/20)*r,(W-X)/20-2,r-2,i<q?c:GREY,i<q?1:.22)})}
   else h+=text(0,B+32,'100 such tests, peeking at every look:')+text(W,B+32,'19 false alarms',{a:'end',b:1,c:HOT})+text(0,B+52,'one look at the planned end:')+text(W,B+52,'5 false alarms',{a:'end',b:1,c:K(2)});
   return size(W,h)}};

 /* 5.3: the three checks, each with its data */
 const LF=[3.5,2.6,2.2,1.6,1.1,1.2,1.3,1.1,.5,.3,.4,.6,-.1,.5];
 const checks={alt:'Three checks. Arm sizes: 50,600 control and 49,400 treatment users against a plan of 50,000 each, p is 0.00015, so stop. Lift per day over 14 days falls from 3.5 to about 0.5 percent: week 1 averages 1.9, week 2 0.5. Shared drivers: of 10 drivers the treatment riders take 7 and leave 3, so control looks worse; split by city instead',
  h:W=>W>=440?196:330,min:172,
  still(W,H){
   const m=W>=440,wide=W>=540,cw=m?(W-36)/3:W,ph=m?H:(H-24)/3;let h='';const P=i=>m?[i*(cw+18),0]:[0,i*(ph+12)];
   let[X,Y]=P(0);h+=title(X,Y+10,'Sizes match?',1);
   {const w=m?(cw-10)/2:W*.24,mid=Y+(m?(ph-10)/2+8:ph/2+12),d=m?Math.min(34,ph/2-46):20;[['+600','control','50,600',-1],['−600','treatment','49,400',1]].forEach(([q,l,n,g],i)=>{const x=X+i*(w+10);h+=rect(x,g<0?mid-d:mid,w,d,i?HOT:K(1),i?.85:.75)+text(x+w/2,mid+g*d/2,q,{a:'middle',b:1,c:'var(--onac)'})+text(x+w/2,mid+g*(d+11),n,{a:'middle',b:1})+(m?text(x+w/2,mid-g*12,l,{a:'middle'}):'')});
    h+=line(X-2,mid,X+w*2+14,mid,INK,DASH);if(m)h+=text(X+w+5,Y+28,'plan: 50,000 each',{a:'middle'});h+=m?text(X,Y+ph-10,'p = 0.00015: stop',{b:1,c:HOT}):text(X+w*2+22,mid-12,'plan: 50,000 each')+text(X+w*2+22,mid+8,'p = 0.00015: stop',{b:1,c:HOT})}
   [X,Y]=P(1);h+=title(X,Y+10,'Lift stable?',2);
   {const w=(m?cw:W*.55)/14,b=Y+ph-(m?48:24),k=(b-Y-28)/3.6;LF.forEach((v,i)=>{h+=rect(X+i*w,v>0?b-v*k:b,w-2,Math.abs(v)*k,i<7?HOT:K(2),.85)});h+=line(X,b,X+14*w,b,EDGE)+text(X,b+11,'day 1')+text(X+14*w,b+11,'14',{a:'end'});
    h+=m?text(X,Y+ph-10,wide?'week 1 +1.9%, week 2 +0.5%':'+1.9%, then +0.5%',{b:1,c:K(2)}):text(X+W*.58,Y+ph/2-6,'week 1: +1.9%',{b:1,c:HOT})+text(X+W*.58,Y+ph/2+12,'week 2: +0.5%',{b:1,c:K(2)})}
   [X,Y]=P(2);h+=text(X,Y+10,wide?'Arms independent?':'Independent?',{b:1});
   {const n=5,g=(m?cw:W*.55)/n,r=Math.min(9,g/2-2),y0=Y+(m?46:48);h+=text(X,Y+28,'10 drivers, shared');for(let i=0;i<10;i++)h+=dot(X+g*(i%n+.5),y0+(i<5?4:4+r*2+7),r,i<7?HOT:K(1),.85);
    const z=y0+r*4+(m?22:0);h+=m?text(X,z+2,'treatment takes 7',{c:HOT,b:1})+text(X,z+19,'control gets only 3',{c:K(1),b:1})+text(X,Y+ph-10,wide?'so split by city':'split by city',{b:1}):text(X+W*.58,Y+36,'treatment takes 7',{c:HOT,b:1})+text(X+W*.58,Y+54,'control gets only 3',{c:K(1),b:1})+text(X+W*.58,Y+76,'so split by city',{b:1})}
   return size(W,h)}};

 /* 5.4: one real query of the code: what the old ranker showed, what the new one wants */
 const logbias={alt:'One query from the code, first five of ten results. The old ranker showed items 20, 26, 28, 9 and 15; 20 and 26 were clicked. The better ranker wants 40, 20, 18, 9 and 26. Items 40 and 18 are relevant but were never shown, so they have no click and count as wrong: the log says 2 hits, the truth is 4. Over 2,000 queries the near copy scores 0.226 on the logs and 0.247 in truth; the better ranker 0.179 and 0.359',
  h:W=>W>=440?204:262,min:180,
  still(W,H){
   const m=W>=440,wide=W>=540,lw=m?W*.6:W,cw=(lw-(m?20:10))/2,rh=((m?H-44:176)-22)/5,y=i=>32+rh*(i+.5)-6;let h='';
   h+=title(0,10,wide?'Old ranker showed':'Old showed',1)+title(cw+(m?20:10),10,wide?'Better ranker wants':'Better wants',2);
   [[20,1],[26,1],[28,0],[9,0],[15,0]].forEach(([n,c],i)=>{h+=rect(0,y(i)-rh/2+1.5,cw,rh-3,c?OK:GREY,c?.2:.1)+text(8,y(i),'item '+n,{b:c,c:INK})+(c?text(cw-8,y(i),'click',{a:'end',b:1,c:OK}):'')});
   const X=cw+(m?20:10);[[40,2],[20,1],[18,2],[9,0],[26,1]].forEach(([n,c],i)=>{h+=rect(X,y(i)-rh/2+1.5,cw,rh-3,c===2?HOT:c?OK:GREY,c?.2:.1)+text(X+8,y(i),'item '+n,{b:c,c:INK})+(c===2?text(X+cw-8,y(i),wide?'good, unseen':'no log',{a:'end',b:1,c:HOT}):c?text(X+cw-8,y(i),'click',{a:'end',b:1,c:OK}):'')});
   const yb=m?H-10:y(4)+rh/2+14;h+=text(X,yb,wide?'log: 2 hits · truth: 4':'log 2, truth 4',{b:1,c:HOT});
   /* all 2,000 queries */
   const x0=m?W*.66:0,t=m?0:yb+16,bw=W-x0-(m?0:108),U=bw/.4;if(m)h+=line(W*.63,4,W*.63,H-4,RULE);
   const nw=wide?88:74,U2=(W-x0-nw)/.36,row2=(yy,n,v,c)=>text(x0,yy,n)+rect(x0+nw,yy-9,v*U2,18,c,.8)+text(x0+nw+v*U2-6,yy,v.toFixed(3),{b:1,a:'end',c:'var(--onac)'});
   if(m)[[wide?'2,000 queries, on the logs':'All queries, logs',2,0,.226,.179,GREY,HOT],['The truth',3,H/2+2,.247,.359,GREY,OK]].forEach(([n,k,z,a,b,ca,cb])=>{h+=title(x0,z+10,n,k)+row2(z+36,'near-copy',a,ca)+row2(z+61,wide?'better ranker':'better',b,cb)});
   else h+=text(0,t+8,'2,000 queries',{b:1})+text(W*.62,t+8,'on logs',{a:'end'})+text(W,t+8,'the truth',{a:'end'})+text(0,t+28,'near copy')+text(W*.62,t+28,'0.226',{a:'end',b:1})+text(W,t+28,'0.247',{a:'end',b:1})+text(0,t+47,'better ranker')+text(W*.62,t+47,'0.179',{a:'end',b:1,c:HOT})+text(W,t+47,'0.359',{a:'end',b:1,c:OK});
   return size(W,h)}};

 /* 5.5: team draft with two short lists */
 const draft={alt:'Ranker A orders P1, P2, P3, P4; ranker B orders P3, P1, P5, P6. They take turns, a coin decides who picks first in each round, and a taken item is skipped: P1 from A, P3 from B, P5 from B, P2 from A. The user clicks P3 and P5, both picked by B, so B wins this query. In the code B wins 57 percent of 671 queries, z is 3.5',
  h:()=>214,min:188,
  still(W,H){
   const m=W>=440,wide=W>=540,lw=m?W*.17:W*.18,A=['P1','P2','P3','P4'],B=['P3','P1','P5','P6'],M=[['P1',0,0],['P3',1,1],['P5',1,1],['P2',0,0]],rh=(H-64)/4,y=i=>38+rh*(i+.5)-4,xb=W*.74,mx=W/2,mw=m?W*.17:W*.2,CA=K(1),CB=K(2);let h='';
   const X0=m?W*.06:0,X1=m?W*.77:W-lw;h+=text(X0+lw/2,10,wide?'Ranker A':'A',{a:'middle',b:1,c:CA})+title(mx-(m?48:42),10,m?'Merged list':'Merged',1)+text(X1+lw/2,10,wide?'Ranker B':'B',{a:'middle',b:1,c:CB});
   A.forEach((s,i)=>h+=chip(X0,y(i),lw,s,CA,[0,1].includes(i)?.3:.08)),B.forEach((s,i)=>h+=chip(X1,y(i),lw,s,CB,[0,2].includes(i)?.34:.08));
   M.forEach(([s,b,c],i)=>{const from=b?B.indexOf(s):A.indexOf(s),xs=b?X1-3:X0+lw+3,xe=b?mx+mw/2+3:mx-mw/2-3;h+=path(`M${f(xs)} ${f(y(from))}C${f((xs+xe)/2)} ${f(y(from))} ${f((xs+xe)/2)} ${f(y(i))} ${f(xe+(b?6:-6))} ${f(y(i))}`,b?CB:CA,1.8)+head(xe,y(i),b?'left':'right',b?CB:CA)+rect(mx-mw/2,y(i)-11,mw,22,b?CB:CA,.85)+text(mx-(c?mw*.18:0),y(i),s,{a:'middle',b:1,c:'var(--onac)'})+(c?text(mx+mw*.2,y(i),'click',{a:'middle',b:1,c:'var(--onac)'}):'')});
   const z=H-11;h+=title(0,z,m?'Clicks: A 0, B 2 → B wins this query':'A 0, B 2: B wins',2)+(m?title(W*.52,z,wide?'B wins 57% of 671 queries, z = 3.5':'57% of 671 queries',3):title(W*.52,z,'57% of 671',3));
   return size(W,h)}};

 /* 5.6: the same lift, seen by a test of two sizes */
 const power={alt:'An axis of lift in orders from minus 0.8 to plus 1.2 percent. Past launches predict plus 0.7. This test, 1.4 million users per arm, measured plus 0.1 with a 95 percent interval from minus 0.6 to 0.8: it holds both 0 and the predicted 0.7, so it cannot decide. If a test with 2.8 million per arm also measured 0.1, its interval, minus 0.4 to 0.6, would rule out 0.7',
  h:()=>178,min:156,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?W*.22:14,R=m?W*.7:W-14,x=v=>L+(v+.85)*(R-L)/2.1,top=30,B=H-26;let h='';
   h+=line(x(0),top-6,x(0),B,INK)+line(x(.7),top-6,x(.7),B,K(2),DASH);
   for(const v of[-.5,0,.5,1])h+=text(x(v),B+13,v?`${v>0?'+':'−'}${Math.abs(v)}%`:'0',{a:'middle'});if(m)h+=text(0,B+13,'lift in orders');
   h+=text(x(0),9,'no effect',{a:'middle',b:1})+title(x(.7)-(m?24:20),9,wide?'predicted +0.7%':m?'predicted':'+0.7%',2);
   [['This test','1.4M per arm',.7,'holds 0 and +0.7:','it cannot decide',HOT,1],['Twice the users','2.8M per arm',.5,'+0.7 is outside:','it can decide',OK,0]].forEach(([a,b,w,s,s2,c,k],i)=>{const y=top+(B-top)*(m?.27+.46*i:.36+.46*i);
    h+=line(x(.1-w),y,x(.1+w),y,c,' stroke-width="7" stroke-linecap="round" stroke-opacity=".55"')+dot(x(.1),y,6,c);
    if(m)h+=text(0,y-8,a,{b:1})+text(0,y+9,b)+text(R+14,y-8,s,{b:1})+text(R+14,y+9,s2,{b:1,c});
    else h+=text(0,y-19,a+', '+b.replace(' per arm',''),{b:1,h:1})+text(W,y-19,s2,{a:'end',b:1,c,h:1})});
   return size(W,h)}};

 /* 6.3: what one version in the registry holds */
 const registry={alt:'The registry as a table with one column per version. v12, kept: data snapshot c6547a5b, commit 9d01c7e, C 0.5, seed 0, scikit-learn 1.8. v13, live: data snapshot e093bcda, commit 4f2a9c1, C 1.0, seed 0, scikit-learn 1.9. Rolling back loads the v12 column; rebuilding v13 runs its commit on its data',
  h:()=>204,min:178,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?128:104,cw=(W-L-(wide?168:4))/2-5,x=[L,L+cw+8],rh=(H-26)/6,y=i=>26+rh*(i+.5);let h='';
   h+=title(0,10,m?'Registry: churn':'Registry',3)+text(x[0]+cw/2,10,'v12, kept',{a:'middle',b:1})+text(x[1]+cw/2,10,'v13, live',{a:'middle',b:1,c:K(3)});
   h+=box(x[1]-3,21,cw+6,rh*6+2,K(3),'','none');
   [['Model file','',m?'v12/model.joblib':'v12/model',m?'v13/model.joblib':'v13/model',1],[m?'Data snapshot':'Data',1,'c6547a5b','e093bcda',1],['Code commit',2,'9d01c7e','4f2a9c1',1],['Settings',2,m?'C 0.5, seed 0':'C 0.5','C 1.0'+(m?', seed 0':''),1],['Libraries','',m?'scikit-learn 1.8':'sklearn 1.8',m?'scikit-learn 1.9':'sklearn 1.9',1]].forEach(([n,k,a,b,d],i)=>{const yy=y(i);
    h+=k?title(0,yy,n,k):text(24,yy,n,{b:1});h+=rect(x[0],yy-rh/2+2,cw,rh-4,GREY,.1)+text(x[0]+cw/2,yy,a,{a:'middle'})+rect(x[1],yy-rh/2+2,cw,rh-4,d?K(3):GREY,d?.16:.1)+text(x[1]+cw/2,yy,b,{a:'middle',b:d,c:INK})});
   const z=y(5)+2;h+=text(x[0]+cw/2,z,wide||!m?'roll back: load this':'roll back: load this',{a:'middle',b:1})+text(x[1]+cw/2,z,m?'rebuild: rerun this':'rebuild',{a:'middle',b:1,c:K(3)});
   if(wide){const X=x[1]+cw+16;h+=text(X,y(1),'the rows and their hash',{})+text(X,y(2),'which code')+text(X,y(3),'which options')+text(X,y(4),'which versions')+text(X,y(0),'what gets loaded')}
   return size(W,h)}};

 /* 6.4: one model on its way from 0 to 100 percent, and the way back */
 const release={alt:'The share of users on v13 over time. Shadow: 0 percent shown, all requests copied. Canary: 5 percent, 50 requests a minute for 57 minutes makes about 2,800 requests. A/B test: 50 percent. Then 100 percent. If a guardrail breaks in the canary, errors 1.5 instead of 1.0 percent, all users go back to v12',
  h:()=>206,min:180,
  still(W,H){
   const m=W>=440,wide=W>=540,top=22,B=H-78,cw=W/4,S=[0,.05,.5,1],y=v=>B-v*(B-top);let h='';
   h+=rect(0,top,W,B-top,GREY,.16)+text(8,top+12,'v12 answers',{})+text(0,8,'share of the users');
   S.forEach((v,i)=>{if(v)h+=rect(i*cw,y(v),cw-1.5,B-y(v),K(2),.8);if(i)h+=line(i*cw-.8,top,i*cw-.8,B,BG)});
   h+=path(`M4 ${f(B-3)}H${f(cw-6)}`,K(2),1.6,DASH)+text(cw/2,B-14,m?'v13 gets a copy':'v13: copy',{a:'middle',b:1,c:K(2)})+text(cw*1.5,y(.05)-10,'5%',{a:'middle',b:1,c:K(2)})+text(cw*2.5,(y(.5)+B)/2,'50%',{a:'middle',b:1,c:'var(--onac)'})+text(cw*3.5,(y(1)+B)/2,'v13: 100%',{a:'middle',b:1,c:'var(--onac)'});
   ['Shadow','Canary','A/B test','Full'].forEach((n,i)=>{h+=i===1?title(cw+4,B+13,wide?'Canary, 57 min':n,2):text(i*cw+4,B+13,n,{b:1});if(i!==1)h+=text(i*cw+4,B+30,m?['no user sees it','','is it better?','v12 kept'][i]:['not shown','','better?','v12 kept'][i])});
   h+=text(cw+4,B+30,m?'≈ 2,800 requests':'≈ 2,800');
   const z=H-12;h+=path(`M${f(cw+14)} ${f(B+39)}V${f(z)}H${f(cw+24)}`,HOT,2)+head(cw+30,z,'right',HOT)+title(cw+36,z,wide?'errors 1.5% instead of 1.0%: all users back to v12':m?'errors 1.5%, not 1.0%: back to v12':'errors 1.5%: back to v12',1);
   return size(W,h)}};

 /* 6.6: the same minutes, three alarms */
 const alarms={alt:'The first 12 minutes of the canary, three signals. HTTP errors stay at 0, no alarm. The null rate of the new feature jumps from 0 to 100 percent: alarm in minute 1, and the rollback starts. The flag rate moves from 1 to 3 percent: on its own it would raise the alarm between minute 4 and 12, median 5',
  h:()=>186,min:162,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?134:88,R=W-(wide?170:m?126:100),u=(R-L)/13,x=t=>L+(t+1)*u,rh=(H-24)/3,B=H-22;let h='';
   for(const t of[0,1,5,12])h+=text(x(t),H-8,t,{a:'middle'});h+=text(L-8,H-8,'minute',{a:'end'})+line(x(0),2,x(0),B,EDGE,DASH);
   const base=i=>rh*(i+1)-12,hi=i=>rh*i+14;
   [['HTTP errors','0%',0,0],[m?'Feature is null':'Null rate','0 → 100%',0,1],[m?'Flagged as fraud':'Flagged','1 → 3%',1,1]].forEach(([n,s,k,c],i)=>{const b=base(i),t=hi(i);
    h+=(k?title(0,rh*i+16,n,k):text(k?24:0,rh*i+16,n,{b:1}))+text(k?24:0,rh*i+34,s)+line(L,b,R,b,LINE);
    if(i===0)h+=line(L,b-1,R,b-1,K(1),' stroke-width="2.2"')+text(R+12,b-12,m?'no alarm':'no alarm');
    if(i===1)h+=path(`M${f(L)} ${f(b)}H${f(x(0))}V${f(t)}H${f(R)}`,K(1),2.2)+line(x(1),t-8,x(1),b,HOT,' stroke-width="2.4"')+text(R+12,b-20,'minute 1',{b:1,c:HOT})+text(R+12,b-3,wide?'rolled back here':'roll back');
    if(i===2){const V=[1,1,2.2,3.4,2.7,3.1,2.8,3.2,2.9,3.1,3,3,2.95,3.05];h+=rect(x(4),t-6,x(12)-x(4),b-t+6,HOT,.13)+path('M'+V.map((v,j)=>f(L+j*u)+' '+f(b-(v/3.6)*(b-t))).join('L'),K(1),2.2)+line(x(5),t-8,x(5),b,HOT,' stroke-width="2.4"')+title(R+(m?12:6),b-20,wide?'minute 5 (4 to 12)':'min 4–12',3)+text(R+12,b-3,wide?'the slower backstop':'backstop')}});
   h+=text(x(0)+5,8,'canary starts');
   return size(W,h)}};

 /* 7.3: D is the widest gap between two cumulative curves */
 const ksgap={alt:'Cumulative curves of a feature in training and live. With a shift of 0.5 standard deviations the widest gap is D = 0.19. With a shift of 0.1 the curves almost touch: D = 0.04 is still above the cut-off 0.019, but PSI is only 0.01. The same 0.5 shift moves the scores by 0.18 if the model uses the feature and by 0.01 if it does not',
  h:()=>196,min:172,
  still(W,H){
   const m=W>=440,wide=W>=540,pw=(W-28)/2,B=H-46,top=26;let h='';
   [[.5,wide?'Shift 0.5σ: gap D = 0.19':'0.5σ: D = 0.19',1,wide?'PSI 0.24: alarm':'PSI 0.24',HOT],[.1,wide?'Shift 0.1σ: D = 0.04, over 0.019':'0.1σ: D = 0.04',2,wide?'PSI 0.01: stable':'PSI 0.01',OK]].forEach(([d,n,k,s,c],i)=>{const X=i*(pw+28),x=v=>X+(v+3)*pw/6.3,y=v=>B-v*(B-top),C=g=>'M'+Array.from({length:41},(_,j)=>{const v=-3+j*.1575;return f(x(v))+' '+f(y(Phi(v-g)))}).join('L');
    h+=line(X,B,X+pw,B,EDGE)+line(X,y(1),X+pw,y(1),LINE)+path(C(0),GREY,2)+path(C(d),K(1),2);const v=d/2;h+=line(x(v),y(Phi(v)),x(v),y(Phi(v-d)),HOT,' stroke-width="3.4"');
    h+=title(X,9,n,k)+text(x(v)+20,y(.36),wide?'KS: alarm':'KS alarm',{b:1,c:HOT})+text(x(v)+20,y(.36)+18,s,{b:1,c})+(i?'':text(x(-1.05),y(.32),'training',{a:'end'})+text(x(1.25),y(.7),'live',{c:K(1),b:1}))});
   h+=text(0,B+12,m?'curve: share of rows up to x':'share of rows up to x')+title(0,H-11,wide?'Same 0.5σ, KS on the scores: 0.18 if the model uses the feature, 0.01 if not':m?'KS on the scores: 0.18 if the feature is used, 0.01 if not':'On scores: 0.18 used, 0.01 unused',3);
   return size(W,h)}};

 /* 7.4: the same scores before and after the correction */
 const rescale={alt:'Three kinds of shift, one row each. Covariate shift: the feature x moves to the right; reweight the old rows or retrain on recent ones. Label shift: positives fall from 20 to 2 percent; rescale the scores, 0.90 becomes 0.42, then pick the threshold again, 0.30 instead of 0.50. Concept drift: at the same x the chance of a positive changes; collect fresh labels, then retrain',
  h:()=>216,min:190,
  still(W,H){
   const m=W>=440,wide=W>=540,rh=(H-20)/3,X=m?W*.24:W*.3,pw=m?W*.24:W*.24,F=X+pw+(m?28:14),g=(a,b,q)=>Array.from({length:31},(_,j)=>q(a+(b-a)*j/30));let h='';
   h+=text(0,8,'shift')+text(X,8,m?'what moved':'moved')+text(F,8,'the fix');
   const row=i=>20+rh*i,P=(Y,fn,c,w)=>path('M'+g(0,1,t=>f(X+t*pw)+' '+f(Y+rh-12-fn(t)*(rh-24))).join('L'),c,w||2.2),N=(t,c)=>Math.exp(-(((t-c)/.15)**2)/2);
   [['Covariate','P(x)'],['Label','P(y)'],['Concept','P(y | x)']].forEach(([n,p],i)=>{const Y=row(i);h+=rect(0,Y+2,W,rh-5,GREY,.07)+text(8,Y+rh/2-9,n,{b:1})+text(8,Y+rh/2+10,p)});
   let Y=row(0);h+=line(X,Y+rh-12,X+pw,Y+rh-12,EDGE)+P(Y,t=>N(t,.33),GREY)+P(Y,t=>N(t,.62),K(1))+(m?text(X+pw*.1,Y+16,'old',{a:'middle'})+text(X+pw*.92,Y+16,'live',{a:'middle',b:1,c:K(1)}):'');
   h+=text(F,Y+rh/2-9,wide?'reweight old rows to look like live ones,':m?'reweight the old rows,':'reweight,',{b:1})+text(F,Y+rh/2+10,wide?'or retrain on recent rows':m?'or retrain on recent ones':'or retrain',{b:1});
   Y=row(1);h+=rect(X,Y+13,pw,13,GREY,.25)+rect(X,Y+13,pw*.2,13,GREY,.9)+rect(X,Y+rh-29,pw,13,GREY,.25)+rect(X,Y+rh-29,pw*.02+1,13,K(1))+text(X+pw*.2+8,Y+20,m?'old: 20% yes':'20%',{c:INK})+text(X+pw*.2+8,Y+rh-22,m?'live: 2% yes':'2%',{b:1,c:K(1)});
   h+=title(F,Y+rh/2-10,wide?'rescale each score: 0.90 → 0.42':m?'rescale: 0.90 → 0.42':'0.90 → 0.42',1)+title(F,Y+rh/2+11,wide?'then pick the threshold: 0.50 → 0.30':m?'threshold: 0.50 → 0.30':'0.50 → 0.30',2);
   Y=row(2);h+=line(X,Y+rh-12,X+pw,Y+rh-12,EDGE)+P(Y,t=>1/(1+Math.exp(-(t-.35)*14)),GREY)+P(Y,t=>.55/(1+Math.exp((t-.5)*14))+.1,K(1));
   h+=text(F,Y+rh/2-9,wide?'the old labels teach the wrong rule:':m?'the old labels are wrong now:':'old labels fail:',{b:1})+text(F,Y+rh/2+10,wide?'collect fresh ones, then retrain':m?'get fresh ones, retrain':'fresh ones',{b:1});
   return size(W,h)}};

 /* 7.5: five ranges of x: where the rows are and how good the model is there */
 const reweight={alt:'Five ranges of a feature x with the share of old and of live rows, the accuracy of the model in the range and the average weight. Old rows sit in the middle, where the model is right 90 and 88 percent of the time; live rows moved to the right, where it is right 72 and 6 percent. With the old mix accuracy is 81 percent, reweighted to the live mix 68 percent, and the true value, known weeks later, is 67',
  h:()=>216,min:192,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?118:78,cw=(W-L)/5,B=H-108,top=24,A=[['x < −1',.153,.023,65,.14],['−1 to 0',.346,.136,90,.4],['0 to 1',.339,.338,88,1],['1 to 2',.139,.344,72,2.4],['x > 2',.024,.159,6,6.8]],y=v=>B-v/.36*(B-top),rh=20;let h='';
   h+=title(0,9,wide?'Old rows (grey) and live rows (blue) by range of x':m?'Old rows (grey), live rows (blue)':'Old (grey), live (blue) rows',1)+line(L,B,W,B,EDGE);
   A.forEach(([n,o,l,a,w],i)=>{const X=L+i*cw,b=(cw-14)/2;h+=rect(X+5,y(o),b,B-y(o),GREY,.6)+rect(X+7+b,y(l),b,B-y(l),K(1),.85)+text(X+cw/2,B+11,m?n:n.replace(' to ','–').replace('−1–0','−1–0'),{a:'middle'});
    h+=text(X+cw/2,B+11+rh,w<1?'× '+w:'× '+w,{a:'middle',b:1,c:K(2)})+rect(X+3,B+22+rh,cw-6,rh,a>80?OK:a>60?K(2):HOT,a>80?.25:a>60?.22:.75)+text(X+cw/2,B+32+rh,a+'%',{a:'middle',b:1,c:a<50?'var(--onac)':INK})});
   h+=text(0,B+11,'range',{})+title(0,B+11+rh,m?'blue ÷ grey':'weight',2)+text(24,B+32+rh,m?'model right':'right',{b:1});
   const z=H-12;h+=title(0,z,wide?'Accuracy: 81% in the old mix → 68% reweighted':m?'81% old mix → 68% reweighted':'81% → 68% reweighted',3)+text(W,z,wide?'true value, weeks later: 67%':m?'true, later: 67%':'true: 67%',{a:'end',b:1,c:OK});
   return size(W,h)}};

 /* 7.6: the alerts of the three situations, to scale */
 const saleday={alt:'Alerts per 10,000 orders. Before the sale, threshold 2.50: 69 frauds and 62 good orders, 53 percent precision. During the sale, same threshold: the same 69 frauds and 225 good orders, 23 percent. With the threshold at 3.16: 44 frauds and 39 good orders, 53 percent again, but 25 more frauds are missed',
  h:()=>170,min:148,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?112:84,rw=wide?86:m?78:60,U=(W-L-rw)/294,rh=(H-22)/3,y=i=>22+rh*(i+.5),b=Math.min(28,rh-16);let h='';
   h+=text(L,8,m?'alerts per 10,000 orders':'per 10,000 orders')+text(W,8,'precision',{a:'end'});
   [[m?'Before the sale':'Before',m?'threshold 2.50':'at 2.50',69,62,'53%',INK],[m?'During the sale':'Sale',m?'threshold 2.50':'at 2.50',69,225,'23%',HOT],[m?'Higher threshold':'Higher',m?'threshold 3.16':'at 3.16',44,39,'53%',OK]].forEach(([n,s,a,g,p,c],i)=>{const Y=y(i)-3;
    h+=text(0,Y-8,n,{b:1})+text(0,Y+9,s)+rect(L,Y-b/2,a*U,b,HOT,.9)+text(L+a*U/2,Y,m?a+(a*U>62?' fraud':''):a,{a:'middle',b:1,c:'var(--onac)'})+rect(L+a*U+1,Y-b/2,g*U,b,K(1),.35)+text(L+a*U+g*U/2,Y,g+(g*U>95?' good orders':''),{a:'middle',b:1,c:INK})+text(W,Y,p,{a:'end',b:1,c})});
   h+=box(L+44*U+39*U+6,y(2)-3-b/2,25*U,b,HOT,DASH,'none')+text(L+108*U+14,y(2)-3,m?'25 more frauds missed':'25 more missed',{b:1,c:HOT});
   return size(W,h)}};

 /* 8.5: what is compared, and a real change of order (toy scores) */
 const rerank={alt:'Retrieval turns the query and each document into one vector; document vectors are stored, so comparing a million of them is cheap. The cross-encoder reads the 8 query tokens and 40 document tokens together, one model pass for each of 100 pairs, 45 ms. For the query shoes for wet trails, with toy scores, retrieval puts a wet shoe dryer second; the cross-encoder moves waterproof trail shoes from third to first and the dryer to last',
  h:W=>W>=440?214:236,min:190,
  still(W,H){
   const m=W>=440,wide=W>=540,tk=wide?6.4:m?5:3.6,sq=(x,y,n,c)=>Array.from({length:n},(_,i)=>rect(x+i*tk,y,tk-1.4,14,c,.85)).join('');let h='';
   const x0=0,q=8*tk,d=40*tk,G=wide?64:m?46:34;
   h+=title(0,10,m?'Retrieval: two vectors, compared':'Two vectors, compared',1)+sq(x0,22,8,K(1))+arr(q+4,29,q+20,29,INK)+rect(q+24,20,7,18,K(1))+text(q+24+G/2+3,29,m?'dot':'·',{a:'middle'})+rect(q+24+G,20,7,18,K(2))+arr(q+G+52,29,q+G+35,29,INK)+sq(q+G+56,22,40,K(2));
   h+=wide?text(q+G+64+d,29,'stored: 1M docs → 100',{b:1,c:K(1)}):text(W,m?10:48,m?'1M docs → 100':'stored docs: 1M → 100',{a:'end',b:1,c:K(1)});
   const y2=m?58:66;h+=title(0,y2,m?'Cross-encoder: one text, one model pass':'One text, one pass',2)+sq(x0,y2+12,8,K(1))+sq(q,y2+12,40,K(2))+arr(q+d+4,y2+19,q+d+22,y2+19,INK)+text(q+d+28,y2+19,'0.95',{b:1,c:K(2)})+(wide?text(q+d+66,y2+19,'5 + 100 × 0.4 = 45 ms',{b:1,c:HOT}):text(W,m?y2:y2+38,m?'× 100 = 45 ms':'× 100 pairs = 45 ms',{a:'end',b:1,c:HOT}));
   const y3=m?y2+50:y2+60,rh=(H-y3-14)/3,Y=i=>y3+16+rh*(i+.5),N=m?['trail running shoes','wet shoe dryer','waterproof trail shoes']:['trail runners','shoe dryer','waterproof'],to=[1,2,0],sc=['0.60','0.05','0.95'],xa=m?(wide?152:138):86,xb=m?W-(wide?186:174):W-118;
   h+=text(0,y3+5,m?'“shoes for wet trails”, toy scores':'“shoes for wet trails”',{})+title(xb,y3+5,'New order',3);
   N.forEach((n,i)=>{const c=i===2?OK:i===1?HOT:EDGE;h+=text(0,Y(i),`${i+1} ${n}`,{c:INK})+path(`M${f(xa)} ${f(Y(i))}C${f((xa+xb)/2)} ${f(Y(i))} ${f((xa+xb)/2)} ${f(Y(to[i]))} ${f(xb-8)} ${f(Y(to[i]))}`,c,2)+text(xb,Y(to[i]),n,{b:1,c:i===0?INK:c})+text(W,Y(to[i]),m?sc[i]:sc[i],{a:'end',c:i===0?'':c})});
   return size(W,h)}};

 /* 9.5: the same retriever, two questions, one threshold */
 const gate={alt:'Two questions and their best chunk. How many days for a refund: the chunk refunds are possible within 30 days scores 0.62, above the threshold 0.50, so the LLM answers 30 days. Do you ship to the moon: the best chunk is still returned, shipping takes 3 to 5 days, with 0.45, below the threshold, so the system says I don’t know. Without the threshold the LLM would answer 3 to 5 days',
  h:()=>188,min:164,
  still(W,H){
   const m=W>=440,wide=W>=540,pw=(W-24)/2,a=62,B=H-52;let h='';const y=v=>B-v/.68*(B-a);
   [['“Refund within how many days?”','“Refund days?”','refunds are possible within 30 days','30 days',.62,OK],['“Do you ship to the moon?”','“Ship to the moon?”','shipping takes 3 to 5 days','3 to 5 days',.45,HOT]].forEach(([q,qs,c,cs,v,k],i)=>{const X=i*(pw+24),bx=X+(m?14:6);
    h+=text(X,9,m?q:qs,{b:1})+(i?'':'')+title(X,30,wide?c:m?'best chunk: '+cs:'best: '+cs,1);
    h+=rect(bx,y(v),44,B-y(v),i?GREY:OK,i?.55:.75)+text(bx+52,y(v)+(i?10:-1),'score '+v,{b:1,c:i?HOT:OK});
    h+=line(X,B,X+pw,B,EDGE);
    h+=text(X,B+16,i?'I don’t know':m?'LLM answers: 30 days':'LLM: 30 days',{b:1,c:OK})+(i?text(X,B+35,m?'without the threshold: “3 to 5 days”':'else: “3 to 5 days”',{b:1,c:HOT}):'')});
   h+=line(0,y(.5),W,y(.5),K(2),' stroke-width="1.8"'+DASH)+title(W-(m?128:58),y(.5)-13,m?'threshold 0.50':'0.50',2);
   return size(W,h)}};

 /* 10.5: the same work on one clock */
 const fanout={alt:'The same task on one time axis. One agent: 20 minutes that must run in order, then the four sources one after the other, 100 minutes, tokens times 1. A lead with four subagents: 10 minutes to split, the four sources at the same time in 20 minutes, 10 to merge, 40 minutes, tokens times 3.75',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?98:0,R=W-(m?98:0),U=(R-L)/100,x=t=>L+t*U,b=Math.min(22,(H-60)/7),S=['A','B','C','D'];let h='';const top=m?22:22;
   const y0=top+2,seg=(t,d,y,s,c,o,tc)=>rect(x(t)+.8,y,d*U-1.6,b,c,o)+text(x(t+d/2),y+b/2,s,{a:'middle',b:1,c:tc||INK});
   h+=text(m?0:0,m?y0+b/2:8,'One agent',{b:1})+seg(0,20,y0,wide?'in order':'order',GREY,.4);S.forEach((s,i)=>h+=seg(20+i*20,20,y0,(wide?'source ':'')+s,K(1),.75,'var(--onac)'));
   h+=m?text(W,y0+b/2-7,'100 minutes',{a:'end',b:1})+text(W,y0+b/2+9,'tokens × 1',{a:'end'}):text(W,8,'100 min, tokens × 1',{a:'end',b:1});
   const y1=y0+b+(m?26:34),g=b+3;h+=text(0,m?y1+g*1.5:y1-12,m?'Lead + 4':'Lead + 4 subagents',{b:1})+(m?text(0,y1+g*1.5+17,'subagents',{b:1}):'');
   h+=seg(0,10,y1+g*1.5,'split',GREY,.4)+seg(30,10,y1+g*1.5,wide?'merge':m?'merge':'join',GREY,.4);
   S.forEach((s,i)=>{const y=y1+i*g;h+=seg(10,20,y,(wide?'source ':'')+s,K(1),.75,'var(--onac)')});
   h+=line(x(40),y1-4,x(40),y1+4*g+2,OK,' stroke-width="1.8"'+DASH)+text(x(40)+9,y1+g*1.2,m?'done after 40 minutes: 2.5× faster':'40 min: 2.5× faster',{b:1,c:OK})+text(x(40)+9,y1+g*1.2+19,m?'tokens × 3.75 (average of one report)':'tokens × 3.75',{b:1,c:HOT});
   for(const t of[0,20,40,60,80,100])h+=line(x(t),y1+4*g+4,x(t),y1+4*g+8,EDGE)+text(x(t),y1+4*g+18,t===100?'100 min':t,{a:t===100&&!m?'end':'middle'});
   return size(W,h)}};

 /* 10.6: tokens per step of the stuck run, and where each guard stops it */
 const stuckrun={alt:'Input tokens per step of a stuck run: 3,000 in step 1 and 1,000 more in every step, because each identical call and its answer, no results, stay in the context. The loop detector stops at step 3 after 0.04 dollars, the budget of 0.50 dollars at step 16, and the step limit at step 50 after 4.13 dollars',
  h:()=>210,min:186,
  still(W,H){
   const m=W>=440,wide=W>=540,B=H-36,top=40,n=50,U=W/(n+.5),bh=k=>(2+k)*(B-top)/52,x=k=>(k-1)*U;let h='';
   h+=title(0,9,wide?'Every step repeats search("Delft hotel") → “no results”':m?'Every step: search("Delft hotel") → “no results”':'The same call, every step',1);
   for(let k=1;k<=n;k++)h+=rect(x(k),B-bh(k),U-1.2,bh(k),k<=3?K(3):k<=16?K(2):HOT,k<=3?.95:k<=16?.7:.38);
   h+=line(0,B,W,B,EDGE)+text(0,B+13,'step 1')+text(x(16)+U,B+13,'16',{a:'middle'})+text(W,B+13,'50',{a:'end'})+text(0,B+29,'bar height: input tokens, 3k in step 1, 52k in step 50');
   const y3=B-bh(16)-64,st=(k,y,c)=>line(x(k)+U,y,x(k)+U,B,c,' stroke-width="1.8"'+DASH);
   h+=st(3,y3,K(3))+title(x(3)+U+4,y3,m?'same call 3 times: $0.04 in total':'3 times: $0.04',3);
   h+=st(16,B-bh(16)-46,K(2))+title(x(16)+U+4,B-bh(16)-46,wide?'budget: $0.50 in total':'budget $0.50',2);
   h+=text(W,28,wide?'step limit 50: $4.13 in total':'limit: $4.13',{a:'end',b:1,c:HOT});
   return size(W,h)}};

 /* 11.1: the three golden items of the code, scored */
 const goldset={alt:'A golden set with three items. City: gold Paris, answer Paris, France: exact match 0, token F1 0.67. City: gold Rome, answer Rome: 1 and 1. Refund: gold within 14 days, answer 14 days: 0 and 0.80. The report per slice: city exact match 0.50 and F1 0.83, refund 0.00 and 0.80',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,X=m?[8,W*.14,W*.38,W*.72,W*.92]:[6,54,136,W-84,W-28],rh=(H-24)/7.7,y=i=>24+rh*(i+.5);let h='';
   h+=text(0,9,wide?'Golden set v3: frozen items from real traffic and past failures':m?'Golden set v3: frozen, from real traffic':'Golden set v3, frozen',{b:1});
   h+=cells(X,y(0),['slice','gold','answer of the system'.slice(0,wide?20:6),'',''],{})+title(X[3]-(m?52:22),y(0),m?'exact match':'EM',1)+title(X[4]-(m?28:22),y(0),m?'F1':'F1',2);
   [['city','Paris','Paris, France',0,'0.67'],['city','Rome','Rome',1,'1.00'],['refund','within 14 days','14 days',0,'0.80']].forEach((r,i)=>{const yy=y(i+1);h+=rect(0,yy-rh/2+1.5,W,rh-3,GREY,.09)+text(X[0],yy,r[0],{c:INK})+text(X[1],yy,m?r[1]:r[1].replace('within ','in '),{c:INK})+text(X[2],yy,r[2],{b:1,c:INK})+(r[3]?yes(X[3]+4,yy):no(X[3]+4,yy))+text(X[4]+10,yy,r[4],{a:'middle',b:1,c:INK})});
   const z=4.55;h+=title(0,y(z),wide?'Report per slice, not only the mean':m?'Report per slice':'Per slice',3)+text(X[3]+4,y(z),m?'exact':'EM',{a:'middle'})+text(X[4]+10,y(z),'F1',{a:'middle'});
   [['city','0.50','0.83'],['refund','0.00','0.80']].forEach((r,i)=>{const yy=y(z+1+i);h+=rect(0,yy-rh/2+1.5,W,rh-3,K(3),.1)+text(X[0],yy,r[0],{b:1})+(m?text(X[2],yy,i?'0 of 1 matches':'1 of 2 matches',{}):'')+text(X[3]+4,yy,r[1],{a:'middle',b:1,c:i?HOT:INK})+text(X[4]+10,yy,r[2],{a:'middle',b:1,c:INK})});
   return size(W,h)}};

 /* 11.3: eight tasks, eight runs each */
 const RUNS=['11111111','11101111','11111101','10111011','01101110','11010101','00100110','01000001'];
 const reliab={alt:'Eight tasks with eight runs each. 43 of the 64 runs pass, 67 percent. Every task passes at least once, so pass@8 is 100 percent. Only one task passes all eight runs, so pass^8 is 13 percent. A user gets one run, not the best of eight',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?58:46,top=36,rh=(H-top-20)/8,cw=Math.min(m?32:24,(W*.52-L)/8),X=L+cw*8+(m?26:16),X2=m?X+(wide?84:66):X+62;let h='';
   h+=title(L,10,m?'8 runs of each task':'8 runs each',1)+title(X-(m?6:4),10,wide?'Two ways to count':'Count',2)+text(X,28,'any run?',{})+text(X2,28,'all 8?',{});
   RUNS.forEach((r,i)=>{const y=top+rh*i;h+=text(0,y+rh/2,`task ${i+1}`);[...r].forEach((c,j)=>{h+=rect(L+j*cw,y+1,cw-2,rh-2,c==='1'?OK:HOT,c==='1'?.55:.8)});h+=yes(X+18,y+rh/2)+(i?no(X2+14,y+rh/2):yes(X2+14,y+rh/2))});
   h+=box(L+cw*3-1,top-2,cw,rh*8+3,INK,'','none')+text(L+cw*3.5,H-8,m?'a user gets one run':'one user, one run',{a:'middle',b:1});
   h+=text(X,H-8,'100%',{b:1})+text(X2,H-8,'13%',{b:1,c:HOT});
   if(wide){const x=X2+64;h+=text(x,top+12,'43 of 64 runs',{})+text(x,top+30,'67%',{b:1})+text(x,top+66,'pass@8 hides',{b:1,c:HOT})+text(x,top+83,'the failures;',{b:1,c:HOT})+text(x,top+110,'pass^8 shows',{b:1,c:OK})+text(x,top+127,'them',{b:1,c:OK})}
   return size(W,h)}};

 /* 11.5: judge score against length: the gain is the length */
 const verbosity={alt:'Judge score against the length of the answer. The old answers have about 140 words, the new ones about 280. Both clouds follow the same slope, 0.01 per word. The centre of the new cloud is 1.2 higher, but at equal length the new line lies 0.2 below the old one: length adds 1.4, quality takes 0.2 away',
  h:()=>232,min:204,
  still(W,H){
   const m=W>=440,wide=W>=540,L=20,R=W-(m?150:8),B=H-26,top=16,x=w=>L+(w-70)*(R-L)/290,y=s=>B-(s-.2)*(B-top)/3.9,ln=(w,n)=>.01*w-(n?.2:0);let h='';
   const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})(),g=()=>{let a=0;for(let i=0;i<6;i++)a+=rnd();return(a-3)/.707};
   h+=line(L,B,R,B,EDGE)+line(L,top,L,B,EDGE)+text(L+6,top-6,'judge score')+text(x(140),B+13,'140 words',{a:'middle'})+text(x(280),B+13,'280 words',{a:'middle'});
   for(let i=0;i<46;i++){const w=140+g()*17;h+=dot(x(w),y(ln(w,0)+g()*.33),2.6,GREY,.55);const v=280+g()*26;h+=dot(x(v),y(ln(v,1)+g()*.33),2.6,K(1),.5)}
   h+=line(x(85),y(ln(85,0)),x(345),y(ln(345,0)),GREY,' stroke-width="2"')+line(x(85),y(ln(85,1)),x(345),y(ln(345,1)),K(1),' stroke-width="2"');
   const a=[x(140),y(1.4)],b=[x(280),y(2.6)];h+=dot(...a,6,INK)+dot(...b,6,K(1));h+=line(a[0]+8,a[1],b[0],a[1],INK,DASH)+arr(b[0],a[1],b[0],b[1]+10,INK);
   h+=title(b[0]+8,(a[1]+b[1])/2+14,'',1)+text(b[0]+32,(a[1]+b[1])/2+14,'+1.2',{b:1,h:1,c:INK});
   const X=m?R+14:L+14;if(m){h+=text(X,top+24,'new prompt',{b:1,c:K(1)})+text(X,top+44,'old prompt',{b:1})+text(X,B-82,'length: +1.4')+text(X,B-64,'quality: −0.2',{c:HOT,b:1})+line(X,B-53,X+100,B-53,EDGE)+text(X,B-41,'judge sees: +1.2',{b:1})}
   else h+=text(L+12,top+14,'new prompt',{b:1,c:K(1)})+text(L+12,top+32,'old prompt',{b:1});
   h+=title(x(200)-(wide?150:m?134:104),y(2.95)-6,m?'same length: new is −0.2':'same length: −0.2',2)+line(x(200),y(2.95)+6,x(200),y(ln(200,0))-5,K(2),' stroke-width="1.6"')+line(x(200),y(ln(200,0)),x(200),y(ln(200,1)),HOT,' stroke-width="4"');
   return size(W,h)}};

 /* 12.3: five weights go to int4 and back, without and with an outlier */
 const quant={alt:'Two groups of five weights. Group A: 0.02, −0.01, 0.03, −0.05, 0.01. The scale is 0.05 / 7 = 0.007, the int4 values are 3, −1, 4, −7, 1, and back they are 0.021, −0.007, 0.029, −0.050, 0.007: close. Group B has one outlier, 0.60: the scale becomes 0.086, so the other four become 0 and are lost',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,L=wide?108:m?98:52,cw=Math.min(72,(W-L-(wide?130:0))/5),gh=(H-10)/2,X=i=>L+cw*(i+.5);let h='';
   [['One group, one scale: 0.05 ÷ 7 = 0.007','0.05 ÷ 7 = 0.007',['.02','−.01','.03','−.05','.01'],['3','−1','4','−7','1'],['.021','−.007','.029','−.050','.007'],3,OK,'small errors'],['One outlier: scale = 0.60 ÷ 7 = 0.086','outlier: 0.60 ÷ 7 = 0.086',['.02','−.01','.03','.60','.01'],['0','0','0','7','0'],['0','0','0','.600','0'],3,HOT,'four are lost']].forEach(([t,ts,a,b,c,k,col,say],g)=>{const y0=g*(gh+8),rh=(gh-24)/3,y=i=>y0+24+rh*(i+.5);
    h+=title(0,y0+10,m?t:ts,1);[m?'float weight':'float','int4',m?'read back':'back'].forEach((s,i)=>{h+=i===1?title(0,y(1),'int4',2):text(24,y(i),s)});
    a.forEach((v,i)=>{const out=g&&i===3,bad=g&&!out;h+=rect(X(i)-cw/2+2,y(0)-rh/2+1.5,cw-4,rh-3,out?HOT:GREY,out?.75:.12)+text(X(i),y(0),v,{a:'middle',b:out,c:out?'var(--onac)':INK})+rect(X(i)-cw/2+2,y(1)-rh/2+1.5,cw-4,rh-3,K(2),b[i]==='0'?.06:.25)+text(X(i),y(1),b[i],{a:'middle',b:1,c:INK})+text(X(i),y(2),c[i],{a:'middle',b:1,c:bad?HOT:OK})});
    if(wide)h+=title(X(4)+cw/2+14,y(2),say,3)});
   return size(W,h)}};

 /* 12.4: the money of 1,000 requests and the tokens of one prompt */
 const routing={alt:'1,000 requests. All to the large model costs 10 dollars. With a router, 800 go straight to the large model for 8.00 dollars, 200 to the small one for 0.20, and 5 of those escalate for 0.05: 8.25 dollars, 18 percent less. Below, one prompt: 1,488 system prompt tokens reuse the KV cache, about 180 new tokens need prefill, so 89 percent is skipped',
  h:()=>200,min:176,
  still(W,H){
   const m=W>=440,wide=W>=540,R=W-(m?124:62),b=22,U=R/10;let h='';
   h+=text(0,10,m?'Route 1,000 requests: what they cost (example prices)':'1,000 requests (example prices)',{b:1});
   h+=rect(0,24,R,b,GREY,.45)+text(10,24+b/2,m?'all to the large model':'all large',{b:1,c:INK})+text(R+8,24+b/2,'$10.00',{b:1});
   const y=24+b+10;h+=rect(0,y,8*U,b,GREY,.45)+text(10,y+b/2,m?'800 hard ones to the large model: $8.00':'800 hard, large: $8',{b:1,c:INK})+rect(8*U+1,y,.2*U+3,b,K(3))+rect(8*U+.2*U+6,y,4,b,HOT)+text(R+8,y+b/2,m?'$8.25: 18% less':'$8.25',{b:1,c:OK});
   h+=path(`M${f(8*U+4)} ${f(y+b+2)}v9h-8`,K(3),1.4)+text(8*U-8,y+b+12,m?'200 easy ones, small model: $0.20':'200 easy, small: $0.20',{a:'end',b:1,c:K(3)})+text(8*U+16,y+b+12,wide?'5 escalate: $0.05':m?'5 escalate':'+5 up',{b:1,c:HOT});
   const z=y+b+44,T=1674,V=R/T;h+=title(0,z,m?'One prompt: reuse the shared start':'One prompt: reuse the start',1)+rect(0,z+14,1488*V,b,OK,.75)+text(10,z+14+b/2,m?'1,488 tokens of system prompt: KV reused':'1,488 tokens: KV reused',{b:1,c:'var(--onac)'})+rect(1488*V+1.5,z+14,186*V,b,K(1))+text(R+8,z+14+b/2,m?'89% skipped':'89%',{b:1,c:OK})+text(1581*V,z+14+b+12,m?'≈ 190 new tokens: prefill':'≈ 190 new',{a:'middle',b:1,c:K(1)});
   return size(W,h)}};

 /* 12.5: the bill of 1,000 requests, and dollars per hour turned into dollars per token */
 const receipt={alt:'The API bill for 1,000 requests: 500 thousand new input tokens at 3 dollars per million is 1.50, 1.5 million cached tokens at 0.30 is 0.45, 300 thousand output tokens at 15 is 4.50, in total 6.45. Output is 13 percent of the tokens and 70 percent of the money. Your own 8 GPUs: 16 dollars an hour divided by 1.8 million tokens is 8.89 per million; at 7.2 million tokens it is 2.22, both at full load; at one sixth of the load the second one is about 13, against 15 for API output',
  h:W=>W>=440?172:262,min:166,
  still(W,H){
   const m=W>=440,wide=W>=540,lw=m?W*.6:W,B=m?H:150,rh=21;let h='';
   h+=text(0,9,m?'API bill for 1,000 requests':'API bill, 1,000 requests',{b:1});
   [['new input','500k','$3','$1.50',1],['cached input','1.5M','$0.30','$0.45',1],['output','300k','$15','$4.50',2]].forEach((r,i)=>{const y=32+i*rh;h+=title(0,y,m?r[0]:r[0].replace(' input',''),r[4])+text(lw*(m?.56:.5),y,r[1]+(wide?' tokens':''),{a:'end'})+text(lw*.77,y,'× '+r[2],{a:'end'})+text(lw-(m?26:0),y,r[3],{a:'end',b:1})});
   const y=32+3*rh;h+=line(24,y-10,lw-(m?26:0),y-10,EDGE)+text(24,y,'total',{b:1})+text(lw-(m?26:0),y,'$6.45',{a:'end',b:1});
   const w=lw-(m?26:0)-62,z=y+30;[['tokens',.87,.13,'13%'],['money',.3,.7,'70%']].forEach(([n,a,b,s],i)=>{const q=z+i*24;h+=text(0,q,n)+rect(62,q-9,w*a,18,K(1),.7)+rect(62+w*a+1.5,q-9,w*b-1.5,18,K(2))+text(62+w*a+w*b/2,q,w*b<30?'':(i&&m?'output ':'')+s,{a:'middle',b:1,c:'var(--onac)'})});
   const X=m?W*.64:0,Y=m?0:176;if(m)h+=line(W*.61,2,W*.61,H-4,RULE);
   h+=title(X,Y+9,wide?'Own: 8 GPUs, $16 an hour':'Own GPUs: $16/h',3);
   if(m)[['500 tokens/s','1.8M an hour','$8.89 per 1M',INK],['2,000 tokens/s','7.2M an hour','$2.22 at full load',OK]].forEach(([a,b,c,k],i)=>{const q=Y+34+i*62;h+=text(X,q,wide?a+' = '+b.replace(' an hour',' /h'):a)+text(X,q+18,'$16 ÷ '+(i?'7.2M':'1.8M')+' =')+text(X,q+36,c,{b:1,c:k})}),h+=text(X,H-9,wide?'at 1/6 load ≈ $13; the API: $15':'at 1/6 load ≈ $13; API $15');
   else [['500 tokens/s','1.8M/h','$8.89 per 1M',INK],['2,000 tokens/s','7.2M/h','$2.22 per 1M',OK]].forEach(([a,b,c,k],i)=>{const q=Y+36+i*22;h+=text(0,q,a+' = '+b)+text(W,q,c,{a:'end',b:1,c:k})});
   return size(W,h)}};

 /* 12.6: the model part never changes */
 const waits={alt:'Mean time per request at three loads, model time in purple and waiting in red. Load 0.5: 2 seconds of waiting and 2 of model time, p95 12 seconds. Load 0.8: 8 and 2, p95 30. Load 0.9: 18 and 2, p95 60. The model part is the same in all three',
  h:()=>158,min:138,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?78:58,rw=m?70:46,U=(W-L-rw-(m?16:8))/20,rh=(H-28)/3,b=Math.min(26,rh-10);let h='';
   h+=title(L,10,m?'Mean time per request: wait + model':'Mean: wait + model',1)+title(W-(m?56:52),10,'p95',2);
   [['0.5',2,12],['0.8',8,30],['0.9',18,60]].forEach(([r,w,p],i)=>{const y=28+rh*(i+.5);h+=text(0,y,'load '+r,{b:1})+rect(L,y-b/2,w*U,b,HOT,i===2?.75:.45)+text(L+w*U/2,y,w*U>90?`waits ${w} s`:w+' s',{a:'middle',b:1,c:i===2?'var(--onac)':INK})+rect(L+w*U+1.5,y-b/2,2*U-1.5,b,K(4))+text(L+w*U+U,y,'2 s',{a:'middle',b:1,c:'var(--onac)'})+text(W,y,p+' s',{a:'end',b:1,c:i===2?HOT:INK})});
   h+=text(L+4*U+12,28+rh*.5,wide?'the model needs 2 s at every load':m?'the model: always 2 s':'model: always 2 s',{b:1,c:K(4)});
   return size(W,h)}};

 /* 13.2: one user, three items, with the vectors of the code */
 const factors={alt:'User 2 has the vector −0.65, 0.84. Item 1 was clicked: v is −0.90, 1.16, the dot product 1.57 gives 0.83, close to the logged 1. Item 2 was never shown: v is 0.90, −1.16, the dot product −1.55 gives 0.17, a filled-in cell. Item 4 is new: v is 0, 0, so every user gets 0.50',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,s=m?H*.46:H*.36,cx=s+2,cy=H/2+8,U=(s-14)/1.5,P=(a,b)=>[cx+a*U*.95,cy-b*U*.95];let h='';
   const vec=(a,b,c,w)=>{const[x,y]=P(a,b),l=Math.hypot(x-cx,y-cy);return line(cx,cy,x-(x-cx)/l*7,y-(y-cy)/l*7,c,` stroke-width="${w}"`)+`<path d="M0 0l-9 -4.5v9z" fill="${c}" transform="translate(${f(x)} ${f(y)}) rotate(${f(Math.atan2(y-cy,x-cx)*180/Math.PI)})"/>`};
   h+=title(0,10,'Learned vectors',1)+line(cx-s,cy,cx+s,cy,LINE)+line(cx,cy-s+18,cx,cy+s-14,LINE)+vec(-.9,1.16,OK,2.4)+vec(.9,-1.16,GREY,2.4)+vec(-.65,.84,INK,3.2)+dot(cx,cy,5,HOT);
   const[a1,b1]=P(-.9,1.16),[a2,b2]=P(.9,-1.16),[a0,b0]=P(-.65,.84);h+=text(a1+12,b1+2,'item 1',{b:1,c:OK})+text(a2-12,b2+2,'item 2',{a:'end',b:1})+text(a0-8,b0+10,'user 2',{a:'end',b:1})+text(cx+10,cy-10,'item 4',{b:1,c:HOT});
   const X=cx+s+(wide?26:m?14:12),rh=(H-24)/3;h+=title(X,10,wide?'Score of user 2 = σ(u · v)':m?'Score = σ(u · v)':'σ(u · v)',2);
   [['item 1: clicked','u · v = 1.57','0.83','fits the log',OK,0],['item 2: never shown','u · v = −1.55','0.17','filled in',INK,0],['item 4: new, v = (0, 0)','u · v = 0','0.50','same for all users',HOT,3]].forEach(([a,b,c,d,k,g],i)=>{const y=24+rh*i;h+=rect(X,y+2,W-X,rh-7,GREY,.09)+(g?title(X+6,y+rh*.3,wide?a:m?'item 4: new':'item 4: new',3):text(X+8,y+rh*.3,m||i!==1?a:'item 2: unseen',{b:1}))+text(X+8,y+rh*.67,(wide?b+' → ':'')+(m||!g?d:'for everyone'))+text(W-8,y+rh*(m?.5:.3),c,{a:'end',b:1,c:k})});
   return size(W,h)}};

 /* 13.3: how much of the vector still comes from the content */
 const cold={alt:'The vector of a new item as a bar, part content guess, part learned from interactions. With 0 interactions it is all content: correlation 0.68, against 0.01 for an ID that starts from nothing. After 10 interactions a third is content: 0.83 against 0.74. After 50, 9 percent: 0.96 against 0.95. New users start from what is popular in their country and on their device',
  h:()=>188,min:164,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?92:52,c2=W,c1=W-(m?72:56),bw=c1-(wide?92:m?62:54)-L,rh=(H-58)/3,b=Math.min(26,rh-8);let h='';
   h+=text(0,10,m?'interactions':'seen')+title(L,10,wide?'Content guess':'Content',1)+title(L+bw-(m?76:72),10,'Learned',3)+text(c1,10,m?'with content':'content',{a:'end'}).replace('with content',wide?'with content':'content')+text(c2,10,m?'ID only':'ID only',{a:'end'});
   [[0,1,'0.68','0.01'],[10,.33,'0.83','0.74'],[50,.09,'0.96','0.95']].forEach(([n,q,a,d],i)=>{const y=24+rh*(i+.5);h+=(i?text(0,y,n,{b:1}):title(0,y,'0',0)).replace('class="at b"','class="at b"')+rect(L,y-b/2,bw*q,b,K(1),.85)+rect(L+bw*q+1.5,y-b/2,bw*(1-q)-1.5,b,K(3),.7)+text(L+(i?bw*q+bw*(1-q)/2:bw/2),y,(i?Math.round((1-q)*100):100)+'%',{a:'middle',b:1,c:'var(--onac)'})+text(c1,y,a,{a:'end',b:1,c:K(1)})+text(c2,y,d,{a:'end',b:1,c:i?INK:HOT})});
   h+=text(c1,24+rh*3+6,wide?'correlation with the true scores':'correlation',{a:'end'}).replace(`x="${f(c1)}"`,`x="${f(c2)}"`);
   h+=text(0,H-9,wide?'New user: start with what is popular in the same country, on the same device':m?'New user: what is popular in the same country':'New user: popular in the same country',{b:1});
   return size(W,h)}};

 /* 13.5: three feeds before and after */
 const feeds={alt:'Twenty items as bars, the height is the true click rate; one simulated catalogue, 20,000 impressions. Without exploration item 0, with a click rate of 0.131, gets every impression; the other 19, among them the best, item 9 with 0.188, are never shown. With 10 percent random slots item 9 gets 80 percent of the impressions and 16 of 20 items are shown at least 100 times; the click rate rises from 0.131 to 0.179',
  h:W=>W>=440?190:330,min:166,
  still(W,H){
   const m=W>=440,wide=W>=540,pw=m?(W-34)/2:W,ph=m?H:(H-20)/2,Q=[.131,.061,.018,.013,.165,.183,.125,.149,.113,.188,.165,.011,.173,.016,.149,.043,.174,.113,.067,.09],cw=pw/20;let h='';
   [['Today: always the top item',0,HOT,wide?'item 0 gets all 20,000 impressions':'item 0 gets all impressions',wide?'19 of 20 never shown, click rate 0.131':'19 never shown, 0.131'],['10% of slots are random',9,OK,wide?'item 9 gets 80% of the impressions':'item 9 gets 80%',wide?'16 of 20 shown 100+ times, click rate 0.179':'16 of 20 tested, 0.179']].forEach(([t,top,c,a,b],p)=>{const X=m?p*(pw+34):0,Y=m?0:p*(ph+20),B=Y+ph-44,y=v=>B-v/.2*(ph-88);
    h+=text(X,Y+9,t,{b:1,c});
    Q.forEach((v,i)=>{const x=X+i*cw+1,w=cw-2,hh=B-y(v);h+=i===top?rect(x,y(v),w,hh,c,.9):p?rect(x,y(v),w,hh,K(1),.3):hatch(x,y(v),w,hh,EDGE)+box(x,y(v),w,hh,EDGE,'','none')});
    h+=line(X,B,X+pw,B,EDGE);
    if(!p)h+=text(X+9.5*cw,y(.188)-10,m?'item 9: best, never shown':'item 9: best, unseen',{a:'middle',b:1})+text(X+.5*cw,y(.131)-10,'0',{a:'middle',b:1,c});else h+=text(X+9.5*cw,y(.188)-10,'item 9: 0.188',{a:'middle',b:1,c});
    h+=text(X,B+15,a,{b:1})+text(X,B+34,b,{b:1,c})});
   return size(W,h)}};

 /* 14.1: two expected costs per payment, the shorter bar wins */
 const cheaper={alt:'Three payments, two expected costs each. 200 euros at p 3 percent: approving costs 6.00, blocking 9.70, approve. 200 euros at 10 percent: 20.00 against 9.00, block. 2,000 euros at only 1 percent: 20.00 against 9.90, block. The threshold is 4.8 percent at 200 euros and 0.5 percent at 2,000',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?104:78,rw=m?92:66,U=(W-L-rw-50)/20,rh=(H-28)/3,b=Math.min(17,(rh-12)/2);let h='';
   h+=title(L,10,wide?'Expected cost: approve p × amount, block (1 − p) × €10':m?'Approve p × amount, block (1 − p) × €10':'Expected cost in €',1);
   [['€200','p = 3%',6,9.7],['€200','p = 10%',20,9],['€2,000','p = 1%',20,9.9]].forEach(([a,p,x,y,],i)=>{const Y=26+rh*i,ok=x<y;h+=rect(0,Y,W,rh-6,GREY,.07)+text(8,Y+rh/2-12,a,{b:1})+text(8,Y+rh/2+6,p);
    [['approve',x,ok],['block',y,!ok]].forEach(([n,v,w],j)=>{const q=Y+5+j*(b+3);h+=rect(L,q,v*U,b,w?OK:HOT,w?.8:.38)+(v*U>52?text(L+6,q+b/2,n,{b:w,c:w?'var(--onac)':INK}):'')+text(L+v*U+7,q+b/2,(v*U>52?'':n+' ')+'€'+v.toFixed(2),{b:w,c:w?OK:''})});
    h+=text(W-8,Y+rh/2-(i?11:3),ok?'approve':'block',{a:'end',b:1,c:OK})+(i?i===1?text(W-8,Y+rh/2+6,m?'above 4.8%':'> 4.8%',{a:'end'}):text(W-8,Y+rh/2+6,m?'above 0.5%':'> 0.5%',{a:'end'}):'')});
   return size(W,h)}};

 /* 14.5: from the four numbers to the sentence the customer reads */
 const reasons={alt:'One payment, four features. 4 payments in 10 minutes, usually 1, adds 2.32: the card was used 4 times in 10 minutes. The amount is 5 times the usual, adds 2.11. A new device, 20 percent of payments have one, adds 1.08. The account is 20 days old, usually 452, adds 0.87 and is not among the top three. −4.99 on average plus 6.38 is 1.39, p is 80 percent: blocked',
  h:()=>200,min:176,
  still(W,H){
   const m=W>=440,wide=W>=540,X=m?[8,W*.2,W*.35,W*.53,W*.6]:[4,0,0,W*.42,W*.48],rh=(H-28)/5.2,y=i=>24+rh*(i+.5);let h='';
   h+=(m?text(X[1],9,wide?'this one':'here')+text(X[2],9,'usual'):'')+title(X[3]-(m?46:44),9,'adds',1)+title(X[4]+(m?8:14),9,wide?'what the analyst reads':'the reason',3);
   [[m?'velocity':'velocity','4 in 10 min','1','+2.32',wide?'“card used 4 times in 10 minutes”':m?'“used 4 times in 10 min”':'“4 times in 10 min”'],['amount','5×','1×','+2.11',wide?'“amount is 5 times the usual”':'“5 times the usual”'],['new device','yes','20%','+1.08',wide?'“first payment from this device”':'“first use of device”'],['account age','20 days','452','+0.87','not in the top 3']].forEach((r,i)=>{const Y=y(i),t=i<3;h+=rect(0,Y-rh/2+1.5,W,rh-3,t?K(3):GREY,t?.12:.07)+text(X[0],Y,r[0],{b:t})+(m?text(X[1],Y,wide?r[1]:r[1].replace(' in 10 min','').replace('€, ','').replace(' usual',''),{c:INK})+text(X[2],Y,r[2]):'')+text(X[3]-2,Y,r[3],{a:'end',b:1,c:t?HOT:''})+text(X[4]+(m?8:14),Y,r[4],{b:t,c:t?INK:''})});
   h+=title(0,y(4)+8,wide?'Average −4.99, plus 6.38 = score 1.39 → p = 80%: blocked':m?'−4.99 + 6.38 = 1.39 → p = 80%: blocked':'−4.99 + 6.38 = 1.39 → 80%: blocked',2);
   return size(W,h)}};

 /* 15.2: ten days, two stock levels */
 const DD=[65,79,87,92,97,103,108,113,121,135];
 const stock={alt:'Ten days of demand, sorted: 65, 79, 87, 92, 97, 103, 108, 113, 121, 135. With a stock of 100, the mean, five days run short by 80 units in total; at 9 euros a unit short and 1 euro a unit left over that costs 80 euros a day. With a stock of 126 only one day is short, by 9 units, and it costs 35 euros a day',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,pw=(W-(m?28:16))/2,B=H-46,top=48;let h=title(0,9,'€9 per unit short, €1 per unit left over',1);const y=v=>B-v/138*(B-top),cw=pw/10;
   [[100,wide?'Stock the mean, 100':m?'Stock 100: the mean':'Stock 100','5 days short','80 short, 80 left over','€80 a day',HOT,0],[126,wide?'Stock the 90% quantile, 126':m?'Stock 126: 90% quantile':'Stock 126','1 day short','9 short, 269 left over','€35 a day',OK,2]].forEach(([s,t,a,b,c,k,g],i)=>{const X=i*(pw+(m?28:16));h+=g?title(X,31,t,2):text(X,31,t,{b:1});
    DD.forEach((d,j)=>{const x=X+j*cw;h+=rect(x+1,y(Math.min(d,s)),cw-2,B-y(Math.min(d,s)),GREY,.4);if(d>s)h+=rect(x+1,y(d),cw-2,y(s)-y(d),HOT,.9)});
    h+=line(X,y(s),X+pw,y(s),K(2),' stroke-width="2"')+line(X,B,X+pw,B,EDGE);
    h+=text(X,B+15,wide?b:a,{})+text(X,B+34,c,{b:1,c:k})+(m?text(X+pw,B+(wide?15:34),wide?a:'',{a:'end',b:1,c:k}):'')});
   return size(W,h)}};

 /* 0.2: five problems on the same five steps */
 const onepipe={alt:'Five problems as rows, the five steps of the pipeline as columns. Search: clicks; query and item features; two-tower plus GBDT; API; clicks per search. Recommendations: clicks and orders; user and item; two-tower plus ranker; API; orders per user. Fraud: chargebacks; counts per card; GBDT; API; alert rate. Forecasting: units sold; lags and calendar; GBDT; nightly batch; error per day. LLM apps: rated answers; chunks and vectors; LLM plus retrieval; streamed API; bad-answer rate',
  h:()=>216,min:190,
  still(W,H){
   const m=W>=440,wide=W>=700,L=wide?132:m?82:76,cs=m?[0,1,2,3,4]:[0,2,4],cw=(W-L)/cs.length,rh=(H-34)/5;let h='';
   cs.forEach((c,i)=>{const x=L+i*cw,on=c!==1&&c!==3,n=['Data: label','Features','Model','Serving',m?'Monitoring':'Watch live'][c];h+=`<path d="M${f(x)} 2H${f(x+cw-12)}L${f(x+cw-3)} 14L${f(x+cw-12)} 26H${f(x)}${i?`L${f(x+9)} 14`:''}Z" fill="${on?K(1):GREY}" fill-opacity="${on?.85:.3}"/>`+text(x+(i?cw/2+1:cw/2-4),14,n,{a:'middle',b:1,c:on?'var(--onac)':INK})});
   [['Search',8,['clicks','query · item','two-tower + GBDT','API','clicks per search']],['Recs',13,['clicks, orders','user · item','two-tower + ranker','API','orders per user']],['Fraud',14,['chargebacks','counts per card','GBDT','API','alert rate']],['Forecast',15,['units sold','lags, calendar','GBDT','nightly batch','error per day']],['LLM app',9,['rated answers','chunks, vectors','LLM + retrieval','API, streamed','bad-answer rate']]].forEach(([n,ch,v],r)=>{const y=34+rh*(r+.5);h+=rect(0,y-rh/2+1.5,W,rh-3,GREY,.08)+text(8,y,n,{b:1})+(wide?text(76,y,'ch. '+ch):'');cs.forEach((c,i)=>{const on=c!==1&&c!==3;h+=text(L+i*cw+(m?8:4),y,m?v[c]:v[c].replace(/two-tower.*/,'two-tower').replace(' per search','').replace('bad-answer rate','bad answers').replace(' + retrieval',' + RAG'),{c:on?INK:''})})});
   return size(W,h)}};

 /* 0.4: what goes into each tool and what comes out */
 const tools={alt:'The tools by step of the pipeline, with what goes in and what comes out. pandas and polars: raw files to a clean table. scikit-learn, XGBoost and LightGBM: a table to a score. PyTorch and Hugging Face: text or images to a vector. MLflow: a training run to metrics and model v7. Docker and Kubernetes: model v7 to a running service. FAISS or a vector database: one vector to the 500 nearest ids. vLLM: a prompt to tokens. Airflow starts the offline steps every night',
  h:()=>232,min:204,
  still(W,H){
   const m=W>=440,wide=W>=700,X=m?[wide?116:0,wide?W*.42:W*.44,wide?W*.68:W*.72]:[0,W*.36,W*.7],rh=(H-24)/7,y=i=>24+rh*(i+.5);let h='';
   h+=text(X[0]+(wide?0:8),9,'tool')+text(X[1],9,'goes in')+text(X[2],9,'comes out');
   [['pandas, polars','raw files','a clean table'],['sklearn, XGBoost, LightGBM','a table','a score, 0.84'],['PyTorch, Hugging Face','text, images','a vector, 768 numbers'],['MLflow','a training run','metrics, model v7'],['Docker, Kubernetes','model v7','a running service'],['FAISS, vector database','1 vector','500 nearest ids'],['vLLM','a prompt','tokens']].forEach(([n,a,b],i)=>{const Y=y(i),on=i>3;h+=rect(wide?108:0,Y-rh/2+1.5,W,rh-3,on?OK:K(1),.1)+text(X[0]+(wide?0:8),Y,m?wide?n:n.replace('sklearn, ',''):n.split(',')[0],{b:1})+text(X[1],Y,m?a:a.replace('a training','a'),{c:INK})+arr(X[2]-(m?34:24),Y,X[2]-8,Y,INK)+text(X[2],Y,m?wide?b:b.replace(', 768 numbers','').replace('metrics, ',''):b.replace(', 768 numbers','').replace(', 0.84','').replace('metrics, model','model').replace('a running','a').replace('500 nearest','500'),{c:INK})});
   if(wide)h+=text(0,y(1),'Offline',{b:1,c:K(1)})+text(0,y(1)+18,'Airflow starts')+text(0,y(1)+35,'it every night')+text(0,y(4.7),'Online',{b:1,c:OK})+text(0,y(4.7)+18,'serves the')+text(0,y(4.7)+35,'live requests');
   return size(W,h)}};

 /* 5.1: the same split with its numbers: the bars look equal, the interval decides */
 const absplit={alt:'Before the test: users needed per arm for 80 percent power, by the smallest effect to detect, from 10 percent conversion. An effect of 0.4 points needs 88 thousand users, 0.2 points 353 thousand, 0.1 points 1.41 million: half the effect needs four times the users. Then the test: 352,800 users per arm, 10.0 percent of the old arm and 10.2 percent of the new arm order',
  h:()=>222,min:196,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?96:74,R=W-(m?64:52),b=20;let h='';
   h+=title(0,10,wide?'Before: the smaller the effect to detect, the more users per arm':m?'Before: a smaller effect needs more users':'Before: users per arm',1);
   const U=(R-L)/1411.2;[['+0.4 pt',88.2,'88k'],['+0.2 pt',352.8,'353k'],['+0.1 pt',1411.2,'1.41M']].forEach(([n,v,s],i)=>{const y=26+i*(b+6),on=i===1;h+=text(0,y+b/2,m?'to see '+n:n,{b:on})+rect(L,y,v*U,b,K(1),on?.95:.4)+text(L+v*U+8,y+b/2,s,{b:1,c:on?K(1):INK})});
   h+=text(R-4,26+b/2,m?'half the effect: 4× the users':'half: 4×',{a:'end',b:1,c:HOT});
   const z=26+3*(b+6)+18;h+=line(0,z-12,W,z-12,RULE)+title(0,z+4,wide?'Then: split 705,600 users by hash(user id) and compare the arms':m?'Then: split by hash(user id), compare':'Then: split and compare',2);
   const V=U;[['Old ranker','352,800 users',352.8,'10.0% order',GREY],['New ranker','352,800 users',352.8,'10.2% order',K(2)]].forEach(([n,o,v,s,c],i)=>{const y=z+20+i*(b+6);h+=text(0,y+b/2,m?n:n.replace(' ranker',''),{b:1})+rect(L,y,v*V,b,c,i?.85:.5)+text(L+v*V+8,y+b/2,o,{c:INK})+text(L+v*V+(m?110:98),y+b/2,'→ '+s,{b:1})});
   return size(W,h)}};

 /* 6.1: the score of one user over one day, on both paths */
 const fresh={alt:'The score of user 7 during one day. The batch job runs at 2 in the morning and stores 0.08; every request until the next night reads 0.08 from the key-value store. At 9:00 the user acts. Real time scores each request on the model server, so from 9:00 on it answers 0.84',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,L=30,R=W-10,B=H-44,top=30,x=t=>L+t*(R-L)/24,y=v=>B-v*(B-top);let h='';
   h+=text(L,8,m?'score of user 7 over one day':'score of user 7')+line(L,B,R,B,EDGE);for(const v of[0,.5,1])h+=line(L,y(v),R,y(v),LINE)+text(L-6,y(v),v,{a:'end'});
   for(const t of[0,6,12,18,24])h+=text(x(t),B+13,`${t}:00`,{a:t===24?'end':t?'middle':'start'});
   h+=rect(x(9),y(.84),x(24)-x(9),y(.08)-y(.84),HOT,.08)+line(x(9),top-8,x(9),B,INK,DASH)+text(x(9)+7,top-6,m?'9:00: the user orders':'9:00: an order',{b:1});
   h+=path(`M${f(x(2))} ${f(y(.08)-3)}H${f(x(9))}V${f(y(.84))}H${f(x(24))}`,K(3),3)+path(`M${f(x(2))} ${f(y(.08))}H${f(x(24))}`,K(2),3);
   h+=dot(x(2),y(.08),6,K(1))+title(x(2)-9,y(.08)-22,m?'batch job, 2:00':'job, 2:00',1);
   h+=title(x(m?10:12.5),y(.84)+17,m?wide?'real time on streamed features → 0.84':'real time, fresh features → 0.84':'real time → 0.84',3)+title(x(m?10:12.5),y(.08)-17,m?wide?'batch: one lookup → 0.08, hours old':'batch: a lookup → 0.08, old':'lookup → 0.08, old',2);
   h+=text(0,H-10,wide?'the 9:00 order changes the batch score only after the next nightly job':m?'batch sees the 9:00 order only after the next job':'batch sees the order a night later',{b:1});
   return size(W,h)}};

 /* 7.1: a feature arrives empty on day 0; four layers, one clock */
 const layers={alt:'A feature arrives empty on day 0. Input checks: nulls go from 0 to 100 percent, alert on day 1. System health: 0 errors and normal latency, never an alert. Predictions: the PSI of the scores jumps from 0.02 to 0.4, alert on day 1. Outcome: precision falls at once, but the labels that show it arrive on day 30',
  h:()=>244,min:214,
  still(W,H){
   const m=W>=440,wide=W>=700,L=wide?210:m?150:98,R=W-(wide?170:m?104:74),u=(R-L)/33,x=t=>L+(t+3)*u,rh=(H-28)/4,B=H-24;let h='';
   h+=rect(x(1),0,x(30)-x(1),B,GREY,.05)+line(x(0),0,x(0),B,EDGE,DASH);for(const t of[0,10,20,30])h+=text(x(t),H-9,m?`day ${t}`:t,{a:'middle'});
   [['Input checks',m?'nulls 0% → 100%':'nulls 100%',1,'day 1'],['System health',m?'0 errors, latency normal':'0 errors',0,'never'],['Predictions',m?'score PSI 0.02 → 0.4':'PSI 0.4',1,'day 1'],[m?'Outcome metric':'Outcome',m?'precision drops':'precision',30,'day 30']].forEach(([n,s,d,a],i)=>{const t=rh*i+12,b=rh*(i+1)-10,late=i===3;
    h+=text(0,rh*i+rh/2-9,n,{b:1})+text(0,rh*i+rh/2+9,s)+line(L,b,R,b,LINE);
    if(i===1)h+=line(L,b-8,R,b-8,K(1),' stroke-width="2.4"');
    else if(!late)h+=path(`M${f(L)} ${f(b)}H${f(x(0))}V${f(t)}H${f(R)}`,K(1),2.4);
    else h+=path(`M${f(L)} ${f(t)}H${f(x(0))}`,K(1),2.4)+path(`M${f(x(0))} ${f(t)}V${f(b-6)}H${f(x(30))}`,K(1),2.2,DASH)+path(`M${f(x(30))} ${f(b-6)}H${f(R)}`,K(1),2.4)+text(x(15),t+8,m?'already broken, but no labels yet':'no labels yet',{a:'middle',b:1});
    if(d)h+=line(x(d),t-6,x(d),b,HOT,' stroke-width="3"');
    h+=text(R+(m?16:8),(t+b)/2-(wide?9:0),d?wide?'alert on '+a:a:a,{b:1,c:d===30?HOT:d?OK:''})+(wide?text(R+16,(t+b)/2+9,['known at once','the model still answers','known at once','waits for the labels'][i]):'')});
   return size(W,h)}};

 /* 9.4: the five questions of the code, one row each */
 const ragcases={alt:'Five questions with their gold chunk and the five chunks retrieved. Gold 7 is retrieved and 2 of 2 claims are backed: correct. Gold 3 is missing: retrieval error. Gold 9 is there, 1 of 1 claims backed, still wrong: faithful but wrong. Gold 4 is there, only 1 of 2 claims backed: generation error. Gold 2 is missing: retrieval error. Recall@5 is 3 of 5, 0.6',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,X=m?[10,W*.13,0,W*.53,W*.72]:[6,40,0,W*.58,W*.72],rh=(H-46)/5,c=m?wide?32:28:22,y=i=>24+rh*(i+.5);let h='';
   h+=text(X[0]-4,9,'gold')+title(X[1],9,m?'gold chunk in the top 5?':'in the top 5?',1)+title(X[3]-(m?0:22),9,m?'backed?':'backed',2)+title(X[4]+(m?6:14),9,m?'whose error':'error',3);
   [[7,[7,1,2,0,5],'2 of 2','correct',OK],[3,[8,6,1,0,5],'','retrieval',HOT],[9,[9,3,4,1,0],'1 of 1',wide?'faithful, yet wrong':'faithful, wrong',K(2)],[4,[4,2,6,7,1],'1 of 2','generation',HOT],[2,[6,8,1,0,3],'','retrieval',HOT]].forEach(([g,t,cl,v,k],i)=>{const Y=y(i),hit=t.includes(g);h+=rect(0,Y-rh/2+1.5,W,rh-3,GREY,.08)+text(X[0]+4,Y,g,{b:1});
    t.forEach((q,j)=>h+=rect(X[1]+j*c,Y-10,c-3,20,q===g?OK:GREY,q===g?.8:.2)+text(X[1]+j*c+c/2-1.5,Y,q,{a:'middle',b:q===g,c:q===g?'var(--onac)':INK}));
    h+=hit?yes(X[1]+5*c+12,Y):no(X[1]+5*c+12,Y);h+=text(X[3]+(m?24:0),Y,cl||'–',{c:cl==='1 of 2'?HOT:INK,b:cl==='1 of 2'})+text(X[4]+(m?6:14),Y,m?v:v.replace('faithful, wrong','bad source'),{b:1,c:k})});
   h+=title(X[1],H-10,m?'recall@5 = 3 of 5 = 0.6':'recall@5 = 0.6',1)+(m?text(X[4]+6,H-10,wide?'2 retrieval, 1 LLM, 1 source':'2 + 1 + 1 wrong',{}):'');
   return size(W,h)}};

 /* 10.4: the three calls of the code and where each one ends */
 const guards={alt:'Three calls of the code. search, Ede: on the list, not risky, times out twice and succeeds on the third try; the LLM gets Hotel A 95 EUR. book, A: on the list, but the human says no; the LLM gets denied by human. rm: not on the list; the LLM gets error: forbidden',
  h:()=>196,min:172,
  still(W,H){
   const m=W>=440,wide=W>=540,X=m?[8,W*.2,W*.37,W*.55,W*.76]:[4,W*.19,W*.37,W*.52,W*.76],rh=(H-44)/3,y=i=>26+rh*(i+.5);let h='';
   h+=text(X[0],9,m?'the LLM asks':'call')+title(X[1],9,m?wide?'on the list?':'listed?':'list?',1)+title(X[2],9,m?wide?'human ok?':'human?':'ok?',2)+title(X[3],9,m?'run, retry':'run',3)+text(X[4],9,m?'the LLM gets back':'back');
   const end=(i,j)=>h+=line(X[j]+30,y(i),X[4]-14,y(i),HOT,DASH)+head(X[4]-7,y(i),'right',HOT);
   [['search',m?'(“Ede”)':''],['book',m?'(“A”)':''],['rm','()']].forEach((c,i)=>{const Y=y(i);h+=rect(0,Y-rh/2+2,W,rh-4,GREY,.08)+text(X[0],Y,(c[0]+(wide?c[1]:'')),{b:1})});
   h+=yes(X[1]+12,y(0))+text(X[2]+2,y(0),m?'not risky':'–')+[0,1,2].map(i=>{const w=m?wide?34:28:22;return rect(X[3]+i*w,y(0)-10,w-3,20,i<2?HOT:OK,i<2?.35:.8)+(i<2?no(X[3]+i*w+w/2-1.5,y(0)):yes(X[3]+i*w+w/2-1.5,y(0),'var(--onac)'))}).join('')+text(X[4],y(0),m?wide?'“Hotel A 95 EUR”':'“Hotel A …”':'“Hotel A”',{b:1,c:OK});
   h+=yes(X[1]+12,y(1))+no(X[2]+12,y(1));end(1,2);h+=text(X[4],y(1),m?'“denied by human”'.slice(0,wide?20:7)+(wide?'':'”'):'“denied”',{b:1,c:HOT});
   h+=no(X[1]+12,y(2));end(2,1);h+=text(X[4],y(2),m?wide?'“error: forbidden”':'“forbidden”':'“forbid.”',{b:1,c:HOT});
   h+=text(0,H-8,m?'search: two timeouts, a wait after each, then it works':'two timeouts, then it works',{b:1});
   return size(W,h)}};

 /* 15.3: the same demand, seen by past data and by a price test */
 const busyprice={alt:'Demand at price 10 and 12.2 on quiet and on busy days: quiet 100 and 74, busy 201 and 149. Past data hold only quiet days at 10 and busy days at 12.2, so demand seems to rise from 100 to 149 with the price. In a price test both kinds of day see both prices, and in each demand falls 26 percent',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,pw=(W-(m?40:24))/2,B=H-42,top=30;let h='';
   [[wide?'Past data: high price when busy':m?'Past: high price if busy':'Past prices',1,0],[wide?'Price test: random price per day':m?'Price test: random price':'Price test',2,1]].forEach(([t,k,g],i)=>{const X=i*(pw+(m?40:24)),L=X+(m?14:6),x=p=>X+pw*(p?m&&!wide?.65:.72:m&&!wide?.35:.28),y=v=>B-(v-40)/185*(B-top);
    h+=title(X,9,t,k)+line(X,B,X+pw,B,EDGE)+text(x(0),B+13,m?'price 10':'10',{a:'middle'})+text(x(1),B+13,m?'price 12.2':'12.2',{a:'middle'});
    const D=[[0,100,'quiet',GREY],[1,74,'quiet',GREY],[0,201,'busy',AC],[1,149,'busy',AC]];
    if(g){h+=line(x(0),y(100),x(1),y(74),OK,' stroke-width="2.4"')+line(x(0),y(201),x(1),y(149),OK,' stroke-width="2.4"')+text((x(0)+x(1))/2+8,y(186),'−26%',{b:1,c:OK})+text((x(0)+x(1))/2+8,y(101),'−26%',{b:1,c:OK})}
    else h+=line(x(0),y(100),x(1),y(149),HOT,' stroke-width="2.4"')+text((x(0)+x(1))/2-8,y(137),'+49%',{a:'end',b:1,c:HOT});
    D.forEach(([p,v,n,c],j)=>{const on=g||j===0||j===3;h+=on?dot(x(p),y(v),6,c):`<circle cx="${f(x(p))}" cy="${f(y(v))}" r="5.5" fill="none" stroke="${c}"${DASH}/>`;h+=on?text(x(p)+(p?12:-12),y(v),m?`${n} ${v}`:v,{a:p?'start':'end',b:1,c:c===GREY?INK:c}):text(x(p),y(v)+(p?15:-15),'never seen',{a:'middle'})});
    h+=text(X+pw/2,H-9,g?m?'demand falls when the price rises':'demand falls':m?'looks like demand rises with price':'demand seems to rise',{a:'middle',b:1,c:g?OK:HOT})});
   return size(W,h)}};

 /* 19.2: one split of 120 customers, widths to scale */
 const degrees={alt:'The same 15 noisy points three times, with the true curve dashed. The degree 1 fit is a straight line that misses the bend: training error 0.207, validation 0.329. Degree 5 follows the true curve: 0.049 and 0.135. Degree 14 goes through all 15 points and swings out of the picture between them: 0.000 and 9.07',
  h:()=>206,min:180,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?18:10,pw=(W-2*gap)/3,top=22,B=H-68,X0=x=>8+(x+1)/2*(pw-16),y=v=>(B-top)*(1-(v+2)/4);let h='';
   [[1,'too simple',HOT],[5,'about right',OK],[14,'fits the noise',HOT]].forEach(([d,t,c],i)=>{const X=i*(pw+gap),[tr,va]=C16.err[d-1],P=a=>'M'+C16.xs.map((x,j)=>`${f(X0(x))} ${f(y(Math.max(-12,Math.min(12,a(x,j)))))}`).join('L');
    h+=title(X,9,`degree ${d}`,1)+rect(X,top,pw,B-top,GREY,.07)+`<svg x="${f(X)}" y="${top}" width="${f(pw)}" height="${f(B-top)}" style="overflow:hidden">`+path(P(x=>Math.sin(3*x)),GREY,1.6,' stroke-dasharray="4 4"')+path(P((x,j)=>C16.fit[d-1][j]),c,2.2)+C16.xtr.map((x,j)=>dot(X0(x),y(C16.ytr[j]),m?3.4:2.6,INK)).join('')+'</svg>';
    h+=text(X,B+15,t,{b:1,c})+title(X,B+37,`${m?wide?'training ':'train ':''}${tr.toFixed(3)}`,2)+title(X,B+59,`${m?wide?'validation ':'valid. ':''}${va.toFixed(va>1?2:3)}`,3)});
   return size(W,h)}};
 const ginisplit={alt:'120 customers, 48 of them churn: Gini 0.48. The question tenure below 6 months splits them. Yes: 50 customers, 41 churn, Gini 0.30. No: 70 customers, 7 churn, Gini 0.18. Weighted by size the two halves have 0.23, down from 0.48. Past depth 9 the new splits fit noise',
  h:()=>196,min:172,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?26:14,U=(W-gap)/120,b=30,y1=26,y2=H*.55;let h='';
   const bar=(x,y,n,c,g,nm)=>rect(x,y,c*U,b,HOT,.8)+rect(x+c*U+1,y,(n-c)*U-1,b,K(1),.35)+text(x+Math.max(c*U/2,g===.18&&!m?8:0),y+b/2,c*U>(m?70:44)?m?`${c} churn`:c:c,{a:'middle',b:1,c:'var(--onac)'})+text(x+c*U+(n-c)*U/2,y+b/2,(n-c)*U>70?`${n-c} stay`:n-c,{a:'middle',b:1,c:INK});
   const x0=gap/2,xr=50*U+gap;h+=title(0,9,m?'tenure < 6 months?':'tenure < 6?',1)+text(W,9,m?'120 customers, Gini 0.48':'120, Gini 0.48',{a:'end',b:1})+bar(x0,y1,120,48,.48);
   h+=arr(x0+30*U,y1+b+5,25*U,y2-27,EDGE)+arr(x0+80*U,y1+b+5,xr+35*U,y2-27,EDGE);
   h+=text(0,y2-12,m?'yes: 50, Gini 0.30':'yes: Gini 0.30',{b:1})+text(xr,y2-12,m?'no: 70 customers, Gini 0.18':'no: 70, Gini 0.18',{b:1})+bar(0,y2,50,41,.3)+bar(xr,y2,70,7,.18);
   h+=text(0,y2+b+16,wide?'both sides, weighted by size: 0.23 instead of 0.48':m?'weighted by size: 0.23, down from 0.48':'weighted: 0.23, was 0.48',{b:1,c:OK})+title(0,H-9,m?'repeat on each side; past depth 9 the new splits fit noise':'past depth 9: it fits noise',2);
   return size(W,h)}};

 /* 22.5: one residual line, two branches */
 const tblock={alt:'The residual path is one straight line from the input x, T by 768 numbers, to the output of the same shape. The first branch goes through LayerNorm and attention, where every token is joined to the others, 4d squared or 2.4 million weights, and is added back. The second goes through LayerNorm and the MLP, where each token stays on its own, 768 to 3,072 to 768, 8d squared or 4.7 million weights, and is added back',
  h:()=>206,min:182,
  still(W,H){
   const m=W>=440,wide=W>=540,Y=H-52,A=m?50:26,Z=W-(m?50:26),half=(Z-A)/2,bw=half*(m?.74:.8),top=24,bh=Y-top-30;let h='';
   h+=line(0,Y,W-8,Y,INK,' stroke-width="4.5"')+head(W,Y,'right',INK).replace('l-7 -4.5v9z','l-12 -8v16z')+text(0,Y+17,m?'x: T × 768':'x')+text(W,Y+17,m?'T × 768':'out',{a:'end'});
   [[1,wide?'Attention: tokens mix':'Attention','4d² = 2.4M','LN'],[2,wide?'MLP: each token alone':'MLP','8d² = 4.7M','LN']].forEach(([k,n,s],i)=>{const x0=A+i*half,x=x0+(m?16:8),c=K(k),xe=x+bw,px=x0+half-(m?14:9);
    h+=dot(x0-(m?4:0),Y,3.5,INK)+path(`M${f(x0-(m?4:0))} ${f(Y)}C${f(x0-(m?4:0))} ${f(Y-22)} ${f(x+20)} ${f(Y-12)} ${f(x+22)} ${f(Y-26)}`,c,2)+box(x,top,bw,bh,c,'','var(--bg)')+title(x,10,n,k)+text(x+10,top+bh-13,'LN',{b:1,c})+text(x+bw-10,top+bh-13,m?s:s.split(' = ')[1],{a:'end',b:1});
    const t=j=>x+bw*(.2+.2*j),y0=top+16,y1=top+bh-34;for(let a=0;a<4;a++)for(let q=0;q<4;q++)if(i?a===q:1)h+=line(t(q),y1,t(a),y0,c,` stroke-width="${i?5:1.3}" stroke-opacity="${i?.35:.8}"`);
    for(let a=0;a<4;a++)h+=dot(t(a),y0,4.5,c)+dot(t(a),y1,4.5,c);
    h+=path(`M${f(xe-14)} ${f(top+bh)}C${f(xe-12)} ${f(Y-12)} ${f(px-4)} ${f(Y-26)} ${f(px)} ${f(Y-11)}`,c,2)+`<circle cx="${f(px)}" cy="${f(Y)}" r="10" fill="var(--bg)" stroke="${INK}" stroke-width="2"/>`+text(px,Y+.5,'+',{a:'middle',b:1})});
   h+=title(0,H-9,m?'one layer: 7.1M weights; each branch only adds its output':'one layer: 7.1M weights',3);
   return size(W,h)}};

 /* ---------- chapters 21 to 25, second round ---------- */
 const embed={alt:'The word unhappiness is cut into un, happi, ness, which get the ids 0, 1 and 2. The embedding table has one row of 8 numbers per id; each id points to its row, so the word becomes rows 0, 1 and 2. Below, the text the cat cat has the ids 3, 4, 4, so row 4 is copied twice',
  h:W=>W>=440?250:262,min:222,
  still(W,H){
   const m=W>=440,wide=W>=540,rh=Math.min(24,(H-62)/8),E=[['-1.13','-1.15','-0.25','-0.43'],['0.32','-1.26','0.35','0.31'],['-1.35','-1.70','0.57','0.79'],['-0.22','-0.74','0.56','0.26'],['1.20','0.08','-1.20','0.00']];let h='';
   const lx=0,pw=m?56:48,ix=lx+pw+(m?34:22),tx=ix+(m?74:52),cw=(W-tx-(m?wide?62:58:24))/4,y0=44;
   h+=title(0,10,m?'Text → token ids':'Text → ids',1)+title(tx-(m?0:0),10,wide?'Embedding table: one row of 8 numbers per id':m?'Table: one row per id':'One row per id',2);
   h+=text(tx+cw*4+6,29,m?'… 8 wide':'…')+[0,1,2,3].map(j=>text(tx+cw*(j+.5),29,'d'+(j+1),{a:'middle'})).join('');
   const T=[[['un',0],['happi',1],['ness',2]],[['the',3],['cat',4],['cat',4]]],ry=i=>y0+rh*(i+.5)*1.35;
   E.forEach((r,i)=>{const c=i<3?K(2):K(4);h+=rect(tx,ry(i)-rh/2,cw*4,rh,c,i<3?.2:.16)+r.map((v,j)=>text(tx+cw*(j+.5),ry(i),v.replace('-','−'),{a:'middle',c:INK})).join('')+text(tx+cw*4+6,ry(i),m?'row '+i:String(i),{b:1})});
   const seg=[ry(0),ry(1),ry(2),ry(3),ry(4),ry(5)+2];
   T.flat().forEach(([s,id],q)=>{const y=seg[q],c=q<3?K(1):K(4);h+=chip(lx,y,pw,s,c,.2)+text(ix,y,String(id),{a:'middle',b:1,c})+line(lx+pw+4,y,ix-9,y,EDGE,' stroke-width="1.4"');
    const Y=ry(id);h+=path(`M${f(ix+10)} ${f(y)}C${f(ix+26)} ${f(y)} ${f(tx-24)} ${f(Y)} ${f(tx-8)} ${f(Y)}`,c,1.6)+head(tx-2,Y,'right',c)});
   h+=text(tx,ry(5)+2,m?'the same id gives the same row twice':'same id, same row',{b:1,c:K(4)})+text(0,H-8,wide?'“unhappiness” → 0 1 2 → a 3 × 8 block of numbers; no arithmetic, only a lookup':m?'“unhappiness” → 0 1 2 → 3 rows of 8 numbers':'3 ids → 3 rows of 8 numbers',{b:1});
   return size(W,h)}};

 const conv={alt:'An image of 5 by 6 pixels, 0 on the left half and 1 on the right half. A 3 by 3 filter with the columns minus 1, 0, 1 slides over it. The framed window gives the framed output cell. The output is 3 by 4: 0 3 3 0 in every row, large where the edge is',
  h:W=>W>=440?222:200,min:180,
  still(W,H){
   const m=W>=440,wide=W>=540,c=Math.min((W-(m?96:52))/13.4,(H-72)/5),y0=26,g=(W-13*c)/2,xi=1,xf=xi+6*c+g,xo=xf+3*c+g,cy=y0+2.5*c;let h='';
   const cell=(x,y,s,col,op,o={})=>rect(x+.7,y+.7,c-1.4,c-1.4,col,op)+text(x+c/2,y+c/2+.5,s,{a:'middle',...o});
   h+=text(0,10,m?'Image, 5 × 6':'Image',{b:1})+title(xf-(m?6:4),10,m?'Filter':'',1)+title(xo-(m?6:4),10,m?'Output, 3 × 4':'Output');
   for(let i=0;i<5;i++)for(let j=0;j<6;j++)h+=cell(xi+j*c,y0+i*c,j>2?'1':'0',j>2?INK:GREY,j>2?.3:.1,{c:INK});
   const fy=cy-1.5*c;for(let i=0;i<3;i++){['−1','0','1'].forEach((s,j)=>h+=cell(xf+j*c,fy+i*c,s,K(1),[.35,.1,.35][j],{b:1,c:INK}));[0,3,3,0].forEach((v,j)=>h+=cell(xo+j*c,fy+i*c,String(v),K(3),v?.45:.1,{b:v>0,c:INK}))}
   const fr=(x,y,w,q,col,d)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(q)}" rx="3" fill="none" stroke="${col}" stroke-width="2.4"${d?' stroke-dasharray="5 4"':''}/>`;
   h+=fr(xi+2*c,y0+c,3*c,3*c,K(2),1)+fr(xi+c,y0+c,3*c,3*c,K(2))+fr(xo+c,fy+c,c,c,K(2));
   h+=text(xf-g/2,cy,'×',{a:'middle',b:1})+text(xo-g/2,cy,'=',{a:'middle',b:1});
   h+=title(0,y0+5*c+17,wide?'The window slides one step at a time (dashed: the next one)':m?'Window slides one step (dashed: next)':'Window slides (dashed: next)',2);
   h+=text(0,H-10,wide?'the same 9 weights at all 12 positions; the output is large where the edge is':m?'same 9 weights at 12 positions; large at the edge':'same 9 weights at 12 positions',{b:1});
   return size(W,h)}};

 const rope={alt:'Two circles for one pair of numbers that turns 30 degrees per token. Left: k at position 1 points to 30 degrees, q at position 3 to 90 degrees. Right: both moved by 2 tokens, k at position 3 points to 90 degrees, q at position 5 to 150 degrees. The angle between them is 60 degrees both times, so the score is cos 60 = 0.5 both times',
  h:W=>W>=440?236:216,min:196,
  still(W,H){
   const m=W>=440,wide=W>=540,R=Math.min((H-100)/2,W*(wide?.145:m?.135:.15)),cy=46+R,P=(x,a,r=R)=>[x+r*Math.cos(a*Math.PI/180),cy-r*Math.sin(a*Math.PI/180)];let h='';
   h+=title(0,10,m?'This pair of numbers turns 30° per token':'30° per token',1);
   [[1,3],[3,5]].forEach(([k,q],i)=>{const x=W*(i?wide?.77:.8:wide?.22:.19),ak=30*k,aq=30*q,[kx,ky]=P(x,ak),[qx,qy]=P(x,aq),A=P(x,ak,R*.42),B=P(x,aq,R*.42),M=P(x,(ak+aq)/2,R*.68);
    h+=`<circle cx="${f(x)}" cy="${f(cy)}" r="${f(R)}" fill="${mix(GREY,8)}" stroke="${RULE}" stroke-width="1.2"/>`+rng(0,11,12).map(t=>{const a=P(x,t*30,R-4),b=P(x,t*30,R);return line(a[0],a[1],b[0],b[1],GREY)}).join('');
    h+=`<path d="M${f(x)} ${f(cy)}L${f(A[0])} ${f(A[1])}A${f(R*.42)} ${f(R*.42)} 0 0 0 ${f(B[0])} ${f(B[1])}z" fill="${K(4)}" fill-opacity=".25"/>`+text(M[0],M[1],'60°',{a:'middle',b:1,c:K(4)});
    const ray=(X,Y,c)=>line(x,cy,X,Y,c,' stroke-width="2.6"')+dot(X,Y,4.5,c);h+=ray(kx,ky,INK)+ray(qx,qy,K(2));
    const lab=(a,s,c)=>{const p=P(x,a,R+(m?12:9)),co=Math.cos(a*Math.PI/180);return text(p[0],p[1]-(Math.abs(co)<.2?2:0),s,{a:Math.abs(co)<.2?'middle':co>0?undefined:'end',b:1,c})};
    h+=lab(ak,m?`k at ${k}: ${ak}°`:`k: ${ak}°`,INK)+lab(aq,m?`q at ${q}: ${aq}°`:`q: ${aq}°`,K(2));
    h+=title(x-(m?66:48),cy+R+18,m?'score = cos 60° = 0.5':'cos 60° = 0.5',4)});
   const a0=W*(wide?.22:.19)+R+(m?wide?60:26:30),a1=W*(wide?.77:.8)-R-(m?wide?60:26:34);if(a1-a0>24)h+=arr(a0,cy+R*.55,a1,cy+R*.55,EDGE)+text((a0+a1)/2,cy+R*.55-12,m?'2 tokens later':'+2',{a:'middle'});
   h+=text(0,H-10,wide?'both moved by 2 tokens: same angle between them, same score':m?'both moved by 2: same angle, same score':'same offset, same score',{b:1});
   return size(W,h)}};

 const temp={alt:'The probabilities of eight next tokens at three temperatures. At 0.5: mat .73, floor .15, sofa .07, bed .04, roof .01, table .00. At 1: .45 .20 .14 .10 .05 .04 .01 .01. At 2: .27 .18 .15 .13 .10 .08 .05 .04. Greedy takes mat every time',
  h:W=>W>=440?224:232,min:196,
  still(W,H){
   const m=W>=440,wide=W>=540,N=['mat','floor','sofa','bed','roof','table','moon','car'],Z=[3,2.2,1.8,1.5,.9,.5,-.5,-1],gap=m?wide?26:20:12,L=m?42:36,pw=(W-L-2*gap)/3,top=30,rh=(H-top-34)/8,b=Math.min(15,rh-3);let h='';
   N.forEach((n,i)=>h+=text(0,top+rh*(i+.5),n,{b:!i,c:i?'':INK}));
   [[.5,m?'τ = 0.5: sharper':'τ 0.5'],[1,m?'τ = 1: unchanged':'τ 1'],[2,m?'τ = 2: flatter':'τ 2']].forEach(([t,s],q)=>{const x=L+q*(pw+gap),e=Z.map(z=>Math.exp((z-3)/t)),S=e.reduce((a,c)=>a+c),lw=m?30:26,U=(pw-lw)/.74;
    h+=title(x,10,s,1);e.forEach((v,i)=>{const p=v/S,y=top+rh*(i+.5);h+=rect(x,y-b/2,Math.max(1,p*U),b,i?K(2):K(3),i?.55:.9)+text(x+Math.max(1,p*U)+5,y,p.toFixed(2).replace(/^0/,''),{b:!i,c:i?'':INK})})});
   h+=title(0,H-10,wide?'Greedy takes “mat” every time':m?'Greedy: always “mat”':'Greedy: “mat”',3)+title(m?W*(wide?.46:.44):W*.46,H-10,wide?'Sampling takes “mat” 45 times in 100 at τ = 1':m?'Sampling: “mat” 45% at τ = 1':'Sampling: draws',4);
   return size(W,h)}};

 const beamtree={alt:'Beam search with 2 beams drawn as a tree. Step 1 keeps the .60 and a .40. Step 2 keeps a cat .36 and the cat .24 and drops the end .21, the dog .15 and a end .04. Step 3 keeps a cat end .198, finished, and a cat sat .162, and drops the cat end .132 and the cat sat .108. Greedy follows the and ends at .13; beam search finds a cat at .20',
  h:W=>W>=440?238:240,min:216,
  still(W,H){
   const m=W>=440,wide=W>=540,top=34,cw=W/3,bw=cw-(m?30:16),rh=Math.min(28,(H-top-52)/5.2);let h='';
   const Y=i=>top+rh*(i+.5)*1.04,X=j=>j*cw+(j===2?W-2*cw-bw:j===1?(m?8:5):0);
   ['Step 1','Step 2','Step 3'].forEach((s,j)=>h+=j===0?title(X(0),10,m?'Keep 2 beams':'2 beams',1):j===1?title(X(1),10,m?'Extend each':'Extend',2):title(X(2),10,m?'Keep the top 2':'Top 2',3));
   /* [column, row, text, prob, kept, green?, parent] */
   const N=[[0,1,'the','.60',1],[0,3,'a','.40',1],
    [1,0,'the cat','.24',1,0,0],[1,1,m?'the ⟨end⟩':'the ⟨e⟩','.21',0,0,0],[1,2,'the dog','.15',0,0,0],[1,3,'a cat','.36',1,0,1],[1,4,m?'a ⟨end⟩':'a ⟨e⟩','.04',0,0,1],
    [2,0,m?'the cat ⟨end⟩':'the cat ⟨e⟩','.13',0,2,2],[2,1,'the cat sat','.11',0,0,2],[2,3,m?'a cat ⟨end⟩':'a cat ⟨e⟩','.20',1,1,5],[2,4,'a cat sat','.16',1,0,5]];
   N.forEach(([c,r,s,p,on,g,pa])=>{if(pa!==undefined){const P=N[pa],x1=X(P[0])+bw,y1=Y(P[1]),x2=X(c),y2=Y(r);h+=path(`M${f(x1+1)} ${f(y1)}C${f((x1+x2)/2)} ${f(y1)} ${f((x1+x2)/2)} ${f(y2)} ${f(x2-1)} ${f(y2)}`,on?K(2):GREY,on?2:1.2,on?'':' stroke-dasharray="4 3"')}});
   N.forEach(([c,r,s,p,on,g])=>{const x=X(c),y=Y(r),k=g===1?K(5):K(1);h+=`<rect x="${f(x)}" y="${f(y-rh*.4)}" width="${f(bw)}" height="${f(rh*.8)}" rx="4" fill="${on?mix(k,g===1?26:16):BG}" stroke="${on?k:RULE}" stroke-width="${on?1.6:1}"${on?'':' stroke-dasharray="4 3"'}/>`+text(x+(m?8:4),y,s,{b:on,c:on?INK:''})+text(x+bw-(m?8:4),y,p,{a:'end',b:on,c:on?INK:''})});
   const y=H-32;h+=text(0,y,wide?'greedy keeps only “the” and ends at .13: “the cat”':m?'greedy keeps only “the” → “the cat”, .13':'greedy: “the cat”, .13',{b:1,c:HOT})+title(0,H-10,wide?'finished: beam search finds “a cat” at .20, a likelier text':m?'finished: beam finds “a cat”, .20':'beam: “a cat”, .20',5);
   if(m)h+=text(W,y,'dashed = dropped',{a:'end'});
   return size(W,h)}};

 const spec={alt:'The draft model guesses four tokens: A, B, C, A. The big model checks them in order in one pass. A and B are accepted, C is rejected because p over q is 0.5 and the random number is 0.7, and the fourth is dropped. C is replaced by B, so this pass gives three tokens: A B B. Below, the chance to reach each position: 1, .80, .64, .51, .41, together 3.36 tokens per pass',
  h:W=>W>=540?268:246,min:228,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?132:84,cw=(W-L)/5,b=cw-(m?10:6),rh=26,y1=16,y2=y1+34,y3=y2+34,cx=j=>L+cw*j+b/2;let h='';
   const T=(j,y,s,c,op,o={})=>rect(L+cw*j,y-rh/2+1,b,rh-2,c,op)+text(cx(j),y,s,{a:'middle',b:1,c:INK,...o});
   h+=title(0,y1,m?'Draft guesses':'Guess',1)+['A','B','C','A'].map((s,j)=>T(j,y1,s,K(1),j>2?.08:.25,j>2?{c:GREY}:{})).join('');
   h+=title(0,y2,m?'Check in order':'Check',2)+[['✓',OK],['✓',OK],['✗',HOT]].map(([s,c],j)=>text(cx(j),y2,s+(j===2&&wide?' chance 0.5':''),{a:'middle',b:1,c})).join('')+text(L+cw*3,y2,m?wide?'dropped, after the first ✗':'dropped after ✗':'dropped',{c:HOT});
   h+=title(0,y3,m?'Output':'Output',4)+T(0,y3,'A',K(4),.25)+T(1,y3,'B',K(4),.25)+T(2,y3,'B',K(3),.35)+title(L+cw*3,y3,wide?'resampled: 3 tokens':'resampled',3);
   const y4=y3+30;h+=line(0,y4-4,W,y4-4,LINE)+text(0,y4+14,wide?'On average, with 80% accepted: chance that a pass still produces token 1, 2, 3 …':m?'With 80% accepted: chance to reach token …':'Chance to reach token …',{b:1});
   const base=H-48,top=y4+44,U=base-top;[1,.8,.64,.512,.4096].forEach((v,j)=>{h+=rect(L+cw*j,base-v*U,b,v*U,K(2),.55)+text(cx(j),base-v*U-9,v===1?'1':v.toFixed(2).replace(/^0/,''),{a:'middle',b:1})+text(cx(j),base+12,'token '.slice(0,m?6:0)+(j+1),{a:'middle'})});
   h+=line(L,base,W,base,RULE)+text(0,H-13,m?'1 + .80 + .64 + .51 + .41 = 3.4 tokens per pass':'sum = 3.4 tokens per pass',{b:1,c:K(2)});
   return size(W,h)}};

 const shiftone={alt:'The tokens the, cat, sat, on, the, mat. Each position predicts the next token: the predicts cat, cat predicts sat, and so on. The chance the model gives to the right token, and minus its log: .10 gives 2.30, .30 gives 1.20, .50 gives .69, .60 gives .51, .02 gives 3.91. The mean is 1.72, so perplexity is 5.6 (illustrative)',
  h:W=>W>=440?204:200,min:176,
  still(W,H){
   const m=W>=440,wide=W>=540,t=['the','cat','sat','on','the','mat'],p=[.1,.3,.5,.6,.02],L=m?wide?146:132:78,cw=(W-L)/5,b=cw-(m?12:6),cx=j=>L+cw*j+b/2,R=[14,58,94,122];let h='';
   h+=text(0,R[0],m?'Position t reads':'Reads',{b:1})+title(0,R[1],m?'and predicts t+1':'Predict',1);
   for(let j=0;j<5;j++){h+=chip(L+cw*j,R[0],b,t[j],GREY,.18)+arr(cx(j),R[0]+13,cx(j),R[1]-13,K(1))+chip(L+cw*j,R[1],b,t[j+1],K(1),.22);
    h+=text(cx(j),R[2],p[j].toFixed(2),{a:'middle',b:1})+text(cx(j),R[3],(-Math.log(p[j])).toFixed(2),{a:'middle',b:1,c:p[j]<.05?HOT:K(2)})}
   h+=text(0,R[2],wide?'chance it gave':m?'chance given':'chance')+title(0,R[3],m?'loss = −log':'−log',2)+line(0,R[3]+18,W,R[3]+18,LINE);
   h+=text(0,R[3]+36,m?'mean loss = (2.30 + 1.20 + 0.69 + 0.51 + 3.91) / 5 = 1.72':'mean loss = 1.72',{b:1,c:K(2)})+title(0,R[3]+60,m?wide?'perplexity = e^1.72 = 5.6: like choosing among 5.6 equal tokens':'perplexity = e^1.72 = 5.6 equal choices':'perplexity = e^1.72 = 5.6',3);
   return size(W,h)}};

 const hack={alt:'Two curves over RL training steps (illustrative). The train reward keeps rising. Held-out quality rises with it at first, peaks, and then falls. At the peak you stop or raise beta',
  h:W=>W>=440?214:206,min:180,
  still(W,H){
   const m=W>=440,wide=W>=540,L=8,R=W-(m?wide?116:104:8),top=26,B=H-36,X=t=>L+(R-L)*t,Y=v=>B-(B-top)*v,a=t=>.12+.82*(1-Math.exp(-2.6*t)),q=t=>.12+1.75*t*Math.exp(-2.55*t)-.12*t*t,xs=rng(0,1,80),pk=xs.reduce((s,t)=>q(t)>q(s)?t:s),P=g=>'M'+xs.map(t=>`${f(X(t))} ${f(Y(g(t)))}`).join('L');let h='';
   h+=rect(X(pk),top,R-X(pk),B-top,HOT,.08)+line(L,B,R,B,RULE)+line(X(pk),top-6,X(pk),B,INK,' stroke-width="1.4" stroke-dasharray="5 4"')+path(P(a),K(2),2.6)+path(P(q),INK,2.6)+dot(X(pk),Y(q(pk)),5,INK);
   h+=text(X(pk)+8,top-10,m?'stop here, or raise β':'stop, or raise β',{b:1})+(m?title(R+8,Y(a(1)),'train reward',2)+text(R+8,Y(q(1)),'held-out',{b:1})+text(R+8,Y(q(1))+17,'quality',{b:1}):text(R-4,Y(a(1))+16,'train reward',{a:'end',b:1,c:K(2)})+text(R-4,Y(q(1))-24,'held-out quality',{a:'end',b:1}));
   h+=text((X(pk)+R)/2+(m?0:0),B-14,m?'the policy games the scorer':'gaming the scorer',{a:'middle',b:1,c:HOT,h:1})+text(L,B+14,'start')+text(R,B+14,'RL steps',{a:'end'});
   return size(W,h)}};

 /* ---------- chapters 16 to 20, second round ---------- */
 /* the code of 16.3: Chebyshev coefficients of the first 16 of its 300 fits, and of the average fit */
 const FITS={1:[[-0.07,0.63],[-0.0,0.84],[0.08,1.05],[0.09,0.6],[0.08,0.97],[0.03,0.99],[-0.01,0.82],[0.01,1.17],[-0.05,0.88],[0.04,0.69],[-0.1,0.96],[0.03,0.73],[-0.05,0.84],[-0.04,0.88],[0.03,0.71],[-0.16,0.48]],3:[[-0.09,0.48,-0.1,-0.56],[-0.04,0.7,-0.14,-0.51],[0.07,0.88,-0.05,-0.62],[0.09,0.45,-0.01,-0.55],[0.08,0.84,-0.01,-0.46],[0.04,0.87,0.05,-0.41],[0.01,0.67,0.09,-0.57],[0.01,1.0,0.01,-0.61],[0.01,0.69,0.24,-0.69],[0.07,0.54,0.1,-0.58],[-0.06,0.82,0.19,-0.51],[-0.02,0.58,-0.18,-0.56],[-0.06,0.7,-0.04,-0.53],[-0.01,0.7,0.13,-0.66],[0.04,0.54,0.02,-0.65],[-0.16,0.28,-0.01,-0.74]],12:[[0.11,0.73,0.25,-0.37,0.23,0.1,-0.11,-0.1,-0.2,-0.36,-0.36,-0.06,-0.1],[0.05,0.53,0.02,-0.62,0.16,0.08,0.04,0.01,-0.17,0.14,-0.09,0.14,-0.09],[0.64,1.04,0.91,-0.49,0.4,0.1,-0.1,-0.09,-0.58,-0.01,-0.78,-0.22,-0.58],[-0.2,0.55,-0.53,-0.45,-0.49,0.2,0.12,-0.01,0.36,-0.03,0.32,-0.18,0.27],[-0.53,1.1,-1.04,-0.26,-0.49,0.14,0.14,-0.01,0.91,-0.31,0.7,-0.18,0.51],[-0.71,0.96,-1.24,-0.34,-0.79,0.12,0.32,0.07,0.84,-0.09,0.99,-0.14,0.64],[-0.03,0.62,0.02,-0.58,-0.06,0.14,0.06,0.28,-0.03,-0.1,0.06,-0.05,0.08],[-0.12,1.55,-0.23,-0.2,-0.16,0.23,-0.03,-0.17,0.21,-0.46,0.24,-0.44,0.06],[-0.22,1.07,-0.16,-0.43,-0.27,0.1,-0.1,-0.13,0.26,-0.27,0.33,-0.32,0.27],[-0.73,0.69,-1.24,-0.44,-0.55,0.21,0.03,0.01,0.88,-0.13,1.28,-0.2,0.65],[-0.51,0.62,-0.58,-0.63,-0.33,0.09,0.11,0.17,0.48,0.07,0.51,0.14,0.55],[-0.1,-0.14,-0.31,-1.06,0.02,-0.09,0.1,0.32,0.1,0.71,0.11,0.38,0.04],[-0.26,0.78,-0.37,-0.48,-0.16,-0.01,-0.07,-0.09,0.42,0.02,0.29,-0.09,0.08],[0.22,1.04,0.56,-0.41,0.42,0.17,0.16,-0.23,-0.32,-0.2,-0.32,-0.26,-0.27],[0.45,-0.13,0.72,-1.09,0.37,0.05,-0.22,0.18,-0.66,0.57,-0.34,0.47,-0.38],[-0.42,0.27,-0.43,-0.71,-0.05,0.23,-0.01,0.02,0.42,0.1,0.29,-0.15,0.24]]},FAVG={1:[0.0,0.86],3:[-0.0,0.69,-0.0,-0.62],12:[0.0,0.68,0.0,-0.62,0.0,0.09,-0.0,-0.01,-0.0,0.0,-0.0,-0.0,-0.0]};
 const cheb=(c,x)=>{const t=Math.acos(x);return c.reduce((s,a,k)=>s+a*Math.cos(k*t),0)};
 const fits={alt:'Sixteen fits on sixteen training sets, three times, with the truth dashed and the average fit thick. Degree 1: the fits agree, but their average misses the truth, bias squared 0.179, variance 0.011. Degree 3: they agree and the average is right, 0.004 and 0.021. Degree 12: the average is right, but the fits swing apart, 0.000 and 0.463',
  h:W=>W>=440?232:226,min:204,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?18:10,pw=(W-2*gap)/3,top=22,B=H-94,xs=rng(-1,1,61),X0=x=>(x+1)/2*pw,y=v=>(B-top)*(1-(v+2)/4);let h='';
   [[1,'.179','.011','average is wrong',HOT],[3,'.004','.021','both small',OK],[12,'.000','.463','fits disagree',HOT]].forEach(([d,b,v,t,c],i)=>{const X=i*(pw+gap),P=g=>'M'+xs.map(x=>`${f(X0(x))} ${f(y(Math.max(-9,Math.min(9,g(x)))))}`).join('L');
    h+=text(X,9,`degree ${d}`,{b:1})+rect(X,top,pw,B-top,GREY,.07)+`<svg x="${f(X)}" y="${top}" width="${f(pw)}" height="${f(B-top)}" style="overflow:hidden">`+FITS[d].map(q=>path(P(x=>cheb(q,x)),K(2),1,' stroke-opacity=".45"')).join('')+path(P(x=>cheb(FAVG[d],x)),K(1),3)+path(P(x=>Math.sin(3*x)),INK,1.6,' stroke-dasharray="4 4"')+'</svg>';
    h+=text(X,B+14,t,{b:1,c})+title(X,B+36,(m?'bias² ':'')+b,1)+title(X,B+58,(m?wide?'variance ':'var. ':'')+v,2)});
   h+=text(0,H-8,m?'dashed: the truth, thick: the average fit, thin: 16 single fits':'dashed: truth, thick: average');
   return size(W,h)}};

 const shrink={alt:'The 14 weights of the degree 14 polynomial as bars. Without a penalty they reach plus and minus 4,600. Ridge with alpha 0.01 keeps all 14, between minus 1.5 and 2.28. Lasso with alpha 0.01 sets 9 of the 14 to exactly 0',
  h:W=>W>=440?206:216,min:186,
  still(W,H){
   const m=W>=440,wide=W>=540,rh=(H-34)/2,cw=W/14,U=(rh-34)/4;let h='';
   [[1,m?'L2 (Ridge): shrinks them, 14 of 14 not zero':'L2: 14 of 14 not zero',[1.72,-.75,-1.25,2.28,-.24,-.5,.09,-1.5,.1,-1,.1,.15,.13,1.42]],[3,m?'L1 (Lasso): 9 of 14 are exactly 0':'L1: 9 of 14 exactly 0',[1.43,0,-.87,.09,0,0,0,0,0,0,0,0,.04,.01]]].forEach(([k,t,w],i)=>{const y0=i*rh+26+2.3*U;
    h+=title(0,i*rh+10,t,k)+line(0,y0,W,y0,RULE);w.forEach((v,j)=>{const x=j*cw+cw*.18,q=cw*.64;h+=v?rect(x,v>0?y0-v*U:y0,q,Math.max(1.5,Math.abs(v)*U),K(k),.75):text(x+q/2,y0-9,'0',{a:'middle',c:HOT,b:1})})});
   h+=text(0,H-10,wide?'one bar = one weight of a degree 14 fit; without a penalty they reach ±4,600':m?'one bar = one weight; without a penalty: ±4,600':'without a penalty: ±4,600',{b:1});
   return size(W,h)}};

 const lossline={alt:'Left: loss against error. At an error of 1, 2 and 4 MSE gives 1, 4 and 16, MAE 1, 2 and 4, Huber with delta 1 gives 0.5, 1.5 and 3.5. Right: the targets 1, 2, 3, 4 and 100 on a line with the best constant guess: MAE 3, Huber with delta 1 also 3, Huber with delta 10 gives 5, MSE 22',
  h:W=>W>=440?206:300,min:190,
  still(W,H){
   const m=W>=440,wide=W>=540,pw=m?W*.4:W*.62,ph=(m?H:170)-44,top=24,X=e=>7+(pw-7)*(e+4)/8,Y=l=>top+ph*(1-l/8),xs=rng(-4,4,81),P=g=>{let d='',on=0;for(const e of xs){const l=g(e);if(l<=8.2){d+=`${on?'L':'M'}${f(X(e))} ${f(Y(l))}`;on=1}else on=0}return d},hu=(e,d=1)=>Math.abs(e)<=d?e*e/2:d*(Math.abs(e)-d/2);let h='';
   h+=text(0,10,'Loss against error',{b:1})+line(0,top+ph,pw,top+ph,RULE)+line(X(0),top,X(0),top+ph,LINE)+[-4,-2,0,2,4].map(e=>text(X(e),top+ph+13,String(e).replace('-','−'),{a:'middle'})).join('');
   h+=path(P(e=>e*e),K(1),2.4)+path(P(Math.abs),K(2),2.4)+path(P(e=>hu(e)),K(3),2.4);
   h+=title(X(2.85),Y(7.4),'MSE',1)+title(X(4)+5,Y(4.25),'MAE',2)+title(X(4)+5,Y(2.7),'Huber',3);
   const rx=m?W*.4+(wide?98:88):0,rw=W-rx-6,y0=m?0:180;h+=text(rx,y0+10,m?'Best guess for 1, 2, 3, 4, 100':'Best guess for 1, 2, 3, 4, 100',{b:1});
   const Q=v=>rx+6+(rw-12)*Math.log(v)/Math.log(100),ln=y0+(m?wide?112:112:78);h+=line(rx,ln,rx+rw,ln,INK,' stroke-width="1.4"');[1,2,3,4,100].forEach(v=>h+=dot(Q(v),ln,4.5,INK)+text(Q(v),ln+17,String(v),{a:'middle'}));
   [[3,'MAE 3',2,-24],[3,'Huber, δ = 1: 3',3,-48],[5,'Huber, δ = 10: 5',3,-24],[22,'MSE 22',1,-24]].forEach(([v,s,k,dy],i)=>{if(!m&&i===1)return;const up=i===1?-66:i===2?-42:-20;h+=line(Q(v),ln-5,Q(v),ln+up+8,K(k),' stroke-width="1.8"')+text(Q(v)+(i===0?-4:0),ln+up,!m&&i===2?'Huber 5':s,{b:1,c:K(k),a:i===0?'end':undefined})});
   h+=text(rx,ln+42,m?'log scale; 100 is a bad label':'log scale')+(m?text(rx,ln+62,'larger δ: closer to the mean',{b:1}):'');
   return size(W,h)}};

 const softtab={alt:'Three classes, true class cat. Logits 2, 1 and 0.1. The exponentials 7.39, 2.72 and 1.11 sum to 11.21. Divided by the sum they give 0.66, 0.24 and 0.10. The loss is minus log 0.66 = 0.42. The gradient p minus y is minus 0.34, plus 0.24 and plus 0.10',
  h:()=>170,min:150,
  still(W,H){
   const m=W>=440,wide=W>=540,x=(m?[0,.17,.34,.52,.8]:[0,.17,.37,.57,.82]).map(q=>q*W),R=[['cat',2,'7.39',.66,'−0.34',1],['dog',1,'2.72',.24,'+0.24'],['car',.1,'1.11',.1,'+0.10']];let h='';
   h+=text(x[0],10,m?'class':'')+text(x[1],10,m?'logit z':'z',{b:1})+text(x[2],10,'e^z',{b:1})+title(x[3],10,m?wide?'p = e^z / 11.21':'p = e^z / sum':'p',2)+title(x[4],10,'p − y',4);
   R.forEach(([n,z,e,p,g,on],i)=>{const y=38+i*27;h+=on?rect(0,y-12,W,24,K(3),.13):'';h+=text(x[0]+6,y,n,{b:on,c:on?INK:''})+text(x[1],y,z.toFixed(1),{c:INK})+text(x[2],y,e,{c:INK})+rect(x[3],y-8,p*(x[4]-x[3]-(m?54:42)),16,K(2),.7)+text(x[3]+p*(x[4]-x[3]-(m?54:42))+6,y,p.toFixed(2),{b:1})+text(x[4],y,g,{b:1,c:on?OK:HOT})});
   h+=line(0,116,W,116,LINE)+title(0,132,m?'true class: cat → loss = −ln 0.66 = 0.42':'loss = −ln 0.66 = 0.42',3);
   h+=text(0,154,wide?'a gradient step pushes the logit of cat up and the other two down':m?'the step pushes cat up, the others down':'cat goes up, the others down');
   return size(W,h)}};

 const lossshare={alt:'Who makes the loss when 1 percent of the rows are positive. Plain cross-entropy: easy negatives 38 percent, other negatives 52, positives 10. Class weight 10: 21, 28 and 51. Focal loss with gamma 2: 1, 58 and 41. Easy means p_t above 0.9 (illustrative)',
  h:W=>W>=440?166:178,min:150,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?wide?128:116:0,U=(W-L)/100,b=24;let h=text(L,10,m?'Who makes the loss, with 1% positives':'Who makes the loss (1% positives)',{b:1});
   [['Plain CE',0,[38,52,10]],[m?'Weight 10':'Class weight 10',1,[21,28,51]],['Focal, γ = 2',2,[1,58,41]]].forEach(([n,k,v],i)=>{const y=m?40+i*32:44+i*46;h+=m?(k?title(0,y,n,k):text(24,y,n,{b:1})):(k?title(0,y-20,n,k):text(0,y-20,n,{b:1}));
    let x=L;v.forEach((q,j)=>{const w=q*U;h+=rect(x+.7,y-b/2+(m?0:4),w-1.4,b-(m?0:6),j===2?OK:GREY,[.28,.6,.85][j]);if(w>26)h+=text(x+w/2,y+(m?0:1),(j===2&&w>84?'positives ':j===0&&w>110?'easy negatives ':j===1&&w>135?'other negatives ':'')+q+'%',{a:'middle',b:1,c:j===2?'var(--onac)':INK});x+=w})});
   h+=text(L,H-12,wide?'easy = p_t > 0.9: with focal loss, they keep 1% of the loss':m?'easy = p_t > 0.9: 1% of the focal loss':'easy = p_t > 0.9');
   return size(W,h)}};

 const ranklosses={alt:'One query, four documents with scores 1.5, 0.3, minus 0.2 and minus 1.0; only the first is relevant. Pointwise asks of each document alone: relevant, yes or no. Pairwise compares the relevant document with each of the other three. Listwise takes one softmax over all four, where the relevant one gets 0.64. The losses are 0.49, 0.17 and 0.45',
  h:W=>W>=440?198:190,min:176,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?22:12,pw=(W-2*gap)/3,S=[1.5,.3,-.2,-1],e=S.map(Math.exp),Z=e.reduce((a,c)=>a+c),y=i=>40+i*30;let h='';
   [['Pointwise',m?'each doc on its own':'one by one','0.49'],['Pairwise',m?'relevant above each other':'pairs','0.17'],['Listwise',m?'one softmax over the list':'whole list','0.45']].forEach(([t,s,l],k)=>{const X=k*(pw+gap),c=K(k+1),bw=m?wide?62:54:40;h+=title(X,10,t,k+1);
    S.forEach((v,i)=>{h+=rect(X,y(i)-10,bw,20,i?GREY:OK,i?.15:.35)+text(X+bw/2,y(i),v.toFixed(1).replace('-','−'),{a:'middle',b:!i,c:INK});
     if(k===0)h+=arr(X+bw+4,y(i),X+bw+(m?26:18),y(i),c)+text(X+bw+(m?32:22),y(i),i?'no':'yes',{b:!i,c:i?'':OK});
     if(k===1&&i)h+=path(`M${f(X+bw+4)} ${f(y(0))}C${f(X+bw+16+i*(m?16:9))} ${f(y(0))} ${f(X+bw+16+i*(m?16:9))} ${f(y(i))} ${f(X+bw+4)} ${f(y(i))}`,c,1.8)+(m?text(X+bw+18+i*12+(wide?4:0),(y(0)+y(i))/2+i*3,'',{}):'');
     if(k===2)h+=rect(X+bw+6,y(i)-8,e[i]/Z*(pw-bw-(m?44:34))/.64,16,c,.7)+text(X+bw+10+e[i]/Z*(pw-bw-(m?44:34))/.64,y(i),(e[i]/Z).toFixed(2).replace(/^0/,''),{b:!i})});
    h+=text(X,y(3)+28,s,{h:1})+text(X,y(3)+46,'loss '+l,{b:1,c})});
   return size(W,h)}};

 const dots80={alt:'A hundred cases that the model scored 0.8. If it were calibrated, 80 would be positive. For this overconfident model only 67 are',
  h:W=>W>=440?W/11.5+62:122,min:96,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?40:16,pw=(W-gap)/2,s=Math.min(pw/25.5,(H-58)/4),r=Math.min(s*.38,6);let h='';
   [[m?'Calibrated: scored 0.8, 80 are positive':'Calibrated: 80 of 100',80,OK],[m?'This model: scored 0.8, only 67 are':'This model: 67',67,HOT]].forEach(([t,n,c],i)=>{const X=i*(pw+gap);h+=wide?(i?title(X,10,t,1):text(X,10,t,{b:1})):(i?title(X,10,m?'This model: 67 of 100':t,1):text(X,10,m?'Calibrated: 80 of 100':t,{b:1}));
    for(let q=0;q<100;q++)h+=dot(X+r+1+(q%25)*(pw-2*r-2)/24,34+Math.floor(q/25)*s*(m?1.15:1.5),r,q<n?c:GREY,q<n?.85:.25)});
   h+=text(0,34+3*s*(m?1.15:1.5)+r+16,wide?'one dot = one case that got the score 0.8; coloured = it was really positive':m?'one dot = one case with score 0.8; coloured = positive':'one dot = one case scored 0.8',{});
   return size(W,h)}};

 const bigmiss={alt:'Ten errors: nine of 2 and one of 20. In the sum of sizes, 38, the big one is 53 percent, so MAE is 3.8. In the sum of squares, 436, it is 92 percent, so RMSE is 6.6',
  h:W=>W>=440?186:180,min:164,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?wide?150:128:78,U=W-L;let h='';
   h+=text(0,30,m?'10 errors':'10 errors',{b:1});const bw=U/10;for(let i=0;i<10;i++){const v=i<9?2:20;h+=rect(L+i*bw+bw*.2,52-v*2.1,bw*.6,v*2.1,i<9?GREY:HOT,i<9?.6:.85)+text(L+(i+.5)*bw,64,String(v),{a:'middle',b:i>8})}
   h+=line(L,52,W,52,RULE);
   [[1,m?'MAE: Σ|e| = 38':'MAE',18,20,'20 of 38 = 53%','mean 3.8'],[2,m?'RMSE: Σe² = 436':'RMSE',36,400,m?'400 of 436 = 92%':'92%','√43.6 = 6.6']].forEach(([k,t,a,b,s,r],i)=>{const y=96+i*46,x=a/(a+b)*U;h+=title(0,y,t,k)+rect(L,y-12,x-1,24,GREY,.5)+rect(L+x+.5,y-12,U-x-.5,24,HOT,.8)+text(L+x+(U-x)/2,y,m||i?s:'53%',{a:'middle',b:1,c:'var(--onac)'})+(x>60?text(L+x/2,y,m?'nine small: 18':'18',{a:'middle',b:1,c:INK}):'')+text(L,y+21,r,{b:1,c:K(k)})});
   return size(W,h)}};

 const boostwalk={alt:'One validation row, true value 8.3. Boosting starts at the mean, 14.1, and each small tree corrects what is left: 13.6 after 1 tree, 13.2 after 2, 11.5 after 10, 10.3 after 30 and 8.7 after 100. In the forest every tree guesses on its own: 6.4, 11.6, 9.2, 9.2, 6.9, 6.4, 11.6, 6.9, 15.9, 9.8, 11.6, 13.7 and so on; the average of 300 trees is 8.8',
  h:W=>W>=440?226:300,min:204,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?30:0,pw=m?(W-gap)/2:W,ph=(m?H:H/2)-(m?72:62),YT=[5,17];let h='';
   const panel=(X,y0,t,k,s)=>{const top=y0+24,Y=v=>top+ph*(1-(v-YT[0])/(YT[1]-YT[0]));h+=k?title(X,y0+10,t,k):text(X,y0+10,t,{b:1});h+=line(X,Y(8.25),X+pw,Y(8.25),OK,' stroke-width="1.6" stroke-dasharray="5 4"');h+=text(X,top+ph+(m?34:28),s,{b:1});return Y};
   const Y=panel(0,0,wide?'Boosting: prediction after n trees':'Boosting: after n trees',2,wide?'each tree fixes what is left: cuts bias':'fixes what is left: cuts bias'),B=[['mean',14.08],['1',13.61],['2',13.24],['10',11.51],['30',10.32],['100',8.749]],cx=i=>26+i*(pw-(m?52:58))/5;
   h+=path('M'+B.map((b,i)=>`${f(cx(i))} ${f(Y(b[1]))}`).join('L'),K(2),2)+B.map((b,i)=>dot(cx(i),Y(b[1]),4.5,K(2))+text(cx(i),Y(b[1])-13,b[1].toFixed(1),{a:'middle',b:1,h:1})+text(cx(i),24+ph+12,b[0],{a:'middle'})).join('');h+=text(0,Y(8.25)-10,'true y = 8.3',{b:1,c:OK,h:1})+text(cx(5)+(m?10:12),24+ph+12,m?'':'trees');
   const X=m?pw+gap:0,y0=m?0:H/2+4,Z=panel(X,y0,wide?'Random forest: all at once':'Forest: in parallel',0,wide?'the average is steadier: cuts variance':'averaging cuts variance'),T=[6.4,11.6,9.2,9.2,6.9,6.4,11.6,6.9,15.9,9.8,11.6,13.7],tx=i=>X+10+i*(pw-(m?86:80))/11;
   h+=T.map((v,i)=>dot(tx(i),Z(v),4,GREY,.8)).join('')+text(X,y0+24+ph+12,'one dot = one deep tree');
   const ax=X+pw-(m?30:28);h+=dot(ax,Z(8.76),6.5,INK)+text(ax,Z(8.76)-16,'8.8',{a:'middle',b:1})+text(X+pw,y0+24+ph+12,m?'mean of 300':'mean',{a:'end',b:1});
   return size(W,h)}};

 const threemodels={alt:'Three small panels. k-means: three groups of points without labels, each with its centroid. kNN: a new point and a circle around its five closest rows, four orange and one blue, so it becomes orange. SVM: two classes and the line with the widest empty margin between them',
  h:W=>W>=440?196:176,min:170,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?20:10,pw=(W-2*gap)/3,top=22,ph=H-top-(m?52:46),R=rnd(7),N=()=>gauss(R);let h='';
   const pan=(i,t,a,b)=>{const X=i*(pw+gap);h+=text(X,10,t,{b:1})+rect(X,top,pw,ph,GREY,.07)+text(X,top+ph+16,a)+text(X,top+ph+34,b,{b:1});return[u=>X+u*pw,v=>top+(1-v)*ph]},r=m?3.4:2.6;
   let[x,y]=pan(0,'k-means',m?'no labels':'no labels',m?wide?'groups similar rows':'groups rows':'groups');[[.24,.72],[.72,.76],[.52,.24]].forEach(([a,b],j)=>{for(let q=0;q<11;q++)h+=dot(x(a+N()*.065),y(b+N()*.075),r,K(j+1),.5);h+=dot(x(a),y(b),m?7:5.5,K(j+1))});
   [x,y]=pan(1,'kNN, k = 5',m?'copies its neighbours':'copies',m?'4 of 5 brown → brown':'4 of 5 → brown');const rad=Math.min(pw,ph)*.27,cx=x(.5),cy=y(.5);[[.2,.8],[.12,.5],[.3,.16],[.18,.28],[.35,.88]].forEach(([a,b])=>h+=dot(x(a),y(b),r,K(1),.7));[[.82,.8],[.9,.45],[.78,.18],[.66,.9],[.9,.65]].forEach(([a,b])=>h+=dot(x(a),y(b),r,K(2),.7));
   [[-.7,.25,1],[.55,.45,2],[.7,-.3,2],[.05,-.75,2],[-.1,.7,2]].forEach(([a,b,k])=>h+=dot(cx+a*rad,cy-b*rad,r+.6,K(k)));h+=`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rad)}" fill="none" stroke="${INK}" stroke-width="1.4" stroke-dasharray="4 3"/>`+text(cx,cy,'?',{a:'middle',b:1});
   [x,y]=pan(2,'SVM',m?'the widest margin':'widest margin',m?wide?'only the edge points count':'edge points decide':'edge decides');const L=(d,c,w,e='')=>{h+=line(x(.12+d),y(.02),x(.64+d),y(.98),c,` stroke-width="${w}"${e}`)};L(.12,INK,2.2);L(-.02,GREY,1.3,' stroke-dasharray="4 3"');L(.26,GREY,1.3,' stroke-dasharray="4 3"');
   const at=(t,d)=>[.12+.12+d+t*.52,.02+t*.96];[[.35,-.14,1],[.8,-.14,1],[.6,.14,1],[.2,.14,1]].forEach(([t,d])=>{const[a,b]=at(t,d);h+=`<circle cx="${f(x(a))}" cy="${f(y(b))}" r="${m?6.5:5.2}" fill="none" stroke="${INK}" stroke-width="1.3"/>`+dot(x(a),y(b),r,K(d<0?1:2))});
   [[.5,-.24],[.7,-.3],[.9,-.26],[.62,-.38],[.88,-.42]].forEach(([t,d])=>{const[a,b]=at(t,d);h+=dot(x(a),y(b),r,K(1),.7)});[[.1,.3],[.35,.27],[.5,.33],[.25,.42],[.08,.46]].forEach(([t,d])=>{const[a,b]=at(t,d);h+=dot(x(a),y(b),r,K(2),.7)});
   return size(W,h)}};

 const pipefold={alt:'Five folds. In each round one fifth of the rows is held out for validation, and the scaler takes its mean and standard deviation only from the other four fifths. Fitting the scaler on all rows before the split would let the held-out rows leak in',
  h:W=>W>=440?202:206,min:178,
  still(W,H){
   const m=W>=440,wide=W>=540,L=m?64:20,w=m?W*.42:W*.44,cw=w/5,rh=(H-74)/5,b=Math.min(20,rh-5);let h='';
   h+=text(L,10,m?'5 rounds, 5 folds':'5 folds',{b:1})+title(L+w+(m?28:12),10,m?wide?'Pipeline, fitted again in each round':'Pipeline, refitted':'Refitted',2);
   for(let i=0;i<5;i++){const y=26+rh*(i+.5);h+=text(0,y,m?'round '+(i+1):String(i+1));for(let j=0;j<5;j++)h+=rect(L+j*cw+1,y-b/2,cw-2,b,j===i?K(3):K(1),j===i?.85:.28);
    const x=L+w+(m?28:12);h+=arr(L+w+4,y,x-3,y,EDGE)+text(x+4,y,wide?`scaler + model fit on blue → score ${i+1}`:m?`fit on blue → score ${i+1}`:`fit → score ${i+1}`,{c:INK})}
   h+=title(0,H-34,m?'blue: mean and std come from these rows only':'blue: fit on these only',1)+title(0,H-12,m?'green: held out, only transformed and scored':'green: only scored',3);
   return size(W,h)}};

 const nanloss={alt:'Two loss curves. Sudden: 0.68, 0.61, 0.50, 0.41 and then NaN, which points to a bad row or a log of 0, so check the inputs. Growing: 36, 48, 65, 88, 118 and so on until it is infinite at step 287 and then NaN, which points to a learning rate that is too high',
  h:W=>W>=440?204:196,min:176,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?34:16,pw=(W-gap)/2,top=28,B=H-66;let h='';
   const pan=(i,t,V,lab,s1,s2)=>{const X=i*(pw+gap),n=V.length,mx=Math.max(...V)*(i?1:1.15),x=j=>X+14+j*(pw-(m?82:62))/(n-1),y=v=>B-(B-top-8)*v/mx;h+=text(X,10,t,{b:1})+line(X,B,X+pw,B,RULE);
    h+=path('M'+V.map((v,j)=>`${f(x(j))} ${f(y(v))}`).join('L'),K(i?2:1),2.4)+V.map((v,j)=>dot(x(j),y(v),3.6,K(i?2:1))+(m||j%2===0?text(x(j),y(v)-13,lab[j],{a:'middle',b:1,h:1}):'')).join('');
    const xn=X+pw-(m?22:16);h+=line(xn-(m?20:15),top-4,xn-(m?20:15),B,HOT,' stroke-width="1.6" stroke-dasharray="5 4"')+text(xn,(top+B)/2+(i?16:0),'NaN',{a:'middle',b:1,c:HOT});h+=text(X,B+18,s1,{b:1})+text(X,B+37,s2)};
   pan(0,m?'Sudden jump':'Sudden',[.68,.61,.5,.41],['.68','.61','.50','.41'],m?'a bad row, or log(0)':'bad row, log(0)',m?wide?'check the inputs, then the loss function':'check inputs, then the loss':'check inputs');
   pan(1,m?'Growing':'Growing',[36,48,65,88,118],['36','48','65','88','118'],m?'learning rate too high':'lr too high',m?wide?'infinite at step 287, then NaN: lower lr':'inf at step 287: lower lr':'lower lr');
   return size(W,h)}};
 /* 22.4: eight tokens read one by one or at once, and the gradient of the code's h = 0.9 h, 50 steps back */
 const rnnfade={alt:'Left: eight tokens, The cat that ate the fish was full. The RNN fills one cell of the grid per step, so it needs 8 steps; attention reads all eight in 1 step. Right: 51 bars, the gradient that arrives at each step on the way back from step 50, times 0.9 per step: 1 at the end, 0.35 ten steps back, 0.07 at 25 steps, 0.005 at the start. Attention links token 50 to token 1 directly',
  h:W=>W>=440?226:216,min:190,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?30:16,pl=W*(wide?.4:.44),X=pl+gap,pr=W-X,k1=K(1),k2=K(2),top=26,B=H-24,rh=(B-top)/8,lw=m?34:30,ga=m?16:10,cw=(pl-lw-ga)/9.4;let h='';
   h+=title(0,9,wide?'Reading 8 tokens':'8 tokens',1)+title(X,9,wide?'Gradient on its way back: × 0.9 per step':m?'Gradient back: × 0.9 a step':'Gradient: × 0.9',2);
   ['The','cat','that','ate','the','fish','was','full'].forEach((w,i)=>{const y=top+i*rh;h+=text(0,y+rh/2,w,{c:INK});
    for(let j=0;j<8;j++)h+=rect(lw+j*cw+1,y+1,cw-2,rh-2,i===j?k1:GREY,i===j?.9:.1);
    if(i<7)h+=path(`M${f(lw+(i+1)*cw-1)} ${f(y+rh/2)}H${f(lw+(i+1.5)*cw)}V${f(y+rh+1)}`,k1,1.6);
    h+=rect(lw+8*cw+ga,y+1,cw*1.4,rh-2,OK,.8)});
   h+=text(m?lw:0,B+14,m?'RNN: 8 steps':'RNN: 8',{b:1,c:k1})+text(pl,B+14,m?'attention: 1':'att.: 1',{a:'end',b:1,c:OK});
   const n=51,bw=pr/n,t0=top+(m?34:32),bh=B-t0,x=t=>X+(t+.5)*bw,v=t=>.9**(50-t);
   for(let t=0;t<n;t++)h+=rect(X+t*bw+.5,B-Math.max(1.5,v(t)*bh),bw-1,Math.max(1.5,v(t)*bh),t?k2:HOT,.85);
   h+=line(X,B,W,B,RULE)+arr(x(50),top+10,x(0),top+10,OK,' stroke-width="2.2"')+text((X+W)/2,top+10,m?'attention: one direct step':'attention: 1 step',{a:'middle',b:1,c:OK,h:1});
   for(const[t,l]of[[25,'0.07'],[40,'0.35']])h+=text(x(t)-3,B-v(t)*bh-8,l,{a:'end',b:1,c:k2});
   h+=text(x(50)+bw/2,t0-7,'1',{a:'end',b:1,c:k2})+text(X,B-14,'0.005',{b:1,c:HOT})+text(X,B+14,'start')+text(W,B+14,'step 50',{a:'end'});
   return size(W,h)}};

 /* 25.4: one preference pair, used in two ways; the DPO numbers give the m and the loss of the code (4.3, 0.50) */
 const prefpair={alt:'One pair for the prompt How long do refunds take: chosen, 5 working days; rejected, Soon, I promise. RLHF trains a reward model on such pairs, lets it score new answers (About 5 days +1.6, It depends +0.1, Right away −1.4), and reinforcement learning makes high scores likelier. DPO needs no reward model: against the reference model the log-probability of the chosen answer went up by 2.4 and that of the rejected one down by 1.9, so the margin m is 4.3 and the loss at beta 0.1 falls from 0.69 to 0.50',
  h:W=>W>=440?256:250,min:192,
  still(W,H){
   const m=W>=440,wide=W>=540,gap=m?28:14,pw=(W-gap)/2,X=pw+gap,k2=K(2),y0=74,B=H-10,s=(B-y0-14)/4;let h='';
   h+=title(0,9,m?'One pair for “How long do refunds take?”':'“How long do refunds take?”',1);
   [[0,OK,m?'✓ chosen: 5 working days':'✓ 5 working days'],[X,HOT,m?'✗ rejected: Soon, I promise!':'✗ Soon, I promise!']].forEach(([x,c,t])=>{h+=rect(x,24,pw,26,c,.15)+text(x+10,37,t,{b:1,c:INK})});
   h+=text(0,y0,wide?'RLHF: a reward model scores new answers':m?'RLHF: score new answers':'RLHF: new answers',{b:1})+title(X,y0,wide?'DPO: the pair, against a reference':m?'DPO: only the pair':'DPO',2);
   const ys=[1,2,3].map(i=>y0+14+s*(i-.5)),lw=m?84:0,cx=lw+(pw-lw)*.44,u=(pw-lw)*.27;
   [['About 5 days',1.6,OK,'5 days'],['It depends',.1,GREY,'depends'],['Right away!',-1.4,HOT,'right away']].forEach(([t,r,c,t2],i)=>{const y=ys[i],w=Math.abs(r)*u*.82;
    h+=rect(r>0?cx:cx-w,y-9,Math.max(3,w),18,c,.8);if(!m){h+=text(cx+(r>0?-7:7),y,t2,{a:r>0?'end':'start',c:INK})+(w>30?text(r>0?cx+w/2:cx-w/2,y,(r>0?'+':'−')+Math.abs(r),{a:'middle',b:1,c:ON}):text(cx+w+6,y,'+'+r,{b:1,c:INK}));return}h+=text(0,y,t,{c:INK})+text(r>0?cx+Math.max(3,w)+6:cx-w-6,y,(r>0?'+':'−')+Math.abs(r),{a:r>0?'start':'end',b:1,c:c===GREY?INK:c})});
   h+=line(cx,ys[0]-14,cx,ys[2]+14,INK,' stroke-width="1.4"')+text(0,ys[2]+s,wide?'RL lifts high scores, KL keeps π near π<tspan dy="3" font-size="10">ref</tspan>':m?'then RL: high scores likelier':'RL: high = likelier',{b:1});
   const zx=X+pw*.45,q=pw*.45/2.7,ax=v=>zx+v*q;
   h+=line(zx,ys[0]-14,zx,ys[2]+14,INK,' stroke-width="1.4"')+arr(zx,ys[0],ax(2.4),ys[0],OK,' stroke-width="3"')+arr(zx,ys[1],ax(-1.9),ys[1],HOT,' stroke-width="3"');
   h+=text(zx-7,ys[0],m?'chosen +2.4':'+2.4',{a:'end',b:1,c:OK})+text(zx+7,ys[1],m?'rejected −1.9':'−1.9',{b:1,c:HOT});
   h+=rect(ax(-1.9),ys[2]-10,4.3*q,20,k2)+text(ax(.25),ys[2],'m = 4.3',{a:'middle',b:1,c:ON})+title(X,ys[2]+s,wide?'loss at β = 0.1: 0.69 → 0.50':m?'loss 0.69 → 0.50':'0.69 → 0.50',3);
   return size(W,h)}};

 return{rnnfade,prefpair,memory,labels,rag,context,phases,recsys,shifts,towers,fusion,cuts,stale,calls,policy,selective,backtest,pr,rare,kv,explore,velocity,imbalance,grammar,hashing,lora,index,split,joins,suspect,cache,bm25,pack,kappa,paired,shapes,norms,attn,heads,future,nucleus,sft,agent,families,capacity,rescore,stations,overrun,ndcg,loglab,ladder,rollout,evalnoise,downs,peek,checks,logbias,draft,power,registry,release,alarms,ksgap,rescale,reweight,saleday,rerank,gate,fanout,stuckrun,goldset,reliab,verbosity,quant,routing,receipt,waits,factors,cold,feeds,cheaper,reasons,stock,onepipe,tools,absplit,fresh,layers,ragcases,guards,busyprice,degrees,ginisplit,tblock,embed,conv,rope,temp,beamtree,spec,shiftone,hack,fits,shrink,lossline,softtab,lossshare,ranklosses,dots80,bigmiss,boostwalk,threemodels,pipefold,nanloss}})());

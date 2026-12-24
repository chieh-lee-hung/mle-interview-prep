/* c10 helpers (prefix C10) */
const C12R=(P,q)=>{const c=T=>2*P*1e9*T/312e12*1e3,m=P*1e9*q/2.0e12*1e3;return{t:T=>Math.max(c(T),m),r:P*1e9*q/2.0e12*312e12/(2*P*1e9)}};
const C12G=(m,S)=>{const L=[3,9,4,2,7,5,8,3],st=[],en=[],hold=[];
 if(!m){let t=0;for(let i=0;i<8;i+=S){const g=L.slice(i,i+S),mx=Math.max(...g);g.forEach((l,j)=>{st[i+j]=t;en[i+j]=t+l;hold[i+j]=t+mx});t+=mx}}
 else{const fr=Array(S).fill(0);L.forEach((l,i)=>{const s=fr.indexOf(Math.min(...fr));st[i]=fr[s];en[i]=fr[s]+l;hold[i]=en[i];fr[s]=en[i]})}
 return{L,st,en,hold,T:Math.max(...hold)}};
const C12QW={},C12QC={},C12Q=(B,o)=>{const key=B+','+o;if(C12QC[key])return C12QC[key];
 if(!C12QW[o]){const r=rnd(11),W=new Float64Array(8192);for(let i=0;i<8192;i++)W[i]=r()<o?(r()<.5?-20:20)*(1+.2*r()):gauss(r);C12QW[o]=W}
 const W=C12QW[o],N=W.length,q=2**(B-1)-1,G=[],e=[],f=[];for(let k=4;k<=12;k++){const g=2**k;let se=0,no=0;G.push(g);for(let i=0;i<N;i+=g){let mx=0;for(let j=i;j<i+g;j++){const a=W[j]<0?-W[j]:W[j];if(a>mx)mx=a}
  const s=mx/q;if(mx>10)no++;for(let j=i;j<i+g;j++){const d=W[j]-s*Math.round(W[j]/s);se+=d*d}}e.push(100*Math.sqrt(se/N));f.push(100*no/(N/g))}
 return C12QC[key]={g:G,e,f}};
const C12MC={},C12M=(sr,th)=>{const key=sr+','+th;if(C12MC[key])return C12MC[key];const r=rnd(5),N=2000,A=[];
 for(let i=0;i<N;i++){const z=gauss(r),pL=Phi(1.5-.6*z),pS=Phi(.7-1.1*z),esc=th>0&&pS+.1*gauss(r)<th;A.push({s:z+sr*gauss(r),pL,pS,esc})}
 A.sort((a,b)=>a.s-b.s);const c=[],q=[],x=[];for(let k=0;k<=20;k++){const m=Math.round(N*k/20);let cost=0,good=0,ne=0;
  A.forEach((a,i)=>{if(i<m){if(a.esc){cost+=.011;good+=a.pL;ne++}else{cost+=.001;good+=a.pS}}else{cost+=.010;good+=a.pL}});
  c.push(cost/N*1000);q.push(good/N*100);x.push(m?100*ne/m:0)}
 let best=0;q.forEach((v,i)=>{if(v>=q[0]-1)best=i});return C12MC[key]={c,q,x,best}};
const C12H=(n,c,r)=>{const per=(n*((1-c)*3+c*.3)+300*15)/1e6,sec=300/r+n*(1-c)/(10*r),k=R=>Math.max(1,Math.ceil(R*3*sec/(86400*.5))),api=R=>R*per,own=R=>k(R)*16*24;
 return{api,own,k,be:()=>{const E=rng(3,7,801);if(own(1e7)>=api(1e7))return 0;let b=1e3;for(const e of E){const R=10**e;if(own(R)>=api(R))b=10**(e+.005)}return b}}};
const C10Q9=(c,rho)=>{const mu=.5,lam=rho*c*mu,a=lam/mu;let s=0,t=1;for(let k=0;k<c;k++){s+=t;t*=a/(k+1)}const top=t/(1-rho),C=top/(s+top),th=c*mu-lam;
 const P=x=>(1-C)*Math.exp(-mu*x)+C*(Math.abs(th-mu)<1e-9?(1+mu*x)*Math.exp(-mu*x):(th*Math.exp(-mu*x)-mu*Math.exp(-th*x))/(th-mu));
 let lo=0,hi=5000;for(let i=0;i<60;i++){const m=(lo+hi)/2;P(m)>.05?lo=m:hi=m}return lo};
LES[12]={t:'Serving LLMs: cost and latency',
cs:[
{t:'Prefill and decode',
one:`An LLM answers in two phases. Prefill ${K(3)} reads the whole prompt in one pass, so it does a lot of work for every weight it loads. Decode ${K(4)} then makes one token per pass and re-reads all the weights each time, so it waits on memory, not on compute.`,
an:FIG.phases,
num:{h:`Below 156 tokens per pass, an 80 GB A100 waits on memory, not on compute ${K(2)}`,
 f:TX`\frac{compute}{\text{memory bandwidth}} = \frac{312 \text{ TFLOP/s}}{2.0 \text{ TB/s}} ≈ 156 \text{ FLOPs per byte}`,
 w:[['\\text{1 token}','2 FLOPs per 2-byte weight = 1 per byte']],src:['A100 specs','https://www.nvidia.com/en-us/data-center/a100/']},
plot:{alt:'Ideal roofline on one A100 (312 TFLOP/s bf16, 2.0 TB/s): time per forward pass = the larger of the matmul compute 2·P·T ÷ peak and one read of the weights ÷ bandwidth. attention and real efficiency ignored, KV cache only in the last number (131 KB per token); low-bit weights are read small but multiplied in bf16',
 fix:{P:7},in:[{k:'b',l:'Tokens per pass',min:0,max:14,step:1,v:6,f:r=>nf(2**r)},{k:'q',l:'Weights',opts:[[2,'bf16'],[1,'int8'],[.5,'int4']],v:0}],
 x:{min:1,max:16384,log:1,l:'tokens per forward pass: decode batch or prompt chunk (log)',t:[[1,'1'],[10,'10'],[100,'100'],[1000,'1k'],[10000,'10k']]},y:{min:1,max:1e4,log:1,l:'ms per pass',t:[[1,'1 ms'],[100,'100 ms'],[1e4,'10 s']]},
 d:V=>{const f=C12R(V.P,V.q),T=2**V.b,xs=rng(0,14,57).map(e=>2**e),lo=xs.filter(x=>x<=f.r).concat([f.r]),hi=[f.r].concat(xs.filter(x=>x>f.r)),o=[];
  if(V.q!==2){const g=C12R(V.P,2);o.push({k:'line',p:xs.filter(x=>x<g.r).concat([g.r]).map(x=>[x,g.t(x)]),c:'mut',dash:1,l:'bf16'})}
  o.push({k:'line',p:lo.map(x=>[x,f.t(x)]),c:4,l:'memory-bound'},{k:'line',p:hi.map(x=>[x,f.t(x)]),c:3,l:'compute-bound'},{k:'dot',x:T,y:f.t(T),c:T<f.r?4:3});return o},
 out:V=>{const f=C12R(V.P,V.q),g=C12R(V.P,2),T=2**V.b,t=f.t(T),Q={2:'bf16',1:'int8',.5:'int4'}[V.q];return`${nf(T)} token${T>1?'s':''}/pass, ${V.P}B ${Q}: <b>${nf(t,1)} ms</b>, ${T<f.r?'memory-bound':'compute-bound'} → <b>${nf(T/t*1000)}</b> tokens/s`+(T<f.r&&T>1?`, or ≈ <b>${nf(Math.round(T/(t+T*2000*131072/2e12*1000)*10)*100)}</b> once each request also reads its KV cache of 2,000 tokens (23.5)`:'')+` · ridge at ${nf(f.r)} tokens`+(V.q!==2?(g.t(T)/t<1.05?' · same speed as bf16':` · bf16 ${nf(g.t(T)/t,1)}× slower`):'')}},
fx:`The two phases share one GPU, so one long prompt in prefill stalls everyone who is decoding; chunked prefill helps. A whole answer takes TTFT (queue + prefill) + output tokens × time per output token (TPOT), here with no queue 0.09 + 300 × 0.007 ≈ 2.2 s, so a shorter answer saves time and money. In the plot, move up to the ridge: below it, more tokens cost little extra time, until the KV caches are as large as the weights.`,
code:{src:`import torch

d = 1024
W = torch.randn(d, d)        # one weight matrix
w_bytes = d * d * 2          # bf16, read once a pass

def intensity(x):            # FLOPs per weight byte
    h = x @ W                # (tokens, d)
    flops = 2 * h.shape[0] * d * d   # multiply + add
    return flops / w_bytes   # weights only

2|# A100 ridge: FLOP/s ÷ bytes/s ≈ 156 FLOPs per byte
2|print(312e12 / 2.0e12)                  # 156.0
3|# prefill: 2,048 prompt tokens in one pass
3|print(intensity(torch.randn(2048, d)))  # 2048.0
4|# decode: one token per pass, batch 1 then 64
4|print(intensity(torch.randn(1, d)))     # 1.0
4|print(intensity(torch.randn(64, d)))    # 64.0
4|# batch 1, 7B bf16: bandwidth ÷ weight bytes
4|print(2.0e12 / (7e9 * 2))      # ≈ 143 tokens/s max
# decode at batch 64 still < 156: memory-bound`}},

{t:'Continuous batching',
one:`Answers differ in length, so a batch of requests does not finish together. Static batching ${K(2)} makes every slot wait for the longest answer. With continuous batching, the scheduler ${K(3)} lets a finished request leave at once and fills its slot from the queue ${K(1)} at the next decode step.`,
an:SCN.batch,
num:{h:`One square is one token: static ${K(2)} takes 17 steps, continuous ${K(3)} 12`,calc:1},
fx:`Static batching wastes the GPU quietly: short requests finish early, but their slots sit idle until the longest one ends. Continuous batching fixes that, at a small price: a new request first needs its prefill (12.1), which can hold up the others for a moment. Then memory becomes the limit, because every running request keeps its KV cache on the GPU, so the scheduler lets a request in only while there is free KV-cache memory.`,
code:{src:`1|# queue: 8 requests and their answer lengths
1|lens = [3, 9, 4, 2, 7, 5, 8, 3]  # output tokens each
slots = 4
work = sum(lens)                # 41 token-steps

2|# static: a batch waits for its longest request
2|static = sum(max(lens[i:i + slots])
2|             for i in range(0, len(lens), slots))

3|# scheduler: each step, a free slot takes a new one
3|queue, running, steps = list(lens), [], 0
3|while queue or running:
3|    while queue and len(running) < slots:
3|        running.append(queue.pop(0))          # join
3|    running = [r - 1 for r in running
3|               if r > 1]               # leave
3|    steps += 1

print(static, steps)            # 17 12
print(round(work / (static * slots), 2),
      round(work / (steps * slots), 2))   # 0.6 0.85`}},

{t:'Quantization for serving',
one:`Decode spends most of its time reading weights, so smaller weights mean faster decode. Quantization ${K(1)} stores them as int8 or int4 ${K(2)}, with one scale per group of weights. You read fewer bytes per token, and the memory you save goes to the KV cache.`,
an:FIG.quant,
num:{h:`int4 with one scale per 128 weights costs 4.125 bits per weight`,
 f:TX`\under{4}{the weight} + \under{\frac{16}{128}}{its share of an fp16 scale} = 4.125 \text{ bits}`,calc:1},
plot:{alt:'8,192 simulated weights, Normal(0,1) plus rare outliers of ±20 std (illustrative). Each group of g weights gets one fp16 scale = its largest |weight| ÷ (2^(bits−1) − 1). RMS rounding error over all weights',
 fix:{b:4},in:[{k:'g',l:'Group size',min:4,max:12,step:1,v:7,f:r=>nf(2**r)},{k:'o',l:'Outliers of ±20 std',opts:[[0,'none'],[.0005,'0.05%'],[.002,'0.2%']],v:1}],
 x:{min:16,max:4096,log:1,l:'group size g (weights per scale, log)',t:[[16,'16'],[64,'64'],[256,'256'],[1024,'1k'],[4096,'4k']]},y:{min:0,max:100,l:'error % of std',t:[0,50,100]},
 d:V=>{const E=C12Q(V.b,V.o),G=E.g,o=[];if(V.o){const z=C12Q(V.b,0).e;o.push({k:'line',p:G.map((g,i)=>[g,z[i]]),c:'mut',dash:1},{k:'txt',x:24,y:z[1]+6,l:'no outliers',a:'start',c:'mut'})}
  o.push({k:'line',p:G.map((g,i)=>[g,E.e[i]]),c:2,l:'RMS error'},{k:'dot',x:2**V.g,y:E.e[V.g-4],c:2});return o},
 out:V=>{const E=C12Q(V.b,V.o),g=2**V.g,Q={8:'int8',4:'int4',3:'int3'}[V.b];return`${Q}, groups of ${nf(g)}: error <b>${nf(E.e[V.g-4],1)}%</b> of the weight std at <b>${nf(V.b+16/g,3)}</b> bits/weight · <b>${nf(100*(1-(1-V.o)**g),1)}%</b> of groups hold an outlier`}},
fx:`The catch is outliers. A group's scale is set by its largest weight, so one outlier stretches it and int4 rounds most of the other weights in that group to zero. Smaller groups, such as one scale per 128 weights, keep the damage local, and you check the error ${K(3)} on your eval set before shipping. Weight-only int4 speeds up decode, not prefill. In the plot, add outliers and see the error grow with group size.`,
code:{src:`import torch
torch.manual_seed(0)
W = torch.randn(1024, 1024) * 0.02   # normal weights
x = torch.randn(64, 1024)
1|# quantize: one scale per group of weights
1|def quant(W, bits, group):        # scale per group
1|    G = W.reshape(-1, group)
1|    qmax = 2 ** (bits - 1) - 1     # 127 or 7
1|    scale = G.abs().amax(1, keepdim=True) / qmax
1|    q = (G / scale).round().to(torch.int8)
1|    return (q * scale).reshape(W.shape)

3|# error check: output vs the float weights
3|def err(Wq):                # output error vs float
3|    y = x @ W.T
3|    e = (x @ Wq.T - y).norm() / y.norm()
3|    return round(e.item(), 3)

2|# int8 and int4 weights, groups of 1024, then 128
2|print(err(quant(W, 8, 1024)))   # 0.008
2|print(err(quant(W, 4, 1024)))   # 0.142
W[:, 0] *= 30                   # one outlier column
2|print(err(quant(W, 4, 1024)))   # 0.55
2|print(err(quant(W, 4, 128)))    # 0.21`}},

{t:'Model routing and caching',
one:`Not every request needs the large model. Exact repeats can be answered from a response cache, and easy requests can go to a small model that costs a tenth as much. Requests that share a prompt start, such as the system prompt, reuse its KV cache ${K(1)} and skip most of the prefill.`,
an:FIG.routing,
num:{h:`Try the small model first and pay for the large one only when needed`,
 f:TX`cost = \under{s (c_{small} + e c_{large})}{small first} + \under{(1 − s) c_{large}}{straight to large}`,
 w:[['s','share sent to the small model'],['e','share of those escalated']],calc:1},
plot:{alt:'2,000 simulated requests of random difficulty (illustrative): the large model answers 90% well, the small one 68% on average, close to the large one on easy requests. The router sends the share it thinks easiest to the small model; optional escalation when the small model’s confidence is low. Large $0.010, small $0.001 per request',
 in:[{k:'r',l:'Router',opts:[[.3,'sharp'],[.8,'fair'],[1.5,'weak']],v:1},{k:'e',l:'Escalate if confidence <',opts:[[0,'off'],[.6,'0.6'],[.8,'0.8']],v:1}],
 x:{min:0,max:100,l:'share of requests sent to the small model first (%)',t:[0,25,50,75,100]},y:{min:0,max:15,l:'$ / 1k',t:[0,5,10,15]},y2:{min:60,max:95,l:'good %',t:[70,80,90]},
 d:V=>{const R=C12M(V.r,V.e),xs=R.c.map((_,i)=>i*5);return[{k:'line',p:xs.map((x,i)=>[x,R.c[i]]),c:'ac',l:'cost'},{k:'line',p:xs.map((x,i)=>[x,R.q[i]]),c:'mut',ax:2,l:'good answers'},
  {k:'hy',y:R.q[0]-1,ax:2,c:'hot',l:'−1 pt'},{k:'vx',x:R.best*5,c:'mut',l:'most within 1 pt'},{k:'dot',x:R.best*5,y:R.c[R.best],c:'ac'}]},
 out:V=>{const R=C12M(V.r,V.e),i=R.best;return`Up to <b>${i*5}%</b> to the small model stays within 1 pt of all-large quality: <b>$${nf(R.c[i],2)}</b> per 1k (${nf((1-R.c[i]/10)*100)}% saved)`+(V.e?`, ${nf(R.x[i],1)}% of those escalated`:'')}},
fx:`The risk is a router that sends hard requests to the small model. Nothing fails loudly; answer quality just drops. So let the small model escalate to the large one when its confidence is low, and track escalation and quality per route. Cached answers go stale too, so give them a TTL (ch. 6). In the plot, make the router weaker and watch the share you can safely send to the small model shrink.`,
code:{src:`import random
random.seed(0)
B = 16                       # tokens per cache block
system = list(range(1500))   # shared system prompt

def user_msg():              # 50–300 new tokens
    n = random.randint(50, 300)
    return [random.randint(2000, 50_000)
            for _ in range(n)]

1|# prefix cache: KV blocks keyed by a chained hash
1|cache, hit, total = set(), 0, 0
1|for _ in range(1000):
1|    p, h = system + user_msg(), 0
1|    for i in range(0, len(p) - B + 1, B):
1|        h = hash((h, tuple(p[i:i + B])))  # chained
1|        if h in cache: hit += B
1|        else: cache.add(h)
1|    total += len(p)

1|print(round(hit / total, 3))  # 0.889 of prompt tokens
print(len(system) // B * B)    # 1488 in full blocks`}},

{t:'Cost per request',
one:`With an API you pay per token, and input ${K(1)} and output ${K(2)} tokens have different prices, with cached input much cheaper. When you host the model yourself you pay for GPU hours instead, so the cost per token is dollars per hour divided by output tokens per hour ${K(3)}.`,
an:FIG.receipt,
num:{h:`An API bills tokens; your own GPU bills hours`,
 f:[TX`\text{API: } \k1{n_{in} × price_{in} + n_{cached} × price_{cached}} + \k2{n_{out} × price_{out}}`,TX`\text{own GPU: } \k3{\frac{\text{$ per hour}}{\text{average output tokens per hour}}} × (n_{out} + \frac{n_{in}}{10})`],
 w:[['n','tokens in the request: new input, cached input, output'],['10','prefill reads input about 10 times faster (assumed)']],calc:1},
plot:{alt:'Cost per 1,000 requests against requests per day, API vs self-hosted (illustrative: API $3 input, $0.30 cached input, $15 output per 1M tokens, 300 output tokens; a replica = 8 GPUs at $2/h, prefill 10× faster than decode, sized for a 3× peak at half load, at least one replica; engineering time not counted)',
 fix:{r:2000},in:[{k:'n',l:'Prompt',min:200,max:8000,step:100,v:2000,u:' tokens'},{k:'c',l:'Cached',opts:[[0,'0%'],[.5,'50%'],[.75,'75%'],[.9,'90%']],v:2}],
 x:{min:1e4,max:1e7,log:1,l:'requests per day (log scale)',t:[[1e4,'10k'],[1e5,'100k'],[1e6,'1M'],[1e7,'10M']]},y:{min:0,l:'$ per 1,000 requests',f:r=>'$'+nf(r)},
 d:V=>{const F=C12H(V.n,V.c,V.r),A=F.api(1e3),top=A*3.4,xs=rng(4,7,601).map(e=>10**e),own=xs.map(x=>[x,F.own(x)/x*1e3]).filter(q=>q[1]<=top),x0=xs.find(x=>F.own(x)<=F.api(x))||1e7,o=[{k:'line',p:[[1e4,A],[1e7,A]],c:1,w:2.6,l:'API'},{k:'line',p:own,c:3,w:2.6,l:'own GPUs'},...(x0>2.4e4?[{k:'txt',x:1.15e4,y:A*.2,l:'API cheaper',a:'start',c:1}]:[])];
  const b=F.be();if(b)o.push({k:'vx',x:b,c:3,l:'own GPUs cheaper'});return o},
 out:V=>{const F=C12H(V.n,V.c,V.r),b=F.be();return(b?`8 GPUs per replica at $2/h, sized for a 3× peak at half load (2.1): self-hosting is clearly cheaper from ≈ <b>${nf(+b.toPrecision(2))}</b> requests/day`:'The API stays cheaper at 10M requests/day')+` · at 1M/day: <b>$${(F.api(1e6)/1e3).toFixed(2)}</b> vs <b>$${(F.own(1e6)/1e3).toFixed(2)}</b> per 1,000 (${F.k(1e6)} replicas)`}},
fx:`Cost creeps up as prompts get longer and retries add calls. So log tokens per request and per use case, and alert on cost per request. To size GPUs, take requests/s at the peak × tokens per request ÷ tokens/s per replica ÷ 0.5. The $2.22 needs a GPU busy all day; sized for the peak it is busy one sixth of the time, so count about $13. Each jump in the plot is one more replica; engineers are not counted, so the real break-even is higher.`,
code:{src:`p_in, p_cached, p_out = 3.0, 0.30, 15.0  # $ / 1M
n_in, n_out, cached = 2_000, 300, 0.75   # assumed

1|# input tokens: 75% of them at the cached price
1|cost_in = n_in * ((1 - cached) * p_in
1|                  + cached * p_cached) / 1e6
2|# output tokens: all at the output price
2|cost_out = n_out * p_out / 1e6
print(round(1000 * (cost_in + cost_out), 2))  # 6.45

3|# self-hosted: GPU $/hour ÷ output tokens per hour
3|gpu_hour = 8 * 2.0           # 8 GPUs, $2 each
3|for tok_s in (500, 2_000):   # assumed throughputs
3|    print(round(gpu_hour / (tok_s * 3600) * 1e6, 2))
# 8.89 then 2.22 $ per 1M, at full load`}},

{k:1,t:'Case: p95 latency spikes at peak',
one:`Every evening, p95 latency jumps from 12 s to 60 s ${K(2)}. The model is not slower, because time per token stays flat. The extra time is spent waiting in the queue ${K(1)} before a request even reaches the GPU.`,
an:FIG.waits,
num:{h:`One server at 90% load: mean time = 10 × service time`,
 f:TX`\text{mean time} = \frac{\text{service time}}{1 − ρ}`,
 w:[['ρ','load: share of time busy'],['1 − ρ','0.1 at 90% load, so × 10']],src:['M/M/1 queue','https://en.wikipedia.org/wiki/M/M/1_queue']},
plot:{alt:'p95 time in system for an M/M/c queue (Erlang C) with 2 s mean service time, vs load; dashed: one server (M/M/1). Simplification: FIFO, exponential arrivals and service, each server handles one request at a time; a real LLM server batches',
 in:[{k:'c',l:'Servers',min:1,max:16,step:1,v:1},{k:'r',l:'Load',min:.1,max:.94,step:.02,v:.9,f:r=>r.toFixed(2)}],
 x:{min:0,max:1,l:'load (share of capacity in use)',t:[0,.25,.5,.75,1]},y:{min:0,max:130,l:'p95 latency, s',t:[0,60,120]},
 d:V=>{const xs=rng(0,.98,50),o=[{k:'hy',y:15,l:'target 15 s',c:'hot'}];if(V.c>1)o.push({k:'line',p:xs.map(r=>[r,C10Q9(1,r)]).filter(q=>q[1]<=125),c:'mut',dash:1,l:'1 server'});
  o.push({k:'line',p:xs.map(r=>[r,C10Q9(V.c,r)]).filter(q=>q[1]<=125),c:2,l:V.c+(V.c>1?' servers':' server')},{k:'dot',x:V.r,y:Math.min(C10Q9(V.c,V.r),130),c:2});return o},
 out:V=>{const p=C10Q9(V.c,V.r),q=C10Q9(1,V.r);let m=0;for(let r=.01;r<.999;r+=.01)if(C10Q9(V.c,r)<=15)m=r;return`${V.c} server${V.c>1?'s':''} at load ${V.r.toFixed(2)}: p95 <b>${nf(p,1)} s</b>${V.c>1?` (1 server: ${nf(q,1)} s)`:''} → ${ok(p>15?'over the 15 s target':'within target',p<=15)} · max load within target: <b>${nf(m,2)}</b>`}},
fx:`First split the latency into queue wait, prefill and time per output token. Here only the queue wait grows, which points at load, not at the model: going from load 0.8 to 0.9 doubles the total time ${K(1)}. So lower the load per server: add replicas before the evening peak, autoscale on queue length, route easy requests to the small model and cache prefixes. Chunked prefill is for the other case, when time per token jumps (12.1). In the plot, one server meets the 15 s target only below load 0.6; add servers and see how much higher it can go.`,
say:"If p95 spikes only at peak while time per token stays flat, it is the queue: near full load the wait explodes. I'd add replicas before the peak, autoscale on queue length, route easy traffic to a smaller model, and cap the queue so extra requests fail fast.",
code:{src:`import numpy as np
np.random.seed(0)
n, service = 200_000, 2.0      # mean seconds each
rand = np.random.exponential

1|# queue: simulate the wait, one server, FIFO
1|def p95(load):              # one server, FIFO queue
1|    gaps = rand(service / load, n)
1|    work = rand(service, n)
1|    wait = np.zeros(n)
1|    for i in range(1, n):   # wait of the next one
1|        w = wait[i-1] + work[i-1] - gaps[i]
1|        wait[i] = max(0, w)
1|    return np.percentile(wait + work, 95)

2|# p95 latency: simulated vs log(20)·service/(1−load)
2|for load in (0.5, 0.8, 0.9):
2|    f = np.log(20) * service / (1 - load)
2|    print(load, round(p95(load), 1), round(f, 1))
# 0.5 11.8 12.0 · 0.8 30.8 30.0 · 0.9 60.5 59.9`}}]};
TERMS_X.push(
 ['TTFT','Time to first token: from sending the request until the first output token arrives.','c'],
 ['TPOT','Time per output token: the gap between two generated tokens.','c'],
 ['chunked prefills?','Split a long prompt into pieces that run between decode steps, so running requests keep generating.'],
 ['prefill','The first pass over the whole prompt: it fills the KV cache and gives the first token.'],
 ['compute-bound','Limited by how many calculations per second the chip can do.'],
 ['bandwidth-bound','Limited by how fast weights and cache are read from memory, not by the calculations.'],
 ['FLOPs?(?:/s)?','Floating-point operations: one multiply or one add each. FLOP/s counts them per second.','c'],
 ['continuous batching','Requests join and leave the running batch at every decode step, instead of waiting for the whole batch to finish.'],
 ['static batching','A batch starts together and ends together: every slot waits for the longest request.'],
 ['batch slots?','A place in the running batch; one request uses one slot.'],
 ['EOS','End-of-sequence token: the model signals the answer is complete.','c'],
 ['prefix cache','Keeps the KV cache of a shared prompt start, e.g. the system prompt, so the next request skips that part of prefill.'],
 ['response cache','Stores whole answers: an identical request gets the stored answer without calling the model.'],
 ['system prompt','Fixed instructions placed before every user message.'],
 ['router','Decides for each request which model answers it.'],
 ['escalat(?:e|es|ed|ion)','Pass the request on to the large model when the small one is not good enough.'],
 ['fp8','1 byte per number, as a small floating-point value.'],
 ['M/M/1','A queue model: random arrivals, random service times, one server.','c'],
 ['autoscal(?:e|ing)','Add or remove servers automatically from a measured signal.']);

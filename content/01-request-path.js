/* plot helpers for chapter 1; all chapter files share one script scope, so every name starts with its chapter number, e.g. C01_ */
const C01_recall=N=>100*(1-Math.exp(-((N/200)**.7)));
const C01_SIM={},C01_sim=(n,p,h,seed=7)=>{const key=[n,p,h].join();if(C01_SIM[key])return C01_SIM[key];
 /* each shard ≈ 8 ms (lognormal), plus an 80–150 ms pause with chance p; the slowest normal shard is drawn as one order statistic of a sorted pool, so 50 shards stay fast */
 const N=4096,P=C01_SIM.pool||(C01_SIM.pool=(r=>Array.from({length:N},()=>8*Math.exp(.25*gauss(r))).sort((a,b)=>a-b))(rnd(3)));
 const r=rnd(seed),one=()=>P[r()*N|0]+(r()<p?80+70*r():0),lq=Math.log(1-p),gap=()=>Math.floor(Math.log(1-r())/lq),out=[];let hedged=0;
 for(let i=0;i<2000;i++){let m=P[Math.floor(N*r()**(1/n))];if(h&&m>h){hedged++;m=Math.min(m,h+one())}
  for(let j=gap();j<n;j+=1+gap()){let t=P[r()*N|0]+80+70*r();if(h){hedged++;t=Math.min(t,h+one())}if(t>m)m=t}out.push(m)}
 return C01_SIM[key]={a:out,hedged:hedged/(2000*n)}};
/* timeouts: other stages ≈ 95 ms; model ≈ 20 ms, except a share s of slow calls (queueing, GC) with median 150 ms; a timed-out call costs t + 3 ms for the fallback */
const C01_TO={},C01_to=s=>{if(C01_TO[s])return C01_TO[s];const r=rnd(11),b=[],m=[];for(let i=0;i<2000;i++){b.push(110*Math.exp(.12*gauss(r)));m.push(r()<s?150*Math.exp(.7*gauss(r)):20*Math.exp(.45*gauss(r)))}
 const T=rng(10,150,29).map(t=>{let fb=0;const L=b.map((x,i)=>{const o=m[i]>t;if(o)fb++;return x+(o?t+3:m[i])});return[t,fb/20,qtl(L,.99)]});
 return C01_TO[s]={T,none:qtl(b.map((x,i)=>x+m[i]),.99)}};
LES[1]={t:'How one prediction request travels',
cs:[
{t:'The parts of one request',nw:1,
one:`To answer one search, the app calls a ranking service, and the service does little work itself. What does it call for each request, and what runs on a schedule instead?`,
an:SCN.req,
num:{h:'A feature is one number, e.g. orders in 7 days = 42',il:1},
fx:`It helps to sort every part into one of four kinds. A service, like the ranker, runs code for each request and keeps nothing afterwards. A store keeps data for fast reads: the query becomes a vector and the vector index finds restaurants close to it ${K(1)}; the feature store holds their features ${K(2)}. A model sits behind a model server that returns scores ${K(3)}. A job runs offline on a schedule. The calls run one after another and get 130 ms; network, gateway and sorting get 40.`,k:1,
code:{src:`import torch

1|# vector index: one vector per restaurant
1|item_vecs = torch.randn(200_000, 64)   # vector index
2|# feature store: precomputed features
2|features = torch.randn(200_000, 50)    # feature store
3|# model server: returns scores
3|model = torch.nn.Linear(64 + 50, 1).eval() # server

def rank(query_vec, k=50):               # the ranker
1|    # vector index: 500 candidates
1|    cand = (item_vecs @ query_vec).topk(500).indices
2|    # feature store: their features
2|    x = torch.cat([item_vecs[cand] * query_vec,
2|                   features[cand]], 1)
3|    with torch.inference_mode():  # model server
3|        scores = model(x).squeeze(-1)
    return cand[scores.topk(k).indices]

print(rank(torch.randn(64)).shape)  # torch.Size([50])
# real systems: an ANN index, Redis, a model server`}},

{t:'Latency budget',
one:`A request passes several stages in a row, and the user waits for all of them added up. So you set one total, say 200 ms at p99, and give each stage a share. Then you measure each stage, such as the model server ${K(1)}: warm it up ${K(2)}, time many calls ${K(3)} and read p99, not only the median ${K(4)}.`,
an:FIG.budget,
num:{h:'The shares add up: 10 + 10 + 30 + 40 + 60 + 10 + 10 = 170 ms',il:1},
plot:{alt:'Latency distribution with p50, p99 and the budget',in:[{k:'m',l:'Median',min:40,max:160,step:5,v:80,u:' ms'},{k:'s',l:'Tail',opts:[[.2,'short'],[.3,'medium'],[.42,'long']],v:1}],
 x:{min:0,max:400,l:'measured request time (ms)'},y:{hide:1},
 d:v=>{const p99=v.m*Math.exp(2.326*v.s);return[{k:'area',p:rng(1,400,160).map(x=>[x,lnpdf(x,v.m,v.s)]),c:'ac'},{k:'vx',x:v.m,l:'p50',c:4},{k:'vx',x:p99,l:'p99',c:4},{k:'vx',x:200,l:'budget',c:'hot'}]},
 out:v=>{const p99=v.m*Math.exp(2.326*v.s);return`Measured: p50 <b>${nf(v.m)} ms</b> · p99 <b>${nf(p99)} ms</b> → ${ok(p99>200?'over the budget':'within budget',p99<=200)}`}},
fx:`Because the stages run in sequence, one slow stage makes the whole request late. So every stage gets its own timeout, and you keep about 30 ms of headroom. The stages are rarely all slow at once, so the measured p99 usually stays below the sum of the shares. In the plot, make the tail longer and watch p99 cross the budget while the median does not move.`,
code:{src:`import time
import torch

1|# model server: the model we time
1|model = torch.nn.Sequential(
1|    torch.nn.Linear(50, 64), torch.nn.ReLU(),
1|    torch.nn.Linear(64, 1),
1|).eval()
x = torch.randn(500, 50)  # 500 candidates × 50 feats

times = []
with torch.inference_mode():
2|    for _ in range(10):  # warm-up: first calls slow
2|        model(x)
3|    # time 2,000 calls, in ms
3|    for _ in range(2000):
3|        t0 = time.perf_counter()
3|        model(x)
3|        times.append((time.perf_counter()-t0) * 1000)

4|ms = torch.tensor(times)  # p50 and p99
4|print(f"p50 {ms.median():.3f} ms")
4|print(f"p99 {ms.quantile(0.99):.3f} ms")
# on a GPU, synchronize first; repeat under real load`}},

{t:'Two-stage retrieval and ranking',
one:`A good ranking model is too slow to score all 200,000 restaurants on every request. So the work is split in two. A cheap retrieval step ${K(1)} keeps the ones that are open and deliver here, and picks 500 likely candidates. Then the expensive model ranks only those ${K(2)}.`,
an:FIG.funnel,
num:{h:'500 candidates keep 85% of the good ones, in 30 ms',il:1},
plot:{alt:'Retrieval recall and total latency as the candidate count grows; the latency budget is 60 ms',
 in:[{k:'n',l:'Candidates',min:50,max:3000,step:50,v:500},{k:'c',l:'Model',opts:[[.01,'small'],[.04,'medium'],[.15,'large']],v:1}],
 x:{min:0,max:3000,l:'candidates sent to the model'},y:{min:0,max:100,l:'recall %',t:[0,50,100]},y2:{min:0,max:200,l:'ms',t:[0,60,120,200]},
 d:v=>{const L=N=>10+N*v.c,best=Math.min(3000,Math.floor((60-10)/v.c/50)*50);return[
  {k:'line',p:rng(0,3000,61).map(N=>[N,C01_recall(N)]),c:1,l:'recall'},
  {k:'line',p:rng(0,3000,61).map(N=>[N,Math.min(L(N),230)]),c:2,ax:2,l:'latency'},
  {k:'hy',y:60,ax:2,c:'hot',l:'budget 60 ms'},
  {k:'vx',x:best,c:'mut'},{k:'txt',x:best+40,y:14,l:'the most that fits',c:'mut',a:best>2300?'end':'start'},
  {k:'dot',x:v.n,y:C01_recall(v.n),c:1},{k:'dot',x:v.n,y:Math.min(L(v.n),230),ax:2,c:2}]},
 out:v=>{const t=10+v.n*v.c,best=Math.min(3000,Math.floor((60-10)/v.c/50)*50);return `${nf(v.n)} candidates: <b>${nf(C01_recall(v.n))}%</b> of good items reach the ranker, in <b>${nf(t)} ms</b> ${ok(t<=60?'within budget':'over budget',t<=60)}. Best within budget: ${nf(best)} (${nf(C01_recall(best))}%).`}},
fx:`The weak point is the hand-off. A restaurant that retrieval drops never reaches the ranker, however good the ranker is. That is why you measure retrieval on its own, with recall@500: of the restaurants the user would order from, how many made it into the 500? In the plot, raise the candidate count and watch recall climb until latency hits the 60 ms budget.`,
code:{src:`import torch
import torch.nn.functional as F

# one 64-d vector per restaurant, one for the user
items = F.normalize(torch.randn(200_000, 64), dim=-1)
user = F.normalize(torch.randn(64), dim=-1)

1|# retrieval: one dot product per restaurant
1|scores = items @ user  # 200,000 dot products
1|cand = scores.topk(500).indices  # keep 500

2|# ranking: a small model scores only the 500
2|model = torch.nn.Sequential(
2|    torch.nn.Linear(64, 32), torch.nn.ReLU(),
2|    torch.nn.Linear(32, 1),
2|)
2|with torch.inference_mode():
2|    s = model(items[cand] * user).squeeze(-1)
2|top50 = cand[s.argsort(descending=True)[:50]]
# real systems use an ANN index (e.g. HNSW) for step 1`}},

{t:'Online feature store',
one:`Computing features from raw data during a request is too slow, because a feature like orders in the last 7 days scans many events. So a job computes them ahead of time and writes them to a feature store ${K(1)}, and at request time the ranker looks them up ${K(2)} and computes only cheap ones itself, such as distance.`,
an:FIG.store,
num:{h:'500 candidates × 50 features = 25,000 values in one multi-get',il:1},
fx:`The classic failure is train/serve skew: training and serving compute the same feature in slightly different ways, so in production the model sees numbers unlike the ones it learned from. The simplest fix is to log the features exactly as they were served ${K(3)} and train the next model on that log. A new feature has no log yet, so you backfill it with a point-in-time join (4.5).`,
code:{src:`import torch

1|# feature store: restaurant id → 50 features
1|store = {i: torch.randn(50) for i in range(200_000)}
default = torch.zeros(50)          # for missing keys

2|# ranker: 500 keys (a real store: one multi-get)
2|cand = torch.randint(0, 210_000, (500,)).tolist()
2|x = torch.stack([store.get(i, default) for i in cand])

model = torch.nn.Linear(50, 1).eval()
with torch.inference_mode():
    scores = model(x).squeeze(-1)           # (500,)

3|# served log: tomorrow's training data
3|served = {"ids": cand, "features": x}
# a real store is a KV store such as Redis`}},

{t:'Fan-out and tail latency',nw:1,
one:`An index too big for one machine is split into shards, and the ranker asks all of them at once. It has to wait for the slowest one ${K(1)}, so a pause that hits 1% of shard calls hits almost 10% of requests when there are 10 shards ${K(2)}.`,
an:SCN.fan,
num:{h:`Over many requests, 9.6% hit a slow shard ${K(2)}: p99 151 ms, hedged 26 ms`,
 f:TX`P(\text{at least one slow}) = 1 − (1 − p)^{n} = 1 − 0.99^{10} ≈ 9.6%`,
 w:[['p','slow shard calls: 1%'],['n','shards per request: 10']],il:1},
plot:{alt:'Simulated request latency when the ranker waits for the slowest of n shards, with and without hedged requests',
 fix:{p:0.01},in:[{k:'n',l:'Shards',min:1,max:50,v:10},{k:'h',l:'Hedge',opts:[[0,'off'],[15,'after 15 ms'],[30,'after 30 ms']],v:0}],
 x:{min:0,max:180,l:'request latency (ms)'},y:{min:0,l:'% of requests',hide:0},
 d:v=>{const b=C01_sim(v.n,v.p,0),s=v.h?C01_sim(v.n,v.p,v.h):b,r=[];
  if(v.h)r.push({k:'line',p:hist(b.a,0,180,45),c:'mut',dash:1,l:'no hedge'});
  r.push({k:'area',p:hist(s.a,0,180,45),c:1});
  r.push({k:'vx',x:qtl(s.a,.5),c:'mut',l:'p50'},{k:'vx',x:Math.min(qtl(s.a,.99),179),c:'hot',l:'p99'});
  if(!v.h&&v.n>4)r.push({k:'txt',x:118,y:Math.max(...hist(b.a,0,180,45).map(p=>p[1]))*.3,l:`${nf(100*(1-(1-v.p)**v.n),1)}% wait for a pause`,c:1,a:'middle'});return r},
 out:v=>{const b=C01_sim(v.n,v.p,0),s=v.h?C01_sim(v.n,v.p,v.h):b;return `p99 <b>${nf(qtl(s.a,.99))} ms</b>`+(v.h?` (no hedge: ${nf(qtl(b.a,.99))} ms), for ${nf(s.hedged*100,1)}% extra shard calls`:`; ${nf(100*(1-(1-v.p)**v.n),1)}% of requests hit at least one pause`)}},
fx:`Every machine pauses now and then, and the more shards you ask, the more requests meet a pause. So every shard call gets a timeout, after which you answer without that shard. And you hedge: if a shard has not answered after 15 ms, a little more than it normally needs, ask a replica and take whichever answer comes first. Only about 2% of calls are sent twice. In the plot, raise the shard count, then turn on the hedge.`,
code:{src:`import torch

n_req, n_shards, p_slow = 100_000, 10, 0.01

1|# slow shard: per request and shard, slow this time?
1|slow = torch.rand(n_req, n_shards) < p_slow
1|hit = slow.any(dim=1)     # one slow shard is enough
1|print(hit.float().mean())          # about 0.096

2|# share of requests that hit a slow shard
2|print(1 - (1 - p_slow) ** n_shards)  # 0.0956`}},

{t:'Timeouts and fallbacks',
one:`A model server sometimes hangs ${K(1)}, and without a limit the user would hang with it. So the ranker waits at most a fixed time ${K(2)}, 60 ms, its full share of the budget (1.2), and then shows the candidates in the order retrieval returned them ${K(3)}. The user never sees an error.`,
an:FIG.timeout,
num:{h:'90 + 60 timeout + 3 fallback + 20 = 173 ms, still under 200',il:1},
plot:{alt:'Simulated: 2,000 requests; other stages about 110 ms; the model takes about 20 ms, except a share of slow calls (median 150 ms). Left: share that falls back; right: request p99',
 in:[{k:'t',l:'Timeout',min:10,max:150,step:5,v:60,u:' ms'},{k:'s',l:'Slow model calls',opts:[[.002,'0.2%'],[.01,'1%'],[.03,'3%']],v:2}],
 x:{min:10,max:150,l:'model timeout (ms)',t:[30,60,90,120,150]},y:{min:0,max:10,l:'%',t:[0,5,10]},y2:{min:0,max:300,l:'p99 ms',t:[0,100,200,300]},
 d:v=>{const S=C01_to(v.s),q=S.T.find(r=>r[0]>=v.t);return[
  {k:'line',p:S.T.map(r=>[r[0],r[1]]),c:3},{k:'line',p:S.T.map(r=>[r[0],r[2]]),c:2,ax:2},
  {k:'txt',x:42,y:8.6,l:'fallbacks',c:3,a:'start'},{k:'txt',x:108,y:258,ax:2,l:'request p99',c:2,a:'end'},
  {k:'hy',y:1,c:3,l:'alert at 1%'},{k:'hy',y:200,ax:2,c:2,l:'budget 200 ms'},
  {k:'vx',x:v.t,c:'mut'},{k:'dot',x:q[0],y:Math.min(q[1],10),c:3},{k:'dot',x:q[0],y:q[2],ax:2,c:2}]},
 out:v=>{const S=C01_to(v.s),q=S.T.find(r=>r[0]>=v.t),w=S.T.filter(r=>r[1]<=1&&r[2]<=200);
  return`p99 <b>${nf(q[2])} ms</b> (no timeout: ${nf(S.none)}) · <b>${nf(q[1],1)}%</b> fall back, ${ok(q[1]<=1?'below the alert':'above the alert: fix the slow calls',q[1]<=1)}`}},
fx:`Fallbacks are quiet: the page still looks fine, so a sick model can go unnoticed. That is why the code flags every fallback and you alert on the rate, for example above 1%. After many timeouts in a row, stop calling the model for a while and go straight to the fallback (a circuit breaker). In the plot, 3% of calls are slow: the timeout saves p99, and the alert tells you the model needs fixing.`,
code:{src:`import concurrent.futures as cf
import torch

model = torch.nn.Linear(50, 1).eval()
pool = cf.ThreadPoolExecutor(max_workers=4)

def score(x):
    with torch.inference_mode():
        return model(x).squeeze(-1)

def rank(x, cand):
1|    fut = pool.submit(score, x)  # model server call
    try:
2|        s = fut.result(timeout=0.060)   # max 60 ms
2|        # the call keeps running: cancel it there too
        order = s.argsort(descending=True).tolist()
        return [cand[i] for i in order], False
    except cf.TimeoutError:
3|        return cand, True   # fallback: retrieval order

x = torch.randn(500, 50)
result, used_fallback = rank(x, list(range(500)))`}},

{k:1,t:'Case: one slow feature',
one:`A new feature computes a 7-day average rating by querying the orders database on every request. Its stage jumps from 35 to 180 ms, and p99 for the whole request goes from 123 to 268 ms, well over the 200 ms budget.`,
an:FIG.slow,
num:{h:'One stage grew by 145 ms: 123 → 268 ms in total',il:1},
fx:`You see latency jump past the budget right after the release. The trace shows which stage grew: features went from 35 to 180 ms, while the others stayed flat, because the new feature queries the orders database on every request. First stop the damage: roll back the model and its feature config together, because the model expects that feature. Then fix it properly. An hourly job precomputes the average ${K(1)}, and a request only reads the stored numbers ${K(2)}.`,
say:"I'd precompute aggregates like a seven-day average in an hourly batch job, so at request time the ranker only reads ready numbers from the feature store, with its own timeout.",
code:{src:`import torch

# last 7 days of orders (fake): restaurant id, rating
rid = torch.randint(0, 200_000, (10_000_000,))
rating = torch.randint(1, 6, (10_000_000,)).float()

1|# hourly batch job: one average per restaurant
1|ones = torch.ones_like(rating)
1|total = torch.zeros(200_000).index_add_(0, rid, rating)
1|count = torch.zeros(200_000).index_add_(0, rid, ones)
1|avg_7d = torch.where(count > 0, total / count,
1|                     rating.mean())  # no orders yet

2|# feature store: write avg_7d there; a request
2|# then only reads avg_7d[restaurant_id]`}}]};

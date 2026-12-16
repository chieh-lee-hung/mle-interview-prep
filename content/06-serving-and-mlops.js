const C06={
 rt:(a,r)=>100+5*a*r,                                 // real time $/day: 10M users × a% × r req × $0.05/1k + $100 servers
 hit:(l,T)=>l*T/(1+l*T),                              // Poisson requests λ, entry lives T after a miss
 stale:(l,m,T)=>C06.hit(l,T)*(1-(1-Math.exp(-m*T))/(m*T)), // hit age uniform on [0,T]; stale if the input changed since
 pw:(n,p1)=>100*Phi(((p1-.01)*Math.sqrt(n)-1.645*Math.sqrt(.0099))/Math.sqrt(p1*(1-p1))),
 ttl:(l,m)=>{let a=1,b=480;if(C06.stale(l,m,b)<=.05)return b;for(let i=0;i<40;i++){const c=(a+b)/2;C06.stale(l,m,c)<=.05?a=c:b=c}return a},
 cut:(p,m)=>p.filter((q,i)=>q[1]<=m||(p[i-1]||q)[1]<=m||(p[i+1]||q)[1]<=m).map(q=>[q[0],Math.min(q[1],m)]), // drop the part of a line above the plot top
 tm:t=>t<90?nf(t)+' min':nf(t/60,1)+' h',
 n80:p1=>((1.645*Math.sqrt(.0099)+.8416*Math.sqrt(p1*(1-p1)))/(p1-.01))**2,
 runs:(I,d)=>{const R=[0];while(1){const l=R[R.length-1],n=l+I;if(d&&l<40&&n>42){R.push(42);continue}if(n>=120)break;R.push(n)}
  const auc=t=>{const l=Math.max(...R.filter(r=>r<=t));return .8-.001*(t-l)-(t>=40&&l<40?.05:0)};let s=0;for(let t=0;t<120;t++)s+=auc(t);return{R,auc,mean:s/120}}};
LES[6]={t:'Serving and MLOps',
cs:[
{t:'Batch, real time or streaming',
one:`Some scores can be computed before anyone asks; others only exist once the request arrives. A batch job ${K(1)} scores every user each night and writes the result to a key-value store ${K(2)}, so serving is one lookup. Real time scores each request on a model server ${K(3)}, often with streaming features.`,
fig:{c:3,r:3,g:[['Offline · every night',0,0,1,0],['Online · per request',0,1,2,2]],n:[['job',0,0,'Batch job','scores all users','on','fn',1],['kv',1,0,'KV store','user → score','on','db',2],['app',0,1.5,'App','one request','on','user'],['svc',1,1.5,'Service','lookup or score','on','svc'],['ms',2,2,'Model server','real time','on','model',3],['ev',2,0,'Event stream','clicks, orders','','queue'],['fs',2,1,'Feature store','updated in seconds','','db']],
 e:[['job','kv','off'],['app','svc','both'],['svc','kv','both',0,'batch'],['svc','ms','both',0,'real time'],['ev','fs','go',0,'streaming'],['fs','ms','go']]},
num:{h:'10M users × $0.02 per 1k scores = $200 a day for batch, used or not',il:1},
plot:{alt:'Cost per day (log scale) against the share of 10M users active each day. Illustrative: batch scores every user at $0.02 per 1k scores on each refresh; real time pays $0.05 per 1k requests plus $100 a day for always-on servers',
 in:[{k:'f',l:'Batch refresh',opts:[[1,'daily'],[4,'every 6 h'],[24,'hourly']],v:0},{k:'r',l:'Requests per active user',min:1,max:20,step:1,v:3},{k:'a',l:'Active per day',min:1,max:100,step:1,v:20,u:'%'}],
 x:{min:0,max:100,l:'users active per day (%)',t:[0,25,50,75,100]},y:{min:50,max:20000,log:1,l:'$ / day',t:[[100,'100'],[1000,'1k'],[10000,'10k']]},
 d:V=>{const B=200*V.f,be=(B-100)/(5*V.r),R=[{k:'line',p:[[0,B],[100,B]],c:1,l:'batch'},{k:'line',p:rng(0,100,51).map(a=>[a,C06.rt(a,V.r)]),c:3,l:'real time'}];
  if(V.f>1)R.push({k:'line',p:[[0,200],[100,200]],c:'mut',dash:1,l:'daily batch'});if(be<100)R.push({k:'vx',x:be,l:'same cost',c:'mut'});
  return R.concat([{k:'dot',x:V.a,y:B,c:1},{k:'dot',x:V.a,y:C06.rt(V.a,V.r),c:3}])},
 out:V=>{const B=200*V.f,r=C06.rt(V.a,V.r),be=(B-100)/(5*V.r);return`Batch <b>$${nf(B)}</b> (scores up to ${24/V.f} h old) · real time <b>$${nf(r)}</b> (fresh) → ${r<B?'real time':'batch'} is cheaper; ${be<100?`same cost at ${nf(be,1)}% active`:'batch never wins at this refresh'}`}},
fx:`The catch with batch is freshness: a score made last night misses what the user did this morning. When the newest event matters, score in real time. Cost can point the other way: batch pays for every user, active or not, so in the plot real time wins when few are active.`,
code:{src:`import numpy as np
from sklearn.linear_model import LogisticRegression
np.random.seed(1)
X = np.random.randn(1000, 5)        # one row per user
y = (X[:, 0] + X[:, 1] + np.random.randn(1000)) > 0
model = LogisticRegression().fit(X, y)

1|# batch job: score every user each night, store by id
1|kv = dict(enumerate(model.predict_proba(X)[:, 1]))

2|# KV store: serving is one key lookup
2|def serve_batch(user):
2|    return kv.get(user, 0.5)     # unknown: prior

3|# model server: score the request in real time
3|def serve_live(x):
3|    return model.predict_proba(x[None])[0, 1]

X[7, 0] += 2                       # user 7 acts today
print(round(serve_batch(7), 2))    # 0.08 (last night)
print(round(serve_live(X[7]), 2))  # 0.84 (fresh)`}},

{t:'Caching predictions',
one:`Many requests ask for the same score, so computing it every time wastes model calls. A cache ${K(1)} keeps each score for a fixed time, the TTL. The catch is staleness: a longer TTL gives more hits, but more of those hits ${K(2)} return a score whose input has since changed.`,
fig:{c:3,r:2,n:[['svc',0,0,'Service','key = user id','on','svc'],['c',1,0,'Cache','value + time stored','on','db',1],['m',2,0,'Model','on a miss','on','model'],['hit',1,1,'Hit · within TTL','stale if input changed','hot','data',2]],
 e:[['svc','c','both'],['c','m','go',0,'miss'],['c','hit','go']]},
num:{h:'Hit rate = λT/(1+λT); λ: requests per minute for one key, T: the TTL',calc:1},
plot:{alt:'One key: requests arrive at random (rate λ), its input changes at random (rate μ); a miss stores the result for the TTL. Left: hit rate; right: share of all requests answered with a stale score, against a 5% budget (illustrative)',
 in:[{k:'T',l:'TTL',min:1,max:480,step:1,v:30,u:' min'},{k:'l',l:'Requests per key',opts:[[1/60,'1 / h'],[.1,'6 / h'],[1,'1 / min']],v:1},{k:'m',l:'Input changes',opts:[[1/30,'every 30 min'],[1/120,'every 2 h'],[1/1440,'daily']],v:1}],
 x:{min:1,max:480,log:1,l:'TTL (minutes, log scale)',t:[1,5,15,60,240,480]},y:{min:0,max:100,l:'hit %',t:[0,50,100]},y2:{min:0,max:20,l:'stale %',t:[0,10,20]},
 d:V=>{const X=rng(0,Math.log(480),80).map(Math.exp),b=C06.ttl(V.l,V.m);return[{k:'line',p:X.map(T=>[T,100*C06.hit(V.l,T)]),c:1,l:'hit rate'},{k:'line',p:C06.cut(X.map(T=>[T,100*C06.stale(V.l,V.m,T)]),20),c:2,ax:2,l:'stale'},
  {k:'hy',y:5,ax:2,c:'hot',l:'stale budget 5%'},{k:'vx',x:b,c:'mut',l:'max TTL'},{k:'dot',x:V.T,y:100*C06.hit(V.l,V.T),c:1},{k:'dot',x:V.T,y:Math.min(21,100*C06.stale(V.l,V.m,V.T)),ax:2,c:2}]},
 out:V=>{const h=C06.hit(V.l,V.T),s=C06.stale(V.l,V.m,V.T),b=C06.ttl(V.l,V.m);return`TTL ${V.T} min: hit rate <b>${nf(h*100)}%</b>, stale <b>${nf(s*100,1)}%</b> ${ok(s<=.05?'within budget':'over budget',s<=.05)} · longest TTL within 5%: <b>${nf(b)} min</b> (hit rate ${nf(100*C06.hit(V.l,b))}%)`}},
fx:`A long TTL looks good on the hit-rate chart until a user's data changes and the cache keeps serving the old score. So set the TTL from how fast the inputs change, not from the hit rate you want, and delete the key whenever you know an input changed. In the plot, make the inputs change more often and watch the longest TTL that stays within the 5% stale budget shrink.`,
code:{src:`import numpy as np
from sklearn.linear_model import LogisticRegression
np.random.seed(0)
X = np.random.randn(500, 4)
model = LogisticRegression().fit(X, X[:, 0] > 0)
f = lambda x: model.predict_proba(x)[0, 1]

1|# cache: value + time stored, reused within the TTL
1|cache, ttl, hits = {}, 30, 0      # TTL in minutes
1|def cached(key, x, now):
1|    global hits
1|    t, v = cache.get(key, (-1e9, None))
1|    if now - t < ttl:
1|        hits += 1; return v       # hit: no model call
1|    cache[key] = (now, f(x)); return cache[key][1]

reqs = np.cumsum(np.random.exponential(10, 5000))
change = np.cumsum(np.random.exponential(120, 500))
stale = 0
for now in reqs:                 # one user, one key
    x = X[[np.searchsorted(change, now)]]
2|    stale += cached("u42", x, now) != f(x) # stale hit
print(hits / 5000, stale / 5000)  # 0.7548 0.0878
# formula: 0.75 and 0.75 × 0.115 = 0.086`}},

{t:'Pipeline, registry and versions',
one:`Rebuilding or rolling back a model is only possible if you know exactly what built it. So a pipeline validates the data ${K(1)}, trains with pinned code and settings ${K(2)}, and stores each version in a registry ${K(3)} with the model file, the data hash and the environment.`,
fig:{c:3,r:2,g:[['Pipeline · run by CI/CD',0,0,2,0]],n:[['val',0,0,'Validate data','schema, ranges','on','fn',1],['tr',1,0,'Train','pinned settings','on','fn',2],['ev',2,0,'Evaluate','beat the live model','on','fn'],['reg',2,1,'Registry','v13 + metadata','on','db',3],['dep',1,1,'Deploy','shadow, canary','on','svc'],['live',0,1,'Live v13','v12 kept for rollback','on','model']],
 e:[['val','tr','off'],['tr','ev','off'],['ev','reg','off',0,'if better'],['reg','dep','off'],['dep','live','off']]},
num:{h:'One version = data hash + code commit + settings + environment (library versions)',calc:1},
fx:`The usual failure is a live model nobody can rebuild. The notebook changed, the data was overwritten and a library was upgraded, so the old numbers cannot be reproduced. That is why you register the data hash, code commit, settings and library versions with every version, and deploy only from the registry. Also test that every input the model uses is served online with the same definition as in training.`,
code:{src:`import hashlib, json, pathlib, tempfile
import joblib, sklearn
import numpy as np
from sklearn.linear_model import LogisticRegression
np.random.seed(0)
X = np.random.randn(500, 4)
y = (X[:, 0] > 0).astype(int)
1|# validate data: hash the exact rows used to train
1|data_id = hashlib.sha256(X.tobytes()).hexdigest()[:8]
2|# train: pinned settings and code commit
2|cfg = {"C": 1.0, "commit": "4f2a9c1", "seed": 0}
2|model = LogisticRegression(C=cfg["C"]).fit(X, y)
3|# registry: model file + metadata under churn/v13
3|reg = pathlib.Path(tempfile.mkdtemp()) / "churn/v13"
3|reg.mkdir(parents=True)
3|joblib.dump(model, reg / "model.joblib")
3|meta = {**cfg, "data": data_id,
3|        "sklearn": sklearn.__version__}
3|(reg / "meta.json").write_text(json.dumps(meta))
3|# registry: load v13 + metadata back
3|back = joblib.load(reg / "model.joblib")
3|info = json.loads((reg / "meta.json").read_text())
print((back.predict(X) == model.predict(X)).all())
print(info["data"] == data_id)   # True True`}},

{t:'Shadow, canary, rollback',
one:`Offline tests cannot show how a new model behaves on live traffic. So you release it in steps: a shadow copy sees real requests but its answers are never shown, then a canary ${K(2)} serves a small share of users. If a guardrail ${K(1)} breaks, you roll back.`,
fig:{c:3,r:3,n:[['rt',0,1,'Router','splits traffic','on','svc'],['old',1,0,'Stable v12','95% of traffic','on','model'],['can',1,1,'Canary v13','5% of traffic','on','model',2],['sh',1,2,'Shadow v14','copy, not shown','','model'],['g',2,1,'Guardrails','errors, p99 → roll back','on','metric',1],['lg',2,2,'Log','agreement, latency','','data']],
 e:[['rt','old','both'],['rt','can','both'],['rt','sh','go',0,'copy'],['old','g','go'],['can','g','go'],['g','rt','back',-70],['sh','lg','go']]},
num:{h:'To catch errors rising 1.0% → 1.5% 80% of the time: ≈ 2,800 canary requests',il:1},
plot:{alt:'Chance that a one-sided test at α = 5% flags a rise in error rate from 1.0% to the new rate, against canary minutes (log scale). Colour: the chosen share; grey: the other shares. Stable rate treated as known; illustrative traffic',
 in:[{k:'s',l:'Canary share',opts:[[.01,'1%'],[.05,'5%'],[.1,'10%'],[.25,'25%']],v:1},{k:'p',l:'v13 error rate',opts:[[.012,'1.2%'],[.015,'1.5%'],[.02,'2%']],v:1},{k:'q',l:'Traffic',min:100,max:5000,step:100,v:1000,u:' req/min'}],
 x:{min:1,max:1440,log:1,l:'minutes of canary (log scale)',t:[[1,'1 min'],[10,'10'],[60,'1 h'],[360,'6 h'],[1440,'1 day']]},y:{min:0,max:100,l:'% detected',t:[0,50,100]},
 d:V=>{const X=rng(0,Math.log(1440),90).map(Math.exp),P=s=>X.map(m=>[m,C06.pw(V.q*s*m,V.p)]),t=C06.n80(V.p)/(V.q*V.s);
  return[...[.01,.05,.1,.25].filter(s=>s!==V.s).map(s=>({k:'line',p:P(s),c:'mut',w:1.4})),{k:'line',p:P(V.s),c:1,l:nf(V.s*100)+'% canary'},{k:'hy',y:80,l:'80%',c:'mut'},...(t<=1440?[{k:'vx',x:t,c:2,l:C06.tm(t)}]:[])]},
 out:V=>{const n=C06.n80(V.p),t=n/(V.q*V.s);return`80% chance to catch 1.0% → ${(V.p*100).toFixed(1)}% after <b>${nf(n)}</b> v13 requests: <b>${t<=1440?C06.tm(t):'over a day'}</b> here. The count is the same at any share; a bigger share only gets there sooner`}},
fx:`A canary only protects you if it sees enough traffic. At 1,000 requests a minute, a 1% canary that runs for 10 minutes sees 100 requests, and a rise from 1% to 1.5% errors passes unnoticed. So size it for the smallest regression you must catch, and also compare the score distribution and null rate with v12. In the plot, change the canary share and see that only the time moves, not the request count.`,
code:{src:`import numpy as np
np.random.seed(0)
p_old, z_crit = 0.010, 1.645       # one-sided, 5%

1|# guardrails: is the canary error rate too high?
1|def breached(errors, n):          # canary vs stable
1|    se = np.sqrt(p_old * (1 - p_old) / n)
1|    return (errors / n - p_old) / se > z_crit

2|# canary v13: how often a real rise is caught
2|def caught(p_new, n, runs=20_000):  # share flagged
2|    errors = np.random.binomial(n, p_new, runs)
2|    return breached(errors, n).mean()

print(caught(0.015, 2800))   # 0.803 real regression
print(caught(0.015, 100))    # 0.1925 too few requests
print(caught(0.010, 2800))   # 0.05905 false alarm ≈ α`}},

{t:'When to retrain',
one:`A model gets worse as the world it learned from moves on. A schedule ${K(1)} retrains it every 30 days, which handles slow decay but can leave a sudden shift live for weeks. So you also retrain when a drift alarm ${K(2)} stays on for 3 days, and the new model must still pass evaluation.`,
fig:{c:3,r:2,n:[['cal',0,0,'Schedule','every 30 days','on','fn',1],['dr',0,1,'Drift alarm','score PSI > 0.2','on','metric',2],['tg',1,0.5,'Trigger','either one','on','fn'],['pl',2,0,'Pipeline','train → evaluate','on','fn'],['lab',2,1,'Fresh labels','needed to retrain','','data']],
 e:[['cal','tg','off'],['dr','tg','go'],['tg','pl','off'],['lab','pl','off']]},
num:{h:'AUC falls 0.001 a day; a shift on day 40 costs 0.05 more until the next retrain',il:1},
plot:{alt:'Illustrative AUC over 120 days: 0.80 right after a training, −0.001 per day since, and −0.05 after a shift on day 40 until the next training. The schedule counts from the last training; the drift trigger fires on day 42, after 3 days above the threshold, and assumes the labels it needs arrive at once',
 in:[{k:'I',l:'Schedule',min:7,max:90,step:1,v:30,u:' days'},{k:'d',l:'Drift trigger',opts:[[0,'off'],[1,'on']],v:0}],
 x:{min:0,max:120,l:'day',t:[0,30,60,90,120]},y:{min:.66,max:.82,l:'AUC',t:[.7,.75,.8],f:v=>nf(v,2)},
 d:V=>{const T=rng(0,119.9,600),a=C06.runs(V.I,V.d),R=[{k:'line',p:T.map(t=>[t,a.auc(t)]),c:V.d?2:1,l:V.d?'with drift trigger':'schedule'}];
  if(V.d){const b=C06.runs(V.I,0);R.unshift({k:'line',p:T.map(t=>[t,b.auc(t)]),c:'mut',dash:1,w:1.6,l:'schedule only'})}
  return R.concat({k:'vx',x:40,l:'shift',c:'hot'})},
 out:V=>{const a=C06.runs(V.I,V.d),b=C06.runs(V.I,0);return`<b>${a.R.length}</b> trainings in 120 days · mean AUC <b>${nf(a.mean,3)}</b>`+(V.d?` (schedule only: ${b.R.length} trainings, ${nf(b.mean,3)})`:'')}},
fx:`A drift trigger only helps if you can act on it. Retraining needs fresh labels from after the shift, and a noisy alarm can fire again and again. So require the alarm for several days, keep a minimum gap between runs, and retrain only once labels exist. In the plot, turn the drift trigger on: one extra training recovers most of the loss after day 40, while a shorter schedule needs many more.`,
code:{src:`import numpy as np
np.random.seed(0)
level = (np.arange(120) >= 40) * 1.0   # shift: day 40
hot = 0                                # days in a row

def trigger(day, last):
    global hot
1|    if day - last >= 30:      # schedule: 30 days
1|        return "schedule"
2|    # drift alarm: score PSI > 0.2 for 3 days
2|    psi = abs(np.random.normal(.05, .02))  # simulated
2|    psi += 0.3 * abs(level[day] - level[last])
2|    hot = hot + 1 if psi > 0.2 else 0
2|    if hot == 3:             # 3 days: not noise
2|        return "drift"

last, runs = 0, []
for day in range(1, 120):
    why = trigger(day, last)
    if why:
        runs.append((day, why)); last = day
print(runs)
# [(30, 'schedule'), (42, 'drift'), (72, 'schedule'),
#  (102, 'schedule')]`}},

{k:1,t:'Case: good offline, bad in the canary',
one:'v13 beat v12 in offline evaluation and passed into the registry. In the canary, one new feature is missing online and gets filled with a default value. Nothing errors, but the flag rate climbs from 1% to 3%.',
fig:{c:3,r:2,n:[['reg',0,0,'Registry','v13 passed eval','on','db'],['can',1,0,'Canary v13','5% of traffic','hot','model'],['fs',1,1,'Feature store','new feature missing','hot','db'],['g',2,0,'Guardrails','flag rate, null rate','hot','metric',1],['old',2,1,'Stable v12','100% again','on','model',3]],
 e:[['reg','can','off'],['fs','can','slow',0,'default value'],['can','g','slow'],['g','old','back',0,'roll back']]},
num:{h:`60 checks an hour at z > 1.645 give 26% false alarms ${K(2)}, so alarm at z > 3 ${K(1)} (peeking, 5.2)`,il:1},
fx:`What you see first is the null-rate guardrail: the new feature is missing on 100% of canary requests, so it trips in minute 1 and all traffic goes back to v12 ${K(3)}. For subtler breaks the backstop is a flag-rate test ${K(1)}. It runs every minute, so it needs a strict bar, z > 3; at z > 1.645 a quarter of clean hours would raise a false alarm ${K(2)}. Even so it catches this break by minute 4 to 12, median 5. Then you fix the cause: serve the feature online, backfill it, shadow again, and test that every input is served.`,
say:'The feature existed offline but was filled with a default online, so the scores shifted without a single error. My null-rate check caught it at once, and a strict per-minute flag-rate test is the backstop.',
code:{src:`import numpy as np
np.random.seed(0)
per_min, p0, runs = 50, 0.010, 20_000
n = per_min * np.arange(1, 61)     # after each minute
se = np.sqrt(p0 * (1 - p0) / n)

1|# guardrails: first minute the flag-rate test fires
1|def first_alarm(p, z_crit):       # minute; 0 = none
1|    k = np.random.binomial(per_min, p, (runs, 60))
1|    z = (k.cumsum(1) / n - p0) / se
1|    alarm = (z > z_crit) & (n >= 200)
1|    hit = alarm.any(1)
1|    return np.where(hit, alarm.argmax(1) + 1, 0)

2|# false alarms per hour when v13 = v12
2|for zc in (1.645, 3.0):
2|    print(zc, (first_alarm(p0, zc) > 0).mean())
# 1.645 0.2559 · 3.0 0.0284: false alarms per hour
3|# flag rate 3%: minute we roll back to stable v12
3|m = first_alarm(0.030, 3.0)
3|print((m > 0).mean(), np.percentile(m, [10, 50, 90]))
# 1.0 [ 4.  5. 12.]: all caught; minute of rollback`}}]};
TERMS_X.push(
 ['(?<!in a )batch (?:job|inference|scor(?:e|es|ing))','Predictions computed ahead of time for every known key, e.g. nightly, and stored for lookup.'],
 ['streaming(?: features)?','Features or scores updated from an event stream within seconds of each event.'],
 ['event stream','An ordered log of events, e.g. clicks and orders, that jobs read as they arrive.'],
 ['KV store|key-value store','A store that returns the value for a key, e.g. user id → score, in about a millisecond.'],
 ['TTL','Time to live: how long a cached value is used before it is computed again.','c'],
 ['hit rate','The share of requests answered from the cache.'],
 ['invalidat(?:e|ion)','Delete a cache entry on purpose because its input changed.'],
 ['roll(?:s|ed)? (?:it )?back|rollback','Send all traffic back to the previous model version.'],
 ['model registry','A store of model versions, each with its files, metrics and the data, code and settings that built it.'],
 ['CI/CD','Continuous integration and delivery: every change is tested and released by an automated pipeline.','c'],
 ['data hash','A short fingerprint of the training data; any change to the data changes it.'],
 ['joblib','A Python library that saves and loads objects such as scikit-learn models to a file.'],
 ['Airflow','Apache Airflow: schedules and runs pipelines of steps as a graph.','c'],
 ['Kubeflow','A toolkit for running ML pipelines and training jobs on Kubernetes.','c'],
 ['MLflow','An open-source tool that tracks experiments and keeps a model registry.','c'],
 ['flag rate','The share of requests the model scores above its decision threshold, e.g. flagged as fraud.'],
 ['null rate','The share of requests where a feature is missing.'],
 ['one-sided test','A test that only looks for a change in one direction, e.g. errors going up.'],
 ['backfill','Compute a new feature for past dates too, so stored history has it.']);

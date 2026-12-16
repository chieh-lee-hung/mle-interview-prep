const C13={run:[[.119,.136,.133,.134,.136,.136,.137,.135,.135,.133,.133,.133,.132,.133,.132,.132,.131,.132,.131,.131],[.162,.18,.187,.185,.184,.182,.183,.184,.182,.18,.18,.181,.18,.179,.179,.179,.179,.179,.179,.179],[.132,.151,.15,.154,.16,.165,.168,.167,.167,.17,.171,.172,.171,.172,.172,.172,.172,.173,.174,.174]]};
/* C11S: cold-start simulation (ridge pulled to a start vector), memoised by α and σ */
const C13SC={},C13S=(al,sg)=>{const key=al+','+sg;if(C13SC[key])return C13SC[key];const r=rnd(3),d=8,ns=[0,1,2,5,10,20,50,100],R=100,id=Array(8).fill(0),ct=Array(8).fill(0);
 const A=new Float64Array(d*d),M=new Float64Array(d*(d+1)),x=new Float64Array(d),u=new Float64Array(d),vc=new Float64Array(d),v=new Float64Array(d),v0=new Float64Array(d),bu=new Float64Array(d);
 const fit=(st,acc,j)=>{for(let i=0;i<d;i++){for(let k=0;k<d;k++)M[i*(d+1)+k]=A[i*d+k];M[i*(d+1)+d]=bu[i]+al*st[i]}
  for(let i=0;i<d;i++)for(let k=i+1;k<d;k++){const f=M[k*(d+1)+i]/M[i*(d+1)+i];for(let c=i;c<=d;c++)M[k*(d+1)+c]-=f*M[i*(d+1)+c]}
  for(let i=d-1;i>=0;i--){let t=M[i*(d+1)+d];for(let c=i+1;c<d;c++)t-=M[i*(d+1)+c]*x[c];x[i]=t/M[i*(d+1)+i]}
  let ab=0,aa=0,bb=0;for(let i=0;i<d;i++){ab+=x[i]*v[i];aa+=x[i]*x[i];bb+=v[i]*v[i]}acc[j]+=(aa?ab/Math.sqrt(aa*bb):0)/R};
 for(let t=0;t<R;t++){for(let i=0;i<d;i++){vc[i]=.7*gauss(r);v[i]=vc[i]+.7*gauss(r);v0[i]=.1*gauss(r);bu[i]=0}A.fill(0);for(let i=0;i<d;i++)A[i*d+i]=al;
  let m=0;ns.forEach((n,j)=>{for(;m<n;m++){let y=0;for(let i=0;i<d;i++){u[i]=gauss(r);y+=u[i]*v[i]}y+=sg*gauss(r);for(let i=0;i<d;i++){bu[i]+=u[i]*y;for(let k=0;k<d;k++)A[i*d+k]+=u[i]*u[k]}}
   fit(v0,id,j);fit(vc,ct,j)})}
 return C13SC[key]={id,ct}};
LES[13]={t:'Recommendation systems',
cs:[
{t:'The recommender funnel',
one:`A catalogue of millions of items is too large to rank on every request. So you first fetch about 1,000 candidates from several sources, such as a two-tower model, co-visits and trending items. One multi-task model ${K(1)} then predicts click, watch time and purchase, and a weighted sum ${K(3)} sets the order.`,
fig:{c:3,r:3,n:[['tt',0,0,'Two-tower','close to the user','on','model'],['cv',0,1,'Co-visits','seen together','on','db'],['pop',0,2,'Trending','popular this hour','on','db'],['rk',1,1,'Ranking model','scores ~1,000 items','on','model',1],['rr',2,1,'Re-rank','diversity · rules','on','svc'],['log',2,2,'Feedback log','clicks, watch time','on','data']],
 e:[['tt','rk','go'],['cv','rk','go'],['pop','rk','go'],['rk','rr','go',0,'top 100'],['rr','log','go',0,'impressions logged'],['log','rk','off',0,'train']]},
num:{h:`score = p(click) + 0.5·E[watch min per impression] ${K(2)} + 20·p(buy) ${K(3)}`,il:1},
plot:{alt:'Weighted score of 4 candidates as the weights on expected watch minutes and on p(buy) change; head outputs as in the code (illustrative)',in:[{k:'w',l:'Watch weight',min:0,max:1,step:.1,v:.5,f:r=>r.toFixed(1)},{k:'bw',l:'Buy weight',min:0,max:40,step:5,v:20}],
 x:{min:.4,max:4.6,l:'candidate',t:[[1,'clickbait'],[2,'tutorial'],[3,'product'],[4,'series']]},y:{min:0,max:1.4,l:'score',t:[0,.5,1],f:v=>nf(v,1)},
 d:v=>{const pc=[.30,.12,.10,.15],wt=[.15,.96,.10,.75],pb=[0,.002,.02,0],s=pc.map((p,i)=>p+v.w*wt[i]+v.bw*pb[i]),m=Math.max(...s);
  return s.map((y,i)=>({k:'bar',x:i+1,w:.6,y,y0:0,c:y===m?'ac':3,l:nf(y,2)}))},
 out:v=>{const n=['clickbait','tutorial','product','series'],pc=[.30,.12,.10,.15],wt=[.15,.96,.10,.75],pb=[0,.002,.02,0],s=pc.map((p,i)=>p+v.w*wt[i]+v.bw*pb[i]);
  return`Order: <b>${s.map((y,i)=>[y,i]).sort((a,b)=>b[0]-a[0]).map(a=>n[a[1]]).join(' › ')}</b>`}},
fx:`Rank on clicks alone and clickbait wins, because a catchy title earns clicks without anyone watching or buying. That is why the ranker predicts several outcomes ${K(2)} and you weight them by what each is worth to the business. The weights are a product decision, so tune them in an A/B test. In the plot, raise the buy weight and watch the product overtake the tutorial. Two stages are in 1.3, two-tower in ch. 8.`,
code:{src:`import torch
import torch.nn as nn
torch.manual_seed(0)
1|# ranking model: shared body, one head per outcome
1|body = nn.Sequential(nn.Linear(16, 32), nn.ReLU())
1|out = nn.Linear(32, 3)       # click, watch, buy
x = torch.randn(4, 16)        # 4 candidates
print(out(body(x)).shape)     # torch.Size([4, 3])
# BCE on click, buy; MSE on watch. Shown but not
# clicked = negative; never shown is not a 'no'

2|# say the trained model predicts, per candidate:
2|p_click = torch.tensor([.30, .12, .10, .15])
2|watch = torch.tensor([.15, .96, .10, .75])
2|# = p(click) · E[minutes | click], per impression
2|p_buy = torch.tensor([.000, .002, .020, .000])
3|# weighted score: one number per candidate
3|w_click, w_watch, w_buy = 1.0, 0.5, 20.0
3|score = (w_click * p_click + w_watch * watch
3|         + w_buy * p_buy)
names = ["clickbait", "tutorial", "product", "series"]
order = score.argsort(descending=True)
print([names[i] for i in order])
# ['tutorial', 'product', 'series', 'clickbait']`}},

{t:'Matrix factorization',
one:`Most user–item pairs were never shown, so the interaction matrix is mostly empty. Matrix factorization learns a vector per user and per item ${K(1)} so that σ(u·v) ${K(2)} fits the cells you did log. The same dot product then fills in every cell you did not.`,
fig:{c:3,r:2,n:[['R',0,.5,'Interactions','users × items, sparse','on','data'],['U',1,0,'User vectors','6 × 2','on','db',1],['V',1,1,'Item vectors','5 × 2','on','db',1],['s',2,0,'Score','σ(u · v)','on','fn',2],['new',2,1,'New item','one row of V','hot','data',3]],
 e:[['R','U','off',0,'fit'],['R','V','off',0,'fit'],['U','s','go',0,'u'],['V','s','go',0,'v'],['V','new','cut',0,'0 logged']]},
num:{h:`Loss = BCE(logged) + α(‖U‖² + ‖V‖²). No data: v → 0, p = σ(0) = 0.50 ${K(3)}`,calc:1},
plot:{alt:'The 6 × 5 toy matrix from the code: logged clicks (1), shown but not clicked (0), never shown (?), and the scores the model predicts after training',in:[{k:'m',l:'Show',opts:[['log','logged'],['pred','predicted']],v:0}],
 x:{min:-.5,max:4.5,l:'item',t:[0,1,2,3,[4,'4 new']]},y:{min:-.5,max:5.5,l:'user',t:[[5,'0'],[4,'1'],[3,'2'],[2,'3'],[1,'4'],[0,'5']]},
 d:v=>{const N=null,R=[[1,1,0,N,N],[1,N,0,0,N],[N,1,N,0,N],[0,N,1,1,N],[0,0,N,1,N],[N,0,1,N,N]],
  P=[[.86,.86,.14,.14,.5],[.86,.86,.14,.14,.5],[.82,.83,.17,.17,.5],[.14,.14,.86,.86,.5],[.14,.14,.86,.86,.5],[.18,.17,.83,.83,.5]],o=[];
  R.forEach((row,u)=>row.forEach((r,i)=>{if(v.m==='log')o.push(r===N?{k:'cell',x:i,y:5-u,w:1,h:1,v:.05,c:'mut',l:'?'}:{k:'cell',x:i,y:5-u,w:1,h:1,v:r?.9:.1,c:1,l:String(r)});
   else o.push({k:'cell',x:i,y:5-u,w:1,h:1,v:i===4?.5:P[u][i],c:i===4?'hot':r===N?2:1,l:nf(P[u][i],2)})}));return o},
 out:v=>v.m==='log'?'<b>16</b> of 30 cells logged; item 4 has none':'User 2 never saw item 2: <b>0.17</b>. New item 4: <b>0.50</b> = σ(0) for all; here also the base rate, 8 of 16'},
fx:`The weak spot is the new item ${K(3)}. It has no logged cells, so the only force on its vector is the L2 penalty (16.4), which pulls it to zero. Every user then gets the same score for it, σ(0) = 0.5, so the model cannot tell who would like it. The fix is to start its vector from content features (next page); hashed IDs are in ch. 22. In the plot, switch to predicted and look at the last column.`,
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)
n = float("nan")                   # never shown
R = torch.tensor([[1, 1, 0, n, n],  # users 0–2: 0–1
                  [1, n, 0, 0, n],
                  [n, 1, n, 0, n],
                  [0, n, 1, 1, n],  # users 3–5: 2–3
                  [0, 0, n, 1, n],
                  [n, 0, 1, n, n]]) # item 4: new
seen = ~R.isnan()
1|# user vectors and item vectors, 2 numbers each
1|U = (0.1 * torch.randn(6, 2)).requires_grad_()
1|V = (0.1 * torch.randn(5, 2)).requires_grad_()
# weight_decay = L2 on every row, even item 4's
opt = torch.optim.SGD([U, V], lr=1, weight_decay=.03)
for step in range(2000):
2|    logits = U @ V.T               # score: every pair
2|    loss = F.binary_cross_entropy_with_logits(
2|        logits[seen], R[seen])     # logged cells only
    opt.zero_grad(); loss.backward(); opt.step()
3|P = torch.sigmoid(U @ V.T).detach()  # new item: σ(0)
3|print(P[:, 4].round(decimals=2))  # all 0.5: new item
print(round(P[2, 2].item(), 2))    # 0.17: filled in`}},

{t:'Cold start',
one:`A new user has no history and a new item has no learned vector, so the model has nothing to go on. You start from what you do know, such as context for users and a content model ${K(1)} for items. As interactions arrive ${K(2)}, the learned vector takes over ${K(3)}.`,
fig:{c:3,r:2,n:[['nu',0,0,'New user','no history','on','user'],['ctx',1,0,'Context','country · device','on','data'],['sp',2,0,'Segment top','popular for context','on','db'],['ni',0,1,'New item','0 interactions','hot','data'],['ct',1,1,'Content model','text, image → vector','on','model',1],['ex',2,1,'Explore slots','first impressions','on','svc',2]],
 e:[['nu','ctx','go'],['ctx','sp','go'],['ni','ct','off'],['ct','ex','go',0,'start vector']]},
num:{h:`Content start: correlation 0.68 at 0 interactions; ID only needs ~8 to match it ${K(3)}`,il:1},
plot:{alt:'Simulated as in the code (8-dim vectors, user vectors known, content explains half the item vector, variance 0.49 each; 100 new items per point): how well the learned item vector matches the true one (cosine ≈ correlation of scores over users) vs its interactions. Best α = σ² ÷ 0.49, the prior that matches the simulation',in:[{k:'a',l:'L2 strength α',opts:[[.5,'0.5'],[5,'5'],[50,'50']],v:1},{k:'s',l:'Rating noise σ',opts:[[1,'1'],[2,'2'],[4,'4']],v:1}],
 x:{min:0,max:7,l:'interactions with the new item',t:[[0,'0'],[1,'1'],[2,'2'],[3,'5'],[4,'10'],[5,'20'],[6,'50'],[7,'100']]},y:{min:0,max:1,l:'correlation',t:[0,.5,1],f:v=>nf(v,1)},
 d:v=>{const S=C13S(v.a,v.s),B=C13S(v.s*v.s/.49,v.s);return[{k:'line',p:S.id.map((y,i)=>[i,y]),c:'mut'},{k:'line',p:B.ct.map((y,i)=>[i,y]),c:3,dash:1},{k:'line',p:S.ct.map((y,i)=>[i,y]),c:1},
  {k:'txt',x:2.2,y:S.id[2]-.08,l:'ID only',a:'start',c:'mut'},{k:'txt',x:.1,y:Math.max(S.ct[0],B.ct[0])+.1,l:'content start',a:'start',c:1},{k:'txt',x:5,y:Math.min(S.ct[5],B.ct[5])-.12,l:'best α (dashed)',a:'middle',c:3}]},
 out:v=>{const S=C13S(v.a,v.s),B=C13S(v.s*v.s/.49,v.s),N=[0,1,2,5,10,20,50,100],k=S.id.findIndex(y=>y>=S.ct[0]),m=k<1?0:N[k-1]+(N[k]-N[k-1])*(S.ct[0]-S.id[k-1])/(S.id[k]-S.id[k-1]);
  return`At 5 interactions: content start <b>${nf(S.ct[3],2)}</b> · ID only <b>${nf(S.id[3],2)}</b> · best α (${nf(v.s*v.s/.49,1)}) <b>${nf(B.ct[3],2)}</b> · ID only needs ≈ <b>${k<0?'100+':nf(m)}</b> to reach ${nf(S.ct[0],2)}`}},
fx:`The trap is a loop. A new item scores low, so it is never shown, so it never gets the data that would raise its score. Break it in two ways: give new items some exploration slots ${K(2)}, and point the L2 penalty at the content vector instead of at zero ${K(3)}. The item then starts from a sensible guess, and the pull fades as data grows. In the plot, compare the curves at 0 interactions, then see where ID only catches up.`,
code:{src:`import numpy as np
rng = np.random.default_rng(0)
d, alpha, T = 8, 5.0, range(300)
U = rng.standard_normal((1000, d))  # user vectors
def corr(n, content):
1|    v_c = rng.normal(0, .7, d)  # content: text, image
    v = v_c + rng.normal(0, .7, d)  # true
1|    rand = rng.normal(0, .1, d)  # random init
1|    start = v_c if content else rand
2|    # as interactions arrive: n random users
2|    Un = U[rng.choice(1000, n, replace=False)]
2|    r = Un @ v + rng.normal(0, 2, n)  # n interactions
3|    # ridge pulled to start, not 0 (a Normal prior)
3|    A = Un.T @ Un + alpha * np.eye(d)
3|    b = Un.T @ r + alpha * start
3|    v_hat = np.linalg.solve(A, b)
    return np.corrcoef(U @ v_hat, U @ v)[0, 1]
ns = [0, 1, 2, 5, 10, 20, 50, 100]
for content in [False, True]:  # ID only, content
    m = [np.mean([corr(n, content) for _ in T])
         for n in ns]
    print(np.round(m, 2).tolist())
# [0.01, 0.22, 0.33, 0.54, 0.74, 0.86, 0.95, 0.98]
# [0.68, 0.7, 0.73, 0.77, 0.83, 0.88, 0.96, 0.98]`}},

{t:'Exploration and feedback loops',
one:`A recommender learns only from what it showed ${K(1)}. Items it never shows get no clicks, so early winners keep winning; this is popularity bias. To break the loop the model has to keep testing other items, for example with ε-greedy ${K(2)} or Thompson sampling ${K(3)}.`,
fig:{c:3,r:2,n:[['rk',0,0,'Ranking model','shows top score','on','model',1],['ex',0,1,'Explore','random item, 10%','on','fn',2],['feed',1,.5,'Feed','impressions','on','user'],['log',2,.5,'Click log','shown items only','hot','data']],
 e:[['rk','feed','go'],['ex','feed','go'],['feed','log','go'],['log','rk','back',-70,'retrain']]},
num:{h:'Never exploring: stuck on an item with CTR 0.131; the best has 0.188',il:1},
plot:{alt:'Cumulative click rate of the code’s three runs (20 items, seed 0), read every 1,000 steps',in:[{k:'p',l:'Policy',opts:[[0,'top only'],[1,'ε-greedy'],[2,'Thompson']],v:0}],
 x:{min:1,max:20,l:'impressions (thousands)',t:[1,5,10,15,20]},y:{min:.1,max:.2,l:'click rate',t:[.1,.15,.2],f:v=>nf(v,2)},
 d:v=>{const S=C13.run;return[{k:'hy',y:.188,l:'best item',c:'mut'},...S.map((a,j)=>({k:'line',p:a.map((y,i)=>[i+1,y]),c:j===v.p?j+1:'mut',w:j===v.p?2.5:1})),{k:'dot',x:20,y:S[v.p][19],c:v.p+1}]},
 out:v=>{const y=C13.run[v.p][19];return`After 20,000 impressions: click rate <b>${nf(y,3)}</b> vs <b>0.188</b> for the best item`+(v.p===2?' (still rising: Thompson explores longer)':'')}},
fx:`Without exploration, the model can lock onto the first item it shows. In the code it settles on an item with a click rate of 0.131 while the best has 0.188, and it never finds out. So you spend a small exploration budget on uncertain items, and log the probability with which each item was shown, so later training can correct for it with IPS (ch. 5). In the plot, switch policies and compare where each curve levels off.`,
code:{src:`import numpy as np
rng = np.random.default_rng(0)
q = rng.uniform(0.01, 0.20, 20)  # true CTR, 20 items
print(round(q.max(), 3))         # best item: 0.188
def run(policy, steps=20_000, eps=0.1):
    shows, clicks = np.zeros(20), np.zeros(20)
    for _ in range(steps):
1|        i = (clicks / (shows + 1)).argmax()  # top CTR
2|        # explore: random item, 10% (ε-greedy)
2|        if policy == "eps" and rng.random() < eps:
2|            i = rng.integers(20)
3|        if policy == "thompson":  # Thompson sampling
3|            a, b = clicks + 1, shows - clicks + 1
3|            i = rng.beta(a, b).argmax()
        shows[i] += 1
        clicks[i] += rng.random() < q[i]
    ctr = float(clicks.sum() / steps)
    most = float(q[shows.argmax()])   # most shown
    return round(ctr, 3), round(most, 3)

for p in ["top", "eps", "thompson"]:
    print(p, run(p))
# top (0.131, 0.131): stuck on item 0, shown first
# eps (0.179, 0.188)   thompson (0.174, 0.188)`}},

{k:1,t:'Case: the same popular feed for all',opt:1,
one:`The click rate looks fine, so nobody worries. But a few items take most of the impressions, new items get almost none, and every user sees the same feed. The model keeps retraining on clicks from the items it already showed.`,
fig:{c:4,r:2,n:[['rk',0,0,'Ranking model','popularity feature','on','model'],['feed',1,0,'Home feed','same top items','hot','user'],['log',2,0,'Click log','top items only','hot','data'],['tr',3,0,'Retrain','daily','on','fn'],['div',0,1,'Re-rank','cap per category','on','svc'],['ex',1,1,'Explore','5% of slots, logged','on','svc'],['cov',2,1,'Coverage','items with traffic','on','metric'],['deb',3,1,'De-bias','position weights','on','fn']],
 e:[['rk','feed','go'],['feed','log','go'],['log','tr','off'],['tr','rk','back',-60,'new model'],['div','feed','go'],['ex','feed','go'],['log','cov','off'],['deb','tr','off']]},
num:{h:'Exploration 0%: CTR 0.121, stuck on the first clicked item · 2%: 0.179 · 30%: 0.165',il:1},
plot:{alt:'The previous page’s ε-greedy code with the exploration share swept: 20 items, 20,000 impressions, mean of 20 random catalogues (seeds 0–19). Best item CTR 0.194 on average, a random item 0.109',in:[{k:'i',l:'Exploration',opts:[[0,'0%'],[1,'2%'],[2,'5%'],[3,'10%'],[4,'20%'],[5,'30%']],v:3}],
 x:{min:0,max:30,l:'exploration share of impressions (%)',t:[0,10,20,30]},y:{min:0,max:100,l:'%',t:[0,50,100]},
 d:v=>{const E=[0,2,5,10,20,30],C=[.121,.179,.175,.176,.171,.165].map(c=>c/.194*100),V=[5,15,22,71,100,100];
  return[{k:'line',p:C.map((y,i)=>[E[i],y]),c:1,l:'clicks'},{k:'line',p:V.map((y,i)=>[E[i],y]),c:2,l:'coverage'},{k:'vx',x:E[v.i],c:'mut'},{k:'dot',x:E[v.i],y:C[v.i],c:1},{k:'dot',x:E[v.i],y:V[v.i],c:2}]},
 out:v=>{const E=[0,2,5,10,20,30],C=[.121,.179,.175,.176,.171,.165],V=[5,15,22,71,100,100];return`Exploration <b>${E[v.i]}%</b>: CTR <b>${nf(C[v.i],3)}</b> (${nf(C[v.i]/.194*100)}% of the best item) · <b>${V[v.i]}%</b> of items shown 100+ times. A random show still earns 0.109, so the cost stays below the share`}},
fx:`Clicks will not show this problem, so you measure something else first: catalogue coverage, the share of items that get real traffic, and the share of impressions that goes to the top 1% of items. Then give new items logged exploration slots, and weight clicks by 1 / P(seen) when you retrain (ch. 5), so rarely shown items are not punished for it. Cap items per category in the re-rank, and judge the change over weeks of A/B testing. In the plot, raise exploration from 0% and see clicks and coverage both go up at first.`,
say:"I'd measure the top-1% share of impressions and catalogue coverage, then add a small logged exploration budget, position-bias weights and a diversity re-rank, and judge it over weeks of A/B testing.",
}]};
TERMS_X.push(
 ['L2 penalty(?= pulls toward)','Here the penalty is α·‖v − v₀‖²: it pulls the item vector v toward its content vector v₀, not toward 0.'],
 ['candidate sources?','A way to fetch candidates, e.g. a two-tower model, co-visitation or trending items; a feed merges several.'],
 ['co-visit(?:s|ation)?','Items often viewed in the same session: “people who viewed this also viewed”.'],
 ['multi-task','One model with a shared body and one output per goal, e.g. click, watch time and purchase.'],
 ['matrix factori[sz]ation','Learn a vector per user and per item so their dot product fits the logged interactions: a two-tower model with IDs only.'],
 ['collaborative filtering','Recommend from what similar users did, not from the item’s content.'],
 ['cold start','A new user or item has no interactions yet, so a model built on history has nothing to go on.'],
 ['impressions?','One item shown to one user once: the unit a feed logs.'],
 ['exploration (?:budget|slots?)','Impressions set aside for items the model is unsure about, to learn their value, at a cost in clicks now.'],
 ['popularity bias','Popular items get more exposure, so more clicks, so more exposure; the rest stay unknown.'],
 ['ε-greedy','Show the top-scored item, except in a small share ε of cases, where a random item is shown.'],
 ['Thompson sampling','Draw a plausible click rate per item, e.g. from Beta(clicks + 1, misses + 1), and show the item with the highest draw.'],
 ['feedback loops?','The model’s choices create its next training data, so an early bias grows.'],
 ['catalogue coverage','The share of the catalogue that gets real traffic, e.g. 100 or more impressions.']);

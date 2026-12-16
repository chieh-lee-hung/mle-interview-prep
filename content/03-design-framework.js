/* chapter 3: the 7-step design framework and worked examples */
LES[3]={t:'The 7-step design framework',
cs:[
{t:'The seven stations',
one:`A design round is open-ended and lasts about 45 minutes, so it is easy to wander. Take the same route every time: clarify the problem, then metrics, data, features, model, serving and monitoring.`,
fig:frameFig(),
num:{h:'7 stations in 40 minutes, plus 5 for questions',il:1,bar:MIN_BAR([['Clarify',5],['Metrics',5],['Data',5],['Features',5],['Model',7],['Serving',8],['Monitoring',5],['Q&A',5,'hr']])},
fx:`The usual mistake is to jump straight to the model, spend half the time there, and have nothing left for serving. So say the route out loud at the start, and if time runs short, shorten the later stations instead of skipping them. Two sentences on monitoring are still better than none.`,
say:"I'll start by clarifying the goal and the constraints, then go through metrics, data, features, model, serving and monitoring. Stop me wherever you'd like more depth."},

{t:'Clarify and define metrics',
one:`Before designing anything, ask what the business wants to improve, because that decides what "better" means. Then pick one online metric, one offline metric such as NDCG@10 ${K(4)}, and a few guardrail metrics that must not get worse.`,
fig:{c:3,r:3,n:[['clar',0,1,'Clarify','goal · scale · latency','on',''],['met',1,1,'Metrics','three kinds','on','metric'],['on',2,0,'Online','orders per search','on','metric'],['off',2,1,'Offline','NDCG@10','on','metric',4],['gr',2,2,'Guardrails','p99 · cancellations','on','metric']],
 e:[['clar','met','go'],['met','on','go'],['met','off','go'],['met','gr','go']]},
num:{h:'NDCG@10: is the best result near the top? (computed in ch. 18)',calc:1},
plot:{alt:'NDCG discount 1 / log₂(rank + 1) for ranks 1 to 10; with one relevant result, NDCG@10 equals the discount at its rank',
 x:{min:.4,max:10.6,l:'rank of the one relevant result',t:[1,2,3,4,5,6,7,8,9,10]},y:{min:0,max:1.15,t:[0,.5,1],f:v=>nf(v,1)},
 d:()=>rng(1,10,10).map(p=>({k:'bar',x:p,w:.7,y:1/Math.log2(p+1),c:3,op:p<4?.9:.45,l:(1/Math.log2(p+1)).toFixed(2)})).concat({k:'txt',x:10.4,y:1.02,a:'end',c:2,l:'× gain: order 7, click 1'}),
 out:()=>`Rank 2 already costs <b>37%</b> of the score, rank 10 keeps <b>0.29</b>: NDCG cares most about the top few positions`},
fx:`The offline metric is only a proxy. NDCG can go up offline while orders per search stay flat online, partly because the logs only cover what the old ranker showed. So treat offline as a filter and let the A/B test decide. In the plot, notice how much of the score rank 2 already loses: NDCG cares mostly about the top few positions.`,
say:"Online, my primary metric would be orders per search. Offline I'd use NDCG@10, and the guardrails would be p99 latency and the cancellation rate.",
code:{src:`import torch

def ndcg_at_k(scores, labels, k=10):
1|    # order: the top k by model score
1|    order = scores.argsort(descending=True)[:k]
2|    # gain: 2^grade − 1, so an order counts 7
2|    gains = (2 ** labels[order] - 1).float()
3|    # discount: 1 / log2(rank + 1)
3|    pos = torch.arange(2, gains.numel() + 2).float()
3|    disc = 1 / torch.log2(pos)
4|    # offline NDCG@10: DCG / best possible DCG
4|    dcg = (gains * disc).sum()
4|    best = labels.sort(descending=True).values[:k]
4|    ideal = (2 ** best - 1).float()
4|    idcg = (ideal * disc[: ideal.numel()]).sum()
4|    return (dcg / idcg).item() if idcg > 0 else 0.0

# grades: order 3, click 1, none 0
labels = torch.tensor([0, 3, 0, 1, 0, 0])
scores = torch.tensor([0.9, 0.2, 0.8, 0.7, 0.1, 0.3])
print(ndcg_at_k(scores, labels))  # 0.42: order is 5th`}},

{t:'Data and labels',
one:`Labels usually come from search logs ${K(1)}: what was shown, clicked and ordered. So you decide what counts as positive, for example order 3, click 1, nothing 0 ${K(2)}, and you split the data by time ${K(3)}, so the model is tested on days it has not seen.`,
fig:{c:4,r:1,n:[['log',0,0,'Search logs','shown · click · order','on','data',1],['join',1,0,'Join','by request_id','on','fn'],['lab',2,0,'Graded labels','3 · 1 · 0','on','data',2],['split',3,0,'Split by time','older trains','on','fn',3]],
 e:[['log','join','go'],['join','lab','go'],['lab','split','go']]},
num:{h:'Order 3 · click 1 · nothing 0',il:1},
plot:{alt:'Nine weeks of data, one bar per day: the test days (red) for a split by time and for a random split',
 x:{min:-13,max:64,l:'day',t:[0,14,28,42,56,63]},y:{hide:1,min:0,max:2.3},
 d:()=>{const row=(y0,te)=>rng(0,62,63).map(d=>({k:'bar',x:d,w:.9,y0,y:y0+.85,c:te(d)?'hot':3,op:te(d)?.85:.45}));
  return[...row(1.25,d=>d>=56),...row(0,d=>hash01(d)<1/9),{k:'txt',x:-1.5,y:1.55,l:'by time',a:'end'},{k:'txt',x:-1.5,y:.3,l:'random',a:'end'}]},
 out:()=>`By time, the test is the future, as in production. Random: test days sit between training days, ${ok('so the model has seen the future',0)}`},
fx:`No click does not mean the user disliked an item. Often the item sat too far down the page to be seen at all, which is position bias. So build labels only from items that were actually shown, and keep a little randomized traffic to learn how much position alone changes clicks.`,
say:"A click is a weak label and an order is a strong one, so I'd use graded labels. And I'd split by time, so the model never trains on days that come after the ones it's tested on.",
code:{src:`import torch

1|# search logs: the day of each row
1|day = torch.randint(0, 63, (10_000,))   # 9 weeks
x = torch.randn(10_000, 50)
2|# graded labels: order 3 · click 1 · nothing 0
2|grade = torch.tensor([0, 1, 3])  # none, click, order
2|y = grade[torch.randint(0, 3, (10_000,))]

3|# split by time: older weeks train
3|train = day < 56                       # first 8 weeks
3|test = day >= 56                       # last week
3|x_tr, y_tr = x[train], y[train]
3|x_te, y_te = x[test], y[test]
# a random split (torch.randperm) trains on the future`}},

{t:'Features and model',
one:`List features by group: user, item, context, and user × item. Then start with a simple baseline ${K(1)}, because every later model needs something to beat. Move to GBDT or a neural net only when it clearly wins.`,
fig:{c:4,r:1,n:[['f',0,0,'Features','user and item','on','data'],['b',1,0,'Baseline','logistic regression','on','model',1],['g',2,0,'GBDT','LambdaMART','on','model'],['d',3,0,'Neural net','more latency','','model']],
 e:[['f','b','go'],['b','g','go',0,'if it wins'],['g','d','go',0,'if it wins']]},
num:{h:'Each upgrade: NDCG@10 gain vs. extra latency and cost',calc:1},
fx:`Proposing the biggest model first, with no reason, suggests you skipped the trade-offs. Each step up, from the baseline to GBDT to a neural net, costs latency and money. So it has to earn its place with a clear NDCG gain on the same validation set ${K(3)}.`,
say:"I'd start with a logistic-regression baseline, move to GBDT, LambdaMART, if it wins, and only go to a neural model if the gain justifies the extra latency and cost.",
code:{src:`import torch
import torch.nn.functional as F

x = torch.randn(10_000, 50)
y = (x[:, 0] + torch.randn(10_000) > 1.5).float()
x_tr, y_tr = x[:8_000], y[:8_000]
x_va, y_va = x[8_000:], y[8_000:]
bce = F.binary_cross_entropy_with_logits

1|# baseline: logistic regression
1|model = torch.nn.Linear(50, 1)  # logistic regression
opt = torch.optim.Adam(model.parameters(), lr=1e-2)
2|# train the baseline
2|for step in range(200):
2|    opt.zero_grad()
2|    loss = bce(model(x_tr).squeeze(-1), y_tr)
2|    loss.backward()
2|    opt.step()

3|# validation loss: the bar to beat
3|with torch.inference_mode():
3|    va = bce(model(x_va).squeeze(-1), y_va)
3|print(f"baseline val loss: {va:.3f}")
# every later model must beat this, on the same set`}},

{t:'Serving and monitoring',
one:`A new model can break live traffic in ways no offline test shows. So you ship it in steps: first in shadow mode, then as a canary on 5% of traffic, then to everyone. After launch you monitor for drift ${K(3)} and retrain when the inputs move.`,
fig:{c:4,r:2,n:[['sh',0,0,'Shadow','runs, no effect','on','svc'],['ca',1,0,'Canary','5% of traffic','on','svc'],['full',2,0,'Full','100%','on','svc'],['mon',3,0,'Monitor','drift · fallbacks','on','metric',3],['re',1.5,1,'Retrain','new data and labels','on','model']],
 e:[['sh','ca','go'],['ca','full','go'],['full','mon','go'],['mon','re','off',0,'PSI > 0.2'],['re','sh','off']]},
num:{h:'PSI > 0.2: a clear shift (a common rule of thumb)',il:1},
plot:{alt:'Training and live distributions of one feature',in:[{k:'m',l:'Live shift',min:0,max:1.5,step:.1,v:.5,f:r=>r.toFixed(1)},{k:'s',l:'Live spread',opts:[[1,'same'],[1.3,'wider'],[.7,'narrower']],v:0}],
 x:{min:-4,max:5,l:'feature value',t:[-4,-2,0,2,4]},y:{hide:1},
 d:v=>[{k:'area',p:rng(-4,5,120).map(x=>[x,npdf(x,0,1)]),c:'mut',op:.12},{k:'area',p:rng(-4,5,120).map(x=>[x,npdf(x,v.m,v.s)]),c:4,op:.2},{k:'vx',x:0,l:'train',c:'mut'},{k:'vx',x:v.m,l:'live',c:4}],
 out:v=>{const p=psiN(v.m,v.s);return`PSI = <b>${nf(p,2)}</b> → ${p<.1?ok('no change',1):p<.2?'<b>watch it</b>':ok('clear shift: investigate, maybe retrain',0)}`}},
fx:`Labels often arrive late, so a week after launch quality can drop while the metrics still look fine. So also watch the inputs and the predictions directly with the population stability index (PSI): bin each feature on training quantiles ${K(1)}, compare the share of live rows per bin ${K(2)}, and treat PSI above 0.2 as a clear shift. In the plot, move the live distribution and watch PSI rise.`,
say:"I'd run the new model in shadow mode first, then as a canary on a small share of traffic, with automatic rollback if the latency or error-rate guardrails break.",
code:{src:`import torch

def psi(train, live, bins=10):
1|    # bins: quantile edges of the training data
1|    qs = torch.linspace(0, 1, bins + 1)[1:-1]
1|    edges = torch.quantile(train, qs)
2|    # share of rows in each bin
2|    def share(v):
2|        idx = torch.bucketize(v, edges)
2|        n = torch.bincount(idx, minlength=bins)
2|        return (n / v.numel()).clamp(min=1e-4)
2|    e, a = share(train), share(live)
3|    # monitor: PSI = Σ (a − e) · ln(a / e)
3|    return ((a - e) * (a / e).log()).sum().item()

train = torch.randn(50_000)
4|# no shift, then a 0.5 shift
4|print(psi(train, torch.randn(50_000)))        # ≈ 0
4|print(psi(train, torch.randn(50_000) + 0.5))  # ≈ 0.24
# rule of thumb: PSI > 0.2 means a clear shift`}},

{k:1,t:'Case: interrupted, then out of time',
one:`The interviewer asks a follow-up on features, and answering it costs 4 minutes. At minute 37 you are still on the model, with serving and monitoring not yet covered and 8 minutes left.`,
fig:frameFig(['5 min','5 min','5 min','+4 min','→ 37 min','2–3 lines','2–3 lines'],['','','','hot','hot','on','on'],['','','','','go','go','']),
num:{h:'37 minutes used, 8 left',il:1,bar:MIN_BAR([['Clarify',5],['Metrics',5],['Data',5],['Features',9,'hot'],['Model',13,'hot'],['Serving',3],['Monitoring',3],['Q&A',2,'hr']])},
fx:`Follow-ups are not the problem; they show what the interviewer cares about. Answer the question concretely, then bring yourself back to the route in one sentence. The real mistake is to keep going on the model as if time were unlimited. Once you notice the clock, cover serving and monitoring in two or three sentences each, and ask where the interviewer would like more depth.`,
say:"I'm conscious of time, so let me sketch serving and monitoring in a couple of sentences each, and then we can go deeper wherever you'd like."}]};

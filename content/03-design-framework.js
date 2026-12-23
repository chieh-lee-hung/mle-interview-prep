/* chapter 3: the 7-step design framework and worked examples */
LES[3]={t:'The 7-step design framework',
cs:[
{t:'The seven stations',
one:`A design round is open-ended and lasts about 45 minutes, so it is easy to wander. Take the same route every time: clarify the problem, then metrics, data, features, model, serving and monitoring.`,
an:FIG.stations,
num:{h:'7 stations in 40 minutes, plus 5 for questions',il:1},
fx:`The usual mistake is to jump straight to the model, spend half the time there, and have nothing left for serving. So say the route out loud at the start. End Clarify with one estimate, such as 10M users × 10 requests a day ≈ 3,500 requests/s at the peak (2.1), then draw the five boxes of 0.2 and fill them in as you go. If time runs short, shorten the later stations instead of skipping them: two sentences on monitoring beat none.`,
say:"I'll start by clarifying the goal and the constraints, then go through metrics, data, features, model, serving and monitoring. Stop me wherever you'd like more depth."},

{t:'Clarify and define metrics',
one:`Before designing anything, ask what the business wants to improve, because that decides what "better" means. Then pick one online metric, one offline metric such as NDCG@10 ${K(4)}, and a few guardrail metrics that must not get worse.`,
an:FIG.ndcg,
num:{h:'The purchase sits at rank 5, so only 2.71 of its 7 points count: NDCG 0.42',
 f:TX`DCG = \sum_{rank} \frac{2^{grade} − 1}{log_{2}(rank + 1)}`,calc:1},
fx:`The offline metric is only a proxy. NDCG can go up offline while orders per search stay flat online, partly because the logs only cover what the old ranker showed. So treat offline as a filter and let the A/B test decide. NDCG itself cares mostly about the top: rank 2 already keeps only 63% of the points.`,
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
an:FIG.loglab,
num:{h:`Split by time: every test day comes after the last training day ${K(3)}`,calc:1},
plot:{alt:'Nine weeks of data, one bar per day: the training rows (green) and the test rows (blue) for a split by time and for a random split of rows',
 x:{min:-13,max:64,l:'day',t:[0,14,28,42,56,63]},y:{hide:1,min:0,max:2.3},
 d:()=>{const row=(y0,q)=>rng(0,62,63).flatMap(d=>[[y0,y0+.85*q(d),'ac',.9],[y0+.85*q(d),y0+.85,3,.45]].filter(b=>b[1]>b[0]).map(b=>({k:'bar',x:d,w:.9,y0:b[0],y:b[1],c:b[2],op:b[3]})));
  return[...row(1.25,d=>d>=56?1:0),...row(0,()=>1/9),{k:'txt',x:27,y:1.6,l:'train',c:3},{k:'txt',x:59.5,y:1.6,l:'test',c:'mut'},{k:'txt',x:-1.5,y:1.55,l:'by time',a:'end'},{k:'txt',x:-1.5,y:.3,l:'random',a:'end'}]},
 out:()=>`By time, the test is the future, as in production. Random rows: every day has some of both, ${ok('so the model has seen the future',0)}`},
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
an:FIG.ladder,
num:{h:'+0.05 NDCG for 10 ms is worth it; +0.005 for 45 ms more is not',il:1},
fx:`Proposing the biggest model first, with no reason, suggests you skipped the trade-offs. Each step up, from the baseline to GBDT to a neural net, costs latency and money. So it has to earn its place with a clear gain on the same validation set ${K(2)}.`,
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
1|opt = torch.optim.Adam(model.parameters(), lr=1e-2)
1|# train the baseline
1|for step in range(200):
1|    opt.zero_grad()
1|    loss = bce(model(x_tr).squeeze(-1), y_tr)
1|    loss.backward()
1|    opt.step()

2|# validation loss: the bar to beat
2|with torch.inference_mode():
2|    va = bce(model(x_va).squeeze(-1), y_va)
2|print(f"baseline val loss: {va:.3f}")
# every later model must beat this, on the same set`}},

{t:'Serving and monitoring',
one:`A new model can break live traffic in ways no offline test shows. So you ship it in steps: first shadow mode, then a canary on 5% of traffic to see that it is safe, then an A/B test to see that it is better. After launch you monitor for drift ${K(3)}, look for the cause, and retrain if the world has really changed.`,
an:FIG.rollout,
num:{h:'PSI > 0.2: a clear shift (a common rule of thumb)',il:1},
plot:{alt:'Training and live distributions of one feature',in:[{k:'m',l:'Live shift',min:0,max:1.5,step:.1,v:.5,f:r=>r.toFixed(1)},{k:'s',l:'Live spread',opts:[[1,'same'],[1.3,'wider'],[.7,'narrower']],v:0}],
 x:{min:-4,max:5,l:'feature value',t:[-4,-2,0,2,4]},y:{hide:1},
 d:v=>[{k:'area',p:rng(-4,5,120).map(x=>[x,npdf(x,0,1)]),c:'mut',op:.12},{k:'area',p:rng(-4,5,120).map(x=>[x,npdf(x,v.m,v.s)]),c:4,op:.2},{k:'vx',x:0,l:'train',c:'mut'},{k:'vx',x:v.m,l:'live',c:4}],
 out:v=>{const p=psiN(v.m,v.s);return`PSI = <b>${nf(p,2)}</b> → ${p<.1?ok('no change',1):p<.2?'<b>watch it</b>':ok('clear shift: investigate, maybe retrain',0)}`}},
fx:`Labels often arrive late, so a week after launch quality can drop while the metrics still look fine. So also watch the inputs and the predictions directly with the population stability index (PSI): bin each feature on training quantiles ${K(1)}, compare the share of live rows per bin ${K(2)}, and treat PSI above 0.2 as a clear shift. In the plot, move the live distribution and watch PSI rise.`,
say:"I'd run the new model in shadow mode first, then as a canary on a small share of traffic, with automatic rollback if the latency or error-rate guardrails break, and then an A/B test before everyone gets it.",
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
an:FIG.overrun,
num:{h:'37 minutes used, 8 left',il:1},
fx:`Follow-ups are not the problem; they show what the interviewer cares about. Answer the question concretely, then bring yourself back to the route in one sentence. The real mistake is to keep going on the model as if time were unlimited. Once you notice the clock, cover serving and monitoring in two or three sentences each, and ask where the interviewer would like more depth.`,
say:"I'm conscious of time, so let me sketch serving and monitoring in a couple of sentences each, and then we can go deeper wherever you'd like."}]};

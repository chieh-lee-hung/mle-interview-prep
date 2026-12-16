LES[5]={t:'Offline evaluation and A/B tests',
cs:[
{t:'A/B test design and power',
one:`An A/B test shows the new version to a random half of users and compares one metric between the halves ${K(2)}. Before it starts, you fix the smallest effect worth detecting, the minimum detectable effect (MDE), and the MDE sets how many users you need ${K(1)}.`,
fig:{c:3,r:3,n:[['users',0,.5,'Users','hash(user id) → arm','on','user'],['c',1,0,'Control','old ranker, 50%','on','svc'],['t',1,1,'Treatment','new ranker, 50%','on','svc'],
  ['diff',2,.5,'Primary metric','difference, 95% CI','on','metric',2],['size',0,2,'Sample size','n per arm, from MDE','on','fn',1],['guard',2,2,'Guardrails','p99 · cancellations','on','metric']],
 e:[['users','c','go'],['users','t','go'],['c','diff','go'],['t','diff','go'],['size','users','off',0,'sets n'],['diff','guard','off',0,'same test']]},
num:{h:`n = 2(1.96 + 0.84)²·σ²/δ² ≈ 16·σ²/δ² per arm; p = 10%, δ = +0.2 pt → 353k ${K(1)}`,calc:1},
plot:{alt:'Sampling distribution of the observed difference with no effect (grey) and with a true +0.2 point effect (colour), the two-sided p < 0.05 cut-offs, and the 95% CI around a +0.2 result. Conversion 10%, normal approximation.',
 in:[{k:'n',l:'Users per arm',min:20,max:1000,step:20,v:100,u:'k'}],
 x:{min:-.8,max:1,l:'observed difference (percentage points)',t:[[-.5,'−0.5'],[0,'0'],[.2,'+0.2'],[.5,'+0.5'],[1,'+1']]},y:{hide:1},
 d:v=>{const se=100*Math.sqrt(.18/(v.n*1000)),xs=rng(-.8,1,181),top=npdf(0,0,se)*1.12;
  return[{k:'area',p:xs.map(x=>[x,npdf(x,0,se)]),c:'mut',op:.12},{k:'area',p:xs.map(x=>[x,npdf(x,.2,se)]),c:3},{k:'vx',x:1.96*se,l:'p < 0.05',c:'hot'},{k:'vx',x:-1.96*se,l:'',c:'hot'},
   {k:'line',p:[[.2-1.96*se,top],[.2+1.96*se,top]],c:2,w:3},{k:'dot',x:.2,y:top,c:2,r:4},{k:'txt',x:.215+1.96*se,y:top,c:2,l:'95% CI',a:'start'}]},
 out:v=>{const se=100*Math.sqrt(.18/(v.n*1000)),pw=Phi(.2/se-1.96)+Phi(-.2/se-1.96);return`standard error <b>${nf(se,3)} pt</b> · power ${ok(nf(pw*100)+'%',pw>=.8)} · 80% needs ≈ 353k per arm`}},
fx:`The unit you randomize must be the unit you analyse. If you randomize by request, one user sees both rankers, so the observations are not independent and the error bars come out too narrow. Randomize by user, and for per-search ratios get the standard error with the delta method. CUPED, which uses pre-test data, cuts the variance further. In the plot, add users per arm until power reaches 80%.`,
code:{src:`import numpy as np
from math import erf, sqrt
Phi = lambda z: 0.5 * (1 + erf(z / sqrt(2)))
p, delta = 0.10, 0.002     # 10% → 10.2% (+2% rel.)
1|# sample size: n per arm for 80% power
1|var = p * (1 - p)                     # σ² = 0.09
1|n = 2 * (1.96 + 0.84)**2 * var / delta**2
1|print(round(n))           # 352800 users per arm
rng = np.random.default_rng(0)
2|# primary metric: difference and 95% CI
2|a = rng.random(352_800) < p           # control
2|b = rng.random(352_800) < p + delta   # treatment
2|d = b.mean() - a.mean()
2|se = sqrt(a.var() / a.size + b.var() / b.size)
2|z = d / se
2|print(round(d * 100, 3), round(z, 2))  # 0.079 1.1
2|print(round(2 * (1 - Phi(z)), 4))      # p 0.2723
2|print(np.round([d - 1.96*se, d + 1.96*se], 4))
3|# power: rerun the test 4,000 times
3|sims = rng.binomial(352_800, [[p], [p + delta]],
3|                    (2, 4000)) / 352_800
3|zs = (sims[1] - sims[0]) / sqrt(2 * var / 352_800)
3|print((np.abs(zs) > 1.96).mean())   # power 0.7985
# this run missed: CI [-0.0006, 0.0022] holds 0`}},

{t:'Reading results: p, CI and peeking',
one:`A test ends with a p-value: the chance of a gap at least this large if there were no real effect. It is only valid for one look at a planned end ${K(2)}. Peeking every day and stopping at the first p < 0.05 ${K(3)} turns many null results into false wins.`,
fig:{c:3,r:3,n:[['res',0,1,'Daily results','A/A test, no effect','on','data',1],['peek',1,0,'Peek daily','stop at first p < 0.05','hot','fn',3],['fp',2,0,'False wins','19% with 10 looks','hot','metric'],
  ['plan',1,1,'Fixed horizon','one look at the end','on','fn',2],['ok5',2,1,'False wins','5%, as planned','on','metric'],['many',1,2,'20 metrics','each tested at 5%','hot','metric',4],['any',2,2,'Any false win','64% if independent','hot','metric']],
 e:[['res','peek','slow'],['peek','fp','slow'],['res','plan','off'],['plan','ok5','off'],['res','many','slow'],['many','any','slow']]},
num:{h:`10 looks, stop at the first p < 0.05 → 19% false wins, not 5% (simulated ${K(3)})`,il:1},
plot:{alt:'Chance of at least one false win in an A/A test: when peeking k times (simulated, equal batches) and when testing k independent metrics (1 − 0.95^k)',
 x:{min:1,max:20,l:'number of looks, or of metrics',t:[1,5,10,15,20]},y:{min:0,max:70,l:'% false',t:[0,20,40,60]},
 d:()=>{const PK=[5,8.3,10.7,12.6,14.1,15.4,16.5,17.6,18.5,19.3,20.1,20.7,21.4,21.9,22.5,23,23.5,23.9,24.3,24.7],M=k=>100*(1-.95**k),ks=rng(1,20,20);
  return[{k:'hy',y:5,l:'planned 5%',c:'mut'},{k:'line',p:ks.map(k=>[k,PK[k-1]]),c:3,l:'peeking'},{k:'line',p:ks.map(k=>[k,M(k)]),c:4,l:'k metrics'},{k:'dot',x:10,y:19.3,c:3},{k:'dot',x:10,y:M(10),c:4}]},
 out:()=>`10 looks: <b>19%</b> false wins; 10 metrics: <b>40%</b>; 20: 25% and 64%. Bonferroni tests each of k metrics at 0.05 / k`},
fx:`Checking the dashboard daily and stopping at the first significant day is an easy way to fool yourself: with 10 looks the false-win rate is about 19%, not 5%. So fix the sample size up front, or use a sequential test built for repeated looks. Testing many metrics does the same ${K(4)}, so name one primary metric and use Bonferroni for the rest.`,
code:{src:`import numpy as np

rng = np.random.default_rng(0)
sims, looks = 20_000, 10
# A/A test: no real effect. Each look adds one
# equal batch; z of the running difference:
1|# daily results: z after each of 10 looks
1|step = rng.standard_normal((sims, looks))
1|k = np.arange(1, looks + 1)
1|z = step.cumsum(1) / np.sqrt(k)
2|# fixed horizon: one look at the end
2|print((np.abs(z[:, -1]) > 1.96).mean())  # 0.0494
3|# peek daily: stop at the first p < 0.05
3|print((np.abs(z) > 1.96).any(1).mean())  # 0.1942
4|# 20 metrics: chance of any false win
4|m = 20                         # metrics, no effect
4|print(round(1 - 0.95 ** m, 2))  # 0.64
4|print(0.05 / m)               # 0.0025 per metric`}},

{t:'SRM, novelty and network effects',
one:`A broken test gives a confident wrong answer. So before reading the result, check three things: that the arm sizes match the plan ${K(1)}, that the lift is stable from day to day ${K(2)}, and that the two arms do not affect each other.`,
fig:{c:2,r:3,n:[['srm',0,0,'Split 50.6/49.4','planned 50 / 50','hot','metric'],['chi',1,0,'Chi-square check','p < 0.001 → find bug','on','fn',1],
  ['nov',0,1,'Novelty','lift fades','hot','metric'],['day',1,1,'Lift per day','run ≥ 2 full weeks','on','fn',2],
  ['net',0,2,'Network effects','arms share drivers','hot','user'],['clu',1,2,'Cluster split','by city, or switchback','on','fn']],
 e:[['srm','chi','off'],['nov','day','off'],['net','clu','off']]},
num:{h:`χ² = Σ (observed − expected)² / expected; 50,600 vs 49,400 → 14.4, p = 0.00015 ${K(1)}`,calc:1},
plot:{alt:'Chi-square statistic of the arm sizes against the observed treatment share, for a planned 50/50 split; the red line is p = 0.001',
 in:[{k:'s',l:'Treatment share',min:49,max:51,step:.1,v:49.4,u:'%',dp:1},{k:'n',l:'Users',opts:[[1e4,'10k'],[1e5,'100k'],[1e6,'1M']],v:1}],
 x:{min:49,max:51,l:'treatment share of users (%)',t:[49,49.5,50,50.5,51],f:v=>nf(v,1)},y:{min:0,max:30,l:'χ²',t:[0,10,20,30]},
 d:v=>{const c=s=>Math.min(40,4*v.n*(s/100-.5)**2);return[{k:'line',p:rng(49,51,201).map(s=>[s,c(s)]),c:1},{k:'hy',y:10.83,l:'p = 0.001',c:'hot'},{k:'dot',x:v.s,y:c(v.s),c:1}]},
 out:v=>{const c=4*v.n*(v.s/100-.5)**2,p=1-erf(Math.sqrt(c/2));return`χ² = <b>${nf(c,1)}</b> · p = <b>${p<1e-4?'< 0.0001':nf(p,4)}</b> → ${ok(p<.001?'SRM: stop and debug':'split looks fine',p>=.001)}`}},
fx:`A sample ratio mismatch (SRM) means something removed users unevenly, for example bots filtered in one arm only, or a crash on the new page before users are counted. Then the arms are no longer comparable, whatever the metrics say. So run the SRM check first, and if p < 0.001, ignore the metrics and debug the split. In the plot, a 49.4% share passes at 10k users but fails at 100k.`,
code:{src:`import numpy as np
from math import erfc, sqrt

1|# chi-square check: arm sizes vs the plan
1|obs = np.array([50_600, 49_400])  # control, treat.
1|exp = obs.sum() * np.array([0.5, 0.5])  # planned
1|chi2 = ((obs - exp) ** 2 / exp).sum()
1|p = erfc(sqrt(chi2 / 2))   # chi-square, 1 dof
1|print(chi2, round(p, 5))   # 14.4 0.00015
1|print("SRM: stop" if p < 0.001 else "split ok")

rng = np.random.default_rng(0)
days = np.arange(14)
2|# lift per day: novelty fades
2|lift = 0.5 + 3.0 * np.exp(-days / 3)  # %, fades
2|daily = lift + rng.normal(0, 0.3, 14)  # measured
2|print(daily[:7].mean().round(1),   # week 1: 1.9
2|      daily[7:].mean().round(1))   # week 2: 0.5`}},

{t:'Offline gain, flat A/B test',
one:`A ranker that wins offline can be flat online. The offline score is computed on click logs that the old ranker created ${K(1)}, so items it never showed have no clicks at all. This is logging bias, and past launches show how much offline gain survives.`,
fig:{c:3,r:2,g:[['Offline · past logs',0,0,2,0],['Online · live users',0,1,2,1]],
 n:[['old',0,0,'Old ranker','chose what was shown','on','model'],['logs',1,0,'Click logs','labels only if shown','hot','data',1],['off',2,0,'Offline metric','NDCG@10 on logs','on','metric',2],
  ['new',0,1,'New ranker','scored on the logs','on','model'],['ab',1,1,'Online metric','orders per search','on','metric',3],['biz',2,1,'Business metric','revenue, retention','on','metric']],
 e:[['old','logs','off'],['logs','off','off'],['new','off','off'],['new','ab','go',0,'A/B test'],['ab','biz','off',0,'weeks later']]},
num:{h:'Past launches: online lift ≈ 0.23 × offline gain; +3% → +0.7%, below the 1% MDE (5.1)',il:1},
plot:{alt:'Offline NDCG gain vs online lift for 8 past launches (illustrative) and the fitted line; the red line is the MDE at 80% power for the chosen users per arm (10% conversion), so power = Φ(2.8·lift / MDE − 1.96)',
 in:[{k:'g',l:'Offline gain',min:.5,max:5,step:.5,v:3,u:'%',dp:1},{k:'n',l:'Users per arm',opts:[[1.4,'1.4M'],[2.8,'2.8M'],[5.6,'5.6M']],v:0}],
 x:{min:0,max:5,l:'offline NDCG@10 gain (%)',t:[0,1,2,3,4,5]},y:{min:-.5,max:2,l:'online %',t:[0,1,2],f:v=>nf(v,1)},
 d:v=>{const X=[.5,1,1.5,2,2.5,3.5,4,4.5],Y=[.3,-.1,.6,.2,.9,.5,1.4,.8],mx=X.reduce((a,b)=>a+b)/8,my=Y.reduce((a,b)=>a+b)/8,mde=2800*Math.sqrt(.18/(v.n*1e6));
  let sxy=0,sxx=0;X.forEach((x,i)=>{sxy+=(x-mx)*(Y[i]-my);sxx+=(x-mx)**2});const b=sxy/sxx,a=my-b*mx;
  return[...X.map((x,i)=>({k:'dot',x,y:Y[i],c:'mut',r:4})),{k:'line',p:[[0,a],[5,a+5*b]],c:'ac',l:'fit'},{k:'hy',y:mde,l:`MDE ${nf(mde,2)}%`,c:'hot'},{k:'dot',x:v.g,y:a+b*v.g,c:'ac',r:6,l:'new ranker',la:'l'}]},
 out:v=>{const p=.0223+.2268*v.g,mde=2800*Math.sqrt(.18/(v.n*1e6)),pw=Phi(2.8*p/mde-1.96);return`expected online lift <b>+${nf(p,2)}%</b> vs MDE <b>${nf(mde,2)}%</b> at ${nf(v.n,1)}M users per arm: the test shows it ${ok(nf(pw*100)+'% of the time',pw>=.8)}`}},
fx:`Logging bias rewards imitation. A near-copy of the old ranker scores well on its logs, while a truly better ranker that surfaces new items can look worse offline ${K(2)}. So fit offline gain against online lift ${K(3)} on past A/B tests to know what to expect, and log some randomized results so future offline scores are less biased. In the plot, check whether the expected lift clears the MDE.`,
code:{src:`import numpy as np

rng = np.random.default_rng(0)
Q, N = 2000, 50                 # queries × items
rel = rng.random((Q, N)) < 0.1  # truly relevant
old = rel + rng.normal(0, 1.0, (Q, N))
# assume: click = relevant, no position bias
1|# click logs: only what the old ranker showed
1|shown = np.argsort(-old, 1)[:, :10]  # old top 10
1|click = np.zeros((Q, N), bool)       # the log
1|np.put_along_axis(click, shown, np.take_along_axis(
1|    rel, shown, 1), 1)          # unshown = no click
copy = old + rng.normal(0, 0.3, (Q, N))  # ≈ old
better = rel + rng.normal(0, 0.6, (Q, N))
def p_at_10(score, lab):        # precision@10, ch 18
2|    # offline metric: precision@10 on given labels
2|    top = np.argsort(-score, 1)[:, :10]
2|    return np.take_along_axis(lab, top, 1).mean()
3|# online metric stand-in: score on the truth
3|for s in (copy, better):        # offline, truth
3|    print(p_at_10(s, click).round(3),
3|          p_at_10(s, rel).round(3))
# copy:   0.226 0.247
# better: 0.179 0.359`}},

{t:'Interleaving and offline replay',opt:1,
one:`An A/B test needs many users to see small changes. Interleaving usually needs far fewer: it merges two rankers into one result list ${K(1)} and lets each user's clicks pick the winner ${K(2)}. Replay with inverse propensity scoring (IPS) goes further and reweights old logs, with no live traffic.`,
fig:{c:3,r:3,n:[['a',0,0,'Ranker A','its own top 10','on','model'],['b',0,1,'Ranker B','its own top 10','on','model'],['mix',1,.5,'Team draft','one merged list','on','fn',1],['clk',2,.5,'User clicks','credit the ranker','on','user',2],
  ['log',0,2,'Logged results','and chance each shown','on','data'],['ips',1,2,'Replay (IPS)','reweight each click','on','fn'],['est',2,2,'Estimate','no live traffic','on','metric']],
 e:[['a','mix','go'],['b','mix','go'],['mix','clk','go'],['log','ips','off'],['ips','est','off']]},
num:{h:`Winner: the ranker whose items get more clicks per query; test its win share vs 50% ${K(3)}`,calc:1},
fx:`Interleaving tells you which ranker users prefer, not how orders or revenue would change, because both rankers share the same page. So use it to screen many candidate rankers cheaply, and confirm the winner in a proper A/B test on the business metric. The test itself is simple: per query, count whose items got more clicks, then test the win share against 50% ${K(3)}.`,
code:{src:`import numpy as np
rng = np.random.default_rng(0)
1|def team_draft(a, b, k=10):  # team draft
1|    out, isA = [], []
1|    while len(out) < k:
1|        nA = sum(isA); nB = len(isA) - nA
1|        coin = rng.random() < 0.5
1|        a_picks = nA < nB or (nA == nB and coin)
1|        s = a if a_picks else b
1|        out.append(next(x for x in s if x not in out))
1|        isA.append(a_picks)
1|    return out, np.array(isA)
win = []                         # True = B won
for _ in range(1000):
    rel = rng.random(30)   # click chance at rank 1
    a = np.argsort(-rel - rng.normal(0, .5, 30))
    b = np.argsort(-rel - rng.normal(0, .3, 30))
2|    out, isA = team_draft(list(a), list(b))  # clicks
2|    click = rng.random(10) * np.r_[1:11] < rel[out]
2|    d = click[isA].sum() - click[~isA].sum()
2|    if d: win.append(d < 0)
3|w, n = np.mean(win), len(win)    # win share vs 50%
3|z = (2 * w - 1) * np.sqrt(n)     # sign test
3|print(n, round(w, 2), round(z, 1))  # 671 0.57 3.5`}},

{k:1,t:'Case: +3% NDCG offline, flat A/B test',
one:`The new ranker gains 3% NDCG@10 offline, but orders per search stay flat in the A/B test. Two explanations fit: the test was too weak to see a small real gain, or the offline gain was never real. The work is telling them apart.`,
fig:{c:3,r:2,n:[['off',0,0,'Offline','NDCG@10 +3%','on','metric'],['ab',1,0,'A/B test','orders flat','hot','metric'],['trust',2,0,'Trust check','SRM · guardrails','on','fn'],
  ['pow',0,1,'Power','MDE 1.0% relative','on','fn',1],['fit',1,1,'Offline → online','past: +0.7% expected','on','metric',2],['gap',2,1,'Proxy gap','logs · clicks ≠ orders','on','data']],
 e:[['off','ab','off'],['ab','trust','off'],['ab','pow','off'],['ab','fit','off'],['ab','gap','off']]},
num:{h:`If the true lift is +0.7% and the MDE 1.0%, the test had a 50% chance to see it ${K(3)}`,il:1},
fx:`First check that the test can be trusted: no SRM, the guardrail metrics pass, and it ran 14 full days. Then check power. The test could detect a 1.0% relative lift ${K(1)}, but 8 past launches (r = 0.71) predict only about +0.7% from a 3% offline gain ${K(2)}, so the test had about a coin-flip chance of seeing it ${K(3)}. Flat here means underpowered, not no effect. Next, interleave; if B wins, add CUPED or run the test twice as long.`,
say:"Flat doesn't mean no effect. SRM and the guardrails pass, and past launches predict about +0.7% against a 1% MDE, so the test was underpowered. I'd interleave next, then add CUPED or run it twice as long.",
code:{src:`import numpy as np
from math import erf, sqrt

p, n = 0.10, 1_400_000        # conversion, users/arm
1|# power: the smallest lift this test can see
1|mde = (1.96 + 0.84) * sqrt(2 * p * (1 - p) / n) / p
1|print(round(mde * 100, 2))       # 1.0 % relative

# past A/B tests: offline NDCG gain vs online lift, %
off = np.array([.5, 1, 1.5, 2, 2.5, 3.5, 4, 4.5])
on = np.array([.3, -.1, .6, .2, .9, .5, 1.4, .8])
2|# offline → online: fit on 8 past launches
2|slope, icpt = np.polyfit(off, on, 1)
2|pred = slope * 3.0 + icpt          # new ranker: +3%
2|print(round(slope, 2), round(pred, 2))   # 0.23 0.7
2|print(np.corrcoef(off, on)[0, 1].round(2))  # 0.71
3|# chance the test sees the predicted lift
3|zp = pred / (mde * 100) * 2.8 - 1.96
3|power = 0.5 * (1 + erf(zp / sqrt(2)))
3|print(round(power, 2))                     # 0.5
3|print(round((mde * 100 / pred) ** 2, 1))  # 2.0× users`}}]};
TERMS_X.push(
 ['business metrics?','What the company cares about, e.g. revenue or retention; it moves slowly and has many causes.'],
 ['logging bias','Logs only hold feedback on what the old system showed, so offline scores favour models that act like it.'],
 ['CI|confidence intervals?','Confidence interval: the effects not rejected at the 5% level. If it holds 0, the result is not significant.','c'],
 ['MDE|minimum detectable effect','The smallest effect the test is sized to detect, e.g. +2% relative, chosen before the test starts.'],
 ['statistical power|\\d+% power|power(?=:| of| at| \\d)','The chance that the test calls a real effect of size MDE significant; usually 80%.'],
 ['p-values?','If there were no real effect, the chance of seeing a difference at least this large.'],
 ['σ²(?=/δ²)','Variance of the metric per user; for a conversion rate p it is p(1 − p).','c'],
 ['arms?','One version in an A/B test: control (old) or treatment (new).'],
 ['standard error','The spread of an estimate across repeated samples, e.g. √(σ²/n) for a mean.'],
 ['peek(?:ing)?','Looking at the result during the test and stopping as soon as it is significant.'],
 ['A/A tests?','Both arms get the same version; any “win” is a false positive.'],
 ['sequential tests?','A test built for repeated looks, with stricter cut-offs so the overall false-positive rate stays at 5%.'],
 ['delta method','A formula for the standard error of a ratio, e.g. orders per search, when users (not searches) are randomized.'],
 ['CUPED','Subtract the part of each user’s metric predicted by their pre-test value; same mean, lower variance.','c'],
 ['switchback','Randomize by time slot (and city): everyone in a slot gets the same arm.'],
 ['Bonferroni','Test each of m metrics at 0.05 / m, so the chance of any false win stays at most 0.05.'],
 ['SRM|sample ratio mismatch','The arm sizes differ from the planned split by more than chance: a sign of a bug.'],
 ['chi-square|χ²','A test statistic that compares observed counts with expected counts.'],
 ['novelty','Users react to a change because it is new; the effect fades over days.'],
 ['primacy','Users first resist a change, so the effect grows as they get used to it.'],
 ['network effects','Users in one arm affect users in the other, e.g. by sharing the same drivers or sellers.'],
 ['interleav(?:e|ing)','Merge two rankers’ results into one list per query and count whose items get clicked.'],
 ['team[- ]draft','Interleaving where the rankers take turns, coin flip on ties, each adding its best unused item.'],
 ['IPS|inverse propensity','Weight each logged result by (chance the new ranker shows it) / (chance the old one did).']);

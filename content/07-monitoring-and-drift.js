const C07={
 cut:(p,m)=>p.filter((q,i)=>q[1]<=m||(p[i-1]||q)[1]<=m||(p[i+1]||q)[1]<=m).map(q=>[q[0],Math.min(q[1],m)]), // drop the part of a line above the plot top
 bis:(f,a,b)=>{for(let i=0;i<40;i++){const c=(a+b)/2;f(c)?b=c:a=c}return(a+b)/2},       // smallest x in [a,b] where f turns true
 ks:d=>2*Phi(d/2)-1, crit:n=>1.358*Math.sqrt(2/n),
 hw:n=>164.5*Math.sqrt(.75*.25/n),                                              // ± pp of a 75% accuracy estimate, 90% interval
 fr:(m,t)=>{const tp=.01*(1-Phi(t-3)),fp=.99*(1-Phi(t-m));return{a:1e4*(tp+fp),p:100*tp/(tp+fp),r:100*(1-Phi(t-3))}}};
LES[7]={t:'Monitoring and distribution shift',
cs:[
{t:'What to monitor, layer by layer',
one:'A model can break without raising a single error, and the labels that would show it often arrive weeks later. Here one feature arrives empty from day 0. Which signals tell you, and how soon?',
an:FIG.layers,
num:{h:'Daily drift checks see a broken feature in 1 day; the outcome metric waits for labels',il:1},
fx:`A common setup watches only the outcome metric, such as precision. Then a broken input, say a feature that suddenly arrives empty, shows up only when the labels do, 30 days later in this example. System health may never notice, because the model still answers fast and without errors. Inputs and predictions are known the moment a request is scored, so alert on those layers too.`,
},

{t:'Three kinds of distribution shift',
one:`Live data rarely looks exactly like the training data, and how it differs matters. The inputs P(x) can move ${K(1)}, the share of each class P(y) can move ${K(2)}, or the rule P(y | x) itself can change ${K(3)}. Each needs a different fix, so you have to tell them apart.`,
an:FIG.shifts,
num:{h:`Covariate ${K(1)}: P(x) · label ${K(2)}: P(y) · concept ${K(3)}: P(y | x)`,calc:1},
fx:`Concept drift is the dangerous one, because it changes the rule while the inputs can look exactly the same. Fraudsters who adapt still send ordinary-looking payments, so input monitoring stays quiet while precision falls. That is why you also track the outcome metric on fresh labels, not only input drift. In the third column the live inputs sit exactly on the training ones, yet the curve moves.`,
code:{src:`import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import precision_score as prec
rng = np.random.default_rng(0)
sig = lambda z: 1 / (1 + np.exp(-z))
def by_class(n, prior):      # P(y), then P(x | y)
    y = rng.random(n) < prior
    return rng.normal(2.0 * y - 1, 1), y
def by_x(x, s=0.0):          # P(x), then P(y | x)
    return x, rng.random(len(x)) < sig(2 * (x - s))
x, y = by_class(20_000, 0.5)   # P(y|x) = sig(2x)
m = LogisticRegression().fit(x[:, None], y)
def report(name, x, y):
    p = m.predict(x[:, None])
    v = y.mean(), (p == y).mean(), prec(y, p)
    print(name, *[round(float(a), 2) for a in v])
report("train", x, y)   # base rate, acc, precision
1|x1 = rng.normal(1, 1.4, 20_000)  # covariate shift
1|report("covariate", *by_x(x1))
2|report("label", *by_class(20_000, 0.1))  # label shift
3|x3 = by_class(20_000, 0.5)[0]  # concept drift
3|report("concept", *by_x(x3, s=1))
# train 0.5 0.84 0.84 / covariate 0.73 0.86 0.89
# label 0.1 0.84 0.38 / concept 0.28 0.75 0.54`}},

{t:'Detecting shift: KS test and score drift',
one:`You compare live data with a training sample, feature by feature. PSI (see 3.5) tells you how big a shift is, the KS test ${K(1)} whether it is more than chance. KS on the model's scores ${K(3)} shows only the shifts the model uses.`,
an:FIG.ksgap,
num:{h:`At 10,000 rows per side a gap above 0.019 is significant, but not always important`,
 f:[TX`\k1{D} = max_{x} |F_{train}(x) − F_{live}(x)|`,TX`\k2{D_{critical}} ≈ 1.36 \sqrt{\frac{2}{n}}`],
 w:[['F(x)','share of rows with a value up to x'],['n','rows per side'],['1.36','for a 5% false-alarm rate']],src:['Kolmogorov–Smirnov test','https://en.wikipedia.org/wiki/Kolmogorov%E2%80%93Smirnov_test']},
plot:{alt:'Training feature Normal(0, 1), live feature Normal(shift, 1). Left axis: KS D; right axis: PSI on 10 training-decile bins (expected values). Dashed lines: the smallest shift that the KS test at 5% flags for this n, and where PSI passes 0.2',
 in:[{k:'n',l:'Rows per side',opts:[[1e3,'1k'],[1e4,'10k'],[1e5,'100k'],[1e6,'1M']],v:1},{k:'m',l:'Live shift',min:0,max:1,step:.05,v:.1,f:r=>r.toFixed(2)+'σ'}],
 x:{min:0,max:1,l:'live shift (in standard deviations)',t:[0,.25,.5,.75,1]},y:{min:0,max:.4,l:'KS D',t:[0,.2,.4]},y2:{min:0,max:1.5,l:'PSI',t:[0,.2,1]},
 d:v=>{const X=rng(0,1,51),k=C07.bis(d=>C07.ks(d)>C07.crit(v.n),0,1),q=C07.bis(d=>psiN(d,1)>.2,0,1);
  return[{k:'line',p:X.map(d=>[d,C07.ks(d)]),c:1,l:'KS D'},{k:'line',p:X.map(d=>[d,psiN(d,1)]),c:'mut',ax:2,l:'PSI'},{k:'vx',x:k,c:1,l:'KS flags'},{k:'vx',x:q,c:'mut',l:'PSI > 0.2'},
   {k:'dot',x:v.m,y:C07.ks(v.m),c:1},{k:'dot',x:v.m,y:psiN(v.m,1),ax:2,c:'mut'}]},
 out:v=>{const D=C07.ks(v.m),c=C07.crit(v.n),p=psiN(v.m,1),k=C07.bis(d=>C07.ks(d)>c,0,1);return`KS D <b>${nf(D,3)}</b> vs ${nf(c,4)} → ${D>c?ok('significant',0):ok('not significant',1)} · PSI <b>${nf(p,3)}</b> → ${p<.1?'stable':p<.2?'watch it':'clear shift'} · at this n, KS flags any shift above ${nf(k,3)}σ`}},
fx:`The trouble with a significance test is that it gets more sensitive as data grows. With 10,000 rows per side, KS flags a 0.1σ shift that PSI still calls stable, and with millions of rows it flags almost anything. So alert on the size of the shift, PSI > 0.2 by convention, and look at score drift first. In the plot, raise the rows per side and watch the KS cut-off ${K(2)} slide left while PSI stays put.`,
code:{src:`import numpy as np
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(0)
1|# KS per feature: largest gap between the CDFs
1|def ks(a, b):
1|    g = np.sort(np.concatenate([a, b]))
1|    F = lambda s: np.sort(s).searchsorted(g, "right")
1|    return np.abs(F(a) / len(a) - F(b) / len(b)).max()
2|n = 10_000                       # critical value
2|crit = 1.358 * np.sqrt(2 / n)    # 5% level
train = rng.normal(0, 1, n)
for shift in [0.0, 0.1, 0.5]:
    live = rng.normal(shift, 1, n)
    print(shift, round(ks(train, live), 3))
# 0.0 0.007 / 0.1 0.044 / 0.5 0.194
print(round(crit, 4))            # 0.0192
3|# score drift: KS on the model's scores
3|X = rng.normal(0, 1, (n, 3))
3|m = LogisticRegression().fit(X, X @ [2, 1, 0] > 0)
3|s = lambda A: m.predict_proba(A)[:, 1]
3|unused = rng.normal(0, 1, (n, 3)) + [0, 0, 0.5]
3|used = rng.normal(0, 1, (n, 3)) + [0.5, 0, 0]
3|print(round(ks(s(X), s(unused)), 3),
3|      round(ks(s(X), s(used)), 3))  # 0.014 0.18`}},

{t:'Fixes: one per kind of shift',
one:`Once you know which shift you have, the fix follows from it. Covariate shift calls for reweighting or retraining on recent data. Label shift keeps the ranking, so you rescale the probabilities ${K(1)} and pick the threshold again ${K(2)}. Concept drift needs fresh labels.`,
an:FIG.rescale,
num:{h:`When only the base rate moves, rescale each probability`,
 f:TX`p′ = \frac{p r_{1}}{p r_{1} + (1 − p) r_{0}}`,
 w:[['r_{1}','positives, live ÷ training: π′ / π'],['r_{0}','negatives: (1 − π′) / (1 − π)'],['π, π′','base rate in training and live']],calc:1},
plot:{alt:'Scores Normal(0, 1) for negatives and Normal(2, 1) for positives, trained at a 20% base rate. Precision against the live base rate, at the fixed training threshold and at the corrected one',in:[{k:'pi',l:'Live base rate',min:.5,max:40,step:.5,v:2,u:'%'}],
 x:{min:.5,max:40,log:1,l:'live base rate π′ (%, log scale)',t:[[1,'1'],[2,'2'],[5,'5'],[10,'10'],[20,'20'],[40,'40']]},y:{min:0,max:100,l:'precision %',t:[0,50,100]},
 d:v=>{const P=(pi,t)=>{const tp=pi*(1-Phi(t-2)),fp=(1-pi)*(1-Phi(t));return 100*tp/(tp+fp)},t0=1+Math.log(4)/2,tc=pi=>1+Math.log((1-pi)/pi)/2,X=rng(Math.log(.5),Math.log(40),80).map(Math.exp);
  return[{k:'line',p:X.map(x=>[x,P(x/100,t0)]),c:'mut',dash:1,l:'raw > 0.5'},{k:'line',p:X.map(x=>[x,P(x/100,tc(x/100))]),c:2,l:'rescaled > 0.5'},{k:'vx',x:20,c:'mut'},{k:'txt',x:19,y:7,l:'training 20%',a:'end',c:'mut'},{k:'dot',x:v.pi,y:P(v.pi/100,t0),c:'mut'},{k:'dot',x:v.pi,y:P(v.pi/100,tc(v.pi/100)),c:2}]},
 out:v=>{const pi=v.pi/100,P=t=>{const tp=pi*(1-Phi(t-2)),fp=(1-pi)*(1-Phi(t));return[100*tp/(tp+fp),100*(1-Phi(t-2))]},a=P(1+Math.log(4)/2),b=P(1+Math.log((1-pi)/pi)/2);return`Raw score > 0.5: precision <b>${nf(a[0])}%</b>, recall ${nf(a[1])}% · rescaled > 0.5: precision <b>${nf(b[0])}%</b>, recall ${nf(b[1])}%`}},
fx:`When the base rate falls, the probabilities come out too high and a fixed threshold lets through many false alarms. If the scores are calibrated, you need no labels to fix it: re-estimate the base rate from the mean score until it settles, then rescale. The rescaled scores also estimate precision and recall, so pick the threshold you can afford: 0.5 finds only 18% of the positives, and 0.08 is just the old rule again.`,
code:{src:`import numpy as np
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(0)
def sample(n, prior):   # P(x|y) fixed, P(y) varies
    y = rng.random(n) < prior
    return rng.normal(2.0 * y, 1)[:, None], y
x, y = sample(50_000, 0.20)    # train: 20% positive
m = LogisticRegression().fit(x, y)
xl, yl = sample(50_000, 0.02)      # live: 2% positive
p = m.predict_proba(xl)[:, 1]
print(round(p.mean(), 3), yl.mean()) # 0.113 0.01976
1|# prior correction: re-estimate the base rate (EM)
1|pi = 0.20              # start at the old prior
1|for _ in range(100):
1|    r1, r0 = pi / 0.20, (1 - pi) / 0.80
1|    q = p * r1 / (p * r1 + (1 - p) * r0)
1|    pi = q.mean()      # new prior = mean posterior
1|print(round(pi, 3))       # 0.021 (true 0.0198)
2|# threshold: precision and recall without labels
2|for t in (0.5, 0.3):
2|    hit = q > t
2|    print(t, round(q[hit].mean(), 2),
2|          round(q[hit].sum() / q.sum(), 2))
2|# 0.5: 0.69 0.17 (with labels 0.69 0.18)
2|# 0.3: 0.52 0.30 (with labels 0.49 0.30)`}},

{t:'Without labels: reweight or sample',opt:1,
one:`Labels for live traffic arrive weeks late, but you want to know accuracy now. So you reweight old labelled rows to look like live traffic: a domain model ${K(1)} tells old rows from live ones, its odds become weights ${K(2)}, and the weighted share of right answers estimates live accuracy ${K(3)}.`,
an:FIG.reweight,
num:{h:`After a shift of one standard deviation, 5,000 rows count as about 1,840`,
 f:TX`n_{eff} = \frac{(\sum w)^{2}}{\sum w^{2}}`,
 w:[['n_{eff}',`rows the reweighted sample is worth ${K(4)}`],['w','weight of one old row']],calc:1},
plot:{alt:'Error bar (90% interval) of a 75% accuracy estimate. Reweighted old rows: old feature Normal(0, 1), live Normal(δ, 1), effective rows n·e^(−δ²), weights assumed known. Fresh labels: a random live sample, no shift penalty',
 fix:{n:5000},in:[{k:'m',l:'Fresh labels',min:50,max:1000,step:50,v:200},{k:'d',l:'Shift δ',min:0,max:2.5,step:.05,v:1,f:r=>r.toFixed(2)}],
 x:{min:0,max:2.5,l:'shift δ (in standard deviations)',t:[0,.5,1,1.5,2,2.5]},y:{min:0,max:10,l:'± pp',t:[0,5,10]},
 d:v=>{const E=d=>C07.hw(v.n*Math.exp(-d*d)),x=Math.sqrt(Math.max(0,Math.log(v.n/v.m)));
  return[{k:'line',p:C07.cut(rng(0,2.5,60).map(d=>[d,E(d)]),10),c:3,l:'reweighted old'},{k:'line',p:[[0,C07.hw(v.m)],[2.5,C07.hw(v.m)]],c:'ac',l:'fresh labels'},...(x<2.5?[{k:'vx',x,c:'mut',l:'fresh wins'}]:[]),{k:'dot',x:v.d,y:Math.min(10.5,E(v.d)),c:3}]},
 out:v=>{const e=v.n*Math.exp(-v.d*v.d),a=C07.hw(e),b=C07.hw(v.m),x=Math.sqrt(Math.max(0,Math.log(v.n/v.m)));return`δ = ${v.d.toFixed(2)}: ${nf(v.n)} old rows count as <b>${nf(e)}</b> → ±${nf(a,1)} pp; ${nf(v.m)} fresh labels → ±${nf(b,1)} pp (90%) · fresh labels win past δ = <b>${nf(x,2)}</b>`}},
fx:`Reweighting assumes the rule P(y|x) has not changed, so under concept drift the estimate is wrong and nothing warns you. A big shift also leaves few old rows that look like live traffic, and the estimate gets noisy. So check the effective sample size ${K(4)} and compare with a small fresh labelled sample. In the plot, raise the shift δ and find where a few hundred fresh labels beat thousands of old rows.`,
code:{src:`import numpy as np
from sklearn.linear_model import LogisticRegression
LR = LogisticRegression
rng = np.random.default_rng(0)
rule = lambda x: 1 / (1 + np.exp(-4 * np.sin(2 * x)))
def make(n, mu):        # same P(y|x) rule, P(x) moves
    x = rng.normal(mu, 1, (n, 1))
    return x, rng.random(n) < rule(x[:, 0])
x0, y0 = make(5_000, 0.0)      # labelled, old
xv, yv = make(5_000, 0.0)      # labelled, held out
xl, yl = make(5_000, 1.0)  # live: yl unknown yet
m = LR().fit(x0, y0)
1|# domain model: tell old rows (0) from live (1)
1|both = np.vstack([xv, xl])
1|dc = LR().fit(both, np.repeat([0, 1], 5_000))
2|p = dc.predict_proba(xv)[:, 1]  # weights: odds
2|w = p / (1 - p)  # equal sizes: odds = p_live/p_old
3|hit = m.predict(xv) == yv      # estimated accuracy
3|print(round(hit.mean(), 3))   # 0.812 old accuracy
3|est = np.average(hit, weights=w)
3|print(round(est, 3))          # 0.684 estimate
print(round(m.score(xl, yl), 3))  # 0.673 true, later
4|# effective sample size of the weighted old rows
4|print(round(w.sum() ** 2 / (w ** 2).sum()))  # 1877`}},

{t:'Case: fraud precision drops in a sale',k:1,
one:'During a holiday sale, fraud alerts more than double and precision falls, while nothing in the system reports an error. Is the pipeline broken, the model wrong, or the traffic different?',
an:FIG.saleday,
num:{h:'Good orders score 0.5σ higher: 131 → 294 alerts per 10k orders, precision 53% → 23%',il:1},
plot:{alt:'Legit scores Normal(shift, 1) (grey: before the sale), fraud scores Normal(3, 1), fraud rate 1%; the old threshold was 2.5 (illustrative)',
 in:[{k:'m',l:'Legit score shift',min:0,max:1.5,step:.05,v:.5,f:r=>r.toFixed(2)},{k:'t',l:'Threshold',min:1.5,max:4,step:.05,v:2.5,f:r=>r.toFixed(2)}],
 x:{min:-3,max:6,l:'fraud score',t:[-2,0,2,4,6]},y:{hide:1},
 d:v=>{const X=rng(-3,6,120),R=[{k:'area',p:X.map(x=>[x,npdf(x,0,1)]),c:'mut'},{k:'area',p:X.map(x=>[x,npdf(x,v.m,1)]),c:'ac'},{k:'area',p:X.map(x=>[x,npdf(x,3,1)]),c:'hot'},{k:'vx',x:v.t,l:'threshold',c:'ac'},{k:'txt',x:-1.15,y:.22,l:'good, before',a:'end',c:'mut'},{k:'txt',x:v.m,y:.415,l:'good, now',c:'ac'},{k:'txt',x:4.1,y:.22,l:'fraud, enlarged',a:'start',c:'hot'}];
  return v.t===2.5?R:R.concat({k:'vx',x:2.5,l:'old',c:'mut'})},
 out:v=>{const a=C07.fr(v.m,v.t),b=C07.fr(0,2.5),t=C07.bis(t=>C07.fr(v.m,t).p>=b.p,1.5,6);return`Alerts per 10k: <b>${nf(a.a)}</b> (was ${nf(b.a)}) · precision <b>${nf(a.p)}%</b> (was ${nf(b.p)}%) · recall <b>${nf(a.r)}%</b> · ${nf(b.p)}% precision again at ${nf(t,2)}, recall ${nf(C07.fr(v.m,t).r)}%`}},
fx:`Rule out a bug first: check system health, null rates and feature ranges. Then look for the shift with PSI per feature and on the scores. Here the sale brought bigger baskets and many new users, and order amount has a PSI of 0.4, a covariate shift. The model saw few big baskets in training, so it scores them too high. Chargebacks arrive late, so for now you re-pick the threshold on a sample the analysts label. Later you retrain with last year's sale weeks and confirm once chargebacks arrive.`,
say:"First I'd rule out a pipeline bug. Then I'd check PSI per feature and on the scores. If big legit baskets drive the shift, I'd re-pick the threshold on a reviewed sample now and retrain with past sale periods once labels arrive."}]};
TERMS_X.push(
 ['covariate shift','The input distribution P(x) changes, but the rule P(y | x) stays the same.'],
 ['label shift|prior shift','The share of each class P(y) changes, but each class still looks the same: P(x | y) is fixed.'],
 ['concept drift','The rule P(y | x) changes: the same input now means a different outcome.'],
 ['KS test|KS statistic|KS','Kolmogorov–Smirnov: the largest gap between two cumulative distributions, with a test of whether it is real.','c'],
 ['CDFs?','Cumulative distribution: the share of values at or below each point.','c'],
 ['base rate','The share of positives, e.g. 2% of payments are fraud.'],
 ['prior correction','Rescale predicted probabilities from the training base rate to the new one with Bayes\' rule.'],
 ['domain classifier','A model trained to tell old rows from live rows; its odds (times n_old / n_live) estimate how much more likely a row is live.'],
 ['effective sample size','How many unweighted rows a weighted sample is worth: (Σw)² / Σw².'],
 ['proxy metrics?','A fast signal that tracks the real outcome, e.g. complaints or manual review rate.']);

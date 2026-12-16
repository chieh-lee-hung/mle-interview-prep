const C07={
 cut:(p,m)=>p.filter((q,i)=>q[1]<=m||(p[i-1]||q)[1]<=m||(p[i+1]||q)[1]<=m).map(q=>[q[0],Math.min(q[1],m)]), // drop the part of a line above the plot top
 bis:(f,a,b)=>{for(let i=0;i<40;i++){const c=(a+b)/2;f(c)?b=c:a=c}return(a+b)/2},       // smallest x in [a,b] where f turns true
 ks:d=>2*Phi(d/2)-1, crit:n=>1.358*Math.sqrt(2/n),
 hw:n=>164.5*Math.sqrt(.75*.25/n),                                              // ± pp of a 75% accuracy estimate, 90% interval
 fr:(m,t)=>{const tp=.01*(1-Phi(t-3)),fp=.99*(1-Phi(t-m));return{a:1e4*(tp+fp),p:100*tp/(tp+fp),r:100*(1-Phi(t-3))}}};
LES[7]={t:'Monitoring and distribution shift',
cs:[
{t:'What to monitor, layer by layer',
one:'A model can break without raising a single error, and the labels that would show it often arrive weeks later. So which signals tell you that something is wrong, and how soon?',
fig:{c:4,r:2,g:[['Known today',0,1,2,1]],n:[['req',0,0,'Requests','live inputs','on','user'],['srv',1,0,'Model server','scores each request','on','model'],['pred',2,0,'Predictions','scores, decisions','on','data'],['lab',3,0,'Labels','days or weeks later','','data'],
 ['min',0,1,'Input checks','nulls, ranges, PSI','on','metric'],['msys',1,1,'System health','latency, errors','on','metric'],['mpred',2,1,'Prediction drift','score mean, PSI','on','metric'],['mout',3,1,'Outcome metric','precision, revenue','','metric']],
 e:[['req','srv','go'],['srv','pred','go'],['pred','lab','slow',0,'labels arrive late'],['req','min','off'],['srv','msys','off'],['pred','mpred','off'],['lab','mout','off']]},
num:{h:'Daily drift checks see a broken feature in 1 day; the outcome metric waits for labels',il:1},
plot:{alt:'Days until each monitoring layer can show that a feature broke on day 0, with daily drift checks and labels that arrive after 30 days (illustrative)',
 x:{min:-.5,max:3.5,l:'monitoring layer',t:[[0,'System'],[1,'Inputs'],[2,'Predictions'],[3,'Outcomes']]},y:{min:0,max:60,l:'days to detect',t:[0,30,60]},
 d:v=>[{k:'bar',x:0,w:.55,y:0,c:'mut',l:'may not see it'},{k:'bar',x:1,w:.55,y:1,c:'ac',l:'1'},{k:'bar',x:2,w:.55,y:1,c:'ac',l:'1'},{k:'bar',x:3,w:.55,y:30,c:'hot',l:'30'}]},
fx:`A common setup watches only the outcome metric, such as precision. Then a broken input, say a feature that suddenly arrives empty, shows up only when the labels do, 30 days later in this example. System health may never notice, because the model still answers fast and without errors. Inputs and predictions are known the moment a request is scored, so alert on those layers too.`,
},

{t:'Three kinds of distribution shift',
one:`Live data rarely looks exactly like the training data, and how it differs matters. The inputs P(x) can move ${K(1)}, the share of each class P(y) can move ${K(2)}, or the rule P(y | x) itself can change ${K(3)}. Each needs a different fix, so you have to tell them apart.`,
fig:{c:3,r:2,n:[['cov',0,0,'Covariate shift','new P(x), same P(y|x)','on','data',1],['lab',1,0,'Label shift','new P(y), same P(x|y)','on','data',2],['con',2,0,'Concept drift','new P(y|x)','hot','data',3],
 ['e1',0,1,'New user group','younger users arrive','','user'],['e2',1,1,'Fewer frauds','fraud rate 2% → 0.5%','','metric'],['e3',2,1,'Fraudsters adapt','same x, now fraud','hot','user']],
 e:[['cov','e1','off'],['lab','e2','off'],['con','e3','off']]},
num:{h:`Covariate ${K(1)}: P(x) · label ${K(2)}: P(y) · concept ${K(3)}: P(y | x)`,calc:1},
plot:{alt:'Two classes with Normal(−1, 1) and Normal(1, 1) features, 50% positive in training. Grey: training P(x) (scaled) and P(y=1|x); colour: live',in:[{k:'s',l:'Shift',opts:[[0,'none'],[1,'covariate'],[2,'label'],[3,'concept']],v:1}],
 x:{min:-4,max:5,l:'feature x',t:[-4,-2,0,2,4]},y:{min:0,max:1,l:'P(y=1 | x); P(x) scaled',t:[0,.5,1]},
 d:v=>{const mix=(x,p)=>1.6*(p*npdf(x,1,1)+(1-p)*npdf(x,-1,1)),post=(x,p,s)=>1/(1+Math.exp(-(2*(x-s)+Math.log(p/(1-p))))),X=rng(-4,5,120);
  const L=[[0,.5,0],[1,.5,0],[0,.1,0],[0,.5,1]][v.s],c=v.s?v.s:'ac',dx=L[0],p=L[1],s=L[2];
  return[{k:'area',p:X.map(x=>[x,mix(x,.5)]),c:'mut'},{k:'line',p:X.map(x=>[x,post(x,.5,0)]),c:'mut',dash:1},{k:'area',p:X.map(x=>[x,mix(x-dx,p)]),c},{k:'line',p:X.map(x=>[x,post(x,p,s)]),c,l:'P(y=1|x)'}]},
 out:v=>{const n=['nothing changes','P(x) moves right; the rule P(y|x) is the same','P(y) drops to 10%; each class looks the same, so P(x) and P(y|x) both move','the rule P(y|x) moves; the inputs P(x) look the same'][v.s];return`Live: <b>${n}</b>`}},
fx:`Concept drift is the dangerous one, because it changes the rule while the inputs can look exactly the same. Fraudsters who adapt still send ordinary-looking payments, so input monitoring stays quiet while precision falls. That is why you also track the outcome metric on fresh labels, not only input drift. In the plot, pick concept: the coloured inputs sit on the grey ones, yet the curve moves.`,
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
one:`To find out whether live data has shifted, you compare it with a training sample, feature by feature. PSI (see 3.5) tells you how big a shift is, and the KS test ${K(1)} whether it is real. Running KS on the model's scores ${K(3)} shows only the shifts the model actually uses.`,
fig:{c:3,r:2,g:[['Daily job',0,0,2,1]],n:[['tr',0,0,'Training sample','reference','','data'],['lv',0,1,'Live window','last day','on','data'],['cdf',1,0,'KS per feature','max |F₁ − F₂|','on','fn',1],['crit',2,0,'Critical value','5% level','on','metric',2],['sc',1,1,'Model scores','train vs live','on','model',3],['skd',2,1,'Score drift','KS on scores','on','metric',3]],
 e:[['tr','cdf','off'],['lv','cdf','off'],['cdf','crit','off'],['tr','sc','off'],['lv','sc','off'],['sc','skd','off']]},
num:{h:`KS D = max |F_train − F_live| ${K(1)}; 5% critical value ≈ 1.36·√(2/n) ${K(2)}`,src:['Kolmogorov–Smirnov test','https://en.wikipedia.org/wiki/Kolmogorov%E2%80%93Smirnov_test']},
plot:{alt:'Training feature Normal(0, 1), live feature Normal(shift, 1). Left axis: KS D; right axis: PSI on 10 training-decile bins (expected values). Dashed lines: the smallest shift that the KS test at 5% flags for this n, and where PSI passes 0.2',
 in:[{k:'n',l:'Rows per side',opts:[[1e3,'1k'],[1e4,'10k'],[1e5,'100k'],[1e6,'1M']],v:1},{k:'m',l:'Live shift',min:0,max:1,step:.05,v:.1,f:r=>r.toFixed(2)+'σ'}],
 x:{min:0,max:1,l:'live shift (in standard deviations)',t:[0,.25,.5,.75,1]},y:{min:0,max:.4,l:'KS D',t:[0,.2,.4]},y2:{min:0,max:1.5,l:'PSI',t:[0,.2,1]},
 d:v=>{const X=rng(0,1,51),k=C07.bis(d=>C07.ks(d)>C07.crit(v.n),0,1),q=C07.bis(d=>psiN(d,1)>.2,0,1);
  return[{k:'line',p:X.map(d=>[d,C07.ks(d)]),c:1,l:'KS D'},{k:'line',p:X.map(d=>[d,psiN(d,1)]),c:'ac',ax:2,l:'PSI'},{k:'vx',x:k,c:1,l:'KS flags'},{k:'vx',x:q,c:'ac',l:'PSI > 0.2'},
   {k:'dot',x:v.m,y:C07.ks(v.m),c:1},{k:'dot',x:v.m,y:psiN(v.m,1),ax:2,c:'ac'}]},
 out:v=>{const D=C07.ks(v.m),c=C07.crit(v.n),p=psiN(v.m,1),k=C07.bis(d=>C07.ks(d)>c,0,1);return`KS D <b>${nf(D,3)}</b> vs ${nf(c,4)} → ${D>c?ok('significant',0):ok('not significant',1)} · PSI <b>${nf(p,3)}</b> → ${p<.1?'stable':p<.2?'watch it':'clear shift'} · at this n, KS flags any shift above ${nf(k,3)}σ`}},
fx:`The trouble with a significance test is that it gets stricter as data grows. With 10,000 rows per side, KS flags a 0.1σ shift that PSI still calls stable, and with millions of rows it flags almost anything. So alert on the size of the shift, PSI > 0.2 by convention, and look at score drift first. In the plot, raise the rows per side and watch the KS cut-off ${K(2)} slide left while PSI stays put.`,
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
one:`Once you know which shift you have, the fix follows from it. Covariate shift calls for reweighting or retraining on recent data. Label shift keeps the ranking, so you rescale the probabilities ${K(1)} and re-pick the threshold ${K(2)}. Concept drift needs fresh labels.`,
fig:{c:3,r:3,n:[['cov',0,0,'Covariate shift','P(x) moves','on','data'],['lab',0,1,'Label shift','P(y) moves','on','data'],['con',0,2,'Concept drift','P(y|x) moves','hot','data'],
 ['fc',2,0,'Reweight/retrain','w = p_live / p_train','on','fn'],['fl',2,1,'Prior correction','or a new threshold','on','fn',1],['fk',2,2,'Retrain','on fresh labels','on','model']],
 e:[['cov','fc','off'],['lab','fl','off'],['con','fk','off']]},
num:{h:'p′ = p·r₁ / (p·r₁ + (1 − p)·r₀), r₁ = π′/π, r₀ = (1 − π′)/(1 − π); π: base rate',calc:1},
plot:{alt:'Scores Normal(0, 1) for negatives and Normal(2, 1) for positives, trained at a 20% base rate. Precision against the live base rate, at the fixed training threshold and at the corrected one',in:[{k:'pi',l:'Live base rate',min:.5,max:40,step:.5,v:2,u:'%'}],
 x:{min:.5,max:40,log:1,l:'live base rate π′ (%, log scale)',t:[[1,'1'],[2,'2'],[5,'5'],[10,'10'],[20,'20'],[40,'40']]},y:{min:0,max:100,l:'precision %',t:[0,50,100]},
 d:v=>{const P=(pi,t)=>{const tp=pi*(1-Phi(t-2)),fp=(1-pi)*(1-Phi(t));return 100*tp/(tp+fp)},t0=1+Math.log(4)/2,tc=pi=>1+Math.log((1-pi)/pi)/2,X=rng(Math.log(.5),Math.log(40),80).map(Math.exp);
  return[{k:'line',p:X.map(x=>[x,P(x/100,t0)]),c:'mut',dash:1,l:'fixed threshold'},{k:'line',p:X.map(x=>[x,P(x/100,tc(x/100))]),c:2,l:'corrected'},{k:'vx',x:20,l:'train',c:'mut'},{k:'dot',x:v.pi,y:P(v.pi/100,t0),c:'mut'},{k:'dot',x:v.pi,y:P(v.pi/100,tc(v.pi/100)),c:2}]},
 out:v=>{const pi=v.pi/100,P=t=>{const tp=pi*(1-Phi(t-2)),fp=(1-pi)*(1-Phi(t));return[100*tp/(tp+fp),100*(1-Phi(t-2))]},a=P(1+Math.log(4)/2),b=P(1+Math.log((1-pi)/pi)/2);return`Fixed threshold: precision <b>${nf(a[0])}%</b>, recall ${nf(a[1])}% · corrected: precision <b>${nf(b[0])}%</b>, recall ${nf(b[1])}%`}},
fx:`Label shift is easy to miss because the ranking still holds. The probabilities are what break: when the base rate falls they come out too high, and a fixed threshold lets through many false alarms. You do not need labels to fix it. Re-estimate the base rate from the mean predicted score, iterating until it settles, then rescale and re-pick the threshold. In the plot, lower the live base rate and watch the fixed threshold lose precision.`,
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
2|# threshold 0.5: before and after the correction
2|prec = lambda s: round(yl[s > 0.5].mean(), 2)
2|rec = lambda s: round((s > 0.5)[yl].mean(), 2)
2|print(prec(p), rec(p))             # 0.21 0.6
2|print(prec(q), rec(q))             # 0.69 0.18`}},

{t:'Without labels: estimate, sample, proxy',opt:1,
one:`Labels for live traffic arrive weeks late, but you want to know accuracy now. So you reweight old labelled rows to look like live traffic: a domain model ${K(1)} tells old rows from live ones, its odds become weights ${K(2)}, and the weighted hit rate estimates live accuracy ${K(3)}.`,
fig:{c:3,r:3,n:[['old',0,0,'Old labelled set','x, y known','','data'],['live',0,1,'Live inputs','x only','on','data'],['dc',1,0.5,'Domain model','old (0) vs live (1)','on','model',1],['w',2,0,'Weights','w = p / (1 − p)','on','fn',2],['est',2,1,'Estimated acc.','weighted old hits','on','metric',3],['rev',0,2,'Review sample','200 rows a day','on','user'],['prox',2,2,'Proxy metrics','score drift, reviews','on','metric']],
 e:[['old','dc','off'],['live','dc','go'],['dc','w','go'],['w','est','go'],['live','rev','go'],['rev','prox','off',0,'fast labels']]},
num:{h:`Effective sample size (Σw)² / Σw² ${K(4)}: a shift of one standard deviation keeps ~37% of rows`,calc:1},
plot:{alt:'Error bar (90% interval) of a 75% accuracy estimate. Reweighted old rows: old feature Normal(0, 1), live Normal(δ, 1), effective rows n·e^(−δ²), weights assumed known. Fresh labels: a random live sample, no shift penalty',
 in:[{k:'n',l:'Old labelled rows',opts:[[1000,'1k'],[5000,'5k'],[20000,'20k']],v:1},{k:'m',l:'Fresh labels',min:50,max:1000,step:50,v:200},{k:'d',l:'Shift δ',min:0,max:2.5,step:.05,v:1,f:r=>r.toFixed(2)}],
 x:{min:0,max:2.5,l:'shift δ (in standard deviations)',t:[0,.5,1,1.5,2,2.5]},y:{min:0,max:10,l:'± pp',t:[0,5,10]},
 d:v=>{const E=d=>C07.hw(v.n*Math.exp(-d*d)),x=Math.sqrt(Math.max(0,Math.log(v.n/v.m)));
  return[{k:'line',p:C07.cut(rng(0,2.5,60).map(d=>[d,E(d)]),10),c:3,l:'reweighted old'},{k:'line',p:[[0,C07.hw(v.m)],[2.5,C07.hw(v.m)]],c:'ac',l:'fresh labels'},...(x<2.5?[{k:'vx',x,c:'mut',l:'fresh wins'}]:[]),{k:'dot',x:v.d,y:Math.min(10.5,E(v.d)),c:3}]},
 out:v=>{const e=v.n*Math.exp(-v.d*v.d),a=C07.hw(e),b=C07.hw(v.m),x=Math.sqrt(Math.max(0,Math.log(v.n/v.m)));return`δ = ${v.d.toFixed(2)}: ${nf(v.n)} old rows count as <b>${nf(e)}</b> → ±${nf(a,1)} pp; ${nf(v.m)} fresh labels → ±${nf(b,1)} pp · fresh labels win past δ = <b>${nf(x,2)}</b>`}},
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

{t:'Case: fraud precision drops after a sale',k:1,
one:'After a holiday sale, fraud alerts more than double and precision falls, while nothing in the system reports an error. Is the pipeline broken, the model wrong, or the traffic different?',
fig:{c:4,r:2,n:[['sale',0,0,'Holiday sale','big baskets, new users','on','user'],['x',1,0,'Covariate shift','order amount PSI 0.4','on','data'],['sc',2,0,'More alerts','legit scores rise','hot','metric'],['prec',3,0,'Precision drops','same threshold','hot','metric'],['rev',2,1,'Review sample','labelled by analysts','on','user'],['fix',3,1,'Recalibrate','threshold, retrain','on','fn']],
 e:[['sale','x','go'],['x','sc','go'],['sc','prec','slow'],['prec','fix','go'],['rev','fix','go']]},
num:{h:'Legit scores +0.5σ: alerts 131 → 294 per 10k orders, precision 53% → 23%',il:1},
plot:{alt:'Legit scores Normal(shift, 1) (grey: before the sale), fraud scores Normal(3, 1), fraud rate 1%; the old threshold was 2.5 (illustrative)',
 in:[{k:'m',l:'Legit score shift',min:0,max:1.5,step:.05,v:.5,f:r=>r.toFixed(2)},{k:'t',l:'Threshold',min:1.5,max:4,step:.05,v:2.5,f:r=>r.toFixed(2)}],
 x:{min:-3,max:6,l:'fraud score',t:[-2,0,2,4,6]},y:{hide:1},
 d:v=>{const X=rng(-3,6,120),R=[{k:'area',p:X.map(x=>[x,npdf(x,0,1)]),c:'mut'},{k:'area',p:X.map(x=>[x,npdf(x,v.m,1)]),c:'ac'},{k:'area',p:X.map(x=>[x,npdf(x,3,1)]),c:'hot'},{k:'vx',x:v.t,l:'threshold',c:'ac'}];
  return v.t===2.5?R:R.concat({k:'vx',x:2.5,l:'old',c:'mut'})},
 out:v=>{const a=C07.fr(v.m,v.t),b=C07.fr(0,2.5),t=C07.bis(t=>C07.fr(v.m,t).p>=b.p,1.5,6);return`Alerts per 10k: <b>${nf(a.a)}</b> (was ${nf(b.a)}) · precision <b>${nf(a.p)}%</b> (was ${nf(b.p)}%) · recall <b>${nf(a.r)}%</b> · ${nf(b.p)}% precision again at ${nf(t,2)}, recall ${nf(C07.fr(v.m,t).r)}%`}},
fx:`Rule out a bug first: check system health, null rates and feature ranges. Then look for the shift with PSI per feature and on the scores. Here the sale brought bigger baskets and many new users, and order amount has a PSI of 0.4, a covariate shift that pushes legitimate scores up. Chargebacks arrive late, so for now you re-pick the threshold on a sample the analysts label. Later you retrain with last year's sale weeks and confirm once chargebacks arrive.`,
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

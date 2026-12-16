/* plot helper for chapter 4 (prefixed: all chapter files share one script scope). Label window: chargeback delay log-normal, σ 0.8; F(w) = share arrived after w days, S(w) = mean of F over rows aged w to 180 days */
const C02_W={},C02_win=m=>C02_W[m]||(C02_W[m]=(()=>{const F=d=>d<=0?0:100*Phi(Math.log(d/m)/.8),A=rng(1,180,180).map(F),S=w=>{let s=0,k=0;for(let d=Math.ceil(w);d<=180;d++){s+=A[d-1];k++}return s/k};return{F,S}})());
LES[4]={t:'Data and labels',
cs:[
{t:'Where labels come from',
one:`Labels come from ratings, from behaviour such as clicks and orders, or from paid labellers, and all of them are noisy ${K(1)}. The surprise is where the noise hurts. Training ${K(2)} tolerates a fair amount of it, but noise in the eval set ${K(3)} can hide a real gain.`,
fig:{c:3,r:3,n:[['exp',0,0,'Explicit','rating · fraud report','on','user'],['imp',0,1,'Implicit','click · order · dwell','on','data'],['hum',0,2,'Human labellers','guidelines · 3 votes','on','user'],['lab',1,1,'Labels','some are wrong','hot','data',1],['tr',2,.5,'Training','noise: small harm','on','model',2],['ev',2,1.5,'Eval set','noise: caps score','hot','data',3]],
 e:[['exp','lab','off'],['imp','lab','off'],['hum','lab','off'],['lab','tr','off'],['lab','ev','off']]},
num:{h:`Eval labels 20% wrong: even a perfect model measures only 80% accuracy ${K(3)}`,calc:1},
plot:{alt:'Old model 90% right, new model 93% right, scored on the same eval set; they disagree on 10% of items. Sampling distribution of the measured gain with clean labels (grey, dashed) and with a share of labels flipped (colour); normal approximation',
 in:[{k:'e',l:'Wrong eval labels',min:0,max:.4,step:.01,v:.2,f:r=>nf(r*100)+'%'},{k:'n',l:'Eval items',opts:[[500,'500'],[1000,'1,000'],[2000,'2,000'],[5000,'5,000']],v:1}],
 x:{min:-2,max:6,l:'measured gain of the new model (accuracy points)',t:[-2,0,3,6]},y:{hide:1},
 d:v=>{const g=3*(1-2*v.e),se=g0=>100*Math.sqrt((.1-(g0/100)**2)/v.n),xs=rng(-2,6,161);return[
  {k:'line',p:xs.map(x=>[x,npdf(x,3,se(3))]),c:'mut',dash:1,l:'clean labels'},
  {k:'area',p:xs.map(x=>[x,npdf(x,g,se(g))]),c:3},
  {k:'vx',x:1.96*se(g),c:'hot',l:'p < 0.05'}]},
 out:v=>{const g=3*(1-2*v.e),s=g0=>100*Math.sqrt((.1-(g0/100)**2)/v.n),pw=Phi(g/s(g)-1.96),p0=Phi(3/s(3)-1.96);
  return`The true +3 pt gain measures <b>+${nf(g,1)} pt</b>; on ${nf(v.n)} items a test sees it ${ok(nf(pw*100)+'%',pw>=.8)} of the time (clean: ${nf(p0*100)}%); 80% needs ≈ <b>${nf(Math.round(7.84*(.1-(g/100)**2)/(g/100)**2/100)*100)}</b> items`}},
fx:`Labellers disagree with each other, and every mistake that lands in the eval set lowers the measured score of every model, a perfect one included. So give labellers clear guidelines, collect 3 votes per item, and have an expert check the eval set. In the plot, raise the share of wrong eval labels and watch the measured gain shrink and the test lose power.`,
code:{src:`import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
X, y = make_classification(20_000, random_state=0)
Xtr, ytr = X[:15_000], y[:15_000]
Xte, yte = X[15_000:], y[15_000:]
rng = np.random.default_rng(0)

1|# labels: make a share e of them wrong
1|def flip(y, e):            # e = share of wrong labels
1|    return np.where(rng.random(len(y)) < e, 1 - y, y)

2|# training: fit on clean and on noisy labels
2|clean = LogisticRegression().fit(Xtr, ytr)
2|noisy = LogisticRegression().fit(Xtr, flip(ytr, 0.2))
2|print(clean.score(Xte, yte), noisy.score(Xte, yte))
2|# 0.8406 0.8402: 20% wrong training labels, no harm

3|# eval set: the clean model, scored on noisy labels
3|print(clean.score(Xte, flip(yte, 0.2)))   # 0.7204
3|# same model, 20% wrong eval labels: looks worse`}},

{t:'Leakage and time-based splits',
one:`Offline scores look great, then the model fails online. A common cause is leakage: in training the model saw information that will not exist at prediction time. A random split does this quietly ${K(1)}, because rows from the same day end up in both train and test.`,
fig:{c:3,r:2,n:[['past',0,0,'Before time t','orders last 7 days','on','data'],['pred',1,0,'Prediction at t','fraud score','on','model'],['lab',2,0,'Label','chargeback, later','on','data'],['tgt',1,1,'Target leak','refund_issued','hot','data'],['tm',2,1,'Time leak','test days in train','hot','fn',1]],
 e:[['past','pred','go'],['pred','lab','off'],['tgt','pred','slow',0,'set after fraud'],['tm','pred','slow',0,'future rows']]},
num:{h:`Train on days 0–79, test on 80–99 ${K(2)}; never shuffle across time ${K(1)}`,calc:1},
plot:{alt:'Simulated with the code on the right: 20,000 rows over 100 days; rows of one day share a hidden effect of this size. Features: x and the day’s positive rate in the training rows. Test AUC, random vs time split',in:[{k:'s',l:'Shared day effect',opts:[[0,'0'],[.5,'0.5'],[1,'1'],[1.5,'1.5'],[2,'2'],[2.5,'2.5'],[3,'3']],v:3}],
 x:{min:0,max:3,l:'size of the shared day effect (std of its logit)',t:[0,1,2,3]},y:{min:.5,max:1,l:'test AUC',t:[.5,.6,.7,.8,.9,1]},
 d:v=>{const S=[0,.25,.5,.75,1,1.25,1.5,1.75,2,2.5,3],R=[.736,.737,.749,.767,.793,.821,.841,.866,.883,.907,.926],T=[.736,.733,.728,.718,.707,.695,.681,.671,.664,.64,.628],i=S.indexOf(v.s);
  return[{k:'line',p:S.map((s,j)=>[s,R[j]]),c:1,l:'random split'},{k:'line',p:S.map((s,j)=>[s,T[j]]),c:2,l:'time split'},{k:'dot',x:v.s,y:R[i],c:1},{k:'dot',x:v.s,y:T[i],c:2}]},
 out:v=>{const S=[0,.25,.5,.75,1,1.25,1.5,1.75,2,2.5,3],R=[.736,.737,.749,.767,.793,.821,.841,.866,.883,.907,.926],T=[.736,.733,.728,.718,.707,.695,.681,.671,.664,.64,.628],i=S.indexOf(v.s);return`Random split <b>${nf(R[i],2)}</b> · time split <b>${nf(T[i],2)}</b> · optimism ${ok('+'+nf(R[i]-T[i],2),R[i]-T[i]<.03)}`}},
fx:`Watch for two pipeline mistakes. Rows from the same day, user or session can sit in both train and test, or an encoder or average can be fit on all rows, test rows included. So split by time ${K(2)}, with a gap at least as long as the label window, or split by user, and fit encoders on training rows only. In the plot, make the shared day effect bigger and watch the random split pull away.`,
code:{src:`import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
rng = np.random.default_rng(0)
n, days = 20_000, 100
df = pd.DataFrame({'day': rng.integers(0, days, n),
                   'x': rng.normal(size=n)})
effect = rng.normal(0, 1.5, days)  # one per day
logit = df.x + effect[df.day]
p = 1 / (1 + np.exp(-logit))
df['y'] = 1 * (rng.random(n) < p)
def auc(tr, te):   # feature 2: day's rate in train
    rate = tr.groupby('day').y.mean()
    f = lambda d: np.c_[d.x, d.day.map(rate)
                        .fillna(tr.y.mean())]
    m = LogisticRegression().fit(f(tr), tr.y)
    p = m.predict_proba(f(te))[:, 1]
    return round(roc_auc_score(te.y, p), 3)

1|r = df.sample(frac=1, random_state=0)  # time leak
1|print(auc(r[:16_000], r[16_000:]))      # 0.841
2|old = df[df.day < 80]                   # days 0-79
2|new = df[df.day >= 80]                  # days 80-99
2|print(auc(old, new))                    # 0.681`}},

{t:'Delayed labels and the label window',
one:`Fraud is confirmed by a chargeback ${K(1)}, which can arrive weeks after the transaction. Until then a fraudulent row looks clean, so last week's data seems far safer than it is. The fix is to train only on rows older than a label window ${K(2)}.`,
fig:{c:3,r:2,n:[['tx',0,0,'Transaction','day 0, scored','on','data'],['cb',1,0,'Chargeback','day 5–60','on','data',1],['lab',2,0,'Label = fraud','matured row','on','data'],['new',0,1,'Newer rows','labels not in yet','hot','data'],['win',1,1,'Label window','wait w days','on','fn',2],['tr',2,1,'Training set','rows older than w','on','data']],
 e:[['tx','cb','off'],['cb','lab','off'],['new','win','off'],['win','tr','off'],['lab','tr','off']]},
num:{h:'Longer window: more labels in, but the newest training row is w days old',il:1},
plot:{alt:'Share of chargebacks arrived, for the newest training row (w days old) and for the whole training set (rows aged w to 180 days); delay log-normal with σ = 0.8, median as chosen (20 days in the code), illustrative',
 in:[{k:'w',l:'Label window',min:1,max:90,step:1,v:30,u:' days'},{k:'m',l:'Median delay',opts:[[10,'10 days'],[20,'20 days'],[40,'40 days']],v:1}],
 x:{min:0,max:90,l:'label window w (days)',t:[0,15,30,45,60,75,90]},y:{min:0,max:100,l:'%',t:[0,50,100]},
 d:v=>{const{F,S}=C02_win(v.m),xs=rng(1,90,90);return[
  {k:'line',p:xs.map(w=>[w,F(w)]),c:1},{k:'line',p:xs.map(w=>[w,S(w)]),c:2},{k:'txt',x:62,y:F(62)-14,l:'newest row',c:1,a:'start'},{k:'txt',x:3,y:S(3)-12,l:'training set',c:2,a:'start'},
  {k:'hy',y:95,c:'mut',l:'95%'},{k:'vx',x:v.w,c:'mut'},{k:'dot',x:v.w,y:F(v.w),c:1},{k:'dot',x:v.w,y:S(v.w),c:2}]},
 out:v=>{const{F,S}=C02_win(v.m),need=rng(1,90,90).find(w=>S(w)>=95);
  return`w = ${v.w} d: training set <b>${nf(S(v.w),1)}%</b> labelled, newest row <b>${nf(F(v.w))}%</b> · `+(need?`95% labelled needs w ≥ <b>${nf(need)} days</b>`:'95% labelled needs a window over 90 days')}},
fx:`If you train on recent rows anyway, fraud that is not yet reported counts as "no fraud", and the model learns that new fraud is rare. So drop rows younger than the window, or keep them and correct for the missing labels with fake-negative weights or a delayed-feedback model (Chapelle 2014). In the plot, move the window and watch labelled share trade against data age.`,
code:{src:`import numpy as np, pandas as pd
rng = np.random.default_rng(0)
n, today = 200_000, 180
df = pd.DataFrame({'day': rng.integers(0, today, n)})
df['fraud'] = rng.random(n) < 0.01
# days until the chargeback arrives, median 20
delay = rng.lognormal(np.log(20), 0.8, n)

1|# chargeback: has it arrived by today?
1|seen = df.day + delay <= today    # arrived by today?
1|df['y'] = df.fraud & seen         # what the logs show
1|new = df[df.day > today - 7]
1|seen_rate, true_rate = new.y.mean(), new.fraud.mean()
1|print(round(seen_rate, 4), round(true_rate, 4))
1|# 0.0003 0.0089: last week looks 30x too clean

2|# label window: train only on matured rows
2|for w in [7, 30, 60]:              # label window
2|    old = df[df.day <= today - w]  # matured rows
2|    print(w, round(old.y.sum() / old.fraud.sum(), 2))
2|# 7 0.88  30 0.95  60 0.98: share of fraud labelled`}},

{t:'Negative downsampling',
one:`With 1% positives, most training time goes to negatives that each teach the model little. So you keep every positive and only a share w of the negatives ${K(1)}. The catch is that the scores now come out too high ${K(2)}, and a short formula corrects them ${K(3)}.`,
fig:{c:3,r:2,n:[['all',0,0,'All rows','1.4% positive','on','data'],['ds',1,0,'Keep w = 5%','of negatives','on','fn',1],['m',2,0,'Model','trained on sample','on','model'],['q',2,1,'Raw score q','too high','hot','metric',2],['p',1,1,'Corrected p','true rate','on','metric',3]],
 e:[['all','ds','off'],['ds','m','off'],['m','q','go'],['q','p','go',0,'q / (q+(1−q)/w)']]},
num:{h:`p = q / (q + (1 − q) / w) ${K(3)}, i.e. logit p = logit q + ln w: undoes the 1/w× odds boost`,calc:1},
plot:{alt:'One example with true probability 2%: a calibrated model trained on the downsampled data predicts q; the correction maps it back to 2%. Exact only if negatives are dropped at random, independent of x',
 x:{min:.01,max:1,log:1,l:'share of negatives kept, w (log scale)',t:[[.01,'1%'],[.03,'3%'],[.1,'10%'],[.3,'30%'],[1,'100%']]},y:{min:0,max:70,l:'%',t:[0,2,20,40,60]},
 d:()=>{const q=w=>2/(2+98*w);return[{k:'line',p:rng(-2,0,60).map(a=>[10**a,100*q(10**a)]),c:2},{k:'txt',x:.035,y:44,l:'raw q',c:2,a:'start'},{k:'line',p:[[.01,2],[1,2]],c:3,l:'corrected'},{k:'dot',x:.05,y:100*q(.05),c:2,l:'w = 5%: 29%'},{k:'dot',x:.05,y:2,c:3}]},
 out:()=>`Keep 5% of negatives: a true 2% comes out as <b>29%</b>; the correction gives back <b>2.0%</b>. The ranking does not change, only the probabilities`},
fx:`The ranking does not change, because every score is pushed up while keeping its order. The trouble starts when someone uses the raw scores as probabilities, for a bid or a threshold, and gets wrong answers. So map q back with the formula, as in prior correction (ch. 7), or give each kept negative a weight of 1/w in training.`,
code:{src:`import numpy as np
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(0)
n = 200_000
X = rng.normal(size=(n, 3))
p_true = 1 / (1 + np.exp(-(X @ [1, .5, -.5] - 5)))
y = rng.random(n) < p_true
print(round(y.mean(), 4))      # 0.0137
w = 0.05                       # keep 5% of negatives

1|# keep w = 5% of negatives, all positives
1|keep = y | (rng.random(n) < w)
1|m = LogisticRegression().fit(X[keep], y[keep])
2|# raw score q: too high
2|q = m.predict_proba(X)[:, 1]   # on all rows
2|print(round(q.mean(), 4))     # 0.1697: too high
3|# corrected p: undo the 1/w odds boost
3|p = q / (q + (1 - q) / w)
3|print(round(p.mean(), 4))     # 0.0135`}},

{t:'Point-in-time joins',
one:`Feature values change over time, and a training row must see each value as it was when the event happened. A plain join on user ${K(1)} gives every row today's value instead. An as-of join ${K(2)} takes the last value at or before the event time.`,
fig:{c:3,r:2,n:[['ev',0,0,'Labelled events','user · time t · y','on','data'],['fl',0,1,'Feature log','user · time · value','on','db'],['pit',1,0,'As-of join','last value ≤ t','on','fn',2],['now',1,1,'Join on user','latest value','hot','fn',1],['ok',2,0,'Training rows','= what serving saw','on','data'],['bad',2,1,'Training rows','contain the future','hot','data']],
 e:[['ev','pit','off'],['fl','pit','off'],['fl','now','off'],['pit','ok','off'],['now','bad','slow']]},
num:{h:`Event on day 4: plain join 9 ${K(1)} · as-of ≤ t 5, set by the event ${K(2)} · before t 4 ${K(3)}`,calc:1},
plot:{alt:'User a’s orders_7d from the code, as written each day; the event writes its own value at the event time. Dots: strictly before t, as-of ≤ t, and the latest value',in:[{k:'t',l:'Event day',min:1,max:13,step:1,v:4}],
 x:{min:0,max:14,l:'day',t:[0,2,4,6,8,10,12,14]},y:{min:0,max:10,l:'orders_7d',t:[0,5,10]},
 d:v=>{const V=[1,1,4,4,5,5,5,5,9,9,9,9,9,9],P=[];V.forEach((y,d)=>{P.push([d,y],[d+1,y])});return[{k:'line',p:P,c:'mut'},{k:'vx',x:v.t,l:'event',c:'ac'},{k:'dot',x:v.t-.15,y:V[v.t-1],c:3,l:'before t',la:'l'},{k:'dot',x:v.t+.15,y:V[v.t],c:2,l:'≤ t'},{k:'dot',x:13.5,y:9,c:1,l:'latest'}]},
 out:v=>{const V=[1,1,4,4,5,5,5,5,9,9,9,9,9,9];return`Event on day ${v.t}: before t <b>${V[v.t-1]}</b> · as-of ≤ t <b>${V[v.t]}</b> · plain join <b>9</b> → ${ok(V[v.t-1]===9?'no leak':'plain join sees the future',V[v.t-1]===9)}`}},
fx:`Even an as-of join can leak. If the event writes its own value, like the order that bumps orders_7d, a join that allows exact matches picks it up, and so does any value newer than what serving actually saw. So join strictly before t ${K(3)} with allow_exact_matches=False, or as of t minus the serving lag, or train on logged features (1.4). Move the event day in the plot to compare the three values.`,
code:{src:`import pandas as pd
d0 = pd.Timestamp('2024-05-01')
T = lambda days: d0 + pd.to_timedelta(days, 'D')
# feature log; a=5 on day 4 is the event's own order
feats = pd.DataFrame({'user': list('aaaab'),
    'ts': T([0, 2, 4, 8, 1]),
    'orders_7d': [1, 4, 5, 9, 2]}).sort_values('ts')
events = pd.DataFrame({'user': ['a', 'b'],
    'ts': T([4, 5]), 'y': [1, 0]})          # labels

1|latest = feats.groupby('user').tail(1)  # join on user
1|bad = events.merge(latest, on='user')
1|print(bad.orders_7d.tolist())            # [9, 2]

2|def asof(ev, **kw):           # as-of join: last <= ts
2|    return pd.merge_asof(ev, feats, on='ts',
2|        by='user', **kw).orders_7d.tolist()
2|print(asof(events))                      # [5, 2]

3|# before t: strictly earlier, or minus the lag
3|print(asof(events, allow_exact_matches=False))
3|lag = events.ts - pd.Timedelta('1h')    # serving lag
3|print(asof(events.assign(ts=lag)))      # [4, 2]
3|# both give [4, 2]: strictly before the event`}},

{k:1,t:'Case: AUC 0.99 offline, no gain online',
one:`A new fraud model scores AUC 0.99 offline ${K(1)}, far above the old one. Yet in the A/B test it catches no more fraud than the model it was meant to replace, so something in the offline evaluation is wrong.`,
fig:{c:3,r:2,n:[['f',0,0,'Features','6 columns','on','data'],['m',1,0,'New model','AUC 0.99 offline','hot','model',1],['ab',2,0,'A/B test','no better online','hot','metric'],['imp',0,1,'One-feature AUC','refund_issued 0.95','hot','metric',2],['fx',1,1,'Drop the leak','drop refund_issued','on','fn',3],['r',2,1,'Honest AUC','0.88','on','metric']],
 e:[['f','m','off'],['m','ab','go'],['f','imp','off'],['imp','fx','off'],['fx','r','off']]},
num:{h:`AUC 0.99 with the leak ${K(1)} → 0.88 without ${K(3)}; one feature alone: 0.95 ${K(2)}`,il:1},
fx:`A score that is far too good is the first clue, so assume leakage before anything else. Score each feature on its own ${K(2)}: refund_issued alone reaches AUC 0.95, close to the full model, which makes it the suspect. Then ask when that value is written. A refund is issued after the fraud, so at prediction time the feature does not exist yet. Drop it ${K(3)}, rebuild the features as of the prediction time, and re-split by time. The honest AUC is 0.88.`,
say:"An offline AUC far above the old model, with no online gain, makes me suspect leakage first. I'd score each feature on its own, check when each value is written, and rebuild the training set with point-in-time joins and a time split.",
code:{src:`import numpy as np
from sklearn import ensemble
from sklearn.metrics import roc_auc_score as auc
rng = np.random.default_rng(0)
n = 20_000
X = rng.normal(size=(n, 5))
z = 2 * X[:, 0] + X[:, 1] - 2
y = rng.random(n) < 1 / (1 + np.exp(-z))
refund = y & (rng.random(n) < 0.9)  # set after fraud
XL = np.c_[X, refund]
tr, te = slice(0, 15_000), slice(15_000, None)
def fit(A):
    m = ensemble.HistGradientBoostingClassifier(
        random_state=0).fit(A[tr], y[tr])
    p = m.predict_proba(A[te])[:, 1]
    return round(auc(y[te], p), 2)

1|print(fit(XL))                        # new model 0.99
2|# one-feature AUC: score each feature alone
2|for j in range(6):                    # each alone
2|    print(j, round(auc(y[te], XL[te, j]), 2))
2|# 0: 0.84  1: 0.67  2-4: ~0.5  5 (refund): 0.95
3|# drop the leak: refit without refund_issued
3|print(fit(X))                         # 0.88`}}]};
TERMS_X.push(
 ['target leak(?:age)?','A feature set after, or because of, the label itself, e.g. refund_issued when predicting fraud.'],
 ['time leak(?:age)?','Information from after the prediction time reaching training, e.g. through a random split or a feature built on all data.'],
 ['leak(?:age|s|y)?(?! memory)','Information the model will not have at prediction time reaching training, so offline scores are too high.'],
 ['time(?:-based)? split','Train on older rows and test on newer ones, the way the model is used in production.'],
 ['explicit feedback','Feedback the user gives on purpose: a rating, a thumbs-down, a fraud report.'],
 ['implicit feedback','Feedback read from behaviour: a click, an order, time spent on a page.'],
 ['label window','How many days you wait after an event before its label counts as final.'],
 ['(?:negative )?downsampl(?:e|ed|ing)(?! \\()','Keeping only a share of the rows of one class, usually the negatives, to make training cheaper.'],
 ['as-of join|point-in-time(?: join)?','A join that takes, for each event, the last feature value written before the event time.'],
 ['merge_asof','The pandas function for an as-of join: for each left row, the last right row with an earlier or equal key.']);

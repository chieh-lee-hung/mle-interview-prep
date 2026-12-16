const C14=(()=>{
 // scores: legit Normal(0,1), fraud Normal(2.5,1), 1% fraud; p = calibrated P(fraud | s)
 const pi=.01,mu=2.5,L=Math.log(pi/(1-pi));
 const sOf=t=>(Math.log(t/(1-t))-L+mu*mu/2)/mu;
 const above=s=>({f:pi*(1-Phi(s-mu)),g:(1-pi)*(1-Phi(s))});
 const band=(a,b)=>{const A=above(sOf(a)),B=above(sOf(b));return{f:A.f-B.f,g:A.g-B.g}};
 const cost=(t,cfn,cfp)=>{const s=sOf(t);return{fn:1e4*pi*Phi(s-mu)*cfn,fp:1e4*(1-pi)*(1-Phi(s))*cfp}};
 const sAtRate=r=>{let lo=-5,hi=10;for(let i=0;i<60;i++){const m=(lo+hi)/2,a=above(m);a.f+a.g>r?lo=m:hi=m}return lo};
 const W={coef:[.7739,1.3411,.547,-.002008],mean:[.999,.1979,1.1362,451.78],x:[4,1,5,20],base:-4.9893};
 return{pi,mu,sOf,above,band,cost,sAtRate,W}})();
/* C12P: review band cost and load; C12H: random-holdout cost vs label precision */
const C14P=e=>{const N=2e5,a0=1/(200*e),opt=Math.max(a0,Math.min(.7,1/(100*(1-e)))),B=C14.band;
 const c=t=>{const A=B(0,Math.min(a0,t)),S=B(Math.min(a0,t),t),R=B(t,.7),K=B(.7,1);return N*(200*A.f+(S.f+S.g)+200*(1-e)*S.f+3*(R.f+R.g)+10*K.g)},q=t=>{const R=B(t,.7);return N*(R.f+R.g)};
 return{c,q,opt,fit:cap=>{let lo=.001,hi=.7;for(let i=0;i<50;i++){const m=(lo+hi)/2;q(m)>cap?lo=m:hi=m}return Math.max(hi,opt)}}};
const C14H=(b,w)=>{const N=2e5,s=C14.sAtRate(b),lost=1-Phi(s-C14.mu),F=N*C14.pi*lost,Bk=N*b,q=F/Bk;
 const err=h=>100*1.96*Math.sqrt((1-q)/(h*Bk*w*q));return{lost,err,cost:h=>h*(200*F-10*(Bk-F)),need:tg=>1.96**2*(1-q)/(tg*tg*Bk*w*q)}};
LES[14]={t:'Fraud and risk',
cs:[
{t:'Choose the threshold by expected cost',
one:`Missing a fraud and blocking a good customer cost very different amounts, so the threshold should come from those costs. With p = P(fraud), you block when p·C_FN is larger than (1 − p)·C_FP ${K(1)}, which gives the threshold t = C_FP/(C_FP + C_FN) ${K(3)}.`,
fig:{c:3,r:3,n:[['p',0,0,'Calibrated p','P(fraud), ch. 18','on','metric'],['c',0,1,'Error costs','C_FN = amount, C_FP','on','data'],['lab',0,2,'Labelled data','recent, matured','on','data'],['f',1,0.5,'Formula','t = C_FP/(C_FP+C_FN)','on','fn',3],['sw',1,1.5,'Sweep t','cost per threshold','on','fn',2],['t',2,1,'Threshold','t ≈ 5% at €200','on','metric']],
 e:[['p','f','off'],['c','f','off'],['c','sw','off'],['lab','sw','off'],['f','t','off'],['sw','t','off']]},
num:{h:`Approve vs block only: block if p > C_FP/(C_FP + C_FN); €10 vs €200 → 4.8% ${K(3)}`,calc:1},
plot:{alt:'Expected cost per 10,000 payments vs the block threshold on p; 1% fraud, legit scores Normal(0,1), fraud Normal(2.5,1), p calibrated; blocking a good customer costs €10, a missed fraud costs ratio × €10 (illustrative)',in:[{k:'r',l:'C_FN / C_FP',min:2,max:50,step:1,v:20,u:'×'}],
 x:{min:.002,max:.9,log:1,l:'block threshold t on p (log scale)',t:[[.002,'0.2%'],[.01,'1%'],[.05,'5%'],[.2,'20%'],[.9,'90%']]},y:{min:0,max:25000,l:'€ per 10k payments',t:[0,5000,10000,15000,20000,25000]},
 d:v=>{const X=rng(Math.log10(.002),Math.log10(.9),90).map(a=>10**a),cl=y=>Math.min(y,25000),c=t=>C14.cost(t,10*v.r,10),ts=1/(1+v.r),b=c(ts);
  return[{k:'line',p:X.map(t=>[t,cl(c(t).fn)]),c:'hot',dash:1,l:'missed fraud'},{k:'line',p:X.map(t=>[t,cl(c(t).fp)]),c:'mut',dash:1,l:'blocked good'},{k:'line',p:X.map(t=>[t,cl(c(t).fn+c(t).fp)]),c:1,l:'total'},{k:'vx',x:ts,l:'t*',c:3},{k:'dot',x:ts,y:b.fn+b.fp,c:2}]},
 out:v=>{const ts=1/(1+v.r),b=C14.cost(ts,10*v.r,10),s=C14.sOf(ts);return`C_FN = €${10*v.r}: best t = <b>${nf(100*ts,1)}%</b> · cost <b>€${nf(b.fn+b.fp)}</b> per 10k · catches <b>${nf(100*(1-Phi(s-2.5)))}%</b> of fraud`}},
fx:`A missed fraud costs roughly its amount, so one fixed threshold is too strict for small payments and too loose for big ones. Use the amount as C_FN for each payment: with C_FP = €10, a €2,000 payment is blocked above p = 0.5%. This only works if p is a real probability, so calibrate the model first (ch. 18). In the plot, raise the cost ratio and watch the best threshold move left.`,
code:{src:`import numpy as np
rng = np.random.default_rng(0)
n = 1_000_000
y = rng.random(n) < 0.01            # 1% fraud
s = rng.normal(2.5 * y, 1)
p = 1 / (1 + np.exp(-(2.5 * s - 7.72)))  # calibrated
C_FN, C_FP = 200, 10                # € per error

1|# expected cost of a threshold, € per 10k payments
1|def cost(t):                      # € per 10k
1|    blk = p >= t
1|    fn = (y & ~blk).sum()         # missed fraud
1|    fp = (~y & blk).sum()         # good, blocked
1|    return (C_FN * fn + C_FP * fp) / n * 1e4

2|# sweep t: cost at 50 thresholds, keep the cheapest
2|ts = np.linspace(0.01, 0.5, 50)
2|best = ts[np.argmin([cost(t) for t in ts])]
3|# formula: t = C_FP / (C_FP + C_FN)
3|print(best, round(C_FP / (C_FP + C_FN), 3))
# 0.05 0.048
print(round(cost(best)), round(cost(0.5)))
# 8286 14521: 43% cheaper than t = 0.5`}},

{t:'Score, threshold, action',opt:1,
one:`A fraud system has more choices than approve and block. It can ask for a step-up check, such as a one-time code, or send the payment to an analyst. The policy ${K(1)} picks whichever action ${K(2)} has the lowest expected cost, and every review uses analyst time ${K(3)}.`,
fig:{c:3,r:2,n:[['pay',0,0,'Payment','€80, new device','on','data'],['m',1,0,'Model + policy','p = P(fraud)','on','model',1],['ap',2,0,'Approve/step-up','step-up from 0.6%','on','user',2],['rv',1,1,'Manual review','over capacity','hot','user',3],['bl',2,1,'Block','decline','on','fn',2]],
 e:[['pay','m','go'],['m','ap','go',0,'p < 5%'],['m','rv','go',0,'5–70%'],['m','bl','go',0,'≥ 70%']]},
num:{h:`Expected €: approve 200p · step-up 1 + 0.2·200p (stops 80%) · review 3 · block 10(1−p) ${K(1)}`,il:1},
plot:{alt:'200,000 payments a day, 1% fraud; legit scores Normal(0,1), fraud Normal(2.5,1), p calibrated. Missed fraud €200, blocked good €10, review €3 (catches all fraud), step-up €1 and stops the chosen share of fraud. Below the review band: approve or step-up, whichever is cheaper; block from 70%. Right axis: expected cost above the best band with unlimited analysts (illustrative)',
 in:[{k:'t',l:'Review from p ≥',min:.05,max:.6,step:.01,v:.05,f:r=>Math.round(r*100)+'%'},{k:'cap',l:'Analyst capacity',opts:[[1000,'1k/day'],[3000,'3k/day'],[6000,'6k/day']],v:1},{k:'e',l:'Step-up stops',opts:[[.5,'50%'],[.8,'80%'],[.95,'95%']],v:1}],
 x:{min:.05,max:.6,log:1,l:'lower edge of the review band (log scale)',t:[[.05,'5%'],[.1,'10%'],[.2,'20%'],[.4,'40%'],[.6,'60%']]},y:{min:0,max:14000,l:'reviews/day',t:[0,7000,14000]},y2:{min:0,max:60000,l:'extra €/day',t:[0,30000,60000],f:v=>nf(v/1000)+'k'},
 d:v=>{const X=rng(Math.log10(.05),Math.log10(.6),60).map(a=>10**a),P=C14P(v.e),f=P.fit(v.cap),b=P.c(P.opt);const o=[{k:'line',p:X.map(t=>[t,P.q(t)]),c:3,l:'reviews'},{k:'line',p:X.map(t=>[t,P.c(t)-b]),c:1,ax:2,l:'extra cost'},
  {k:'hy',y:v.cap,l:'capacity',c:'hot'},{k:'dot',x:v.t,y:P.q(v.t),c:3},{k:'dot',x:v.t,y:P.c(v.t)-b,c:1,ax:2}];if(f>.05&&f<.6)o.push({k:'vx',x:f,c:'mut',l:'fits'});return o},
 out:v=>{const P=C14P(v.e),q=P.q(v.t),f=P.fit(v.cap),b=P.c(P.opt);return`Band ${Math.round(v.t*100)}–70%: <b>${nf(q)}</b> reviews/day ${ok(q>v.cap?'over capacity':'fits',q<=v.cap)} · fitting ${nf(v.cap)} needs ≥ <b>${nf(f*100)}%</b> and costs <b>+€${nf(Math.max(0,P.c(f)-b))}</b>/day vs unlimited analysts`}},
fx:`The cost-optimal review band ignores one thing: analysts are a fixed team. In the code it sends 6,588 payments a day to review against a capacity of 3,000, so the queue grows and good customers wait. Raise the lower edge of the band until the queue fits capacity, and send the payments below it to step-up instead. In the plot, move the review edge until the reviews fit under the capacity line.`,
code:{src:`import numpy as np
rng = np.random.default_rng(0)
n = 200_000                         # payments, 1 day
y = rng.random(n) < 0.01            # 1% fraud
s = rng.normal(2.5 * y, 1)          # model score
p = 1 / (1 + np.exp(-(2.5 * s - 7.72)))  # calibrated

1|# policy: expected € of each action, per payment
1|cost = np.c_[200 * p,          # approve: fraud lost
1|             1 + 40 * p,       # step-up stops 80%
1|             3 + 0 * p,        # review: analyst time
1|             10 * (1 - p)]     # block: good lost
2|# action: the cheapest one wins
2|acts = np.array(['approve', 'step-up',
2|                 'review', 'block'])
2|a = acts[cost.argmin(1)]    # cuts 0.6%, 5%, 70%
3|# manual review: does the queue fit 3,000 a day?
3|q = (a == 'review').sum()
3|print(q, q <= 3000)    # 6588 False: over capacity`}},

{t:'Adversaries: velocity and graph features',opt:1,
one:`Fraudsters adapt within days, so features that are easy to fake stop working fast. Features that are costly to fake hold up better. Two common ones are velocity ${K(1)}, how often a card was used in the last minutes or hours, and graph features ${K(2)}, such as how many cards one device has used.`,
fig:{c:3,r:3,n:[['ev',0,1,'Payment events','card · device · €','on','queue'],['vel',1,0,'Velocity','per card: 10 min, 24 h','on','fn',1],['gr',1,1,'Graph','cards per device','on','fn',2],['rul',1,2,'Rules','block lists, limits','on','fn'],['m',2,0.5,'Model','retrained weekly','on','model'],['dec',2,2,'Decision','a rule hit overrides','on','svc']],
 e:[['ev','vel','go'],['ev','gr','go'],['ev','rul','go'],['vel','m','go'],['gr','m','go'],['m','dec','go'],['rul','dec','go']]},
num:{h:'A fraud ring: 1 device, 30 cards in an hour; a normal device sees 1–2 cards',il:1},
fx:`Fraudsters probe the model, find what gets through and switch tactics, so a model retrained every quarter decays between retrains. Rules are the fast answer, because a rule can stop a new pattern within hours. The model has to keep up too, so retrain it often on the labels that arrive quickly, such as analyst reviews and fraud reports.`,
code:{src:`import pandas as pd
df = pd.DataFrame({
    'card': ['A','A','B','A','C','D','A'],
    'device': ['d1','d1','d9','d1','d9','d9','d1'],
    'eur': [12, 30, 5, 250, 7, 9, 40],
    'ts': pd.to_datetime(['10:00', '10:03', '10:04',
        '10:06', '10:07', '10:08', '11:30'],
        format='%H:%M')})
1|# velocity: count and € per card, past 10 minutes
1|r = (df.set_index('ts').groupby('card')['eur']
1|       .rolling('10min'))     # past 10 min, per card
1|v = pd.DataFrame({'n_10m': r.count(),
1|                  'eur_10m': r.sum()}).reset_index()
1|df = df.merge(v, on=['card', 'ts'])
2|# graph: distinct cards seen per device so far
2|first = ~df.duplicated(['device', 'card'])
2|df['cards_dev'] = first.groupby(df.device).cumsum()
print(df.drop(columns=['ts', 'eur']))
# card A at 10:06: n_10m 3, eur_10m 292
# card A at 11:30: n_10m 1 (window moved on)
# device d9 at 10:08: cards_dev 3 (B, C, D)`}},

{t:'Selective labels: blocked = unlabelled',opt:1,
one:`When the live model blocks a payment, you never learn whether it was fraud ${K(1)}. Labels exist only for the payments it approved. So offline metrics computed on those labels are biased ${K(2)}, because the fraud the live model caught is missing from them.`,
fig:{c:3,r:3,n:[['pay',0,1,'Payments','all scored','on','data'],['old',1,1,'Live model','blocks top 2%','on','model'],['bl',2,0,'Blocked','no outcome, ever','hot','data',1],['ap',2,1,'Approved','label later (ch. 4)','on','data'],['ho',1,2,'Random holdout','5% of blocks pass','on','fn',3],['ev',2,2,'Eval set','approved + holdout','on','metric',2]],
 e:[['pay','old','go'],['old','bl','cut'],['old','ap','go'],['old','ho','go'],['ap','ev','off'],['ho','ev','off',0,'weight 1/0.05']]},
num:{h:`Block top 2%: 62% of fraud never gets a label ${K(1)}; labelled fraud rate 0.39%, not 1%`,il:1},
plot:{alt:'200,000 payments a day, 1% fraud, scores as in the code; the top scores are blocked. A random holdout of would-be blocks is approved to get labels: its net cost per day (fraud at €200 minus €10 saved per good customer) vs the 95% error on the estimated fraud among blocked payments after the eval window (illustrative)',
 in:[{k:'b',l:'Block rate',min:.005,max:.1,step:.005,v:.02,f:r=>nf(r*100,1)+'%'},{k:'w',l:'Eval window',opts:[[7,'7 days'],[30,'30 days'],[90,'90 days']],v:1},{k:'tg',l:'Target error',opts:[[.05,'±5%'],[.1,'±10%'],[.2,'±20%']],v:1}],
 x:{min:.001,max:.2,log:1,l:'holdout: share of would-be blocks let through (log scale)',t:[[.001,'0.1%'],[.01,'1%'],[.1,'10%']]},y:{min:0,max:50000,l:'€/day',t:[0,25000,50000],f:v=>nf(v/1000)+'k'},y2:{min:0,max:60,l:'± %',t:[0,30,60]},
 d:v=>{const H=C14H(v.b,v.w),X=rng(-3,Math.log10(.2),50).map(a=>10**a),h=H.need(v.tg);const o=[{k:'line',p:X.map(x=>[x,H.cost(x)]),c:3,l:'holdout cost'},{k:'line',p:X.map(x=>[x,H.err(x)]),c:2,ax:2,l:'error'},{k:'hy',y:v.tg*100,ax:2,c:'hot',l:'target'}];
  if(h>=.001&&h<=.2)o.push({k:'vx',x:h,c:'mut'},{k:'dot',x:h,y:H.cost(h),c:3});return o},
 out:v=>{const H=C14H(v.b,v.w),h=H.need(v.tg);return`Block ${nf(v.b*100,1)}%: <b>${nf(100*H.lost)}%</b> of fraud never gets a label · ±${nf(v.tg*100)}% after ${v.w} days needs a <b>${nf(h*100,h<.01?2:1)}%</b> holdout, ≈ <b>€${nf(H.cost(Math.min(h,1)))}</b>/day`}},
fx:`Training and eval sets then hold approved rows only, so the next model never sees the fraud the current one blocks. The fix costs money: let a small random share of would-be blocks through ${K(3)}, weight each by 1/share, and cap the amount. Reject inference, which fills in guessed labels, adds no new evidence. In the plot, set a target error and see how large and how costly the holdout has to be.`,
code:{src:`import numpy as np
from sklearn.metrics import roc_auc_score
rng = np.random.default_rng(0)
n = 500_000
y = rng.random(n) < 0.01                # 1% fraud
old = rng.normal(2.5 * y, 1)            # live model
new = old + rng.normal(1.5 * y, 1)      # candidate
all_ = np.ones(n, bool)
auc = lambda m, w=None: round(roc_auc_score(
    y[m], new[m], sample_weight=w), 3)

1|# blocked: top 2% by the live model, no label
1|blocked = old >= np.quantile(old, 0.98)  # top 2%
1|print(round(y[blocked].sum() / y.sum(), 2))  # 0.62
1|ok = ~blocked                  # only these get labels
1|print(round(y[ok].mean(), 4))  # 0.0039, true 0.01
2|# eval set: AUC on all rows vs approved only
2|print(auc(all_), auc(ok))      # 0.977 0.955: biased
3|# random holdout: 5% of blocks let through
3|h = blocked & (rng.random(n) < 0.05)   # holdout
3|lab = ok | h
3|print(auc(lab, np.where(h, 20, 1)[lab]))  # 0.975`}},

{t:'Explaining a decision: reason codes',opt:1,
one:`Analysts and customers will ask why a payment was blocked, and a score is not an answer. So you split the score into one contribution per feature ${K(1)}, and they add up to the score ${K(2)}. The largest contributions become reason codes ${K(3)}.`,
fig:{c:3,r:2,n:[['x',0,0,'Payment features','velocity, device, €','on','data'],['m',1,0,'Model','log-odds 1.39','on','model'],['sh',1,1,'Contributions','w·(x − x̄) = SHAP','on','fn',1],['rc',2,1,'Reason codes','top 3, fixed texts','on','data',3],['an',2,0,'Analyst · user','why was it blocked?','on','user']],
 e:[['x','m','go'],['m','sh','go'],['sh','rc','go'],['rc','an','go']]},
num:{h:`SHAP: score = average score (base value) + sum of feature contributions ${K(2)}`,src:['SHAP paper (Lundberg & Lee)','https://arxiv.org/abs/1705.07874']},
plot:{alt:'Waterfall in log-odds for the payment in the code (4 payments in 10 min, new device, 20-day-old account); contributions w·(x − mean) of the fitted logistic regression; the slider changes the amount',in:[{k:'a',l:'Amount vs usual',min:.5,max:10,step:.5,v:5,u:'×'}],
 x:{min:-.6,max:5.6,l:'log-odds, from the base value to the score',t:[[0,'base'],[1,'velocity'],[2,'new device'],[3,'amount'],[4,'account age'],[5,'score']]},y:{min:-6,max:5,l:'log-odds',t:[-6,-4,-2,0,2,4]},
 d:v=>{const W=C14.W,x=[4,1,v.a,20],c=W.coef.map((w,i)=>w*(x[i]-W.mean[i]));let s=W.base;const o=[{k:'bar',x:0,w:.6,y0:0,y:s,c:2}];
  c.forEach((d,i)=>{o.push({k:'bar',x:i+1,w:.6,y0:s,y:s+d,c:d>=0?1:'mut',l:(d>=0?'+':'')+nf(d,2)});s+=d});
  o.push({k:'bar',x:5,w:.6,y0:0,y:s,c:'ac',l:nf(s,2)},{k:'hy',y:0,l:'p = 50%',c:'mut'});return o},
 out:v=>{const W=C14.W,x=[4,1,v.a,20],c=W.coef.map((w,i)=>w*(x[i]-W.mean[i])),s=W.base+c.reduce((a,b)=>a+b,0),N=['velocity','new device','amount','account age'],top=c.map((d,i)=>[d,i]).sort((a,b)=>b[0]-a[0])[0][1];return`p = <b>${nf(100/(1+Math.exp(-s)))}%</b> · amount adds <b>${nf(c[2],2)}</b> log-odds · top reason: <b>${N[top]}</b>`}},
fx:`"High model score" tells analysts, customers and auditors nothing they can act on. Map the top contributions to fixed reason texts, such as "card used 4 times in 10 minutes", so the same cause always reads the same way. In lending, some countries require such reasons by law. In the plot, raise the amount and see when it becomes the top reason.`,
code:{src:`import numpy as np
from sklearn.linear_model import LogisticRegression
rng = np.random.default_rng(0)
names = ['n_10m', 'new_device', 'eur_vs_usual',
         'account_days']
n = 50_000
X = np.c_[rng.poisson(1, n), rng.random(n) < 0.2,
          rng.lognormal(0, 0.5, n),
          rng.uniform(0, 900, n)]
logit = (-6 + 0.8 * X[:, 0] + 1.5 * X[:, 1]
         + 0.6 * X[:, 2] - 0.002 * X[:, 3])
y = rng.random(n) < 1 / (1 + np.exp(-logit))
m = LogisticRegression(max_iter=1000).fit(X, y)
x = np.array([4, 1, 5.0, 20])          # one payment
f = m.decision_function                # log-odds
1|# contributions: w·(x − mean), one per feature
1|contrib = m.coef_[0] * (x - X.mean(0))
2|base = f(X.mean(0, keepdims=True))[0]  # base value
2|print(np.isclose(base + contrib.sum(), f([x])[0]))
2|# True: base -4.99 + contributions = 1.39
3|for i in np.argsort(-contrib)[:3]:  # reason codes
3|    print(names[i], round(contrib[i], 2))
# n_10m 2.32 · eur_vs_usual 2.11 · new_device 1.08
# for trees: the shap library, TreeExplainer`}}]};
TERMS_X.push(
 ['C_FN','Cost of a false negative: a fraud that is approved; roughly the payment amount.','c'],
 ['C_FP','Cost of a false positive: a good customer who is blocked.','c'],
 ['step-up','An extra check for a risky but uncertain payment, e.g. a one-time code, instead of blocking it.'],
 ['OTP','One-time password: a short code sent to the customer\'s phone to confirm a payment.','c'],
 ['velocity(?: features?| counts?)?','How often or how much a card, device or account acted in a recent time window, e.g. payments in the last 10 minutes.'],
 ['graph features?','Features from links between entities, e.g. how many cards one device has used.'],
 ['fraud ring','A group of linked accounts, cards or devices run by the same fraudsters.'],
 ['selective labels','Outcomes are seen only for cases the system let through; blocked cases never get a label.'],
 ['reject inference','Filling in guessed labels for blocked or rejected cases, e.g. from a model; it adds no new evidence.'],
 ['random holdout','A small random share of would-be blocked payments that is approved anyway, to learn their true outcome.'],
 ['reason codes?','Short fixed texts naming the main reasons for a decision, e.g. "card used 4 times in 10 minutes".'],
 ['SHAP','Shapley-value explanation: splits one prediction into per-feature contributions that add up to it from the average score.','c']);

const C18=(()=>{
 const N=800,P=200,mu=2;
 const cm=t=>{const tp=P*(1-Phi(t-mu)),fp=N*(1-Phi(t));return{tp,fn:P-tp,fp,tn:N-fp}};
 const prf=t=>{const c=cm(t),p=c.tp+c.fp>1e-9?c.tp/(c.tp+c.fp):1,r=c.tp/P;return{p,r,f:p+r>0?2*p*r/(p+r):0}};
 const T=rng(8,-6,400);
 const roc=T.map(t=>[1-Phi(t),1-Phi(t-mu)]);
 const prec=(pi,f,r)=>pi*r+(1-pi)*f>1e-12?pi*r/(pi*r+(1-pi)*f):1;
 const ap=pi=>{let s=0;for(let i=1;i<roc.length;i++)s+=(roc[i][1]-roc[i-1][1])*prec(pi,roc[i][0],roc[i][1]);return s};
 const sg=x=>1/(1+Math.exp(-x)),lg=p=>Math.log(p/(1-p));
 const ece=a=>{const G=rng(.0005,.9995,2000),bs=[...Array(10)].map(()=>[0,0,0]);
  G.forEach(p=>{const q=sg(a*lg(p)),b=Math.min(9,Math.floor(q*10));bs[b][0]++;bs[b][1]+=p;bs[b][2]+=q});
  return bs.reduce((s,b)=>s+(b[0]?b[0]/G.length*Math.abs(b[1]-b[2])/b[0]:0),0)};
 const dcg=r=>r.reduce((s,v,i)=>s+v/Math.log2(i+2),0);
 /* threshold page with 1,000 items and a share pi of positives; cost = 10·FN + 1·FP */
 const cmp=(t,pi)=>{const P=1000*pi,N=1000-P,tp=P*(1-Phi(t-mu)),fp=N*(1-Phi(t));return{P,N,tp,fn:P-tp,fp,tn:N-fp,cost:10*(P-tp)+fp}};
 /* reliability measured on n held-out rows: p ~ U(0.01, 0.99), y ~ Bernoulli(p), model reports σ(a·logit p) */
 const RW={},CB={},rows=n=>RW[n]||(RW[n]=(()=>{const r=rnd(n+16);return[...Array(n)].map(()=>{const p=.01+.98*r();return[p,r()<p?1:0]})})());
 const cal=(a,n)=>{const k=a+'_'+n;if(CB[k])return CB[k];const bs=[...Array(10)].map(()=>[0,0,0]),R=rows(n);
  for(const[p,y]of R){const q=sg(a*lg(p)),b=Math.min(9,Math.floor(q*10));bs[b][0]++;bs[b][1]+=y;bs[b][2]+=q}
  return CB[k]={pts:bs.filter(b=>b[0]).map(b=>[b[2]/b[0],b[1]/b[0]]),ece:bs.reduce((s,b)=>s+(b[0]?Math.abs(b[1]-b[2])/R.length:0),0)}};
 /* model A: errors N(0, 9); model B: N(0, 1) plus a share s of misses of size m → MAE, RMSE, and the shares where each metric flips */
 const ab=m=>{const am=3*Math.sqrt(2/Math.PI),b=Math.sqrt(2/Math.PI);return{am,mae:s=>(1-s)*b+s*m,rmse:s=>Math.sqrt(1-s+s*m*m),x:[100*8/(m*m-1),100*(am-b)/(m-b)]}};
 return{cm,prf,roc,prec,ap,sg,lg,ece,dcg,cmp,cal,ab}})();
LES[18]={t:'Evaluation metrics',
cs:[
{t:'Precision, recall and the threshold',
one:`A classifier gives each item a score, and a threshold t ${K(1)} turns that score into yes or no. Raising t trades recall for precision ${K(2)}: fewer flags, but more of them right. Precision also falls when positives get rarer, while recall does not.`,
fig:{c:3,r:2,n:[['s',0,0.5,'Scores','one per item','on','data'],['t',1,0.5,'Threshold t','score ≥ t → flag','on','fn',1],['cm',2,0,'Confusion matrix','TP FP FN TN','on','metric',1],['pr',2,1,'Precision/recall','from the 4 counts','on','metric',2]],
 e:[['s','t','go'],['t','cm','go'],['cm','pr','go']]},
num:{h:`P = TP/(TP+FP), R = TP/(TP+FN) ${K(2)} · F1 = 2PR/(P+R) ${K(3)}`,calc:1},
plot:{alt:'1,000 items: negatives scored Normal(0, 1), positives Normal(2, 1), illustrative; right: expected confusion matrix at threshold t. Dashed grey: the threshold with the lowest cost 10·FN + 1·FP.',in:[{k:'t',l:'Threshold t',min:-1.5,max:3.5,step:.1,v:1,f:r=>r.toFixed(1)},{k:'pi',l:'Positives',opts:[[.5,'50%'],[.2,'20%'],[.05,'5%']],v:1}],
 x:{min:-3.5,max:9.3,l:'score (grey: negatives, colour: positives) · confusion matrix',t:[-2,0,2,4,[6.9,'pred +'],[8.4,'pred −']]},y:{min:0,max:420,hide:1},
 d:v=>{const c=C18.cmp(v.t,v.pi),G=rng(-3.5,5.6,120),tb=1-Math.log(10*c.P/c.N)/2;return[
  {k:'area',p:G.map(x=>[x,c.N*npdf(x,0,1)]),c:'mut'},{k:'area',p:G.map(x=>[x,c.P*npdf(x,2,1)]),c:'ac'},{k:'vx',x:tb,c:'mut',l:'min cost'},{k:'vx',x:v.t,l:'t',c:4},
  {k:'cell',x:6.9,y:310,w:1.4,h:180,v:c.tp/c.P,c:1,l:'TP '+Math.round(c.tp)},{k:'cell',x:8.4,y:310,w:1.4,h:180,v:c.fn/c.P,c:'hot',l:'FN '+Math.round(c.fn)},
  {k:'cell',x:6.9,y:110,w:1.4,h:180,v:c.fp/c.N,c:'hot',l:'FP '+Math.round(c.fp)},{k:'cell',x:8.4,y:110,w:1.4,h:180,v:c.tn/c.N,c:1,l:'TN '+Math.round(c.tn)}]},
 out:v=>{const c=C18.cmp(v.t,v.pi),p=c.tp/(c.tp+c.fp),r=c.tp/c.P,tb=1-Math.log(10*c.P/c.N)/2,cb=C18.cmp(tb,v.pi).cost;return`t = ${v.t.toFixed(1)}: precision <b>${nf(p,2)}</b> · recall <b>${nf(r,2)}</b> · F1 <b>${nf(2*p*r/(p+r),2)}</b> · cost 10·FN + FP <b>${nf(c.cost)}</b> (lowest: ${nf(cb)} at t = ${nf(tb,1)})`}},
fx:`With rare positives, accuracy hides the problem. At 1% positives, a model that flags nothing scores 99% accuracy and catches no one. So you report precision and recall instead, and pick t on validation data from what each error costs, for example 10·FN + 1·FP. Drag t in the plot and watch the cost bottom out at the dashed grey line.`,
code:{src:`import numpy as np
from sklearn.metrics import (confusion_matrix,
    precision_score, recall_score, f1_score)
rng = np.random.default_rng(0)
y = np.r_[np.zeros(800), np.ones(200)].astype(int)
s = np.r_[rng.normal(0, 1, 800),   # negatives
          rng.normal(2, 1, 200)]   # positives
print((y == 0).mean())  # 0.8: accuracy, never flag
1|pred = (s >= 1.0).astype(int)   # threshold t = 1
1|tn, fp, fn, tp = confusion_matrix(y, pred).ravel()
1|print(tp, fp, fn, tn)                # 173 132 27 668
2|# precision and recall: from the 4 counts
2|p, r = tp / (tp + fp), tp / (tp + fn)
3|f1 = 2 * p * r / (p + r)    # F1: harmonic mean
2|print(round(p, 2), round(r, 2), round(f1, 2))  # P, R
# 0.57 0.86 0.69
ref = [precision_score(y, pred),
       recall_score(y, pred), f1_score(y, pred)]
print(np.allclose([p, r, f1], ref))  # True
4|for t in [0.5, 1.5, 2.5]:   # higher t: P up, R down
4|    q = s >= t
4|    P, R = y[q].mean(), q[y == 1].mean()
4|    print(t, round(P, 2), round(R, 2))
# P, R: .43 .94 | .75 .68 | .94 .22`}},

{t:'ROC-AUC vs PR-AUC',
one:`To compare models without picking a threshold, you sweep it and draw a curve. The ROC curve ${K(1)} plots recall against false alarms, and the PR curve ${K(2)} plots precision against recall. When positives get rare, ROC-AUC barely moves, but PR-AUC drops.`,
fig:{c:3,r:2,n:[['s',0,0.5,'Scores + labels','all thresholds','on','data'],['roc',1,0,'ROC curve','recall vs false alarms','on','fn',1],['pr',1,1,'PR curve','precision vs recall','on','fn',2],['auc',2,0,'ROC-AUC','same at 1% positives','hot','metric',1],['ap',2,1,'PR-AUC (AP)','drops at 1% positives','on','metric',2]],
 e:[['s','roc','go'],['s','pr','go'],['roc','auc','go'],['pr','ap','go']]},
num:{h:'ROC-AUC = chance a random positive outscores a random negative: P(s⁺ > s⁻) + ½·P(s⁺ = s⁻)',src:['ROC, Wikipedia','https://en.wikipedia.org/wiki/Receiver_operating_characteristic']},
plot:{alt:'Negatives Normal(0,1), positives Normal(2,1), illustrative. Left: ROC curve; right: PR curve; dots = current threshold; dashed = random model',in:[{k:'t',l:'Threshold t',min:-1.5,max:3.5,step:.1,v:1,f:r=>r.toFixed(1)},{k:'pi',l:'Positives',opts:[[.5,'50%'],[.2,'20%'],[.01,'1%']],v:1}],
 x:{min:0,max:2.25,l:'left: ROC (TPR vs FPR) · right: PR (precision vs recall)',t:[[0,'0'],[.5,'FPR'],[1,'1'],[1.25,'0'],[1.75,'recall'],[2.25,'1']]},y:{min:0,max:1,t:[0,.5,1]},
 d:v=>{const f=1-Phi(v.t),r=1-Phi(v.t-2);return[
  {k:'line',p:[[0,0],[1,1]],c:'mut',dash:1,w:1.2},{k:'line',p:C18.roc,c:1,l:'ROC'},
  {k:'line',p:[[1.25,v.pi],[2.25,v.pi]],c:'mut',dash:1,w:1.2},{k:'line',p:C18.roc.map(q=>[1.25+q[1],C18.prec(v.pi,q[0],q[1])]),c:2,l:'PR'},
  {k:'dot',x:f,y:r,c:1},{k:'dot',x:1.25+r,y:C18.prec(v.pi,f,r),c:2}]},
 out:v=>`ROC-AUC <b>0.92</b> at every base rate · PR-AUC (AP) <b>${nf(C18.ap(v.pi),2)}</b> (random model: ${nf(v.pi,2)})`},
fx:`ROC-AUC can look great while most flags are wrong. At 1% positives it stays at 0.92, because the false-alarm rate divides by the huge number of negatives. Precision does not, so it shows those false alarms. Under heavy imbalance, report PR-AUC ${K(2)} and the precision at your operating threshold. Set the positives to 1% in the plot: only the PR curve falls.`,
code:{src:`import numpy as np
from sklearn.metrics import (roc_auc_score,
    average_precision_score)
rng = np.random.default_rng(0)
def data(n_pos, n_neg):
    s = np.r_[rng.normal(2, 1, n_pos),
              rng.normal(0, 1, n_neg)]
    return np.r_[np.ones(n_pos), np.zeros(n_neg)], s
1|def auc(y, s):     # ROC-AUC: P(s⁺ > s⁻), ties count ½
1|    d = s[y == 1][:, None] - s[y == 0]   # all pairs
1|    return (d > 0).mean() + 0.5 * (d == 0).mean()
y, s = data(200, 800)
1|a = auc(y, s)  # ROC-AUC
1|print(round(a, 3), np.isclose(a, roc_auc_score(y, s)))
# 0.933 True
yt = np.array([1, 0, 1, 0])
st = np.array([1, 1, 2, 0])          # a tied pair
print(auc(yt, st), roc_auc_score(yt, st))  # 0.875 x2
2|for n_neg in [200, 2_000, 20_000]:  # 50%, 9%, 1% pos
2|    y, s = data(200, n_neg)
2|    roc = roc_auc_score(y, s)
2|    pr = average_precision_score(y, s)  # PR-AUC (AP)
2|    print(n_neg, round(roc, 2), round(pr, 2))
# 200 .91 .92 | 2000 .93 .68 | 20000 .93 .26`}},

{t:'Calibration',
one:`Sometimes the score itself is read as a probability, for example in an expected-cost calculation. A calibrated model means what it says: of all cases scored 0.8, about 80% are positive. A model ${K(1)} can rank well and still be badly calibrated.`,
fig:{c:3,r:2,n:[['m',0,0.5,'Model','scores q','on','model',1],['b',1,0,'Bin by score','10 bins','on','fn',2],['e',2,0,'ECE','gap per bin','hot','metric',2],['h',1,1,'Held-out data','labels','','data'],['pl',2,1,'Platt scaling','logistic fit on scores','on','fn',3]],
 e:[['m','b','go'],['b','e','go'],['m','pl','go'],['h','pl','off']]},
num:{h:'ECE = Σ_bins (share of cases)·|share positive − mean score| (binary form)',src:['Guo et al. 2017','https://arxiv.org/abs/1706.04599']},
plot:{alt:'Reliability diagram measured on n held-out rows: true probabilities uniform on (0.01, 0.99), labels drawn from them, the model reports σ(a·logit p); illustrative. Line: the true curve; dots: the 10 measured bins; dashed: perfect calibration.',in:[{k:'a',l:'Sharpness a',min:.4,max:3,step:.1,v:2,f:r=>r.toFixed(1)},{k:'n',l:'Held-out rows',opts:[[200,'200'],[2000,'2,000'],[10000,'10,000']],v:2}],
 x:{min:0,max:1,l:'predicted probability',t:[0,.5,1]},y:{min:0,max:1,l:'share positive',t:[0,.5,1]},
 d:v=>[{k:'line',p:[[0,0],[1,1]],c:'mut',dash:1,w:1.2},{k:'line',p:rng(.005,.995,120).map(q=>[q,C18.sg(C18.lg(q)/v.a)]),c:1,l:'true'},{k:'sc',p:C18.cal(v.a,v.n).pts,c:2,r:4.5,op:.85}],
 out:v=>{const m=C18.cal(v.a,v.n).ece,f=C18.cal(1,v.n).ece,t=C18.ece(v.a),g=m>2*f;return`Measured ECE <b>${nf(m,3)}</b> (true ${nf(t,3)}) · a calibrated model (a = 1) measures <b>${nf(f,3)}</b> on ${nf(v.n)} rows → ${ok(g?'real miscalibration':'within the noise of '+nf(v.n)+' rows',g)}`}},
fx:`Scores often stop being probabilities without anyone noticing: after downsampling or class weights, and from SVMs or random forests. You check with a reliability diagram and ECE ${K(2)} on enough held-out rows; on 200 rows, noise alone can look like miscalibration. Then fit Platt scaling ${K(3)} or isotonic regression (CalibratedClassifierCV) on held-out data, or temperature scaling for neural nets.`,
code:{src:`import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
rng = np.random.default_rng(0)
p = rng.uniform(0.01, 0.99, 20_000)  # true prob.
y = rng.random(20_000) < p
1|# model: scores q, overconfident
1|q = 1 / (1 + np.exp(-2 * np.log(p / (1 - p))))
2|# ECE: bin by score, gap per bin
2|def ece(q, y, n=10):
2|    b = np.minimum((q * n).astype(int), n - 1)
2|    return sum((b == i).mean()
2|               * abs(y[b == i].mean()
2|                     - q[b == i].mean())
2|               for i in np.unique(b))
3|# Platt scaling: CalibratedClassifierCV, sigmoid
3|z = np.log(q / (1 - q)).reshape(-1, 1)
3|cal = LogisticRegression().fit(z[:10_000], y[:10_000])
3|q2 = cal.predict_proba(z[10_000:])[:, 1]  # Platt
yt, q1 = y[10_000:], q[10_000:]
print(round(ece(q1, yt), 3), round(ece(q2, yt), 3))
# 0.093 0.009
print(np.isclose(roc_auc_score(yt, q1),
                 roc_auc_score(yt, q2)))  # True`}},

{t:'Regression: MAE, RMSE, MAPE',
one:`A regression model is judged by how its errors add up, and there are three common ways. MAE ${K(1)} averages their sizes. RMSE ${K(2)} squares them first, so one big miss dominates. MAPE ${K(3)} divides each error by the true value, which makes it a percentage.`,
fig:{c:3,r:2,n:[['e',0,0.5,'Errors','prediction − truth','on','data'],['mae',1,0,'MAE','robust to outliers','on','metric',1],['rmse',1,1,'RMSE','punishes big misses','on','metric',2],['mape',2,0.5,'MAPE','÷ true value, breaks at 0','hot','metric',3]],
 e:[['e','mae','go'],['e','rmse','go'],['e','mape','go']]},
num:{h:'Nine errors of 2, one of 20: MAE 3.8, RMSE 6.6',calc:1},
plot:{alt:'Model A: every error Normal(0, 3²). Model B: errors Normal(0, 1), but a share of rows missed by a fixed size (illustrative). Dashed: A; solid: B; shaded: where MAE and RMSE pick different models.',in:[{k:'s',l:'B misses badly',min:0,max:10,step:.5,v:3,u:'%',f:r=>r.toFixed(1)},{k:'m',l:'Miss size',opts:[[10,'10'],[20,'20'],[50,'50']],v:1}],
 x:{min:0,max:10,l:'share of rows B misses badly (%)',t:[0,2,4,6,8,10]},y:{min:.5,max:20,log:1,l:'error',t:[[1,'1'],[3,'3'],[10,'10']]},
 d:v=>{const G=rng(0,10,101),M=C18.ab(v.m),o=[];const[r,a]=M.x;if(r<10)o.push({k:'band',p:[[r,.5,20],[Math.min(a,10),.5,20]],c:'hot',op:.08});
  return o.concat([{k:'hy',y:3,c:2},{k:'hy',y:M.am,c:1},{k:'txt',x:.15,y:3*1.12,l:'A: RMSE',a:'start',c:2},{k:'txt',x:.15,y:M.am*.78,l:'A: MAE',a:'start',c:1},
   {k:'line',p:G.map(s=>[s,M.mae(s/100)]),c:1,l:'B: MAE'},{k:'line',p:G.map(s=>[s,M.rmse(s/100)]),c:2,l:'B: RMSE'},{k:'dot',x:v.s,y:M.mae(v.s/100),c:1},{k:'dot',x:v.s,y:M.rmse(v.s/100),c:2}])},
 out:v=>{const M=C18.ab(v.m),s=v.s/100,a=M.mae(s),r=M.rmse(s),pa=a<M.am?'B':'A',pr=r<3?'B':'A';return`MAE picks <b>${pa}</b> (B ${nf(a,2)} vs A ${nf(M.am,2)}) · RMSE picks <b>${pr}</b> (B ${nf(r,2)} vs A 3.00) → ${ok(pa===pr?'they agree':'the metric picks the model',pa===pr)}`}},
fx:`MAPE ${K(3)} breaks when a true value is near zero, such as a day with zero sales. One tiny denominator then takes over the average: in the code, one true value of 0.01 turns 0.076 into 520. Use MAE instead, or WAPE, which is Σ|error| / Σ|true value|. In the plot, raise the share of bad misses and see RMSE ${K(2)} change its pick long before MAE does.`,
code:{src:`import numpy as np
from sklearn.metrics import (mean_absolute_error,
    root_mean_squared_error,
    mean_absolute_percentage_error as mape_sk)

y = np.full(10, 50.0)                    # true values
yhat = y + np.r_[np.full(9, 2.0), 20.0]  # 1 miss
err = yhat - y
1|# MAE: robust to outliers
1|mae = np.abs(err).mean()
2|# RMSE: punishes big misses
2|rmse = np.sqrt((err ** 2).mean())
3|# MAPE: divide by the true value
3|mape = np.abs(err / y).mean()
print(round(mae, 2), round(rmse, 2), round(mape, 3))
# 3.8 6.6 0.076
ref = [mean_absolute_error(y, yhat),
       root_mean_squared_error(y, yhat),
       mape_sk(y, yhat)]
print(np.allclose([mae, rmse, mape], ref))  # True
3|y[0] = 0.01              # one true value near zero
3|print(round(np.abs((yhat - y) / y).mean()))  # 520`}},

{t:'Ranking: recall@k, MRR, NDCG',
one:`A ranked list is judged mostly by its top k results, because that is what people see. Recall@k ${K(3)} is the share of relevant items that made it into the top k. MRR ${K(4)} averages 1 / rank of the first hit. NDCG ${K(2)} uses graded labels and weighs the top more.`,
fig:{c:3,r:2,n:[['q',0,0.5,'Query','one search','on','user'],['r',1,0.5,'Ranked list','5 results','on','data'],['d',2,0,'DCG','gains, cut by position','on','metric',1],['n',2,1,'NDCG','DCG / ideal DCG','on','metric',2]],
 e:[['q','r','go'],['r','d','off'],['d','n','off']]},
num:{h:'DCG@k = Σᵢ relᵢ / log₂(i+1) (or gain 2^rel − 1); NDCG = DCG / ideal DCG',src:['scikit-learn ndcg_score','https://scikit-learn.org/stable/modules/generated/sklearn.metrics.ndcg_score.html']},
plot:{alt:'Five results with relevance 3, 2, 1, 0, 0 in different orders. Bars: each position’s gain rel / log2(i+1); grey: the ideal order',in:[{k:'o',l:'Order',opts:[[[3,2,1,0,0],'ideal'],[[2,3,0,1,0],'top 2 swapped'],[[0,0,3,2,1],'best at 3'],[[0,1,0,2,3],'reversed']],v:1}],
 x:{min:.4,max:5.6,l:'position i in the result list',t:[1,2,3,4,5]},y:{min:0,max:3.4,l:'gain',t:[0,1,2,3]},
 d:v=>[...[3,2,1,0,0].map((r,i)=>({k:'bar',x:i+1,w:.8,y:r/Math.log2(i+2),c:'mut',op:.25})),
  ...v.o.map((r,i)=>({k:'bar',x:i+1,w:.5,y:r/Math.log2(i+2),c:1,l:'rel '+r}))],
 out:v=>{const d=C18.dcg(v.o),id=C18.dcg([3,2,1,0,0]),f=v.o.findIndex(r=>r>0)+1,h=v.o.slice(0,2).filter(r=>r>0).length;return`DCG <b>${nf(d,2)}</b> / ideal <b>${nf(id,2)}</b> = NDCG <b>${nf(d/id,3)}</b> · RR <b>${nf(1/f,2)}</b> · P@2 <b>${h}/2</b> · R@2 <b>${h}/3</b>`}},
fx:`Recall@k and MRR count a hit as a hit, so a perfect result and a weak match score the same. When your labels are graded, for example order = 3 and click = 1, report NDCG@k ${K(2)}. It divides each gain by log₂ of the position plus one ${K(1)}, then normalizes by the ideal order. Swap the top two results in the plot and NDCG drops only to 0.908.`,
code:{src:`import numpy as np
from sklearn.metrics import ndcg_score
1|# DCG: gains, cut by position
1|rel = np.array([2, 3, 0, 1, 0])  # in ranked order
1|disc = np.log2(np.arange(2, 7))  # log2(i+1)
1|dcg = (rel / disc).sum()
2|# NDCG: DCG / ideal DCG
2|idcg = (np.sort(rel)[::-1] / disc).sum()
2|print(round(dcg, 2), round(idcg, 2))  # 4.32 4.76
2|print(round(dcg / idcg, 3))           # NDCG 0.908
scores = np.array([5, 4, 3, 2, 1])  # ranker scores
sk = ndcg_score([rel], [scores])
print(np.isclose(dcg / idcg, sk))     # True
2|g = 2 ** rel - 1                # other common gain
2|ng = (g / disc).sum() / (np.sort(g)[::-1]/disc).sum()
2|print(round(ng, 3))                   # 0.835
3|# precision@k and recall@k, here k = 2
3|hit = rel > 0
3|p2, r2 = hit[:2].mean(), hit[:2].sum() / hit.sum()
3|print(p2, round(r2, 3))
# precision@2 1.0, recall@2 0.667
4|# MRR: mean of 1 / rank of the first hit
4|first = np.array([1, 3, 2])  # 1st-hit rank, 3 queries
4|print(round((1 / first).mean(), 3))  # MRR 0.611`}}
]};
TERMS_X.push(
 ['(?<!(?:mixed|lower|higher|half|full|single|double|reduced) )precision(?!@)','Of the items flagged positive, the share that really are positive: TP / (TP + FP).'],
 ['recall','Of the real positives, the share that are flagged: TP / (TP + FN).'],
 ['F1','Harmonic mean of precision and recall, 2PR / (P + R): high only when both are high.','c'],
 ['confusion matri(?:x|ces)','A 2×2 table of counts: true and false positives (TP, FP), true and false negatives (TN, FN).'],
 ['TP|FP|FN|TN','True positive, false positive, false negative, true negative: the four cells of the confusion matrix.','c'],
 ['TPR|FPR','TPR = recall. FPR = FP / (FP + TN): the share of negatives wrongly flagged.','c'],
 ['ECE','Expected calibration error: bin the scores, average |share positive − mean score| weighted by bin size. Depends on the bin count.','c'],
 ['temperature scaling','Calibration for neural nets: divide the logits by one number τ, fitted on held-out data.'],
 ['precision@(?:k|\\d+)','Of the top k results, the share that are relevant.'],
 ['macro|micro','Multi-class averaging. Macro: compute the metric per class, then average. Micro: pool all counts first.'],
 ['accuracy','The share of all predictions that are correct. Misleading when one class is rare.'],
 ['reliability diagram','Per score bin, the real share of positives against the mean predicted score. Calibrated points lie on the diagonal.'],
 ['Platt scaling|Platt','Calibration by fitting a logistic regression from the model score to the label, on held-out data.'],
 ['isotonic regression|isotonic','Calibration by fitting a non-decreasing step function from score to probability.'],
 ['MAE','Mean absolute error: the average of |prediction − truth|.','c'],
 ['RMSE','Root mean squared error: square the errors, average, take the square root. Big errors weigh more.','c'],
 ['MAPE','Mean absolute percentage error: the average of |error| / |true value|. Breaks when true values are near 0.','c'],
 ['WAPE','Weighted absolute percentage error: Σ|error| / Σ|true value|. Stays finite when single true values are 0.','c'],
 ['MRR','Mean reciprocal rank: the average over queries of 1 / (rank of the first relevant result).','c'],
 ['DCG','Discounted cumulative gain: the sum of each result’s gain (relevance, or 2^rel − 1) divided by log₂(position + 1).','c']);

const C17=(()=>{
 const hub=(e,d)=>Math.abs(e)<=d?e*e/2:d*(Math.abs(e)-d/2);
 const sm=a=>{const m=Math.max(...a),e=a.map(x=>Math.exp(x-m)),s=e.reduce((p,q)=>p+q,0);return e.map(x=>x/s)};
 const sp=z=>Math.log1p(Math.exp(-Math.abs(z)))+Math.max(z,0);   // softplus(z) = log(1 + e^z)
 const S=[1.5,.3,-.2,-1],P=S.map(s=>1/(1+Math.exp(-s)));
 const rk=c=>{const t=S.map(s=>s+c);
  const point=t.reduce((a,s,i)=>a+(i?sp(s):sp(-s)),0)/4;
  const pair=t.slice(1).reduce((a,s)=>a+sp(-(t[0]-s)),0)/3;
  const m=Math.max(...t),lse=m+Math.log(t.reduce((a,s)=>a+Math.exp(s-m),0));
  return[point,pair,lse-t[0]]};
 /* softmax applied twice: model outputs probs [p, rest equal], F.cross_entropy treats them as logits → [loss, gradient on the true logit] */
 const ds=(p,C)=>{const q=(1-p)/(C-1),P=[p,q],s0=Math.exp(p)/(Math.exp(p)+(C-1)*Math.exp(q)),sq=(1-s0)/(C-1),dot=(s0-1)*p+(C-1)*sq*q;return[Math.log(Math.exp(p)+(C-1)*Math.exp(q))-p,p*((s0-1)-dot)]};
 return{hub,sm,rk,ds,z:[2,1,.1]}})();
/* Huber: fit one constant to 40 targets, N(0, 1) plus a share of bad labels near +10; 300 data sets; error of the fit vs the true centre 0 */
const C17H=(()=>{const M={},LD=rng(-1,1.5,16);
 const fit=(y,d)=>{let a=-3,b=12;for(let it=0;it<22;it++){const c=(a+b)/2;let g=0;for(const v of y)g+=Math.max(-d,Math.min(d,v-c));g>0?a=c:b=c}return(a+b)/2};
 const sim=o=>M[o]||(M[o]=(()=>{const r=rnd(15+o*1000),S=[...Array(300)].map(()=>[...Array(40)].map(()=>r()<o?10+2*gauss(r):gauss(r)));
  const rm=f=>Math.sqrt(S.reduce((a,y)=>a+f(y)**2,0)/S.length),A={};
  return{mean:rm(y=>y.reduce((a,b)=>a+b,0)/y.length),med:rm(y=>qtl(y,.5)),hub:LD.map(l=>[10**l,rm(y=>fit(y,10**l))]),at:d=>A[d]??(A[d]=rm(y=>fit(y,d)))}})());
 return{sim}})();
/* focal loss: share of the total loss by p_t, for a model with negative logits N(−4, 1.5²) and positive logits N(1, 1.5²); α = 1 */
const C17F=(()=>{const r=rnd(1515),neg=[...Array(3000)].map(()=>1/(1+Math.exp(-(4+1.5*gauss(r))))),pos=[...Array(3000)].map(()=>1/(1+Math.exp(-(1+1.5*gauss(r)))));
 const M={};return{run:(pi,g)=>{const k=pi+'_'+g;if(M[k])return M[k];const h=Array(20).fill(0);let tot=0,easy=0,P=0;
  for(const[a,w,isP]of[[neg,1-pi,0],[pos,pi,1]])for(const pt of a){const l=w*(1-pt)**g*-Math.log(pt);h[Math.min(19,Math.floor(pt*20))]+=l;tot+=l;if(pt>.9)easy+=l;if(isP)P+=l}
  return M[k]={h:h.map((v,i)=>[i*.05+.025,100*v/tot]),easy:100*easy/tot,pos:100*P/tot}}}})();
LES[17]={t:'Loss functions',
cs:[
{t:'MSE, MAE and Huber',
one:`When one target is far off, the loss decides how much it matters. Take the best constant guess for targets 1, 2, 3, 4, 100: MSE ${K(1)} picks the mean, 22, and MAE ${K(2)} picks the median, 3. Huber ${K(3)} sits between, squared up to δ and linear beyond.`,
fig:{c:2,r:3,n:[['y',0,1,'Targets','1, 2, 3, 4, 100','on','data'],['mse',1,0,'MSE','best guess: mean 22','on','metric',1],['mae',1,1,'MAE','best guess: median 3','on','metric',2],['hub',1,2,'Huber','gradient capped at ±δ','on','metric',3]],
 e:[['y','mse','go'],['y','mae','go'],['y','hub','go']]},
num:{h:'Huber(e) = ½e² if |e| ≤ δ, else δ(|e| − ½δ); its gradient never exceeds δ',calc:1},
plot:{alt:'Fit one constant to 40 targets: N(0, 1) plus a share of bad labels near +10 (illustrative); 300 data sets. Curve: error of the Huber fit vs δ; dashed: the mean (MSE) and the median (MAE).',in:[{k:'d',l:'Huber δ',min:-1,max:1.5,step:.1,v:0,f:r=>nf(10**r,r<0?2:1)},{k:'o',l:'Bad labels',opts:[[0,'0%'],[.05,'5%'],[.2,'20%']],v:1}],
 x:{min:.1,max:31.6,log:1,l:'δ (log scale)',t:[[.1,'0.1'],[1,'1'],[10,'10']]},y:{min:.12,max:3,log:1,l:'fit error',t:[[.2,'0.2'],[.5,'0.5'],[2,'2']]},
 d:v=>{const S=C17H.sim(v.o),b=S.hub.reduce((a,q)=>q[1]<a[1]?q:a);const hi=S.mean>S.med;return[{k:'hy',y:S.mean,c:1},{k:'hy',y:S.med,c:2},{k:'txt',x:.11,y:S.mean*(hi?1.08:.76),l:'MSE → mean',a:'start',c:1},{k:'txt',x:.11,y:S.med*(hi?.76:1.08),l:'MAE → median',a:'start',c:2},{k:'line',p:S.hub,c:3,w:2.6,l:'Huber'},{k:'vx',x:b[0],c:'mut',l:'best δ'},{k:'dot',x:10**v.d,y:S.at(10**v.d),c:3}]},
 out:v=>{const S=C17H.sim(v.o),h=S.at(10**v.d),b=S.hub.reduce((a,q)=>q[1]<a[1]?q:a),g=h<=b[1]*1.05;return`δ = ${nf(10**v.d,2)}: fit error <b>${nf(h,3)}</b> · mean (MSE) <b>${nf(S.mean,3)}</b> · median (MAE) <b>${nf(S.med,3)}</b> · best δ ≈ ${nf(b[0],1)} → ${ok(g?'near the best':'off the best δ',g)}`}},
fx:`A few huge errors, from outliers or bad labels, dominate MSE and its gradients, so the fit bends toward them. Huber or MAE limits that pull. With Huber ${K(3)} you set δ around the size of a normal error, so ordinary errors keep smooth squared gradients and only the large ones are capped. Raise the bad labels in the plot and watch the error of the mean grow much faster.`,
code:{src:`import torch
import torch.nn.functional as F
y = torch.tensor([1., 2., 3., 4., 100.])  # outlier
c = torch.linspace(0, 100, 10001)[:, None]  # guesses
1|# MSE: the best guess is the mean
1|mse = ((c - y) ** 2).mean(1)
1|print(c[mse.argmin()].item(), y.mean().item())
1|# 22.0 22.0
2|# MAE: the best guess is the median
2|mae = (c - y).abs().mean(1)
2|print(c[mae.argmin()].item(), y.median().item())
2|# 3.0 3.0

3|# Huber: squared up to δ, linear beyond
3|def huber(e, d=1.0):
3|    a = e.abs()
3|    return torch.where(a <= d, e**2 / 2, d*(a - d/2))
pred = torch.tensor([1.5, 2., 0., 4., 10.])
ref = F.huber_loss(pred, y, reduction="none")
print(torch.allclose(huber(pred - y), ref)) # True
3|# Huber: gradient capped at ±δ = 1
3|e = torch.tensor([0.5, 90.], requires_grad=True)
3|huber(e).sum().backward()
3|print(e.grad)        # tensor([0.5000, 1.0000])`}},

{t:'Softmax and cross-entropy',
one:`A classifier outputs raw scores z, called logits. Softmax turns them into probabilities p, and cross-entropy ${K(3)} is −log p of the true class. Computing exp(z) directly can overflow, so you get log p as z − logsumexp(z) ${K(1)}${K(2)} instead. The gradient on the logits is then simply p − y ${K(4)}, with y the one-hot target.`,
fig:{c:3,r:2,n:[['z',0,0,'Logits z','raw score per class','on','data'],['lse',1,0,'logsumexp','log Σ e^z, no overflow','on','fn',1],['lp',2,0,'Log-softmax','z − logsumexp(z)','on','fn',2],['ce',2,1,'Cross-entropy','−log p[true class]','on','metric',3],['nv',0,1,'Naive exp(z)','e^1000 = inf → NaN','hot','fn'],['g',1,1,'Gradient on z','p − y','on','fn',4]],
 e:[['z','lse','go'],['lse','lp','go'],['lp','ce','go'],['z','nv','slow'],['ce','g','go']]},
num:{h:'z = [2, 1, 0.1] → p = [0.66, 0.24, 0.10]; true class 0: loss = −ln 0.66 = 0.42',calc:1},
plot:{alt:'Cross-entropy as the model’s probability p for the true class changes (the other C − 1 classes share 1 − p). Red: the bug of a softmax in the model, so F.cross_entropy applies softmax a second time.',in:[{k:'p',l:'p(true class)',min:.01,max:.99,step:.01,v:.66,f:r=>r.toFixed(2)},{k:'c',l:'Classes C',opts:[[3,'3'],[10,'10'],[1000,'1,000']],v:0}],
 x:{min:0,max:1,l:'predicted probability of the true class',t:[0,.5,1]},y:{min:0,max:7,l:'loss',t:[0,3,6]},
 d:v=>{const G=rng(.007,1,120);return[{k:'line',p:G.map(p=>[p,-Math.log(p)]),c:3},{k:'txt',x:.06,y:3.6,l:'−ln p (correct)',a:'start',c:3},{k:'line',p:G.map(p=>[p,C17.ds(p,v.c)[0]]),c:'hot',w:2.4,l:'softmax twice'},{k:'hy',y:C17.ds(1,v.c)[0],c:'mut'},{k:'dot',x:v.p,y:-Math.log(v.p),c:3},{k:'dot',x:v.p,y:C17.ds(v.p,v.c)[0],c:'hot'}]},
 out:v=>{const[l,g]=C17.ds(v.p,v.c);return`C = ${nf(v.c)}, p = ${v.p.toFixed(2)}: loss <b>${nf(-Math.log(v.p),2)}</b>, softmax twice <b>${nf(l,2)}</b> (floor ${nf(C17.ds(1,v.c)[0],2)}) · gradient on the true logit <b>${nf(v.p-1,2)}</b> vs <b>${nf(g,3)}</b>`}},
fx:`A common bug is a softmax at the end of the model when the loss is F.cross_entropy. The loss then applies softmax again to numbers squashed into [0, 1], so it cannot get near 0 and the gradients shrink; move p in the plot to compare the curves. Return raw logits instead, because F.cross_entropy does the log-softmax ${K(2)} inside, just as BCEWithLogitsLoss does the sigmoid.`,
code:{src:`import torch
import torch.nn.functional as F
torch.set_printoptions(precision=2)
z = torch.tensor([[2.0, 1.0, 0.1],
                  [1000., 0., -5.]])   # logits (B, C)
y = torch.tensor([0, 1])               # true classes

naive = z.exp() / z.exp().sum(-1, keepdim=True)
print(naive[1])        # tensor([nan, 0., 0.])
1|# logsumexp: subtract the max, so no overflow
1|m = z.max(-1, keepdim=True).values
1|lse = m + (z - m).exp().sum(-1, keepdim=True).log()
2|# log-softmax: z − logsumexp(z)
2|logp = z - lse
2|print(torch.allclose(logp, F.log_softmax(z, -1)))
2|# True
3|# cross-entropy: −log p of the true class
3|loss = -logp[torch.arange(2), y].mean()
3|print(loss, F.cross_entropy(z, y))
3|# tensor(500.21) tensor(500.21)
print(logp[0].exp())   # tensor([0.66, 0.24, 0.10])
4|# gradient on the logits: p − y, mean over B rows
4|z.requires_grad_(); F.cross_entropy(z, y).backward()
4|g = (logp.exp() - F.one_hot(y, 3)) / len(y)
4|print(torch.allclose(z.grad, g))   # True`}},

{t:'Imbalance: class weights, focal loss',
one:`When positives are rare, the many easy negatives make up most of the loss, and the model learns little about the rare class. Class weights ${K(1)} make each positive count more. Focal loss ${K(2)} multiplies each term by (1 − p_t)^γ, so easy examples fade out.`,
fig:{c:3,r:2,n:[['ez',0,0,'Easy negatives','many, p_t ≈ 0.99','','data'],['hd',0,1,'Rare positives','few, p_t low','on','data'],['w',1,1,'Class weight','× w for positives','on','fn',1],['fl',1,0,'(1 − p_t)^γ','easy → weight ≈ 0','on','fn',2],['L',2,0.5,'Loss','mean over batch','on','metric']],
 e:[['ez','fl','go'],['hd','w','go'],['fl','L','go'],['w','L','go']]},
num:{h:'γ = 2: an easy example with p_t = 0.9 keeps (1 − 0.9)² = 1% of its loss',src:['Focal loss paper (Lin et al.)','https://arxiv.org/abs/1708.02002']},
plot:{alt:'Share of the total loss from examples at each p_t (bins of 0.05), for a model whose negative logits are N(−4, 1.5²) and positive logits N(1, 1.5²); illustrative, α = 1. Dashed: plain cross-entropy (γ = 0).',in:[{k:'g',l:'γ',min:0,max:5,step:.5,v:2,f:r=>r.toFixed(1)},{k:'pi',l:'Positives',opts:[[.1,'10%'],[.01,'1%'],[.001,'0.1%']],v:1}],
 x:{min:0,max:1,l:'p_t = probability of the true class',t:[0,.5,.9,1]},y:{min:0,max:32,l:'% of loss',t:[0,15,30]},
 d:v=>[{k:'line',p:C17F.run(v.pi,0).h,c:'mut',dash:1,l:'CE'},{k:'area',p:C17F.run(v.pi,v.g).h,c:2},{k:'vx',x:.9,c:'mut',l:'easy →'}],
 out:v=>{const a=C17F.run(v.pi,v.g),b=C17F.run(v.pi,0);return`γ = ${v.g.toFixed(1)}: easy examples (p_t > 0.9) carry <b>${nf(a.easy,1)}%</b> of the loss (CE: ${nf(b.easy,1)}%) · the rare positives <b>${nf(a.pos,1)}%</b> (CE: ${nf(b.pos,1)}%)`}},
fx:`Both tricks change what the model optimizes, so its scores stop matching the observed rates. With pos_weight 4, for example, it predicts more positives than there are. That is fine if you only rank, but if anyone reads the scores as probabilities, recalibrate them on validation data first. Raise γ in the plot and watch the share of loss from easy examples shrink.`,
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)
s = torch.randn(8) * 3                  # logits
y = (torch.rand(8) < 0.25).float()      # labels
bce = F.binary_cross_entropy_with_logits
1|w = torch.tensor(4.0)  # class weight on positives
1|a = bce(s, y, pos_weight=w)
1|b = -(w * y * F.logsigmoid(s)
1|      + (1 - y) * F.logsigmoid(-s)).mean()
1|print(torch.allclose(a, b))   # True

2|def focal(s, y, g=2.0, al=0.25):  # (1 − p_t)^γ
2|    lp_t = F.logsigmoid(torch.where(y == 1, s, -s))
2|    al_t = torch.where(y == 1, al, 1 - al)
2|    return -(al_t * (1 - lp_t.exp())**g * lp_t).mean()

# reference: α_t · (1 − p_t)^γ · BCE, as in the paper
p = s.sigmoid()
p_t = y * p + (1 - y) * (1 - p)
al_t = 0.25 * y + 0.75 * (1 - y)
bn = bce(s, y, reduction="none")
ref = (al_t * (1 - p_t)**2 * bn).mean()
print(torch.allclose(focal(s, y), ref))   # True`}},

{t:'Ranking losses',opt:1,
one:`In ranking, what matters is the order of the results, not the exact scores. A pointwise loss ${K(1)} scores each item on its own, a pairwise loss ${K(2)} wants each relevant item above each irrelevant one, and a listwise loss ${K(3)} takes a softmax over the list.`,
fig:{c:3,r:2,n:[['s',1,0,'Scores s','1 query, 4 docs','on','data'],['pt',0,1,'Pointwise','BCE per doc','on','metric',1],['pr',1,1,'Pairwise','−log σ(s⁺ − s⁻)','on','metric',2],['ls',2,1,'Listwise','−log softmax(s)[⁺]','on','metric',3]],
 e:[['s','pt','go'],['s','pr','go'],['s','ls','go']]},
num:{h:'Pairwise (RankNet, BPR): ln(1 + e^−(s⁺ − s⁻)); equal scores → ln 2 = 0.69',calc:1},
plot:{alt:'The code’s 4 scores (doc 0 relevant) all shifted by the same c: the ranking does not change. Dots: the code’s two calls, c = 0 and c = 2.',
 x:{min:-3,max:3,l:'shift c added to every score',t:[-3,-2,-1,0,1,2,3]},y:{min:0,max:3,l:'loss',t:[0,1,2,3]},
 d:()=>[1,2,3].flatMap(i=>[{k:'line',p:rng(-3,3,61).map(c=>[c,C17.rk(c)[i-1]]),c:i,l:['pointwise','pairwise','listwise'][i-1]},...[0,2].map(c=>({k:'dot',x:c,y:C17.rk(c)[i-1],c:i,r:4}))]),
 out:()=>`Same ranking, shift +2: pointwise <b>${nf(C17.rk(0)[0],2)} → ${nf(C17.rk(2)[0],2)}</b> · pairwise <b>${nf(C17.rk(0)[1],2)}</b> and listwise <b>${nf(C17.rk(0)[2],2)}</b> do not move`},
fx:`Pairwise losses ${K(2)} have a blind spot. A swap at rank 50 costs as much as a swap at rank 1, but NDCG, like the user, cares mostly about the top. LambdaRank and LambdaMART fix this by weighting each pair by how much NDCG would change if the two swapped. Shifting every score by the same amount, as in the plot, moves only the pointwise loss ${K(1)}.`,
code:{src:`import torch
import torch.nn.functional as F
s = torch.tensor([1.5, 0.3, -0.2, -1.0])   # 4 docs
y = torch.tensor([1., 0., 0., 0.])  # doc 0 relevant
bce = F.binary_cross_entropy_with_logits

def losses(s):
1|    point = bce(s, y)   # pointwise: BCE per doc
2|    d = s[0] - s[1:]    # pairwise: 3 pairs s⁺ − s⁻
2|    pair = F.softplus(-d).mean()  # −log σ(d)
3|    lst = -F.log_softmax(s, 0)[0]   # listwise
    return [round(x.item(), 2)
            for x in (point, pair, lst)]

print(losses(s))        # [0.49, 0.17, 0.45]
print(losses(s + 2.0))  # [1.42, 0.17, 0.45]
d = s[0] - s[1:]
2|# pairwise = BCE on s⁺ − s⁻ with label 1
2|ref = bce(d, torch.ones(3), reduction="none")
2|print(torch.allclose(F.softplus(-d), ref))     # True
3|# listwise = cross-entropy over the list
3|ref = F.cross_entropy(s[None], torch.tensor([0]))
3|print(torch.allclose(-F.log_softmax(s, 0)[0], ref))
3|# True`}},

{k:1,t:'Case: 0.1% fraud, nothing flagged',
one:'A fraud model trained with binary cross-entropy (BCE) on transactions with 0.1% fraud flags almost nothing, yet its accuracy looks excellent. Is the model broken, or has it learned nothing at all?',
fig:{c:3,r:2,n:[['d',0,0,'Transactions','0.1% fraud','on','data'],['m',1,0,'Model + BCE','loss vs base rate','on','model',1],['t',2,0,'Threshold 0.5','flags nobody','hot','fn',2],['a',2,1,'Accuracy 99.9%','recall 0','hot','metric',2],['w',1,1,'pos_weight','weights the positives','on','fn',3]],
 e:[['d','m','go'],['m','t','slow'],['t','a','slow'],['d','w','off']]},
num:{h:`Base-rate BCE 0.0079 ${K(1)}; pos_weight 999 moves the best constant p from 0.001 to 0.5 ${K(3)}`,calc:1},
fx:`Accuracy hides the problem. When 99.9% of rows are legitimate, flagging nobody ${K(2)} already scores 99.9%. The loss is more honest: a constant that always predicts the base rate sets the floor ${K(1)}, and a model that barely beats it has learned little. To make the rare class count, weight the positives ${K(3)} or use focal loss, or keep only a share w of the negatives and correct the scores afterwards (chapter 4).`,
say:'With 0.1% fraud, just predicting the base rate already gives a cross-entropy of about 0.008, so I compare the loss with that first. Then I weight the positives or use focal loss, and recalibrate before anyone reads the scores as probabilities.',
code:{src:`import torch
import torch.nn.functional as F
n = 1_000_000
y = torch.zeros(n)
y[:1000] = 1                            # 0.1% fraud
prior = y.mean()
bce = F.binary_cross_entropy_with_logits

1|# model + BCE: the base-rate loss first
1|b = torch.logit(prior).expand(n)       # same for all
1|print(round(bce(b, y).item(), 4))      # 0.0079
2|# threshold 0.5: flags nobody, accuracy 99.9%
2|acc = ((b > 0).float() == y).float().mean()
2|print(round(acc.item(), 4))            # 0.999

3|# pos_weight 999: best p moves to 0.5
3|w = (1 - prior) / prior                # ≈ 999
3|for c in (torch.logit(prior), torch.tensor(0.)):
3|    L = bce(c.expand(n), y, pos_weight=w)
3|    print(round(L.item(), 2))   # 6.9, then 1.38`}}
]};
TERMS_X.push(
 ['cross-entropy','Loss = −log of the probability the model gives the true class, averaged over examples.'],
 ['BCE','Binary cross-entropy: −[y ln p + (1 − y) ln(1 − p)] for a 0/1 label y and predicted p.','c'],
 ['log-softmax','log of softmax: z − logsumexp(z), computed directly so it never takes log(0).'],
 ['logsumexp','log Σ exp(zᵢ), computed as m + log Σ exp(zᵢ − m) with m = max z, so nothing overflows.'],
 ['MSE','Mean squared error: the average of (prediction − target)².','c'],
 ['Huber','A loss that is squared for errors up to δ and linear (absolute) beyond.'],
 ['focal loss','Cross-entropy times α_t·(1 − p_t)^γ: well-classified examples count less; α_t balances the classes.'],
 ['p_t','The probability the model gives the true class of one example.','c'],
 ['class weights?','A multiplier on the loss of each class, usually larger for the rare class.'],
 ['pos_weight','PyTorch BCE argument: multiplies the loss on positive examples.','c'],
 ['label smoothing','Train on a soft target: 1 − ε + ε/C for the true class and ε/C for each other class.'],
 ['pointwise (?:loss|ranking)','A ranking loss on each item alone, e.g. BCE on click or no click.'],
 ['pairwise (?:loss|ranking)','A ranking loss on pairs: the relevant item should score above the other one.'],
 ['listwise','A ranking loss on the whole list at once, e.g. softmax cross-entropy over all items.'],
 ['RankNet','A pairwise ranking loss: −log σ(s⁺ − s⁻) on the difference of two scores.','c'],
 ['BPR','Bayesian personalized ranking: the same pairwise loss, on a clicked vs a non-clicked item.','c'],
 ['InfoNCE','Contrastive loss: softmax cross-entropy that picks the positive among negatives, scores divided by τ.','c'],
 ['softplus','ln(1 + eˣ), a smooth version of max(0, x); softplus(−d) = −log σ(d).']);

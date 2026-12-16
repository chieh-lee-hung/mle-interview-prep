const C21B={
 // optimizer paths on f(x, y) = ½(x² + 50·y²), start (−4, 1.2); SGD and momentum share lr, momentum and Adam share β₁
 path:(kind,n,lr,b,alr)=>{let x=-4,y=1.2,mx=0,my=0,vx=0,vy=0;const p=[[x,y]];
  for(let t=1;t<=n;t++){const gx=x,gy=50*y;
   if(kind==='sgd'){x-=lr*gx;y-=lr*gy}
   else if(kind==='mom'){mx=b*mx+gx;my=b*my+gy;x-=lr*mx;y-=lr*my}
   else{mx=b*mx+(1-b)*gx;my=b*my+(1-b)*gy;vx=.999*vx+.001*gx*gx;vy=.999*vy+.001*gy*gy;
    const c1=1-b**t,c2=1-.999**t;x-=alr*(mx/c1)/(Math.sqrt(vx/c2)+1e-8);y-=alr*(my/c1)/(Math.sqrt(vy/c2)+1e-8)}
   p.push([x,y])}return p},
 // keep a line inside [lo, hi]: stop where it leaves (so its end label stays in the plot)
 cut:(p,lo,hi,lg)=>{const o=[],T=v=>lg?Math.log(v):v;for(let i=0;i<p.length;i++){const q=p[i],b=q[1]>hi?hi:q[1]<lo?lo:null;if(b===null){o.push(q);continue}if(i){const a=p[i-1],f=(T(b)-T(a[1]))/(T(q[1])-T(a[1]));o.push([a[0]+(q[0]-a[0])*f,b])}break}return o},
 dist:(kind,v)=>Math.hypot(...C21B.path(kind,40,v.lr,v.b,v.alr)[40]),
 // warmup (from 1% of the peak) + cosine to 0; T = 1000 steps
 lr:(t,W,T=1000)=>t<W?.01+.99*t/W:.5*(1+Math.cos(Math.PI*(t-W)/(T-W))),
 // illustrative stability limit in units of 1e-4: low on random weights, rising as early training reaches flatter regions
 lim:t=>12-11*Math.exp(-t/120),
 over:(P,W)=>{let n=0;for(let t=0;t<1000;t++)if(P*C21B.lr(t,W)>C21B.lim(t))n++;return n},
 bad:(P,W)=>{for(let t=0;t<1000;t+=2)if(P*C21B.lr(t,W)>C21B.lim(t))return 1;return 0},
 need:P=>{for(let W=0;W<=600;W+=10)if(!C21B.bad(P,W))return W;return -1},
 // RMS through 50 Linear+ReLU layers of width n, 800 random nets: per layer the squared RMS is × g²·S/n, S/n ≈ ½ + √(1.25/n)·z
 IC:{},
 init:(g,n)=>{const key=g+','+n;if(C21B.IC[key])return C21B.IC[key];const r=rnd(5),N=800,L=[...Array(51)].map(()=>new Float64Array(N)),sd=Math.sqrt(1.25/n);
  for(let k=0;k<N;k++){let l=0;for(let i=1;i<=50;i++){l+=.5*Math.log10(Math.max(1e-3,g*g*(.5+sd*gauss(r))));L[i][k]=l}}
  return C21B.IC[key]=L.map(a=>{a.sort();return[a[N*.1|0],a[N/2|0],a[N*.9|0]]})},
 // the 4×5 batch of the normalization code
 X:[[1,4,0,2,8],[3,2,1,2,6],[0,5,1,3,9],[2,1,2,1,5]],
 norm:(X,m)=>{const R=X.length,C=X[0].length,e=1e-5;
  if(m==='bn')return X.map(r=>r.map((v,j)=>{const col=X.map(q=>q[j]),mu=col.reduce((a,b)=>a+b)/R,va=col.reduce((a,b)=>a+(b-mu)**2,0)/R;return(v-mu)/Math.sqrt(va+e)}));
  return X.map(r=>{const mu=m==='ln'?r.reduce((a,b)=>a+b)/C:0,ms=r.reduce((a,b)=>a+(b-mu)**2,0)/C;return r.map(v=>(v-mu)/Math.sqrt(ms+e))})},
 // 2,000 steps of global gradient norms (illustrative): √(0.3² + 32/B) × log-normal noise, 1% spikes × 4–12
 CC:{},
 clip:B=>{if(C21B.CC[B])return C21B.CC[B];const r=rnd(9),a=[],sp=[],base=Math.sqrt(.09+32/B);
  for(let i=0;i<2000;i++){let g=base*Math.exp(.2*gauss(r));if(r()<.01){g*=4+8*r();sp.push(g)}a.push(g)}return C21B.CC[B]={a,sp}},
 lh:(a,lo,hi,n)=>hist(a.map(x=>Math.log10(x)),lo,hi,n).map(q=>[10**q[0],q[1]])};
LES[21]={t:'Training well: optimizers, scale, stability',
cs:[
{t:'Optimizers: SGD, momentum, AdamW',
one:`In a long, narrow valley, plain SGD zigzags across the steep side and crawls along the flat one. Momentum averages past gradients ${K(1)}, which damps the zigzag. Adam also averages g² and divides by its root ${K(2)}, so every direction moves at a similar pace. AdamW adds weight decay as a separate step ${K(3)}.`,
fig:{c:3,r:2,n:[['g',0,.5,'Gradient g','this step','on','data'],['m',1,0,'m: average of g','β₁ = 0.9 (momentum)','on','fn',1],['v',1,1,'v: average of g²','β₂ = 0.999','on','fn',1],['u',2,.5,'Update','lr · m̂ / (√v̂ + ε)','on','fn',2]],
 e:[['g','m','go'],['g','v','go'],['m','u','go'],['v','u','go']]},
num:{h:'m̂ = m / (1 − β₁ᵗ), v̂ = v / (1 − β₂ᵗ): undo the zero start',src:['Adam paper','https://arxiv.org/abs/1412.6980']},
plot:{alt:'40 steps on the long, narrow bowl f = ½(x² + 50y²) from (−4, 1.2): grey SGD, colour 1 momentum (same lr and β₁), colour 2 Adam (β₂ 0.999); SGD is stable only for lr < 2/50 = 0.04 (illustrative)',
 in:[{k:'lr',l:'SGD lr',min:.005,max:.05,step:.001,v:.03,f:r=>r.toFixed(3)},{k:'b',l:'β₁ (momentum)',opts:[[.5,'0.5'],[.9,'0.9'],[.99,'0.99']],v:1},{k:'alr',l:'Adam lr',opts:[[.03,'0.03'],[.1,'0.1'],[.3,'0.3']],v:1}],
 x:{min:-4.5,max:1.5,l:'x (flat direction)',t:[-4,-3,-2,-1,0,1]},y:{min:-1.5,max:1.5,l:'y (steep)',t:[-1,0,1]},
 d:v=>{const P=k=>C21B.path(k,40,v.lr,v.b,v.alr).map(q=>q.map(z=>Math.max(-50,Math.min(50,z))));return[...[1,4,9,16].map(c=>({k:'line',p:rng(0,2*Math.PI,60).map(a=>[Math.sqrt(c)*Math.cos(a),Math.sqrt(c/50)*Math.sin(a)]),c:'mut',w:1})),
  {k:'line',p:P('sgd'),c:'mut',w:2,l:v.lr>.04?'':'SGD'},{k:'line',p:P('mom'),c:1,w:2},{k:'line',p:P('adam'),c:2,w:2.4},{k:'dot',x:0,y:0,c:'ac',r:4}]},
 out:v=>{const d=k=>{const x=C21B.dist(k,v);return x>99?'diverged':nf(x,2)};return`Distance left after 40 steps: SGD <b>${d('sgd')}</b> · momentum <b>${d('mom')}</b> · Adam <b>${d('adam')}</b> · `+(v.lr>.04?ok('SGD lr above 2/50: the steep axis blows up',0):C21B.dist('mom',v)>C21B.dist('sgd',v)?ok('β₁ too high: momentum overshoots and circles',0):'SGD: lr capped by the steep axis, so x crawls')}},
fx:`A common mistake is to add an L2 penalty to the loss and train with Adam. The penalty's gradient is then divided by √v̂ like everything else, so weights with big gradients barely shrink. AdamW avoids this by shrinking every weight directly, w −= lr · wd · w ${K(3)}, outside the Adam step. In the plot, push β₁ to 0.99 and watch momentum overshoot and circle.`,
code:{src:`import torch
torch.manual_seed(0)
c = torch.tensor([1., 10, 100])    # unequal scales
w = torch.randn(3, requires_grad=True)
p = w.detach().clone()               # my copy
lr, b1, b2, eps, wd = 0.1, 0.9, 0.999, 1e-8, 0.01
opt = torch.optim.AdamW([w], lr, (b1, b2), eps, wd)
m, v = torch.zeros(3), torch.zeros(3)

for t in range(1, 6):
    opt.zero_grad()
    (c * w ** 2).sum().backward()
    opt.step()
    g = 2 * c * p                    # same gradient
1|    # m, v: averages of g and g²
1|    m = b1 * m + (1 - b1) * g
1|    v = b2 * v + (1 - b2) * g ** 2
2|    # update: lr · m̂ / (√v̂ + ε), bias-corrected
2|    m_hat, v_hat = m / (1 - b1**t), v / (1 - b2**t)
3|    p = p * (1 - lr * wd)   # AdamW: decoupled decay
2|    # update: the Adam step with m_hat, v_hat
2|    p = p - lr * m_hat / (v_hat.sqrt() + eps)

print(torch.allclose(p, w.detach()))   # True`}},

{t:'Warmup, then cosine decay',opt:1,
one:`At step 1 the weights are random and Adam's statistics come from a single gradient, so full-size steps can blow the loss up. That is why you raise the learning rate linearly over the first W steps ${K(1)}, then lower it along half a cosine to about 0 ${K(2)}.`,
fig:{c:3,r:1,n:[['w',0,0,'Warmup','1% → peak in W steps','on','fn',1],['c',1,0,'Cosine decay','peak → 0','on','fn',2],['o',2,0,'Optimizer','one lr per step','on','fn']],
 e:[['w','c','go',0,'step W'],['c','o','go']]},
num:{h:'After warmup: lr = peak · ½(1 + cos(π · p)), p = share of decay done',src:['SGDR paper','https://arxiv.org/abs/1608.03983']},
plot:{alt:'Learning rate over 1,000 steps: linear warmup from 1% of the peak (colour 1), then cosine decay (colour 2); grey dashed = an illustrative stability limit that is low on random weights and rises as training reaches flatter regions; red = steps above it',
 in:[{k:'P',l:'Peak lr',min:1,max:15,step:.5,v:6,f:r=>r+'e-4'},{k:'W',l:'Warmup steps',min:0,max:300,step:10,v:100}],
 x:{min:0,max:1000,l:'step',t:[0,250,500,750,1000]},y:{min:0,max:16,l:'lr (×1e-4)',t:[0,6,12]},
 d:v=>{const ts=rng(0,1000,201),L=t=>v.P*C21B.lr(t,v.W);return[{k:'band',p:ts.map(t=>[t,Math.min(L(t),C21B.lim(t)),L(t)]),c:'hot',op:.35},
  {k:'line',p:ts.map(t=>[t,C21B.lim(t)]),c:'mut',dash:1,l:'stability limit'},
  ...(v.W?[{k:'line',p:rng(0,v.W,21).map(t=>[t,L(t)]),c:1}]:[]),{k:'line',p:rng(v.W,1000,81).map(t=>[t,L(t)]),c:2}]},
 out:v=>{const n=C21B.over(v.P,v.W),w=C21B.need(v.P);return(n?ok(`${n} steps above the limit: the loss spikes`,0):ok('never above the limit',1))+' · '+(w<0?`peak ${v.P}e-4 is above the late limit: <b>no warmup helps</b>, lower the peak`:w?`peak ${v.P}e-4 needs <b>≥ ${w}</b> warmup steps`:`peak ${v.P}e-4 needs <b>no warmup</b>`)}},
fx:`Without warmup the loss can spike or go NaN in the first steps, because big updates hit random weights. A warmup over a small share of the steps ${K(1)} is usually enough. If the loss still spikes early, warmup is not the problem and you lower the peak instead. Raise the peak in the plot and watch where the red steps appear, and when no warmup length helps any more.`,
code:{src:`import math
import torch
W, T, peak = 100, 1000, 3e-4

def lr_at(t):                      # t = 0, 1, 2, …
1|    # warmup: 1% → peak in W steps
1|    if t < W:
1|        return peak * (0.01 + 0.99 * t / W)
2|    # cosine decay: peak → 0
2|    p = (t - W) / (T - W)          # 0 → 1
2|    return peak * 0.5 * (1 + math.cos(math.pi * p))

w = torch.zeros(1, requires_grad=True)
opt = torch.optim.AdamW([w], lr=peak)
S = torch.optim.lr_scheduler
warm = S.LinearLR(opt, 0.01, 1.0, total_iters=W)
cos = S.CosineAnnealingLR(opt, T_max=T - W)
sch = S.SequentialLR(opt, [warm, cos], milestones=[W])
ref = []
for t in range(T):
    ref.append(opt.param_groups[0]["lr"])
    opt.step(); sch.step()
mine = torch.tensor([lr_at(t) for t in range(T)])
print(torch.allclose(mine, torch.tensor(ref)))  # True`}},

{t:'Initialization and vanishing gradients',opt:1,
one:`Every layer multiplies the size of the signal by some factor, and over 50 layers that factor compounds, so activations and gradients vanish or explode. With weight std g/√n ${K(1)} and g = √2 ${K(2)}, a ReLU layer keeps the RMS at about 1.`,
fig:{c:3,r:2,n:[['x',0,0,'Input x','RMS 1','on','data'],['l',1,0,'50 × Linear+ReLU','weights std g/√n','on','fn',1],['o',2,0,'Output','RMS (g/√2)^50','hot','metric'],['k',1,1,'Kaiming init','g = √2: RMS kept','on','fn',2]],
 e:[['x','l','go'],['l','o','go'],['k','l','off',0,'set once']]},
num:{h:'One ReLU layer, n inputs, weight std g/√n: RMS × g / √2',src:['Kaiming init paper','https://arxiv.org/abs/1502.01852']},
plot:{alt:'RMS of the activations of one input through 50 Linear+ReLU layers of width n, over 1,000 random nets: median line and 10–90% band; grey dashed = the wide-layer value (g/√2)^L (log scale)',
 in:[{k:'g',l:'Init gain g',opts:[[1,'1'],[1.2,'1.2'],[Math.SQRT2,'√2 Kaiming'],[1.6,'1.6'],[2,'2']],v:2},{k:'n',l:'Width n',opts:[[32,'32'],[256,'256'],[2048,'2,048']],v:1}],
 x:{min:0,max:50,l:'layer',t:[0,10,20,30,40,50]},y:{min:1e-4,max:1e4,log:1,l:'RMS',t:[[1e-4,'1e-4'],[1,'1'],[1e4,'1e4']]},
 d:v=>{const S=C21B.init(v.g,v.n),c=v.g===Math.SQRT2?2:1,E=x=>10**Math.max(-6,Math.min(6,x));return[{k:'hy',y:1,c:'mut'},
  {k:'line',p:C21B.cut(rng(0,50,51).map(L=>[L,E(L*Math.log10(v.g/Math.SQRT2))]),1e-4,1e4,1),c:'mut',dash:1,l:'wide layers'},
  {k:'band',p:S.filter(q=>Math.abs(q[1])<4).map((q,L)=>[L,E(q[0]),E(q[2])]),c},{k:'line',p:C21B.cut(S.map((q,L)=>[L,E(q[1])]),1e-4,1e4,1),c}]},
 out:v=>{const q=C21B.init(v.g,v.n)[50],f=x=>{const s=10**x;return s<.01||s>100?s.toExponential(0):nf(s,s<1?2:1)};return`After 50 layers: median RMS <b>${f(q[1])}</b>, 10–90% of nets <b>${f(q[0])}–${f(q[2])}</b> (wide-layer value ${f(50*Math.log10(v.g/Math.SQRT2))}) · `+(Math.abs(q[1])<1?ok('kept',1):ok(q[1]<0?'vanishes: gradients too':'explodes',0))}},
fx:`In a deep stack you notice it as early layers that stop learning, or a loss that turns NaN. The first thing to check is the init: Kaiming ${K(2)} for ReLU, Xavier for tanh. But init only holds on average. Set the width to 32 in the plot and the spread between random nets gets wide, which is why deep nets also add normalization layers and residual connections.`,
code:{src:`import math
import torch
torch.manual_seed(0)
n = 256

def last_rms(g, layers=50):
    x = torch.randn(1000, n)
    for _ in range(layers):
1|        # 50 × Linear+ReLU: weights std g/√n
1|        W = torch.randn(n, n) * g / math.sqrt(n)
        x = torch.relu(x @ W.T)
    return x.pow(2).mean().sqrt().item()   # RMS

1|print(last_rms(1.0))           # ≈ 3e-08: vanishes
2|print(last_rms(math.sqrt(2)))  # ≈ 0.6; wide: 1
1|print(last_rms(2.0))           # ≈ 1.5e+07: explodes

torch.manual_seed(0)
2|# Kaiming init: g = √2, so std √(2/n)
2|mine = torch.randn(n, n) * math.sqrt(2 / n)
torch.manual_seed(0)
ref = torch.nn.init.kaiming_normal_(torch.empty(n, n))
print(torch.allclose(mine, ref))   # True`}},

{t:'BatchNorm, LayerNorm, RMSNorm',opt:1,
one:`Normalizing rescales a set of values to mean 0 and std 1, which keeps the input of every layer at a steady scale. The real question is which set. BatchNorm ${K(1)} uses each feature across the batch, LayerNorm ${K(2)} uses each row on its own, and RMSNorm ${K(3)} works per row but only divides by the RMS.`,
fig:{c:3,r:2,n:[['x',0,.5,'x','(batch, features)','on','data'],['bn',1,0,'BatchNorm','per column: CNNs','on','fn',1],['ln',1,1,'LayerNorm','per row: − mean, ÷ std','on','fn',2],['rms',2,1,'RMSNorm','per row: ÷ RMS only','on','fn',3]],
 e:[['x','bn','go'],['x','ln','go'],['ln','rms','go',0,'drop the mean']]},
num:{h:'RMSNorm: x / √(mean(x²) + ε) · g: no mean, no shift',src:['RMSNorm paper','https://arxiv.org/abs/1910.07467']},
plot:{alt:'The 4×5 batch of the code after each normalization (rows: examples, columns: features); learned scale 1, shift 0',in:[{k:'m',l:'Norm',opts:[['bn','BatchNorm'],['ln','LayerNorm'],['rms','RMSNorm']],v:1}],
 x:{min:.5,max:5.5,l:'feature',t:[1,2,3,4,5]},y:{min:.5,max:4.5,l:'row',t:[[4,'1'],[3,'2'],[2,'3'],[1,'4']]},
 d:v=>C21B.norm(C21B.X,v.m).flatMap((r,i)=>r.map((z,j)=>({k:'cell',x:j+1,y:4-i,w:1,h:1,v:(z+2)/4,c:v.m==='bn'?1:v.m==='ln'?2:3,l:nf(z,2)}))),
 out:v=>v.m==='bn'?'Every <b>column</b> now has mean 0 and std 1: each value depends on the other rows in the batch':v.m==='ln'?'Every <b>row</b> now has mean 0 and std 1: one example, no batch needed':'Every <b>row</b> now has mean square 1; the mean is not removed'},
fx:`BatchNorm ${K(1)} makes every output depend on the other rows in the batch. With tiny batches or sequences of varied length its statistics get noisy, and at eval time it switches to running averages. For sequences and small batches you use LayerNorm ${K(2)} or RMSNorm ${K(3)} instead, which only look at one row. Switch the norm in the plot to see which axis ends up with mean 0.`,
code:{src:`import torch
import torch.nn as nn
x = torch.tensor([[1., 4, 0, 2, 8], [3, 2, 1, 2, 6],
                  [0, 5, 1, 3, 9], [2, 1, 2, 1, 5]])
eps, ok = 1e-5, torch.allclose

1|# BatchNorm: per column, across the batch
1|mu, var = x.mean(0), x.var(0, unbiased=False)
1|bn = (x - mu) / (var + eps).sqrt()      # per column
1|print(ok(bn, nn.BatchNorm1d(5)(x), atol=1e-6))  # True

2|# LayerNorm: per row, − mean, ÷ std
2|mu = x.mean(-1, keepdim=True)
2|var = x.var(-1, keepdim=True, unbiased=False)
2|ln = (x - mu) / (var + eps).sqrt()      # per row
2|print(ok(ln, nn.LayerNorm(5)(x), atol=1e-6))    # True

3|# RMSNorm: per row, ÷ RMS only
3|ms = x.pow(2).mean(-1, keepdim=True)
3|rms = x / (ms + eps).sqrt()
3|print(ok(rms, nn.RMSNorm(5, eps=eps)(x)))       # True
print(round(ln[0, 0].item(), 2))       # -0.71`}},

{t:'Big batches: accumulate and clip',opt:1,
one:`Sometimes the batch you want does not fit in GPU memory. So you run k micro-batches, divide each loss by k ${K(1)}, let the gradients add up, and step once. Before that step you clip: if the norm of all gradients together ${K(2)} is above a cap, you scale them all down ${K(3)}.`,
fig:{c:3,r:2,n:[['mb',0,0,'4 micro-batches','loss / 4 each','on','data',1],['g',1,0,'Summed .grad','= one batch of 32','on','data',1],['n',2,0,'Global norm','‖all gradients‖₂','on','metric',2],['c',2,1,'Clip','× max_norm / norm','on','fn',3],['s',1,1,'opt.step()','once per 4','on','fn']],
 e:[['mb','g','go'],['g','n','go'],['n','c','go'],['c','s','go']]},
num:{h:'If ‖g‖ > max_norm: g ← g · max_norm / ‖g‖, one factor for all weights',src:['clip_grad_norm_ docs','https://docs.pytorch.org/docs/stable/generated/torch.nn.utils.clip_grad_norm_.html']},
plot:{alt:'Global gradient norms of 2,000 steps (illustrative: noise shrinks as the batch grows; 1% of steps are spikes × 4–12); red = the steps that max_norm clips (log scale)',
 in:[{k:'c',l:'max_norm',min:.1,max:3,step:.1,v:1,f:r=>r.toFixed(1)},{k:'B',l:'Batch (micro × k)',opts:[[32,'32'],[256,'256'],[2048,'2,048']],v:1}],
 x:{min:.1,max:10,log:1,l:'global gradient norm (log scale)',t:[[.1,'0.1'],[1,'1'],[10,'10']]},y:{min:0,max:24,l:'% of steps',t:[0,10,20]},
 d:v=>{const S=C21B.clip(v.B),h=C21B.lh(S.a,-1,1,40);return[{k:'area',p:h,c:2},{k:'area',p:h.filter(q=>q[0]>=v.c*.95),c:'hot',op:.5},{k:'vx',x:v.c,c:3,l:'max_norm'}]},
 out:v=>{const S=C21B.clip(v.B),f=S.a.filter(g=>g>v.c).length/20,n=S.sp.filter(g=>g>v.c).length,m=qtl(S.a,.5);return`median norm <b>${nf(m,2)}</b> · clips <b>${nf(f,1)}%</b> of steps · catches <b>${n} of ${S.sp.length}</b> spikes · `+(f>20?ok('cap under the typical norm: acts like a lower lr',0):n<S.sp.length?ok('spikes get through',0):ok('only the spikes are cut',1))}},
fx:`A k times bigger batch at the same learning rate takes k times fewer steps of the same size, so training slows down. The usual rule of thumb is to raise the learning rate about linearly with the batch for SGD and by about √k for Adam, and to keep the warmup. Set the clip cap ${K(3)} above the typical norm. In the plot, a max_norm below the median clips most steps, which acts like a lower learning rate.`,
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)
model = torch.nn.Linear(10, 1)
x, y = torch.randn(32, 10), torch.randn(32, 1)

1|# 4 micro-batches: loss / 4 each, grads add up
1|for xb, yb in zip(x.chunk(4), y.chunk(4)):
1|    (F.mse_loss(model(xb), yb) / 4).backward()
acc = model.weight.grad.clone()
model.zero_grad()
F.mse_loss(model(x), y).backward()   # batch of 32
print(acc.allclose(model.weight.grad))   # True

gs = [p.grad for p in model.parameters()]
2|# global norm: ‖all gradients‖₂
2|norm = torch.cat([g.flatten() for g in gs]).norm()
3|f = min(1.0, 0.5 / (norm.item() + 1e-6))  # clip
3|mine = [g * f for g in gs]
clip = torch.nn.utils.clip_grad_norm_
ref = clip(model.parameters(), max_norm=0.5)
print(round(ref.item(), 2))       # 1.36 (pre-clip)
print(all(torch.allclose(a, p.grad) for a, p
          in zip(mine, model.parameters())))  # True`}},

{t:'Mixed precision: bf16 and fp16',opt:1,
one:`Training in 16-bit floats saves memory and speeds up matmuls. bf16 under autocast ${K(1)} is the easy choice, because it keeps the range of fp32. fp16 has a tiny range, so with it you scale the loss up ${K(2)} to keep small gradients from rounding to 0.`,
fig:{c:3,r:2,n:[['w',0,0,'Weights','stay fp32','on','data'],['a',1,0,'autocast bf16','matmuls in bf16','on','fn',1],['l',2,0,'Loss, backward','no scaling needed','on','metric'],['s',1,1,'fp16 instead','loss × S, grad ÷ S','','fn',2],['ls',2,1,'Loss, backward','tiny grads kept','','metric']],
 e:[['w','a','go'],['a','l','go'],['w','s','go'],['s','ls','go']]},
num:{h:'fp16: largest 65,504, smallest above 0 ≈ 6e-8 (bf16 keeps fp32\'s range)',src:['Wikipedia: half precision','https://en.wikipedia.org/wiki/Half-precision_floating-point_format']},
plot:{alt:'Gradient sizes, log-normal around 1e-7 (illustrative), times the loss scale S; in fp16 the part below ~3e-8 (2⁻²⁵) becomes 0 (3e-8 to 6e-8 rounds up to 6e-8) and above 65,504 becomes inf. GradScaler picks S itself, halving it after an inf',in:[{k:'k',l:'Loss scale S = 2^k',min:0,max:32,step:1,v:16,f:r=>'2^'+r}],
 x:{min:-14,max:6,l:'gradient × S (log10)',t:[[-12,'1e-12'],[-8,'1e-8'],[-4,'1e-4'],[0,'1'],[4,'1e4']]},y:{min:0,max:.3,hide:1},
 d:v=>{const m=-7+v.k*Math.LOG10E*Math.LN2;return[{k:'line',p:rng(-14,6,101).map(x=>[x,npdf(x,-7,1.5)]),c:'mut',dash:1},{k:'area',p:rng(-14,6,101).map(x=>[x,npdf(x,m,1.5)]),c:2},{k:'vx',x:Math.log10(2.98e-8),l:'→ 0',c:'hot'},{k:'vx',x:Math.log10(65504),l:'→ inf',c:'hot'}]},
 out:v=>{const m=-7+v.k*Math.LOG10E*Math.LN2,u=Phi((Math.log10(2.98e-8)-m)/1.5),o=1-Phi((Math.log10(65504)-m)/1.5);return`In fp16: <b>${nf(100*u,1)}%</b> of gradients become 0 · <b>${nf(100*o,1)}%</b> become inf${u>.05||o>.001?' · '+ok(o>.001?'S too big':'S too small',0):' · '+ok('fine',1)}`}},
fx:`With fp16, gradients below about 3e-8 silently become 0, and those weights stop learning. GradScaler multiplies the loss by S ${K(2)} and picks S itself. The catch is clipping: the gradients are still scaled, so you call scaler.unscale_(opt) before clip_grad_norm_, or the cap applies to the wrong norm. With bf16 none of this is needed. Slide S in the plot to see both edges, 0 and inf.`,
code:{src:`import torch
torch.manual_seed(0)
1|layer = torch.nn.Linear(16, 4)     # fp32 weights
x = torch.randn(8, 16)
1|# autocast bf16: matmuls in bf16
1|with torch.autocast("cpu", dtype=torch.bfloat16):
1|    y = layer(x)
1|print(y.dtype, layer.weight.dtype)
1|# torch.bfloat16 torch.float32

g = torch.tensor(1e-8)             # a tiny gradient
print(g.half().item())       # 0.0: fp16 underflow
print(g.bfloat16().item())   # ≈ 1e-08: bf16 keeps it
2|# fp16 instead: loss × S, grad ÷ S
2|S = 65536.0                        # loss scale
2|back = (g * S).half().float() / S  # ÷ S after
2|print(back.item())                 # ≈ 1e-08`}}]};
TERMS_X.push(
 ['SGD','Stochastic gradient descent: step against the gradient of one mini-batch, w ← w − lr · g.','c'],
 ['momentum','A decaying sum of past gradients used as the step direction; it damps zigzags and speeds up flat directions.'],
 ['wd','Weight-decay rate: each step every weight shrinks by lr · wd · w.','c'],
 ['AdamW','Adam with decoupled weight decay: each step w −= lr · wd · w, outside the gradient-based update.','c'],
 ['bias correction','Divide m and v by (1 − βᵗ), because both start at 0 and are too small in the first steps.'],
 ['cosine decay','Lower the learning rate along half a cosine curve, from the peak to about 0 at the last step.'],
 ['Kaiming','Init with weight std √(2 / fan-in), so the signal scale is kept through ReLU layers. Also called He init.','c'],
 ['Xavier','Init with weight variance 2 / (fan-in + fan-out), for tanh or linear layers. Also called Glorot init.','c'],
 ['vanishing gradients?|exploding gradients?','Gradients that shrink towards 0 or grow without bound as they pass back through many layers.'],
 ['residual (?:connections?|path|add)','The block’s input is added to its output, x + f(x), so the gradient can flow around the block.'],
 ['LayerNorm','Normalizes each row (one token) over its own features: subtract the mean, divide by the std, then scale and shift.','c'],
 ['RMSNorm','Like LayerNorm but without subtracting the mean: divide by the root mean square, then scale. Cheaper.','c'],
 ['RMS(?!Norm|E)','Root mean square, √(mean of x²): the typical size of the values.','c'],
 ['micro-batch(?:es)?','A slice of a batch; the gradients of k slices are added up before one optimizer step (gradient accumulation).'],
 ['gradient clipping|clip_grad_norm_|max_norm','If the global norm of all gradients (√ of all squared entries) is above max_norm, scale them all down to it.'],
 ['autocast','A PyTorch context that runs suitable ops, e.g. matmuls, in a lower precision such as bf16.'],
 ['fp16','Half precision, 2 bytes; largest 65,504, smallest above 0 ≈ 6e-8, so tiny gradients round to 0.','c'],
 ['loss scal(?:e|ing)|GradScaler','Multiply the loss by S before backward and divide the gradients by S after, so fp16 gradients do not round to 0.'],
 ['data parallel','Every GPU holds a full copy of the model and trains on its own slice of the batch; gradients are averaged.'],
 ['all-reduce','A collective operation: every GPU ends up with the sum or average of all GPUs’ tensors.']);

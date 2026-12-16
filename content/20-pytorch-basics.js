/* plot helpers: gradient descent on loss (3w − 12)² from w = 2, with and without zero_grad(); dropout spread of one row's score */
const C20A=(()=>{const sp=z=>Math.log1p(Math.exp(-Math.abs(z)))+Math.max(z,0);
 const gd=(lr,zero)=>{let w=2,G=0;const p=[[0,w]];for(let i=1;i<=40;i++){const g=18*w-72;G=zero?g:G+g;w-=lr*G;p.push([i,w])}return p};
 const r=rnd(81),A=rng(1,16,16).map(i=>.35+.6*hash01(i+7)),W=A.map(()=>.35*gauss(r)),M={};
 const b=.85-A.reduce((s,a,i)=>s+a*W[i],0);
 const drop=p=>M[p]||(M[p]=(()=>{const q=rnd(818),o=[];for(let k=0;k<2000;k++){let z=b;for(let i=0;i<16;i++)if(q()>=p)z+=W[i]*A[i]/(1-p);o.push(1/(1+Math.exp(-z)))}return o})());
 return{sp,gd,drop,ev:1/(1+Math.exp(-.85))}})();
LES[20]={t:'One training step in PyTorch',
cs:[
{t:'Tensors and shapes',opt:1,
one:`A tensor is an array with a shape. A batch x of shape (32, 50) ${K(1)} holds 32 rows of 50 features, and a layer changes the last dimension. Many training bugs turn out to be shape bugs, and the worst ones raise no error at all ${K(2)}.`,
fig:{c:3,r:2,g:[['Correct',0,0,2,0],['Silent trap',0,1,2,1]],n:[['x',0,0,'x','(32, 50)','on','data',1],['lin',1,0,'Linear(50, 16)','weight (16, 50)','on','fn',1],['h',2,0,'h','(32, 16)','on','data'],['p',0,1,'pred','(32, 1)','','data',2],['y',1,1,'y','(32,)','','data',2],['d',2,1,'pred − y','(32, 32)!','hot','data',2]],
 e:[['x','lin','go'],['lin','h','go'],['p','y','go',0,'−'],['y','d','go']]},
num:{h:'(32, 50) → Linear(50, 16) → (32, 16)',calc:1},
fx:`The silent trap is broadcasting. If the model outputs pred with shape (32, 1) and the labels y have shape (32,), PyTorch stretches pred − y to (32, 32) without an error, and the loss averages 1,024 wrong differences. So assert the shapes you expect, and squeeze(-1) the model output ${K(3)} before you compare it with y.`,
code:{src:`import torch

1|# x (32, 50) through Linear(50, 16) gives h (32, 16)
1|x = torch.randn(32, 50)        # (batch, features)
1|layer = torch.nn.Linear(50, 16)
1|print(layer(x).shape)          # [32, 16]

2|# silent trap: pred (32, 1) − y (32,)
2|pred = torch.randn(32, 1)      # model output (32, 1)
2|y = torch.randn(32)            # labels (32,)
2|print((pred - y).shape)        # [32, 32]  trap!
3|# the fix: squeeze(-1) the model output first
3|print((pred.squeeze(-1) - y).shape)   # [32]  correct`}},

{t:'Forward pass and loss',opt:1,
one:`The forward pass runs the model on a batch and returns raw scores, called logits ${K(1)}. The loss ${K(2)} then turns those scores and the labels into one number that says how wrong the model is. Training is the work of making that number smaller.`,
fig:{c:4,r:2,n:[['x',0,0,'x','(B, 50): B rows','on','data'],['m',1,0,'Model','forward','on','model'],['lg',2,0,'Logits','raw scores, (B,)','on','data',1],['loss',3,0,'Loss','one number','on','metric',2],['y',2,1,'y','label 0 or 1','on','data']],
 e:[['x','m','go'],['m','lg','go'],['lg','loss','go'],['y','loss','go']]},
num:{h:'Label 1: predict 0.9 → loss 0.11; predict 0.1 → loss 2.30',src:['BCEWithLogitsLoss docs','https://docs.pytorch.org/docs/stable/generated/torch.nn.BCEWithLogitsLoss.html']},
plot:{alt:'Loss for label 1 against the raw logit z. Blue: binary_cross_entropy_with_logits(z, 1). Red: the bug of a sigmoid in the model, so the loss applies a second sigmoid. Dots: p = 0.1 and p = 0.9.',
 x:{min:-6,max:6,l:'logit z (model output), label 1',t:[-6,-3,0,3,6]},y:{min:0,max:5,t:[0,2,4],l:'loss'},
 d:()=>{const G=rng(-6,6,121),s=z=>1/(1+Math.exp(-z));return[{k:'line',p:G.map(z=>[z,C20A.sp(-z)]),c:2},{k:'txt',x:-1.6,y:3,l:'correct',a:'start',c:2},{k:'line',p:G.map(z=>[z,C20A.sp(-s(z))]),c:'hot',w:2.4,l:'sigmoid twice'},
  ...[-Math.log(9),Math.log(9)].map(z=>({k:'dot',x:z,y:C20A.sp(-z),c:2}))]},
 out:()=>`p = 0.9: loss <b>${nf(C20A.sp(-Math.log(9)),2)}</b>, p = 0.1: <b>${nf(C20A.sp(Math.log(9)),2)}</b> · sigmoid twice: stuck between <b>0.31</b> and <b>0.69</b> → ${ok('weak gradients, a loss that looks wrong',0)}`},
fx:`A common bug is a sigmoid at the end of the model when the loss is BCEWithLogitsLoss, which applies the sigmoid itself. The sigmoid then runs twice, and the loss stays stuck between 0.31 and 0.69 with weak gradients, as the red curve shows. So pass the raw logits ${K(1)} to the loss, and call torch.sigmoid only when you need a probability to show ${K(3)}.`,
code:{src:`import torch
import torch.nn.functional as F

model = torch.nn.Sequential(
    torch.nn.Linear(50, 16), torch.nn.ReLU(),
    torch.nn.Linear(16, 1))
x = torch.randn(32, 50)
y = (torch.rand(32) < 0.3).float()      # 0 or 1

1|# logits: raw scores, (B,)
1|logits = model(x).squeeze(-1)   # (32,), no sigmoid
2|# loss: one number
2|bce = F.binary_cross_entropy_with_logits
2|loss = bce(logits, y)
2|print(loss.item())              # ≈ 0.69 at the start
3|p = torch.sigmoid(logits)  # only to show a prob.`}},

{t:'Backward pass and gradients',opt:1,
one:`To improve, each weight needs to know which way to move, and that direction is its gradient. Calling loss.backward() ${K(2)} computes the gradient of the loss ${K(1)} and adds it to the .grad of every parameter.`,
fig:{c:3,r:2,n:[['w',0,0,'Parameter w','requires_grad','on','data'],['loss',2,0,'Loss','one number','on','metric',1],['grad',1,1,'w.grad','same shape as w','on','data',2]],
 e:[['w','loss','go',0,'forward'],['loss','grad','go',0,'backward']]},
num:{h:'One weight, one gradient: w.grad = −36. Linear(50, 16): 50 × 16 + 16 = 816 of each',calc:1},
plot:{alt:'w over 40 steps of plain gradient descent on (3w − 12)², from w = 2. Dashed: zero_grad() every step. Colour: zero_grad() forgotten, so each step uses the sum of all past gradients.',in:[{k:'lr',l:'Learning rate',opts:[[.001,'0.001'],[.01,'0.01'],[.05,'0.05']],v:1}],
 x:{min:0,max:40,l:'step',t:[0,10,20,30,40]},y:{min:-1,max:9,t:[0,4,8],l:'w'},
 d:v=>[{k:'hy',y:4,c:'mut',l:'best w = 4'},{k:'line',p:C20A.gd(v.lr,1),c:'mut',dash:1},{k:'txt',x:.5,y:8,l:'dashed: zero_grad() every step',a:'start',c:'mut'},{k:'line',p:C20A.gd(v.lr,0),c:3,w:2.4,l:'forgotten'}],
 out:v=>{const a=C20A.gd(v.lr,0).slice(20).map(q=>q[1]),z=C20A.gd(v.lr,1),n=z.findIndex(q=>Math.abs(q[1]-4)<.01);return`Forgotten: steps 20–40 swing w between <b>${nf(Math.min(...a),1)}</b> and <b>${nf(Math.max(...a),1)}</b>; it never settles · with zero_grad(): `+(n<0?`w = ${nf(z[40][1],2)} after 40 steps`:`within 0.01 of 4 after <b>${n}</b> steps`)}},
fx:`The word "adds" matters. PyTorch accumulates gradients, so if you never call zero_grad(), each step uses the sum of all past gradients ${K(3)}, and w swings around instead of settling, as the plot shows. So call opt.zero_grad() at the start of every step ${K(4)}. The one time you skip it on purpose is gradient accumulation, to simulate a larger batch.`,
code:{src:`import torch

w = torch.tensor([2.0], requires_grad=True)
x, y = torch.tensor([3.0]), torch.tensor([12.0])

1|# loss: one number, (2·3 − 12)² = 36
1|loss = ((w * x - y) ** 2).sum()
2|# backward: w.grad has the same shape as w
2|loss.backward()
2|print(w.grad)       # tensor([-36.]) = 2·(wx − y)·x

3|# a second backward adds to w.grad
3|loss = ((w * x - y) ** 2).sum()
3|loss.backward()
3|print(w.grad)       # tensor([-72.]): it added up

4|# reset w.grad; in training: opt.zero_grad()
4|w.grad.zero_()`}},

{t:'Optimizer and learning rate',opt:1,
one:`The gradient points uphill, so the optimizer ${K(5)} steps the other way: w ← w − learning rate × gradient. That is plain SGD, and the learning rate sets the step size. Each step in the loop clears old gradients ${K(1)}, computes the loss ${K(2)}, runs backward ${K(3)}, clips ${K(4)}, then steps.`,
fig:{c:3,r:1,n:[['g',0,0,'w.grad','−36','on','data',3],['o',1,0,'Optimizer','w − lr × grad','on','fn',5],['w',2,0,'New w','moves toward 4','on','data']],
 e:[['g','o','go'],['o','w','go']]},
num:{h:'w = 2 − 0.01 × (−36) = 2.36',calc:1},
plot:{alt:'w over 20 steps for one learning rate',in:[{k:'lr',l:'Learning rate',opts:[[.001,'0.001'],[.01,'0.01'],[.05,'0.05'],[.1,'0.1'],[.12,'0.12']],v:1}],
 x:{min:0,max:20,l:'step',t:[0,5,10,15,20]},y:{min:0,max:8,t:[0,2,4,6,8],l:'w'},
 d:v=>{let w=2;const p=[];for(let i=0;i<=20;i++){p.push([i,w]);w-=v.lr*(18*w-72)}return[{k:'hy',y:4,l:'best w = 4',c:'mut'},{k:'line',p,c:5,w:2},...p.map(q=>({k:'dot',x:q[0],y:q[1],c:5,r:3}))]},
 out:v=>{const f=1-18*v.lr;return f<-1?ok('Too big: every step overshoots further, the loss explodes, then NaN',0):f<0?'Big steps: w jumps across 4, but still settles':v.lr<.005?'Too small: after 20 steps w is still far from 4':ok('Good: w reaches 4 fast',1)}},
fx:`A learning rate that is too high makes every step overshoot further, so the loss jumps around and then becomes NaN. Step through the rates in the plot to see a slow run, a good one, a jumpy one and one that explodes. The fix is to lower the learning rate, add a warmup, or clip the gradient norm ${K(4)} so one bad batch cannot throw the weights far.`,
code:{src:`import torch
import torch.nn.functional as F
from torch.utils.data import DataLoader, TensorDataset

x = torch.randn(10_000, 50)
y = (x[:, 0] + 0.5 * torch.randn(10_000) > 0).float()
data = TensorDataset(x, y)
loader = DataLoader(data, 256, shuffle=True)
model = torch.nn.Sequential(
    torch.nn.Linear(50, 16), torch.nn.ReLU(),
    torch.nn.Linear(16, 1))
opt = torch.optim.SGD(model.parameters(), lr=0.1)
bce = F.binary_cross_entropy_with_logits
clip = torch.nn.utils.clip_grad_norm_
for epoch in range(5):
    total = 0.0
    for xb, yb in loader:              # 40 steps
1|        opt.zero_grad()    # clear old gradients
2|        loss = bce(model(xb).squeeze(-1), yb)  # loss
3|        loss.backward()    # w.grad
4|        clip(model.parameters(), 1.0)  # clip the norm
5|        opt.step()         # optimizer: w − lr × grad
        total += loss.item() * len(xb)
    print(epoch, round(total / len(data), 3))`}},

{t:'train() and eval()',opt:1,
one:`Some layers behave differently in training and in serving. Dropout zeroes random values only while training, and BatchNorm switches from batch statistics to stored ones. You switch between the two modes with model.train() ${K(1)} and model.eval() ${K(2)}.`,
fig:{c:3,r:1,n:[['tr',0,0,'model.train()','dropout on','on','fn',1],['ev',1,0,'model.eval()','dropout off','on','fn',2],['im',2,0,'inference_mode','no gradients','on','fn',2]],
 e:[['tr','ev','go',0,'serve'],['ev','im','go']]},
num:{h:'Dropout(p = 0.1): each value zeroed with probability 0.1, the rest × 1 / 0.9',src:['Dropout docs','https://docs.pytorch.org/docs/stable/generated/torch.nn.Dropout.html']},
plot:{alt:'One input row, a layer of 16 activations with Dropout(p) and a Linear(16, 1) head; illustrative weights. Shaded: the score over 2,000 calls in train() mode; line: the single score in eval() mode.',in:[{k:'p',l:'Dropout p',min:.1,max:.5,step:.05,v:.1,f:r=>r.toFixed(2)}],
 x:{min:0,max:1,l:'score of the same row (probability)',t:[0,.25,.5,.75,1]},y:{min:0,max:40,l:'% of calls',t:[0,20,40]},
 d:v=>{const a=C20A.drop(v.p);return[{k:'area',p:hist(a,0,1,50),c:1},{k:'vx',x:C20A.ev,c:2,l:'eval()'},{k:'vx',x:qtl(a,.01),c:'mut',l:'p1'},{k:'vx',x:qtl(a,.99),c:'mut',l:'p99'}]},
 out:v=>{const a=C20A.drop(v.p);return`train(), p = ${v.p.toFixed(2)}: the same row scores <b>${nf(qtl(a,.01),2)}</b> to <b>${nf(qtl(a,.99),2)}</b> (p1–p99) across calls · eval(): always <b>${nf(C20A.ev,2)}</b>`}},
fx:`If you forget model.eval() in serving, dropout stays on, and the same input gets a different score on every call. Raise p in the plot to see how wide that spread gets. Serve with model.eval() inside torch.inference_mode() ${K(2)}, which also skips building the autograd graph.`,
code:{src:`import torch

model = torch.nn.Sequential(
    torch.nn.Linear(50, 16), torch.nn.Dropout(p=0.1),
    torch.nn.Linear(16, 1))
x = torch.randn(4, 50)

1|# model.train(): dropout on
1|model.train()
1|print(torch.equal(model(x), model(x)))   # False

2|# model.eval(): dropout off, no gradients
2|model.eval()
2|with torch.inference_mode():   # no autograd graph
2|    print(torch.equal(model(x), model(x)))   # True`}},

{k:1,t:'Case: the loss turns into NaN',
one:'In epoch 3 the loss suddenly becomes NaN. A NaN can come from the data or from the training itself, so you check the inputs first: that check is cheap, and it rules out a whole class of causes before you touch any settings.',
fig:{c:3,r:2,n:[['d',0,0,'Data','one inf','hot','data',1],['m',1,0,'Model','forward','','model'],['l',2,0,'Loss','NaN','hot','metric'],['chk',0,1,'isfinite check','find row 123','on','fn',2],['an',2,1,'Anomaly mode','names the op','on','fn',3]],
 e:[['d','m','slow'],['m','l','slow'],['chk','d','go'],['an','l','go']]},
num:{h:'log(0) = −inf, and −inf × 0 = NaN',calc:1},
fx:`You see the loss turn into NaN in epoch 3. First look for bad rows, because one inf in the data ${K(1)} is enough to poison a batch: torch.isfinite(x).all(dim=1) ${K(2)} finds row 123 here. If the data is clean, look at training instead. Anomaly mode ${K(3)} names the operation that made the NaN, for example a log(0). Then lower the learning rate, clip gradients, and use the stable fused loss.`,
say:'When the loss goes NaN, I check the inputs for non-finite values first, then the learning rate, and I use the fused loss functions because they are numerically stable.',
code:{src:`import torch

x = torch.randn(1000, 50)
1|# data: one inf
1|x[123, 7] = float("inf")        # one bad value

2|# isfinite check: find the bad row
2|bad = ~torch.isfinite(x).all(dim=1)
2|print(bad.nonzero().flatten())  # tensor([123])

3|# anomaly mode: names the op that made the NaN
3|torch.autograd.set_detect_anomaly(True)`}}]};

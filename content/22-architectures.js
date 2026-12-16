const C22={
 // sin on [0, 2π]: best straight line (least squares) and the n-piece linear interpolant (= n ReLU units)
 TP:2*Math.PI,
 lin:x=>-3/Math.PI**2*(x-Math.PI),
 pw:(x,n)=>{if(n<1)return C22.lin(x);const h=C22.TP/n,i=Math.min(n-1,Math.floor(x/h)),a=i*h,fa=Math.sin(a),fb=Math.sin(a+h);return fa+(fb-fa)*(x-a)/h},
 err:n=>Math.max(...rng(0,C22.TP,629).map(x=>Math.abs(C22.pw(x,n)-Math.sin(x)))),
 // share of IDs that share a bucket with another ID, n IDs hashed uniformly into B buckets
 col:(B,n=1e6)=>1-Math.exp(-(n-1)/B),
 cut:(p,lo,hi,lg)=>{const o=[],T=v=>lg?Math.log(v):v;for(let i=0;i<p.length;i++){const q=p[i],b=q[1]>hi?hi:q[1]<lo?lo:null;if(b===null){o.push(q);continue}if(i){const a=p[i-1],f=(T(b)-T(a[1]))/(T(q[1])-T(a[1]));o.push([a[0]+(q[0]-a[0])*f,b])}break}return o},
 fb:x=>x>=1e9?nf(x/1e9,1)+' B':x>=1e6?nf(x/1e6,x<1e7?1:0)+' M':nf(x/1e3)+'k',
 // receptive field after L conv layers of kernel k; stride 2 at every s-th layer (s = 0: never)
 rf:(k,s,L)=>{let r=1,j=1;for(let l=1;l<=L;l++){r+=(k-1)*j;if(s&&l%s===0)j*=2}return r},
 reach:(k,s)=>{for(let L=1;L<=500;L++)if(C22.rf(k,s,L)>=224)return L;return 0},
 // wide random tanh RNN, mean field: pre-activation variance q = w²·E[tanh²] + s²; per-step gradient factor w·√E[tanh′²]
 GZ:rng(-6,6,121),
 fac:(w,s)=>{const E=f=>C22.GZ.reduce((a,z)=>a+npdf(z,0,1)*.1*f(z),0);let q=1;for(let i=0;i<100;i++)q=w*w*E(z=>Math.tanh(Math.sqrt(q)*z)**2)+s*s;return w*Math.sqrt(E(z=>(1-Math.tanh(Math.sqrt(q)*z)**2)**2))},
 // forward FLOPs per token per layer at position n: MLP 16d², attention projections 8d², scores QKᵀ and AV 4nd
 fl:(d,n)=>{const m=16*d*d,a=8*d*d,s=4*n*d,t=m+a+s;return[100*m/t,100*a/t,100*s/t]},
 fn:n=>n>=1024?nf(n/1024)+'k':nf(n)};
LES[22]={t:'Network architectures',
cs:[
{t:'MLP: linear layers plus a nonlinearity',opt:1,
one:`An MLP stacks Linear layers, but two Linear layers with nothing between them collapse into one Linear layer ${K(1)}, so the extra depth buys nothing. A ReLU or GELU between them ${K(2)} is what lets the network bend and fit curves.`,
fig:{c:3,r:2,n:[['x',0,0,'Input x','(B, 784)','on','data'],['l1',1,0,'Linear W₁','784 → 256','on','fn',1],['act',2,0,'ReLU / GELU','element-wise','on','fn',2],['l2',2,1,'Linear W₂','256 → 10','on','fn',1],['y',1,1,'Logits','(B, 10)','on','data'],['col',0,1,'No activation','= one Linear W₂W₁','hot','fn',1]],
 e:[['x','l1','go'],['l1','act','go'],['act','l2','go'],['l2','y','go'],['l1','col','slow',0,'skip activation']]},
num:{h:`784 → 256 → 10: 784·256 + 256 + 256·10 + 10 = 203,530 parameters ${K(3)}`,calc:1},
plot:{alt:'Fit sin(x) on [0, 2π]. 0 units: the best straight line (what a stack of Linear layers can do). n ReLU units: the n-piece linear interpolant, which one hidden layer of n ReLUs represents exactly (built by hand, not trained).',in:[{k:'n',l:'Hidden ReLU units',opts:[[0,'0 (no activation)'],[3,'3'],[4,'4'],[6,'6'],[8,'8'],[12,'12']],v:0}],
 x:{min:0,max:6.3,l:'x',t:[0,[Math.PI,'π'],[2*Math.PI,'2π']]},y:{min:-1.2,max:1.2,l:'y',t:[-1,0,1]},
 d:v=>[{k:'line',p:rng(0,C22.TP,200).map(x=>[x,Math.sin(x)]),c:'mut',dash:1,l:'sin x'},{k:'line',p:rng(0,C22.TP,400).map(x=>[x,C22.pw(x,v.n)]),c:v.n?2:1,w:2.4}],
 out:v=>`${v.n?`<b>${v.n}</b> ReLU units → ${v.n} linear pieces`:'No activation: one straight line'} · max error <b>${nf(C22.err(v.n),2)}</b>`},
fx:`If you forget the activation, a deep network is still a linear model, and it trains without any error message. So you put a ReLU or GELU ${K(2)} after every hidden Linear layer, but not after the last one, because the logits must be free to take any value. In the plot, step from 0 to 12 ReLU units and watch the fit of sin(x) go from one straight line to 12 pieces.`,
code:{src:`import torch
import torch.nn.functional as F
from torch import nn
torch.manual_seed(0)
x = torch.randn(4, 3)
1|# no activation: Linear W₂ · Linear W₁ = one Linear
1|l1, l2 = nn.Linear(3, 5), nn.Linear(5, 2)
1|W = l2.weight @ l1.weight              # (2, 3)
1|b = l2.weight @ l1.bias + l2.bias
1|one = x @ W.T + b                      # one Linear
1|print(torch.allclose(l2(l1(x)), one))  # True
2|# ReLU / GELU between them: the map bends
2|h = F.relu(l1(x))                      # bend
2|print(torch.allclose(l2(h), one))      # False
2|gelu = x * 0.5 * (1 + torch.erf(x / 2 ** 0.5))
2|print(torch.allclose(gelu, F.gelu(x)))  # True

3|# 784 → 256 → 10: count the parameters
3|mlp = nn.Sequential(nn.Linear(784, 256), nn.GELU(),
3|                    nn.Linear(256, 10))
3|print(sum(p.numel() for p in mlp.parameters()))
3|# 203530`}},

{t:'Embeddings for IDs and categories',
one:`A model cannot compute on a string like "u_83721", so each ID gets a learned row of d numbers ${K(2)}. With millions of IDs that table gets big, so you hash the IDs into B buckets ${K(1)}. That caps the memory and gives unseen IDs a row, at the price of some IDs sharing one.`,
fig:{c:3,r:2,n:[['id',0,0,'user_id','"u_83721" (string)','on','data'],['h',1,0,'Stable hash','crc32(id) mod B','on','fn',1],['t',2,0,'Embedding','(B, d) table','on','data',2],['hist',0,1,'Item history','list of item ids','on','data'],['bag',1,1,'EmbeddingBag','mean of the rows','on','fn',3],['tw',2,1,'User tower','MLP on vectors','on','model']],
 e:[['id','h','go'],['h','t','go',0,'row index'],['t','tw','go'],['hist','bag','go'],['bag','tw','go']]},
num:{h:'10 M IDs × d = 64 × 4 bytes = 2.56 GB; hashed into 1 M buckets: 256 MB',calc:1},
plot:{alt:'n active IDs hashed uniformly into B buckets: share of IDs that share their row with another ID, 1 − e^(−n/B) (left), and table memory B · d · 4 bytes, float32 (right)',
 in:[{k:'e',l:'Buckets B',min:5,max:9,step:.1,v:6,f:r=>C22.fb(10**r)},{k:'n',l:'Active IDs',opts:[[1e6,'1 M'],[1e7,'10 M'],[1e8,'100 M']],v:1},{k:'d',l:'Width d',opts:[[16,'16'],[64,'64'],[256,'256']],v:1}],
 x:{min:1e5,max:1e9,log:1,l:'buckets B (log scale)',t:[[1e5,'100k'],[1e7,'10 M'],[1e9,'1 B']]},y:{min:0,max:100,l:'% shared',t:[0,50,100]},y2:{min:0,max:40,l:'GB',t:[0,20,40]},
 d:v=>{const B=10**v.e,xs=rng(5,9,81).map(e=>10**e),G=b=>Math.min(60,b*v.d*4/1e9),b10=v.n/-Math.log(.9);return[
  {k:'line',p:xs.map(b=>[b,100*C22.col(b,v.n)]),c:1,l:'IDs in a shared row'},{k:'line',p:C22.cut(xs.map(b=>[b,G(b)]),0,40),c:2,ax:2,l:'table GB'},
  ...(b10<=1e9?[{k:'vx',x:b10,c:'mut',l:'10% shared'}]:[]),{k:'dot',x:B,y:100*C22.col(B,v.n),c:1},{k:'dot',x:B,y:G(B),ax:2,c:2}]},
 out:v=>{const B=10**v.e,b10=v.n/-Math.log(.9);return`${C22.fb(B)} rows for ${C22.fb(v.n)} IDs: <b>${nf(100*C22.col(B,v.n),0)}%</b> share a row · table <b>${gb(B*v.d*4/1e9)} GB</b> · under 10% shared needs ${C22.fb(b10)} rows = <b>${gb(b10*v.d*4/1e9)} GB</b> at d = ${v.d}`}},
fx:`A classic bug: Python's built-in hash() of a string changes from one process to the next, so training and serving look up different rows and nothing raises an error. Use a stable hash ${K(1)} such as crc32 or MurmurHash, and add a test that both sides map an ID to the same row. In the plot, cut the buckets and watch the share of IDs that collide rise.`,
code:{src:`import torch, zlib
import torch.nn.functional as F
from torch import nn
torch.manual_seed(0)
B, d = 100_000, 4                    # buckets, width
ids = [f"u_{i}" for i in range(10_000)]
1|# stable hash: crc32(id) mod B
1|rows = torch.tensor([zlib.crc32(s.encode()) % B
1|                     for s in ids])  # same everywhere
1|cnt = torch.bincount(rows, minlength=B)
1|print((cnt[rows] > 1).float().mean())  # share
1|# tensor(0.1020): 10% of IDs share a row
2|# embedding: one learned row per bucket
2|emb = nn.Embedding(B, d)
2|print(emb(rows).shape)      # torch.Size([10000, 4])

3|# EmbeddingBag: mean of the rows of a history
3|bag = nn.EmbeddingBag(B, d, mode="mean")
3|hist = torch.tensor([3, 17, 17, 512])  # one user
3|u = bag(hist, torch.tensor([0]))      # (1, d)
3|mh = F.one_hot(hist, B).float().mean(0)
3|print(torch.allclose(u[0], mh @ bag.weight))  # True`}},

{t:'CNN: one small filter, slid',opt:1,
one:`A dense layer on an image needs a weight for every pixel. A convolution instead slides one small filter ${K(1)} over all positions ${K(2)}, so the same few weights are reused everywhere, and the size of the layer does not grow with the input ${K(3)}.`,
fig:{c:3,r:2,n:[['x',0,0,'Input','(B, C, L) or image','on','data'],['w',1,0,'Sliding window','k neighbours','on','fn',2],['o',2,0,'Feature map','one value per position','on','data',2],['f',1,1,'Shared filter','k×k per channel','on','data',1],['rf',2,1,'Stack L layers','sees 1 + L(k − 1)','on','fn']],
 e:[['x','w','go'],['w','o','go'],['f','w','go',0,'same weights'],['o','rf','go']]},
num:{h:'3×3 conv, 3 → 64 channels: 1,792 params at any size; dense 224·224·3 → 64: 9.6 M',calc:1},
plot:{alt:'Receptive field of one output (pixels of the input it sees) as k×k conv layers stack; a stride-2 layer doubles the step of every later layer; grey dashed = 3×3 without stride',
 in:[{k:'k',l:'Kernel',opts:[[3,'3×3'],[5,'5×5'],[7,'7×7']],v:0},{k:'s',l:'Stride 2',opts:[[0,'never'],[4,'every 4 layers'],[2,'every 2 layers']],v:1}],
 x:{min:0,max:24,l:'conv layers',t:[0,8,16,24]},y:{min:0,max:260,l:'px seen',t:[0,112,224]},
 d:v=>{const Ls=rng(0,24,25);return[{k:'hy',y:224,c:'hot',l:'224 px image'},...(v.k!==3||v.s?[{k:'line',p:Ls.map(L=>[L,C22.rf(3,0,L)]),c:'mut',dash:1,l:'3×3, no stride'}]:[]),
  {k:'line',p:C22.cut(Ls.map(L=>[L,C22.rf(v.k,v.s,L)]),0,260),c:2,l:'receptive field'}]},
 out:v=>{const L=C22.reach(v.k,v.s),P=L*(v.k*v.k*64*64+64)/1e6;return`${v.k}×${v.k}, stride 2 ${v.s?'every '+v.s+' layers':'never'}: one output sees all 224 px after <b>${L} layers</b> (<b>${gb(P)} M</b> params at 64 channels) · `+(v.k===3?'two 3×3 layers see as far as one 5×5 for 72% of its weights':`a ${v.k}×${v.k} layer costs ${nf(v.k*v.k/9,1)}× a 3×3`)}},
fx:`The weakness is reach. One 3×3 layer only sees its neighbours, so pixels far apart never interact. You fix that by stacking layers and shrinking the map with stride or pooling, which grows the receptive field. In the plot, add a stride-2 layer more often and see how few layers it then takes for one output to see all 224 pixels.`,
code:{src:`import torch
import torch.nn.functional as F
from torch import nn
torch.manual_seed(0)
x = torch.randn(1, 1, 8)            # (B, C, L)
1|# shared filter: the same k weights everywhere
1|w = torch.randn(1, 1, 3)        # one filter, k = 3
2|# sliding window: k neighbours per position
2|win = x.unfold(-1, 3, 1)            # (1, 1, 6, 3)
2|out = (win * w[0, 0]).sum(-1)       # same w each step
print(torch.allclose(out, F.conv1d(x, w)))  # True

3|# params: set by kernel and channels, not size
3|P = lambda m: sum(p.numel() for p in m.parameters())
3|print(P(nn.Conv2d(3, 64, 3)))           # 1792
3|print(P(nn.Linear(224 * 224 * 3, 64)))  # 9633856`}},

{t:'RNN and LSTM: why attention won',opt:1,
one:`An RNN reads one token per step and carries a hidden state forward, h_t = tanh(W·h_{t−1} + U·x_t) ${K(1)}. That has two costs. Step t must wait for step t−1, so training cannot run in parallel over time, and the gradient is multiplied by tanh′·W at every step back ${K(2)}.`,
fig:{c:3,r:2,g:[['RNN: T steps in a row',0,0,2,0],['Attention: one step',0,1,2,1]],n:[['h1',0,0,'h₁','token 1','on','data',1],['h2',1,0,'h₂','waits for h₁','on','data',1],['hT',2,0,'h_T','waits for h_{T−1}','hot','data',2],['t1',0,1,'Token 1','(d,)','on','data'],['at',1,1,'Self-attention','all pairs at once','on','fn'],['tT',2,1,'Output T','sees token 1','on','data']],
 e:[['h1','h2','go'],['h2','hT','slow',0,'… T − 2 steps'],['t1','at','go'],['at','tT','go']]},
num:{h:'Gradient over 50 steps of h_t = w·h_{t−1}: 0.9⁵⁰ = 0.005, 1.1⁵⁰ = 117',calc:1},
plot:{alt:'Size of the gradient ∂h_T/∂h_{T−k} in a wide random tanh RNN (W entries std w/√d; the input adds a drive of this std to each pre-activation), mean-field estimate; grey dashed = the linear model wᵏ of the code (log scale)',
 in:[{k:'w',l:'Recurrent gain w',min:.5,max:2,step:.05,v:1.1,f:r=>r.toFixed(2)},{k:'s',l:'Input drive',opts:[[0,'none'],[.3,'0.3'],[1,'1']],v:2}],
 x:{min:0,max:50,l:'steps back k',t:[0,10,20,30,40,50]},y:{min:1e-12,max:1e4,log:1,l:'gradient size',t:[[1e-12,'1e-12'],[1e-4,'1e-4'],[1e4,'10⁴']]},
 d:v=>{const f=C22.fac(v.w,v.s),C=x=>Math.min(1e6,Math.max(1e-14,x)),ks=rng(0,50,51);return[{k:'hy',y:1,c:'mut'},
  {k:'line',p:C22.cut(ks.map(k=>[k,C(v.w**k)]),1e-12,1e4,1),c:'mut',dash:1,l:'no tanh: wᵏ'},{k:'line',p:C22.cut(ks.map(k=>[k,C(f**k)]),1e-12,1e4,1),c:2,w:2.4,l:'tanh RNN'}]},
 out:v=>{const f=C22.fac(v.w,v.s),g=f**50,F=x=>x<.01||x>=1e4?x.toExponential(0):nf(x,x<1?3:x<10?1:0);return`tanh RNN: × <b>${nf(f,2)}</b> per step → after 50 steps <b>${F(g)}</b> (no tanh: ${F(v.w**50)}) · `+(Math.abs(Math.log10(g))<1?ok('kept',1):ok(g<1?'vanishes: early tokens stop teaching':'explodes: updates blow up',0))}},
fx:`On long sequences both costs show up. The gradient that should reach token 1 vanishes on the way back ${K(2)}, and the T steps still run one after another. LSTM gates ease the vanishing but keep the steps sequential. Transformers remove both, because attention lets any two tokens meet in one step. Move the recurrent gain in the plot and see how narrow the range is where the gradient survives.`,
code:{src:`import torch
from torch import nn
torch.manual_seed(0)
T, d_in, d = 5, 3, 4
x = torch.randn(T, d_in)
rnn = nn.RNN(d_in, d)                # tanh RNN
U, W = rnn.weight_ih_l0, rnn.weight_hh_l0
b = rnn.bias_ih_l0 + rnn.bias_hh_l0
1|h, hs = torch.zeros(d), []  # h₁, h₂, … in order
1|for t in range(T):          # step t needs step t-1
1|    h = torch.tanh(U @ x[t] + W @ h + b)
1|    hs.append(h)
ref, _ = rnn(x)
print(torch.allclose(torch.stack(hs), ref, atol=1e-6))
# True
2|# h_T: the gradient back through 50 steps
2|for w in [0.9, 1.1]:        # scalar h_t = w * h_{t-1}
2|    h0 = torch.ones(1, requires_grad=True)
2|    h = h0
2|    for _ in range(50):
2|        h = w * h
2|    h.backward()
2|    print(w, round(h0.grad.item(), 3))
# 0.9 0.005 · 1.1 117.391`}},

{t:'The Transformer block',
one:`A Transformer is one block repeated many times. Inside it, attention (ch. 23) mixes information between tokens, and an MLP then works on each token alone. Each part sits on a residual path: h = x + Attention(LN(x)) ${K(1)}, then h + MLP(LN(h)) ${K(2)}.`,
fig:{c:3,r:2,n:[['x',0,0,'Input x','(B, T, d)','on','data'],['at',1,0,'LN → Attention','Q, K, V, O: 4d²','on','fn',1],['a',2,0,'h = x + attn','residual add','on','data',1],['ml',1,1,'LN → MLP','d → 4d → d: 8d²','on','fn',2],['o',2,1,'h + mlp','(B, T, d)','on','data',2]],
 e:[['x','at','go'],['at','a','go'],['x','a','go',-55],['a','ml','go'],['ml','o','go'],['a','o','go',45]]},
num:{h:`Per layer ≈ 12·d²: attention 4d² + MLP 8d²; d = 768 → 7.1 M ${K(3)}`,src:['Kaplan et al. 2020, N ≈ 12·L·d²','https://arxiv.org/abs/2001.08361']},
plot:{alt:'Share of the forward FLOPs per token in one layer, for a token at position n: MLP 16d², attention projections 8d², attention scores QKᵀ and AV 4nd (biases, softmax and norms ignored)',
 in:[{k:'d',l:'Width d',opts:[[768,'768'],[4096,'4,096'],[8192,'8,192']],v:0},{k:'e',l:'Context n',min:8,max:17,step:1,v:12,f:r=>C22.fn(2**r)}],
 x:{min:256,max:131072,log:1,l:'context position n (log scale)',t:[[1024,'1k'],[8192,'8k'],[65536,'64k']]},y:{min:0,max:100,l:'% of FLOPs',t:[0,50,100]},
 d:v=>{const ns=rng(8,17,73).map(e=>2**e),F=ns.map(n=>[n,C22.fl(v.d,n)]),xm=2**12.5;return[
  {k:'band',p:F.map(([n,f])=>[n,0,f[0]]),c:2,op:.45},{k:'band',p:F.map(([n,f])=>[n,f[0],f[0]+f[1]]),c:1,op:.25},{k:'band',p:F.map(([n,f])=>[n,f[0]+f[1],100]),c:1,op:.6},
  {k:'txt',x:400,y:12,l:'MLP',a:'start'},{k:'txt',x:400,y:78,l:'attention proj.',a:'start'},{k:'txt',x:100000,y:88,l:'scores',a:'end'},{k:'vx',x:2**v.e,c:'mut',l:C22.fn(2**v.e)},{k:'vx',x:4*v.d,c:'hot',l:'4d'}]},
 out:v=>{const f=C22.fl(v.d,2**v.e);return`d = ${nf(v.d)}, n = ${C22.fn(2**v.e)}: MLP <b>${nf(f[0])}%</b> · attention projections <b>${nf(f[1])}%</b> · scores <b>${nf(f[2])}%</b> · scores pass the MLP at n = 4d = ${nf(4*v.d)}`}},
fx:`The original Transformer put LayerNorm after the residual add. In deep stacks this post-norm layout is unstable unless you use a long warmup. Most recent LLMs use pre-norm instead, with LN inside each branch ${K(1)}, so the residual path x + f(LN(x)) stays clean from input to output. In the plot, raise the context n and watch the attention scores overtake the MLP once n passes 4d.`,
code:{src:`import torch, torch.nn.functional as F
from torch import nn
class Block(nn.Module):  # names as in PyTorch's layer
    def __init__(s, d, h):
        super().__init__()
        s.norm1 = nn.LayerNorm(d)
        s.norm2 = nn.LayerNorm(d)
1|        s.self_attn = nn.MultiheadAttention(  # attn
1|            d, h, batch_first=True)
2|        s.linear1 = nn.Linear(d, 4 * d)  # MLP
2|        s.linear2 = nn.Linear(4 * d, d)
    def forward(s, x):
1|        a = s.norm1(x)          # LN → Attention
1|        h = x + s.self_attn(a, a, a)[0]   # residual
2|        m = s.linear2(F.gelu(s.linear1(s.norm2(h))))
2|        return h + m            # h + mlp: residual
3|d = 64; b = Block(d, 4)     # ≈ 12·d² params
3|n = sum(p.numel() for p in b.parameters())
3|print(n - 12 * d * d)  # 832 = biases 576 + LN 256
r = nn.TransformerEncoderLayer(d, 4, 4 * d, 0.0,
    "gelu", batch_first=True, norm_first=True)
r.load_state_dict(b.state_dict())   # same weights
x = torch.randn(2, 5, d)
print(torch.allclose(b(x), r(x), atol=1e-5))  # True`}}]};
TERMS_X.push(
 ['feature maps?','The output of a convolution layer: one value per position (per filter), not a model input feature.'],
 ['MLP','Multi-layer perceptron: Linear layers with a nonlinearity between them.','c'],
 ['nonlinearity|activation functions?','A function applied element by element between layers, e.g. ReLU, so the network is not one linear map.'],
 ['ReLU','max(0, x): keeps positive values, sets negative values to 0.','c'],
 ['GELU','x · Φ(x), with Φ the normal CDF: a smooth ReLU, used in BERT and GPT-2.','c'],
 ['buckets?','One of B slots an ID is hashed into; IDs that land in the same bucket share one embedding row.'],
 ['crc32','A fast, fixed checksum of bytes; the same string always gives the same number, in every process.'],
 ['EmbeddingBag','Looks up several rows and returns their sum or mean in one call, e.g. for a user’s item history.','c'],
 ['high-cardinality','Having very many distinct values, e.g. millions of user IDs.'],
 ['convolution|conv','A small filter of weights slid over the input; at each position it outputs the dot product with the window.'],
 ['(?:conv(?:olution)?|shared) filters?','In a convolution: the small set of weights (e.g. 3×3 per channel) reused at every position.'],
 ['channels?','The values per position, e.g. RGB = 3 channels; a conv layer with 64 filters outputs 64 channels.'],
 ['receptive field','The part of the input that can affect one output value; it grows with every stacked conv layer.'],
 ['stride','How far the filter moves between positions; stride 2 halves the output length.'],
 ['pooling','Downsampling by taking the max or mean over a small window.'],
 ['RNN','Recurrent neural network: updates a hidden state h_t from h_{t−1} and the current token, one step at a time.','c'],
 ['LSTM','An RNN with a cell state and gates that decide what to keep, add and output; gradients vanish more slowly.','c'],
 ['tanh','Squashes a number into (−1, 1); its slope is at most 1.'],
 ['pre-norm','Normalize the input of each sublayer: x + f(LN(x)).'],
 ['post-norm','Normalize after the residual add: LN(x + f(x)); the original Transformer layout.'],
 ['SwiGLU','An MLP variant: (Swish(xW) ⊙ xV)·W₂, three matrices instead of two.','c'],
 ['LN','LayerNorm: normalize each token over its own features (ch. 21).','c']);

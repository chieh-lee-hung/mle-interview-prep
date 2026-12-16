const C23=(()=>{
 const X=[[1,0,2,0],[0,1,0,2],[2,1,0,0],[0,0,1,1]];
 const W=m=>[0,1,2,3].map(i=>[0,1,2,3].map(j=>((m*16+i*4+j)%5-2)/2));
 const mm=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,v,i)=>s+v*B[i][j],0)));
 const Q=mm(X,W(0)),K=mm(X,W(1));
 const sm=a=>{const m=Math.max(...a),e=a.map(x=>Math.exp(x-m)),s=e.reduce((p,q)=>p+q,0);return e.map(x=>x/s)};
 return{sm,
  att:t=>Q.map(q=>sm(K.map(k=>q.reduce((s,v,i)=>s+v*k[i],0)/(2*t)))),
  sc:[1.2,.4,1.6,.8,1.9,.2,1.1,1.5,.6,1.3],
  rope:(D,b=1e4,d=64)=>{let s=0;for(let i=0;i<d/2;i++)s+=Math.cos(D*b**(-2*i/d));return s/(d/2)},
  // illustrative tokens per English word for a BPE vocab of V thousand tokens
  tpw:V=>1+1.96*V**-.464,
  // [layers, d] of four model sizes; weights outside the embedding ≈ 12·L·d²
  M:[[12,768],[16,2048],[32,4096],[80,8192]],
  esh:(V,m,u)=>{const[L,d]=C23.M[m],e=u*V*1000*d;return 100*e/(e+12*L*d*d)},
  // KV cache of an 8B-class model: 32 layers, head dim 128, bf16 → 2·32·h·128·2 bytes per token
  kv:(h,n,B)=>2*32*h*128*2*n*1024*B/1e9,
  cut:(p,lo,hi,lg)=>{const o=[],T=v=>lg?Math.log(v):v;for(let i=0;i<p.length;i++){const q=p[i],b=q[1]>hi?hi:q[1]<lo?lo:null;if(b===null){o.push(q);continue}if(i){const a=p[i-1],f=(T(b)-T(a[1]))/(T(q[1])-T(a[1]));o.push([a[0]+(q[0]-a[0])*f,b])}break}return o},
  fk:n=>n>=1024?nf(n/1024)+'k':nf(n)}})();
LES[23]={t:'Text, tokens and attention',
cs:[
{t:'Tokens and embeddings',
one:`A model can only compute on numbers, so text has to become numbers first. A tokenizer cuts the text into subword ids ${K(1)}, and an embedding table maps each id to one learned row of d numbers ${K(2)}, the same lookup as in ch. 22.`,
fig:{c:3,r:1,n:[['tok',0,0,'Tokenizer','BPE subwords','on','fn',1],['ids',1,0,'Token ids','(B, T) integers','on','data',1],['emb',2,0,'Embedding','(V, d) → (B, T, d)','on','data',2]],
 e:[['tok','ids','go'],['ids','emb','go',0,'row lookup']]},
num:{h:'GPT-2: vocab 50,257 × d 768 = 38.6 M parameters in the table',src:['Hugging Face GPT-2 docs','https://huggingface.co/docs/transformers/model_doc/gpt2']},
plot:{alt:'Bigger vocab: fewer tokens per word (illustrative curve for English BPE, left) but a bigger embedding table, as a share of all weights (right; other weights ≈ 12·layers·d²)',
 in:[{k:'V',l:'Vocab size',min:8,max:256,step:1,v:50,u:'k'},{k:'m',l:'Model',opts:[[0,'124 M'],[1,'1 B'],[2,'7 B'],[3,'70 B']],v:0},{k:'u',l:'Output layer',opts:[[1,'tied'],[2,'untied']],v:0}],
 x:{min:8,max:256,l:'vocab size (thousands)',t:[8,64,128,192,256]},y:{min:1,max:2,l:'tokens / word',t:[1,1.5,2]},y2:{min:0,max:100,l:'% weights',t:[0,50,100]},
 d:v=>{const xs=rng(8,256,63);return[{k:'line',p:xs.map(V=>[V,C23.tpw(V)]),c:1,l:'tokens per word'},{k:'line',p:xs.map(V=>[V,C23.esh(V,v.m,v.u)]),c:2,ax:2,l:'% in embeddings'},
  {k:'dot',x:v.V,y:C23.tpw(v.V),c:1},{k:'dot',x:v.V,y:C23.esh(v.V,v.m,v.u),ax:2,c:2}]},
 out:v=>{const d=C23.M[v.m][1],t=C23.tpw(v.V),t2=C23.tpw(Math.min(2*v.V,512));return`${v.V}k × d ${nf(d)}: ${v.u>1?'table + output layer':'table'} <b>${nf(v.V*d*v.u/1000,1)} M</b> = <b>${nf(C23.esh(v.V,v.m,v.u))}%</b> of weights · ${nf(t,2)} tokens per word · doubling V saves ${nf(100*(1-t2/t))}% of tokens`}},
fx:`The quiet failure is a tokenizer mismatch. If serving uses a different tokenizer from training, the ids point to the wrong rows and the output is garbage, with no error anywhere. So you ship the tokenizer ${K(1)} together with the model and test that encode, then decode, gives back the original text. In the plot, grow the vocab and watch the table take a bigger share of a small model.`,
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)

1|# tokenizer: text → subword ids (by hand here)
1|vocab = ["un", "happi", "ness", "the", "cat"]
1|ids = torch.tensor([[0, 1, 2], [3, 4, 4]])  # (B, T)
2|# embedding: one row of d numbers per id
2|emb = torch.nn.Embedding(len(vocab), 8)  # (V, d)
2|x = emb(ids)
2|print(x.shape)            # torch.Size([2, 3, 8])

# by hand: one-hot (B, T, V) @ table (V, d)
oh = F.one_hot(ids, len(vocab)).float()
print(torch.allclose(oh @ emb.weight, x))   # True
print(torch.equal(emb.weight[ids], x))      # True`}},

{t:'Attention, shape by shape',
one:`Each output of attention is a weighted mix of all the tokens. The model projects X into queries, keys and values ${K(1)}, scores every query against every key ${K(2)}, turns each row of scores into weights with softmax ${K(3)}, and uses those weights to mix the values ${K(4)}.`,
fig:{c:3,r:2,n:[['x',0,0,'X → Q, K, V','X·W_Q, X·W_K, X·W_V','on','data',1],['s',1,0,'QKᵀ / √d_k','scores (B, T, T)','on','fn',2],['a',2,0,'softmax','weights (B, T, T)','on','fn',3],['o',2,1,'weights · V','out (B, T, d_k)','on','data',4]],
 e:[['x','s','go'],['s','a','go'],['a','o','go'],['x','o','go',40,'V']]},
num:{h:'(T, d_k)·(d_k, T) → (T, T) weights; (T, T)·(T, d_k) → (T, d_k)',calc:1},
plot:{alt:'The real 4×4 attention weights of the code (rows: queries, columns: keys). The model always uses τ = 1; smaller τ shows what large d_k without ÷√d_k does.',in:[{k:'t',l:'Extra score scale τ (teaching only)',opts:[[.25,'0.25'],[.5,'0.5 (= no ÷√d_k at d_k = 4)'],[1,'1 (the model)'],[2,'2'],[4,'4']],v:2}],
 x:{min:.5,max:4.5,l:'key token',t:[[1,'k1'],[2,'k2'],[3,'k3'],[4,'k4']]},y:{min:.5,max:4.5,l:'query',t:[[4,'q1'],[3,'q2'],[2,'q3'],[1,'q4']]},
 d:v=>C23.att(v.t).flatMap((r,i)=>r.map((w,j)=>({k:'cell',x:j+1,y:4-i,w:1,h:1,v:w,c:3,l:nf(w,2)}))),
 out:v=>{const m=Math.max(...C23.att(v.t).map(r=>Math.max(...r)));return`softmax(QKᵀ / (${v.t} · √4)) · largest weight <b>${nf(m,2)}</b> · ${v.t<1?'sharper: close to one-hot':v.t>1?'flatter: close to an average':'what the code prints'}`}},
fx:`The ÷√d_k ${K(2)} is easy to drop, and the model still runs. But if the entries of q and k have variance 1, their dot product has variance d_k, so with wide heads the softmax goes almost one-hot and its gradients vanish. Dividing by √d_k, the width of one head, brings the scores back to variance about 1. Set τ to 0.5 in the plot to see the weights without it.`,
code:{src:`import torch
import torch.nn.functional as F
torch.set_printoptions(precision=2)
X = torch.tensor([[1., 0, 2, 0], [0, 1, 0, 2],
                  [2, 1, 0, 0], [0, 0, 1, 1]])
W = (torch.arange(48.).view(3, 4, 4) % 5 - 2) / 2
1|# X → Q, K, V: three projections
1|Q, K, V = X @ W[0], X @ W[1], X @ W[2]  # (T, d_k)

d_k = Q.shape[-1]                    # 4
2|# scores: QKᵀ / √d_k
2|S = Q @ K.T / d_k ** 0.5   # (4, 4) scores
3|# softmax over the keys
3|A = S.softmax(dim=-1)      # each row sums to 1
4|# weights · V
4|out = A @ V                # (4, 4) = (T, d_k)
print(A[0])   # tensor([0.01, 0.82, 0.00, 0.16])

ref = F.scaled_dot_product_attention(Q, K, V)
print(torch.allclose(out, ref))   # True`}},

{t:'Many heads and the causal mask',
one:`A model that generates text must not see the tokens it is about to predict. Multi-head attention splits Q, K and V into h smaller heads ${K(1)}, sets every future score to −inf before the softmax ${K(2)}, and merges the heads back with W_O ${K(3)}.`,
fig:{c:3,r:2,n:[['x',0,0,'X → Q, K, V','(B, T, d) each','on','data'],['h',1,0,'Split heads','(B, h, T, d/h)','on','fn',1],['m',2,0,'Masked scores','future → −inf','on','fn',2],['a',2,1,'softmax · V','per head (T, d/h)','on','fn',2],['cat',1,1,'Merge · W_O','concat → (B, T, d)','on','data',3]],
 e:[['x','h','go'],['h','m','go'],['m','a','go'],['a','cat','go']]},
num:{h:'d = 768, h = 12 → d_k = 64, scale √64; the mask keeps T(T+1)/2 of T² scores',calc:1},
plot:{alt:'Weights of one query over 10 positions, with and without the causal mask (illustrative scores)',in:[{k:'t',l:'Query position',min:1,max:10,step:1,v:4},{k:'m',l:'Causal mask',opts:[[1,'on'],[0,'off']],v:0}],
 x:{min:.4,max:10.6,l:'key position',t:[1,2,3,4,5,6,7,8,9,10]},y:{min:0,max:1,l:'weight',t:[0,.5,1]},
 d:v=>{const w=C23.sm(C23.sc.map((s,j)=>!v.m||j<v.t?s:-1e9));return w.map((p,j)=>({k:'bar',x:j+1,w:.7,y:p,c:j+1>v.t?'hot':2,l:p>.005?nf(p,2):''}))},
 out:v=>{const w=C23.sm(C23.sc.map((s,j)=>!v.m||j<v.t?s:-1e9)),f=w.slice(v.t).reduce((a,b)=>a+b,0);return v.t===10?'Last token: there is no future to leak':v.m?`Token ${v.t} sees <b>${v.t}</b> token${v.t>1?'s':''}; weight on the future = <b>0</b>`:`${ok(`Weight on the future = ${nf(f,2)}`,0)}: it reads tokens it must predict`}},
fx:`The merge ${K(3)} hides a shape bug. If you call view on the (B, h, T, d/h) output without a transpose first, numbers from different heads and tokens get mixed, and nothing errors. The safe order is transpose(1, 2), then reshape(B, T, d), then W_O, and you check the result against the built-in layer. In the plot, turn the mask off and see how much weight lands on the future.`,
code:{src:`import torch
torch.manual_seed(0)
B, T, d, h = 2, 5, 16, 4
x = torch.randn(B, T, d)
mha = torch.nn.MultiheadAttention(
    d, h, bias=False, batch_first=True)
Wq, Wk, Wv = mha.in_proj_weight.chunk(3)  # (d, d)
Wo = mha.out_proj.weight                  # (d, d)

1|# split heads: (B, h, T, d/h)
1|def split(z):         # (B, T, d) -> (B, h, T, d/h)
1|    return z.view(B, T, h, d // h).transpose(1, 2)
1|q, k, v = (split(x @ W.T) for W in (Wq, Wk, Wv))
2|# masked scores: future → −inf, then softmax · V
2|fut = torch.triu(torch.ones(T, T), 1).bool()
2|s = q @ k.transpose(-2, -1) / (d // h) ** 0.5
2|s = s.masked_fill(fut, float("-inf"))  # pre-softmax
2|o = s.softmax(-1) @ v                  # (B,h,T,d/h)
3|# merge · W_O: transpose first, then reshape
3|o = o.transpose(1, 2).reshape(B, T, d) @ Wo.T

ref, _ = mha(x, x, x, attn_mask=fut)
print(torch.allclose(o, ref, atol=1e-6))  # True`}},

{t:'Positions: RoPE',opt:1,
one:`Attention by itself compares contents, not positions, so it has no sense of token order. RoPE adds order by rotating each pair of numbers in q and k ${K(2)} by an angle proportional to the position ${K(1)}, which is one complex product ${K(3)}. The score q·k ${K(4)} then depends only on the offset.`,
fig:{c:3,r:1,n:[['p',0,0,'Position m','angle m · θᵢ','on','data',1],['r',1,0,'Rotate q, k','pair i by m · θᵢ','on','fn',2],['s',2,0,'Score q·k','depends on m − n','on','metric',4]],
 e:[['p','r','go'],['r','s','go']]},
num:{h:'θᵢ = 10000^(−2i/d): rotated q_m · k_n depends only on the offset m − n',src:['RoFormer (RoPE)','https://arxiv.org/abs/2104.09864']},
plot:{alt:'Score between rotated q and k as the offset grows, q = k = all ones (the best case; real scores also depend on content), 1 at offset 0; grey dashed = base 10,000 at the same head dim (log scale offset)',
 in:[{k:'b',l:'RoPE base θ',opts:[[1e4,'10k (paper)'],[5e5,'500k (Llama 3)'],[1e7,'10 M']],v:0},{k:'d',l:'Head dim',opts:[[64,'64'],[128,'128']],v:0},{k:'e',l:'Offset',min:0,max:17,step:1,v:12,f:r=>C23.fk(2**r)}],
 x:{min:1,max:131072,log:1,l:'offset m − n (tokens, log scale)',t:[[1,'1'],[64,'64'],[4096,'4k'],[131072,'128k']]},y:{min:-.25,max:1,l:'score',t:[0,.5,1]},
 d:v=>{const xs=rng(0,17,240).map(e=>2**e),D=2**v.e;return[{k:'hy',y:0,c:'mut'},...(v.b!==1e4?[{k:'line',p:xs.map(x=>[x,C23.rope(x,1e4,v.d)]),c:'mut',dash:1,w:1.4,l:'base 10k'}]:[]),
  {k:'line',p:xs.map(x=>[x,C23.rope(x,v.b,v.d)]),c:4},...(2*Math.PI*v.b**((v.d-2)/v.d)<131072?[{k:'vx',x:2*Math.PI*v.b**((v.d-2)/v.d),c:'hot',l:'slowest pair: 1 turn'}]:[]),{k:'dot',x:D,y:C23.rope(D,v.b,v.d),c:4}]},
 out:v=>{const D=2**v.e,w=2*Math.PI*v.b**((v.d-2)/v.d);return`offset ${C23.fk(D)}: score <b>${nf(C23.rope(D,v.b,v.d),2)}</b>${v.b!==1e4?` (base 10k: ${nf(C23.rope(D,1e4,v.d),2)})`:''} · the slowest pair wraps around after <b>${w>=1e6?nf(w/1e6,1)+' M':C23.fk(Math.round(w))}</b> tokens`}},
fx:`Two things go wrong in practice. The paper pairs dimensions (0,1), (2,3), but many libraries pair i with i + d/2. The math is the same, but the weights are not interchangeable, so you match the layout of the checkpoint. And past the trained length the model meets angles it never saw, so you scale them, for example with YaRN. Change the base in the plot and see when the slowest pair wraps around.`,
code:{src:`import torch
torch.manual_seed(0)
T, d = 6, 8
pos = torch.arange(T).float()[:, None]     # (T, 1)
1|# position m: angle m · θᵢ for pair i
1|i2 = torch.arange(0, d, 2)
1|ang = pos * 10000 ** (-i2 / d)           # (T, d/2)

2|# rotate q, k: pair i by m · θᵢ
2|def rope(x):              # pairs (0,1), (2,3), ...
2|    a, b = x[:, 0::2], x[:, 1::2]
2|    c, s = ang.cos(), ang.sin()
2|    return torch.stack([a * c - b * s,
2|                        a * s + b * c], -1).flatten(1)

q = torch.randn(d).expand(T, d)  # same at every pos
k = torch.randn(d).expand(T, d)
3|# the same rotation as one complex product
3|z = torch.view_as_complex(q.reshape(T, -1, 2))
3|z = z * torch.polar(torch.ones_like(ang), ang)
3|ref = torch.view_as_real(z).flatten(1)
3|print(torch.allclose(rope(q), ref, atol=1e-6))  # True
4|s = rope(q) @ rope(k).T  # score q·k: offset 2
4|print(torch.isclose(s[3, 1], s[5, 3]))  # tensor(True)`}},

{t:'Cost: n² and the KV cache',
one:`Attention scores every pair of tokens, so n tokens cost n² work. Generation adds one token at a time, and redoing all the pairs at every step ${K(3)} would waste most of it. The KV cache ${K(1)} keeps the past keys and values, so each new token only scores n keys ${K(2)}.`,
fig:{c:3,r:2,n:[['new',0,0,'New token','one query (1, d)','on','data'],['kv',1,0,'KV cache','K, V of n tokens','on','db',1],['att',2,0,'Attention','1 × n scores','on','fn',2],['full',1,1,'No cache','redo n × n scores','hot','fn',3]],
 e:[['new','kv','go',0,'append k, v'],['kv','att','go'],['new','full','slow'],['full','att','slow']]},
num:{h:'n = 4,096: 4,096² = 16.8 M scores per layer and head; one cached step: 4,096',calc:1},
plot:{alt:'KV cache of an 8B-class model (32 layers, 32 query heads of dim 128, bf16) for a batch of sequences: grey dashed = full multi-head (32 KV heads); red = what an 80 GB GPU has left after 16 GB of weights',
 in:[{k:'h',l:'KV heads',opts:[[32,'MHA 32'],[8,'GQA 8'],[1,'MQA 1']],v:1},{k:'n',l:'Context',min:1,max:128,step:1,v:32,u:'k'},{k:'B',l:'Batch',min:1,max:64,step:1,v:16}],
 x:{min:0,max:128,l:'context length (thousand tokens)',t:[0,32,64,96,128]},y:{min:0,max:160,l:'GB',t:[0,64,128]},
 d:v=>{const xs=rng(0,128,65),C=g=>Math.min(400,g);return[{k:'hy',y:64,c:'hot',l:'64 GB free'},...(v.h!==32?[{k:'line',p:C23.cut(xs.map(n=>[n,C23.kv(32,n,v.B)]),0,160),c:'mut',dash:1,l:'MHA'}]:[]),
  {k:'line',p:C23.cut(xs.map(n=>[n,C23.kv(v.h,n,v.B)]),0,160),c:1,l:'KV cache'},{k:'dot',x:v.n,y:C(C23.kv(v.h,v.n,v.B)),c:1}]},
 out:v=>{const g=C23.kv(v.h,v.n,v.B),mb=Math.floor(64/C23.kv(v.h,v.n,1));return`${v.B} × ${v.n}k tokens: KV cache <b>${gb(g)} GB</b> (${nf(C23.kv(v.h,1/1024,1)*1e6)} KB per token) ${ok(g<=64?'fits in 64 GB':'over the 64 GB left',g<=64)} · at ${v.n}k, at most <b>${mb}</b> sequences fit`}},
fx:`Memory is what runs out. On a long prompt, the n × n score matrix can fill the GPU. FlashAttention fixes that by computing in tiles and never storing the full matrix, though the FLOPs stay n². During generation, the KV cache ${K(1)} grows with every token of every sequence, by 2 × layers × KV heads × head dim × 2 bytes in bf16. Fewer KV heads shrink it, so switch between MHA 32, GQA 8 and MQA 1 in the plot and see how many sequences fit.`,
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)
n, d = 6, 16
x = torch.randn(n, d)        # layer input, per token
Wq, Wk, Wv = torch.randn(3, d, d) / d ** 0.5

1|# KV cache: K, V of the tokens so far
1|Kc, Vc = torch.empty(0, d), torch.empty(0, d)
outs = []
for t in range(n):           # one token per step
1|    Kc = torch.cat([Kc, x[t:t+1] @ Wk])  # +1 row
1|    Vc = torch.cat([Vc, x[t:t+1] @ Wv])
2|    # attention: one query, 1 × n scores
2|    q = x[t:t+1] @ Wq                     # (1, d)
2|    w = (q @ Kc.T / d ** 0.5).softmax(-1)  # (1,t+1)
2|    outs.append(w @ Vc)

3|# no cache: redo all n × n scores, same result
3|full = F.scaled_dot_product_attention(
3|    x @ Wq, x @ Wk, x @ Wv, is_causal=True)
out = torch.cat(outs)
print(torch.allclose(out, full, atol=1e-6))  # True`}},

{k:1,t:'Case: the model sees the future',
one:`Training loss falls to almost 0 within a few hundred steps, yet the generated text is gibberish. A next-token loss that low does not mean a great model. It usually means a leak: during training the model can see the token it has to predict.`,
fig:{c:3,r:2,n:[['in',0,0,'Tokens','(B, T) input','on','data'],['att',1,0,'Attention','no causal mask','hot','fn',2],['loss',2,0,'Train loss','≈ 0, too good','hot','metric'],['gen',2,1,'Generation','gibberish','hot','model'],['fix',1,1,'Leak test','change token 6','on','fn',1]],
 e:[['in','att','slow'],['att','loss','slow'],['att','gen','slow'],['fix','att','go']]},
num:{h:'Random guess over 50,257 tokens: loss ln(50,257) = 10.8; near 0 means a leak',calc:1},
fx:`You see a training loss near 0 and generated text that makes no sense. A random guess over 50,257 tokens has a loss of 10.8, so near 0 points to a leak, not a good model. The first check is the leak test ${K(1)}: change one future token and see whether earlier outputs move. They should not. If they do, attention ${K(2)} runs without a causal mask, so you add it with is_causal=True, or with a triu mask set to −inf. Then check that the labels are shifted by one, so each position predicts token t+1.`,
say:"A next-token loss near zero is a red flag for leakage. I'd change a future token and check that the earlier outputs don't move. If they do, the causal mask is missing.",
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)
q, k, v = torch.randn(3, 1, 6, 8)   # (B, T, d)
sdpa = F.scaled_dot_product_attention

1|# leak test: change token 6 only
1|k2, v2 = k.clone(), v.clone()
1|k2[:, 5] += 1; v2[:, 5] += 1   # change only token 6

for causal in [False, True]:
2|    # attention, without and with the causal mask
2|    a = sdpa(q, k, v, is_causal=causal)
2|    b = sdpa(q, k2, v2, is_causal=causal)
2|    print(causal, torch.allclose(a[:, :5], b[:, :5]))
# False False: tokens 1–5 saw token 6
# True True: with the mask they cannot`}}]};
TERMS_X.push(
 ['BPE','Byte-pair encoding: start from characters (or bytes, as in GPT-2) and keep merging the most frequent adjacent pair into a new token until the vocabulary is full.','c'],
 ['tokenizers?','Turns text into a sequence of token ids and back, with a fixed vocabulary.'],
 ['subwords?','A piece of a word, e.g. a common prefix or suffix, used as one token.'],
 ['vocab(?:ulary)?(?: size)?','The set of tokens the tokenizer knows; its size V is the number of rows in the embedding table.'],
 ['Q, K,? (?:and )?V','Query, key, value: three linear projections of each token. The query is compared with the keys; the values are mixed.','c'],
 ['softmax','Turns scores into positive weights that sum to 1: exp(sᵢ) / Σⱼ exp(sⱼ).'],
 ['one-hot','A vector that is 1 in one place and 0 everywhere else.'],
 ['d_k','Width of one attention head (d / h); scores are divided by √d_k.','c'],
 ['attention heads?|(?:\\d+|h|the) heads|heads(?= of| per)','One of h parallel attention computations, each on its own d/h slice of Q, K and V.'],
 ['W_O','Output projection (d, d) applied after the heads are concatenated.','c'],
 ['causal mask','Sets the scores of future positions to −inf, so each token attends only to itself and earlier tokens.'],
 ['RoPE','Rotary position embedding: rotates pairs of numbers in q and k by an angle proportional to the token position.','c'],
 ['YaRN','A method to stretch RoPE angles so a model works beyond its trained context length.','c'],
 ['FlashAttention','An exact attention kernel that works in tiles in fast on-chip memory and never stores the full n × n score matrix.']);

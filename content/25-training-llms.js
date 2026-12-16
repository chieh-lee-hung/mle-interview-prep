const C25={
 lp:i=>[3.1,2.4,3.6,2.9,3.3,2.2,1.4,0.6,0.9,1.8,0.5,0.7][i],   // illustrative per-token losses
 sp:z=>Math.log1p(Math.exp(-Math.abs(z)))+Math.max(-z,0),   // softplus(−z) = −log σ(z)
 adv:(k,G)=>{const p=k/G,s=Math.sqrt(G/(G-1)*p*(1-p));return s?[(1-p)/s,-p/s]:[0,0]},
 // Chinchilla parametric fit (Hoffmann et al. 2022): L(N, D) = 1.69 + 406.4/N^0.34 + 410.7/D^0.28, with D = C / (6N) tokens
 cl:(N,C)=>1.69+406.4/N**.34+410.7/(C/(6*N))**.28,
 opt:C=>{let b=7,l=99;for(let e=7;e<=12.5;e+=.01){const x=C25.cl(10**e,C);if(x<l){l=x;b=e}}return[10**b,l]},
 cut:(p,lo,hi,lg)=>{const o=[],T=v=>lg?Math.log(v):v;for(let i=0;i<p.length;i++){const q=p[i],b=q[1]>hi?hi:q[1]<lo?lo:null;if(b===null){o.push(q);continue}if(i){const a=p[i-1],f=(T(b)-T(a[1]))/(T(q[1])-T(a[1]));o.push([a[0]+(q[0]-a[0])*f,b])}break}return o},
 fp:N=>N>=1e12?nf(N/1e12,1)+' T':N>=1e9?nf(N/1e9,N<1e10?1:0)+' B':nf(N/1e6)+' M',
 // fine-tuning memory in GB (weights, gradients, Adam states; no activations); d from N ≈ 12·L·d² with L = d/128
 mem:(N,m,r)=>{const d=Math.cbrt(128*N/12),T=18*r*d*(d/128);return(m===0?16*N:m===1?2*N+16*T:.52*N+16*T)/1e9},
 fit:(G,m,r)=>{let lo=1e8,hi=1e13;for(let i=0;i<60;i++){const x=Math.sqrt(lo*hi);C25.mem(x,m,r)<=G?lo=x:hi=x}return lo}};
LES[25]={t:'Training LLMs: pretraining to RL',
cs:[
{t:'Pretraining: predict the next token',opt:1,
one:`Pretraining needs no labels, because raw text labels itself: position t learns to predict token t+1 ${K(1)}. The loss is the cross-entropy of ch. 17 ${K(2)}, averaged over every token in the batch, and perplexity ${K(3)} is just exp of that loss.`,
fig:{c:3,r:2,n:[['ids',0,0,'Token ids','(B, T) web text','on','data'],['m',1,0,'Transformer','causal','on','model'],['lg',2,0,'Logits','(B, T, V)','on','data'],['sh',2,1,'Shift by one','targets ids[:, 1:]','on','fn',1],['ce',1,1,'Cross-entropy','mean over tokens','on','metric',2],['pp',0,1,'Perplexity','exp(loss)','on','metric',3]],
 e:[['ids','m','go'],['m','lg','go'],['lg','sh','go'],['sh','ce','go'],['ce','pp','go']]},
num:{h:`Perplexity = exp(mean loss) ${K(3)}: loss 2.0 → 7.4, like a uniform pick among 7.4 tokens`,calc:1},
plot:{alt:'Final loss for a fixed training compute C = 6·N·D FLOPs, from the Chinchilla parametric fit L = 1.69 + 406.4/N^0.34 + 410.7/D^0.28 (Hoffmann et al. 2022, approach 3); grey dashed = 100× less and 100× more compute',
 in:[{k:'C',l:'Compute C',opts:[[1e20,'1e20'],[1e22,'1e22'],[1e24,'1e24']],v:1},{k:'N',l:'Model size N',min:7,max:12,step:.1,v:9,f:r=>C25.fp(10**r)}],
 x:{min:1e7,max:1e12,log:1,l:'parameters N (log scale)',t:[[1e8,'100 M'],[1e10,'10 B'],[1e12,'1 T']]},y:{min:1.8,max:4.2,l:'loss',t:[2,3,4]},
 d:v=>{const xs=rng(7,12,101).map(e=>10**e),L=C=>xs.map(N=>[N,Math.min(5,C25.cl(N,C))]),o=C25.opt(v.C);return[
  {k:'line',p:L(v.C/100),c:'mut',dash:1,w:1.4},{k:'line',p:L(v.C*100),c:'mut',dash:1,w:1.4},{k:'line',p:C25.cut(L(v.C),0,4.2),c:2,l:'C = '+v.C.toExponential(0).replace('+','')},
  {k:'vx',x:o[0],c:'mut',l:'best N'},{k:'dot',x:10**v.N,y:Math.min(5,C25.cl(10**v.N,v.C)),c:2}]},
 out:v=>{const o=C25.opt(v.C),N=10**v.N,l=C25.cl(N,v.C);return`best: <b>${C25.fp(o[0])}</b> params on ${C25.fp(v.C/6/o[0])} tokens (${nf(v.C/6/o[0]**2)} per parameter), loss ${nf(o[1],2)} (perplexity ${nf(Math.exp(o[1]),1)}) · ${C25.fp(N)}: loss <b>${nf(l,2)}</b>, perplexity <b>${nf(Math.exp(l),1)}</b>`}},
fx:`The classic bug is a missing shift. Position t is then scored on its own token, which it can already see, so the loss drops fast and means nothing. You predict ids[:, 1:] from logits[:, :-1] ${K(1)}. With Hugging Face, *ForCausalLM models shift inside when you pass labels, so shifting them yourself as well shifts twice. In the plot, move the model size at a fixed compute and find the lowest loss.`,
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)
B, T, V = 2, 6, 10
ids = torch.randint(V, (B, T))   # token ids
logits = torch.randn(B, T, V)    # model output

1|# shift by one: position t predicts token t+1
1|pred = logits[:, :-1]           # positions 1..T-1
1|tgt = ids[:, 1:]                # the next tokens
2|# cross-entropy: mean over tokens
2|loss = F.cross_entropy(pred.reshape(-1, V),
2|                       tgt.reshape(-1))  # mean of 10
3|# perplexity: exp(loss)
3|print(loss.exp())   # tensor(10.7109): random ≈ V

# check the shift: position t is scored on token t+1
per = [F.cross_entropy(logits[:, t], ids[:, t + 1])
       for t in range(T - 1)]
print(torch.allclose(loss, torch.stack(per).mean()))
# True`}},

{t:'SFT: learn only the answer',
one:`A base model continues text, it does not answer questions. So you train it on prompt and answer pairs with the same loss as pretraining, but the prompt labels are set to −100 ${K(1)} and ignored. Only the answer tokens and the final EOS count ${K(3)}.`,
fig:{c:3,r:2,n:[['pair',0,0,'Prompt + answer','chat template, EOS','on','data'],['lab',1,0,'Labels','prompt → −100','on','fn',1],['sh',2,0,'Shift by one','as in pretraining','on','fn',2],['ce',2,1,'Cross-entropy','answer tokens only','on','metric',3],['all',1,1,'No EOS label','model never stops','hot','model']],
 e:[['pair','lab','go'],['lab','sh','go'],['sh','ce','go'],['pair','all','slow']]},
num:{h:'PyTorch cross-entropy skips labels equal to ignore_index (default −100)',src:['CrossEntropyLoss docs','https://docs.pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html']},
plot:{alt:'Per-token losses of one 12-token example (illustrative): grey prompt tokens are masked, coloured answer tokens count',in:[{k:'P',l:'Prompt length',min:2,max:10,step:1,v:6,u:' tokens'}],
 x:{min:.4,max:12.6,l:'token position',t:[1,2,3,4,5,6,7,8,9,10,11,12]},y:{min:0,max:4,l:'loss',t:[0,1,2,3,4]},
 d:v=>[...rng(1,12,12).map(i=>({k:'bar',x:i,w:.7,y:C25.lp(i-1),c:i<=v.P?'mut':3,op:i<=v.P?.4:1})),{k:'vx',x:v.P+.5,l:'prompt | answer',c:'mut'}],
 out:v=>{const a=rng(1,12,12).map(i=>C25.lp(i-1)),m=x=>x.reduce((p,q)=>p+q,0)/x.length;return`SFT loss (answer only, ${12-v.P} tokens) <b>${nf(m(a.slice(v.P)),2)}</b> · unmasked mean <b>${nf(m(a),2)}</b>`}},
fx:`The bug you notice later is a model that never stops talking. It happens when the training answers have no EOS label at the end, so the model never learned to stop. Append EOS to every answer and keep its label. It also helps to count the unmasked tokens per batch ${K(3)}, which catches a mask that hid the answer too. Change the prompt length in the plot and compare the answer-only loss with the unmasked mean.`,
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)
V, P = 10, 3                  # vocab, prompt length
ids = torch.tensor([3, 7, 1, 4, 9, 2, 0])  # 0=EOS
logits = torch.randn(len(ids), V)  # (T, V)

1|# labels: prompt → −100, ignored
1|labels = ids.clone()
1|labels[:P] = -100               # mask the prompt
2|pred, tgt = logits[:-1], labels[1:]  # shift by one
3|# cross-entropy: answer tokens only
3|keep = tgt != -100
3|lp = pred.log_softmax(-1)
3|loss = -lp[keep, tgt[keep]].mean()  # answer only

ref = F.cross_entropy(pred, tgt)  # ignore_index=-100
print(keep.sum().item(), torch.allclose(loss, ref))
# 4 True`}},

{t:'LoRA: train a low-rank update',
one:`Full fine-tuning trains every weight, and with Adam in mixed precision that costs about 16 bytes per parameter. LoRA freezes W ${K(1)} and learns only a small rank-r update ΔW = B·A ${K(2)}, so the layer computes Wx + (α/r)·BAx ${K(3)}. After training you can merge the update into W ${K(4)}.`,
fig:{c:3,r:2,n:[['x',0,0,'x','(…, d)','on','data'],['w',1,0,'W frozen','d × d, no grads','','data',1],['a',1,1,'A then B','r × d, d × r','on','fn',2],['sum',2,0,'Wx + (α/r)BAx','same shape','on','fn',3],['mg',2,1,'Merge','W + (α/r)BA','on','fn',4]],
 e:[['x','w','go'],['x','a','go'],['w','sum','go'],['a','sum','go'],['sum','mg','off']]},
num:{h:'d = 4,096, r = 8: 2 · 4,096 · 8 = 65,536 trainable vs 16.8 M (0.39%)',calc:1},
plot:{alt:'Memory to fine-tune a model of N parameters, without activations: full fine-tuning 16 bytes per parameter (bf16 weights and gradients, fp32 master copy and Adam m, v); LoRA keeps W frozen in bf16 (2 bytes) and trains rank-r adapters on all Linear layers (16 bytes each); QLoRA stores W in 4-bit (≈ 0.52 bytes)',
 in:[{k:'G',l:'GPU memory',opts:[[24,'24 GB'],[48,'48 GB'],[80,'80 GB']],v:2},{k:'r',l:'Rank r',opts:[[8,'8'],[64,'64'],[256,'256']],v:0}],
 x:{min:5e8,max:2e11,log:1,l:'model parameters N (log scale)',t:[[1e9,'1 B'],[1e10,'10 B'],[1e11,'100 B']]},y:{min:1,max:4000,log:1,l:'GB',t:[[1,'1'],[30,'30'],[1000,'1,000']]},
 d:v=>{const xs=rng(Math.log10(5e8),Math.log10(2e11),61).map(e=>10**e),L=m=>xs.map(N=>[N,C25.mem(N,m,v.r)]);return[{k:'hy',y:v.G,c:'hot'},{k:'txt',x:6e8,y:v.G*1.6,l:v.G+' GB GPU',a:'start',c:'hot'},
  {k:'line',p:L(0),c:'mut',dash:1,l:'full'},{k:'line',p:L(1),c:2,l:'LoRA'},{k:'line',p:L(2),c:1,l:'QLoRA'}]},
 out:v=>`One ${v.G} GB GPU, r = ${v.r}: full fine-tuning fits up to <b>${C25.fp(C25.fit(v.G,0,v.r))}</b>, LoRA <b>${C25.fp(C25.fit(v.G,1,v.r))}</b>, QLoRA <b>${C25.fp(C25.fit(v.G,2,v.r))}</b> · a 7 B model: ${nf(C25.mem(7e9,0,v.r))} / ${nf(C25.mem(7e9,1,v.r))} / ${nf(C25.mem(7e9,2,v.r))} GB`},
fx:`The detail that is easy to get wrong is the init. If A and B both start random, ΔW is not zero, and the model already changes before the first training step. So you start B at 0 ${K(2)}, which makes the first output equal to the pretrained model, and A small and random, so gradients can still flow. In the plot, pick a GPU and compare the largest model that full fine-tuning, LoRA and QLoRA can fit.`,
code:{src:`import torch
torch.manual_seed(0)
d, r, alpha = 64, 4, 8
1|# W frozen: d × d, no gradients
1|base = torch.nn.Linear(d, d, bias=False)
1|base.weight.requires_grad_(False)   # freeze W
2|# A then B: r × d and d × r, B starts at 0
2|A = torch.nn.Parameter(torch.randn(r, d) * 0.01)
2|B = torch.nn.Parameter(torch.zeros(d, r))  # ΔW=0
3|# Wx + (α/r)·BAx: same shape as Wx
3|def lora(x):
3|    return base(x) + (x @ A.T @ B.T) * alpha / r

x = torch.randn(5, d)
print(torch.allclose(lora(x), base(x)))  # True
with torch.no_grad():
    B.normal_()                       # as if trained
4|# merge: W + (α/r)·BA, no extra cost at serving
4|W2 = base.weight + B @ A * alpha / r  # merged
4|print(torch.allclose(lora(x), x @ W2.T,
4|                     atol=1e-5))     # True
n = lambda *ps: sum(p.numel() for p in ps)
print(n(A, B), n(base.weight))        # 512 4096`}},

{t:'Preference tuning: RLHF and DPO',
one:`Preference data gives you, for each prompt, a chosen and a rejected answer ${K(1)}. RLHF first trains a reward model on these pairs and then tunes the LLM against it with RL. DPO skips both steps: it turns the log-ratio margin ${K(2)} straight into one loss on the pairs ${K(3)}.`,
fig:{c:3,r:3,g:[['RLHF',1,0,2,0],['DPO',1,2,2,2]],n:[['pr',0,1,'Pairs','chosen, rejected','on','data',1],['rm',1,0,'Reward model','−log σ(r_w − r_l)','','model'],['ppo',2,0,'PPO + KL','reward − β · KL','','fn'],['pol',2,1,'Policy π','tuned; π_ref frozen','on','model'],['m',1,2,'Log-ratio margin','π vs π_ref','on','fn',2],['dl',2,2,'DPO loss','−log σ(β·m)','on','metric',3]],
 e:[['pr','rm','off',0,'train'],['rm','ppo','go',0,'reward'],['ppo','pol','go',0,'update'],['pr','m','go'],['m','dl','go'],['dl','pol','go',0,'update']]},
num:{h:'L = −log σ(β·m), m = log-ratio(chosen) − log-ratio(rejected), ratio = π / π_ref',src:['DPO paper','https://arxiv.org/abs/2305.18290']},
plot:{alt:'DPO loss −log σ(β·m) against the margin m (left) and the weight σ(−β·m) that scales the gradient of the pair (right): once it is small, the pair stops pulling; grey dashed = loss at β = 0.1',
 in:[{k:'b',l:'β',min:.05,max:1,step:.05,v:.1,f:r=>r.toFixed(2)}],
 x:{min:-30,max:30,l:'margin m (log-ratio chosen − rejected)',t:[-30,-15,0,15,30]},y:{min:0,max:4,l:'loss',t:[0,2,4]},y2:{min:0,max:1,l:'pair weight',t:[0,.5,1]},
 d:v=>{const ms=rng(-30,30,121),m10=Math.log(9)/v.b;return[...(Math.abs(v.b-.1)>.01?[{k:'line',p:ms.map(m=>[m,Math.min(4,C25.sp(.1*m))]),c:'mut',dash:1,w:1.4}]:[]),
  {k:'line',p:ms.map(m=>[m,Math.min(4,C25.sp(v.b*m))]),c:3,l:'loss'},{k:'line',p:ms.map(m=>[m,1/(1+Math.exp(v.b*m))]),c:'ac',ax:2,l:'weight'},
  ...(m10<30?[{k:'vx',x:m10,c:'mut',l:'weight 10%'}]:[])]},
 out:v=>`β = <b>${v.b.toFixed(2)}</b>: m = 0 gives loss 0.69, weight 0.5 · a pair stops pulling (weight &lt; 10%) once m > <b>${nf(Math.log(9)/v.b,1)}</b> · larger β: done sooner, so π stays closer to π_ref`},
fx:`DPO only looks at the margin, so it can keep widening it even while the log-prob of the chosen answers falls too. That is a sign it is overfitting the pairs. So you track the chosen log-prob and a held-out win rate next to the loss ${K(3)}, and stop early or raise β, for example from 0.1 to 0.5. In the plot, raise β and see how much sooner a pair stops pulling on the model.`,
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)
V, T, beta = 10, 5, 0.1
y_w, y_l = torch.randint(V, (2, T))  # chosen/rejected
pw, pl, rw, rl = torch.randn(4, T, V)  # logits:
# policy (p) and reference (r), chosen and rejected

1|# pairs: log-probs of chosen and rejected answers
1|def logp(logits, y):   # log π(y|x), answer tokens
1|    lp = logits.log_softmax(-1)
1|    return lp.gather(-1, y[:, None]).sum()

2|# log-ratio margin: π vs π_ref, chosen − rejected
2|m = (logp(pw, y_w) - logp(rw, y_w)) \\
2|  - (logp(pl, y_l) - logp(rl, y_l))
3|# DPO loss: −log σ(β·m)
3|loss = torch.log1p(torch.exp(-beta * m))
print(round(m.item(), 2), round(loss.item(), 3))
# 4.29 0.501
print(torch.allclose(loss, -F.logsigmoid(beta * m)))
# True`}},

{t:'RL with checkable rewards: GRPO',opt:1,
one:`For math or code, a program can check whether an answer is right, so you do not need a learned reward model. GRPO samples G answers per prompt and scores them with the checker ${K(1)}. The advantage of each answer is (r − group mean) / group std ${K(2)}, and the update is PPO-style ${K(3)}.`,
fig:{c:3,r:2,n:[['p',0,0,'Prompt','math or code task','on','data'],['g',1,0,'Policy','samples G answers','on','model'],['ck',2,0,'Checker','unit test or answer','on','fn',1],['ad',2,1,'Advantages','(r − mean) / std','on','metric',2],['up',1,1,'Update','clip + KL to π_ref','on','fn',3]],
 e:[['p','g','go'],['g','ck','go'],['ck','ad','go'],['ad','up','go'],['up','g','back']]},
num:{h:'GRPO: Aᵢ = (rᵢ − mean(r)) / std(r) over the group; no value (critic) model',src:['DeepSeekMath (GRPO)','https://arxiv.org/abs/2402.03300']},
plot:{alt:'Advantages for a group of 8 answers with 0/1 rewards (sample std, as torch.std)',in:[{k:'k',l:'Correct answers',min:0,max:8,step:1,v:3,u:' of 8'}],
 x:{min:.4,max:8.6,l:'answer in the group',t:[1,2,3,4,5,6,7,8]},y:{min:-3,max:3,l:'advantage',t:[-2,-1,0,1,2]},
 d:v=>{const a=C25.adv(v.k,8);return rng(1,8,8).map(i=>({k:'bar',x:i,w:.7,y0:0,y:i<=v.k?a[0]:a[1],c:i<=v.k?2:'hot',l:nf(i<=v.k?a[0]:a[1],2)}))},
 out:v=>{const a=C25.adv(v.k,8);return v.k%8===0?ok('All rewards equal: every advantage A is 0, so this prompt teaches nothing',false):`correct <b>+${nf(a[0],2)}</b> · wrong <b>${nf(a[1],2)}</b> · rarer success → bigger push`}},
fx:`A prompt only teaches something when its answers disagree. If the model solves it every time, or never, all rewards are equal and every advantage ${K(2)} is 0, so the prompt costs compute and gives no signal. So you keep the prompts the model sometimes solves, and raise G so that rare successes show up. In the plot, slide the correct answers to 0 or 8 to see this, and to 1 to see how hard a rare success pushes.`,
code:{src:`import torch
import statistics as st
torch.manual_seed(0)
torch.set_printoptions(precision=2)
1|# checker: reward 1 if correct, else 0
1|r = torch.tensor([[1., 0, 0, 1],   # 2 prompts,
1|                  [0., 0, 0, 1]])  # 4 answers each
2|# advantages: (r − mean) / std per group
2|mu = r.mean(1, keepdim=True)
2|sd = r.std(1, keepdim=True)
2|adv = (r - mu) / (sd + 1e-4)
print(adv)
# tensor([[ 0.87, -0.87, -0.87,  0.87],
#         [-0.50, -0.50, -0.50,  1.50]])
hand = [[(x - st.mean(g)) / (st.stdev(g) + 1e-4)
         for x in g] for g in r.tolist()]
print(torch.allclose(adv, torch.tensor(hand)))
# True
3|logp = torch.zeros(2, 4, requires_grad=True)  # update
3|loss = -(adv * logp).mean()  # raise good, lower bad
# (real GRPO also clips the ratio and adds KL)
3|loss.backward()  # update
print(logp.grad[1])
# tensor([ 0.06,  0.06,  0.06, -0.19])`}},

{k:1,t:'Case: reward rises, answers get worse',opt:1,
one:`During RL the reward keeps climbing, but held-out answers get longer and worse. The policy π has found a gap in the reward: something the scorer likes, such as length or a format trick, that does not make the answer any better.`,
fig:{c:3,r:2,n:[['pol',0,0,'Policy π','drifts from π_ref','on','model',1],['rw',1,0,'Reward','likes length, format','hot','model',2],['up',2,0,'Train reward','keeps rising','on','metric'],['ho',2,1,'Held-out eval','falls','hot','metric'],['kl',0,1,'KL to reference','penalty β · KL','on','fn',1]],
 e:[['pol','rw','slow'],['rw','up','slow'],['pol','ho','slow'],['kl','pol','go']]},
num:{h:'RL objective: reward − β · KL(π ‖ π_ref), per token, as in InstructGPT',src:['InstructGPT paper','https://arxiv.org/abs/2203.02155']},
fx:`You see the train reward rising while the held-out eval falls, and the answers getting longer. The first step is to read the samples with the highest reward ${K(2)}, because the pattern is often visible by eye, such as extra length or a format trick. Once you know it, you fix the checker or the reward model and rerun on a held-out eval. Meanwhile you track the KL to the reference ${K(1)} and raise β if it grows fast, so the policy cannot drift far just to please the scorer.`,
say:"If the reward rises while held-out quality falls, I'd assume reward hacking. I'd read the top-reward samples, patch the reward, and keep a KL penalty to the reference model, so the policy can't drift far just to please the scorer.",
code:{src:`import torch
import torch.nn.functional as F
torch.manual_seed(0)
V, beta = 10, 0.1
ref = torch.randn(5, V).log_softmax(-1)  # π_ref
noise = torch.randn(5, V)
pol = (ref + noise).log_softmax(-1)      # drifted π

1|# KL to reference: π vs π_ref, per token
1|kl = (pol.exp() * (pol - ref)).sum(-1)  # per token
chk = F.kl_div(ref, pol, log_target=True,
               reduction="none").sum(-1)
print(torch.allclose(kl, chk))           # True

2|# reward: score − β · KL is what RL maximises
2|score = 0.9                  # reward model's score
2|r = score - beta * kl.sum()  # what RL maximises
print(round(kl.sum().item(), 2), round(r.item(), 2))
# 1.48 0.75`}}]};
TERMS_X.push(
 ['perplexity','exp(mean cross-entropy loss): the number of equally likely tokens that would give the same loss.'],
 ['SFT','Supervised fine-tuning: train on prompt and answer pairs with the next-token loss on the answer tokens.','c'],
 ['RLHF','Reinforcement learning from human feedback: train a reward model on human preference pairs, then tune the policy with RL.','c'],
 ['DPO','Direct preference optimization: a classification-style loss on chosen vs rejected answers, with no reward model and no RL.','c'],
 ['PPO','Proximal policy optimization: an RL method that clips each update so the policy changes only a little per step.','c'],
 ['GRPO','Group relative policy optimization: PPO-style RL that uses the group of answers to the same prompt instead of a value model.','c'],
 ['reward models?','A model trained on preference pairs to give an answer a score; RL then tries to raise that score.'],
 ['policy π|policy model','In RL for LLMs, the model being trained: it picks the next token.'],
 ['π_ref|reference model','The frozen starting model (usually the SFT model) that the tuned model is compared against.'],
 ['KL(?: divergence)?','Kullback–Leibler divergence: how different one probability distribution is from another; 0 when they are equal.','c'],
 ['advantage A','How much better an answer did than expected; positive raises its probability, negative lowers it.'],
 ['value model|critic','A second network in PPO that predicts the expected reward, used as a baseline for the advantage.'],
 ['reward hacking','The policy raises the reward by exploiting a flaw in the scorer, not by getting better at the task.'],
 ['nats?','The unit of a loss that uses the natural log.'],
 ['log-probs?','The log of the probability the model gives a token; summed over tokens for a whole answer.'],
 ['QLoRA','LoRA on top of a frozen base model stored in 4-bit, to save even more memory.','c']);

const C24=(()=>{
 const W=['mat','floor','sofa','bed','roof','table','moon','car'],Z=[3,2.2,1.8,1.5,.9,.5,-.5,-1];
 const sm=(z,T)=>{const m=Math.max(...z),e=z.map(x=>Math.exp((x-m)/T)),s=e.reduce((a,b)=>a+b,0);return e.map(x=>x/s)};
 // temperature → top-p: kept[i] true if token i survives; probabilities sorted already (Z is descending)
 const filt=(T,p)=>{const q=sm(Z,T);let c=0;const keep=q.map(x=>{const k=c<p;c+=x;return k});const s=q.reduce((a,x,i)=>a+(keep[i]?x:0),0);return{q,keep,s,r:q.map((x,i)=>keep[i]?x/s:0)}};
 const tpp=(a,g)=>a>=1?g+1:(1-a**(g+1))/(1-a);
 // speed-up with draft cost c (draft pass / target pass), Leviathan et al. 2023: (1 − a^(γ+1)) / ((1 − a)(γc + 1))
 const spd=(a,c,g)=>tpp(a,g)/(g*c+1),best=(a,c)=>{let b=1;for(let g=2;g<=12;g++)if(spd(a,c,g)>spd(a,c,b))b=g;return b};
 // illustrative next-token distribution over a 50,257-token vocab: p ∝ rank^(−e), e = s/τ; ranks 1–100 exact, the rest as an integral
 const NV=50257,I=(e,a,b)=>Math.abs(e-1)<1e-9?Math.log(b/a):(b**(1-e)-a**(1-e))/(1-e);
 const zd=e=>{const h=[];let H=0;for(let i=1;i<=100;i++){h.push(i**-e);H+=i**-e}const T=I(e,100.5,NV+.5);return{h,H,T,Z:H+T}};
 const top=e=>1/zd(e).Z,tail=e=>{const z=zd(e);return z.T/z.Z};
 // nucleus size: smallest k with cumulative mass ≥ p; mass of the top k
 const nuc=(e,p)=>{const z=zd(e);let c=0;for(let i=0;i<100;i++){c+=z.h[i];if(c>=p*z.Z-1e-12)return i+1}const need=p*z.Z-z.H,a=100.5;
  const x=Math.abs(e-1)<1e-9?a*Math.exp(need):(a**(1-e)+(1-e)*need)**(1/(1-e));return Math.min(NV,Math.max(101,Math.ceil(x-.5)))};
 const mk=(e,k)=>{const z=zd(e);return k<=100?z.h.slice(0,k).reduce((a,b)=>a+b,0)/z.Z:(z.H+I(e,100.5,k+.5))/z.Z};
 const cut=(p,lo,hi,lg)=>{const o=[],T=v=>lg?Math.log(v):v;for(let i=0;i<p.length;i++){const q=p[i],b=q[1]>hi?hi:q[1]<lo?lo:null;if(b===null){o.push(q);continue}if(i){const a=p[i-1],f=(T(b)-T(a[1]))/(T(q[1])-T(a[1]));o.push([a[0]+(q[0]-a[0])*f,b])}break}return o};
 return{W,Z,sm,filt,tpp,spd,best,top,tail,nuc,mk,cut}})();
LES[24]={t:'Decoding: from logits to text',
cs:[
{t:'Greedy decoding and temperature',
one:`At each step the model gives one logit per token in the vocabulary, and you have to turn that into one token. The simplest rule is greedy decoding ${K(3)}: always take the top one. The usual alternative divides the logits by a temperature τ ${K(1)}, applies softmax ${K(2)}, and samples ${K(4)}.`,
fig:{c:3,r:2,n:[['z',0,0,'Logits z','(V,) last position','on','data'],['t',1,0,'Divide by τ','z / τ','on','fn',1],['s',2,0,'Softmax','probabilities p','on','fn',2],['g',2,1,'Greedy','argmax p','','fn',3],['m',1,1,'Sample','draw from p','on','fn',4]],
 e:[['z','t','go'],['t','s','go'],['s','g','go',0,'τ → 0'],['s','m','go',0,'τ > 0']]},
num:{h:`softmax(z / τ): τ = 1 unchanged · τ < 1 sharper · τ > 1 flatter · τ → 0 = argmax`,calc:1},
plot:{alt:'Illustrative next-token distribution over a 50,257-token vocab, p ∝ rank^(−s/τ) (Zipf-like): s = 2.5 for a step where the model is sure, 1.3 for an open one. Lines: probability of the top token and total probability of all ranks past 100',
 in:[{k:'T',l:'Temperature τ',min:.1,max:2,step:.05,v:1},{k:'s',l:'Next-token step',opts:[[2.5,'sure'],[1.3,'open']],v:1}],
 x:{min:.1,max:2,l:'temperature τ',t:[.5,1,1.5,2]},y:{min:0,max:1,l:'probability',t:[0,.5,1]},
 d:v=>{const xs=rng(.1,2,77);return[{k:'line',p:xs.map(T=>[T,C24.top(v.s/T)]),c:2,l:'top token'},{k:'line',p:xs.map(T=>[T,C24.tail(v.s/T)]),c:4,l:'ranks past 100'},
  {k:'vx',x:v.T,c:1,l:'τ = '+nf(v.T,2)},{k:'dot',x:v.T,y:C24.top(v.s/v.T),c:2},{k:'dot',x:v.T,y:C24.tail(v.s/v.T),c:4}]},
 out:v=>{const t=C24.tail(v.s/v.T);return`τ = ${nf(v.T,2)}, ${v.s>2?'sure':'open'} step: top token <b>${nf(C24.top(v.s/v.T),2)}</b> · ranks past 100 get <b>${nf(t,2)}</b> → about <b>${nf(200*t)} of 200</b> sampled tokens come from that tail`}},
fx:`Greedy decoding, or a very low τ, tends to repeat itself. Once a phrase loops, the loop makes the same next token even more likely, so it rarely escapes. In practice you sample at τ around 0.7 to 1, and you can add a repetition penalty θ ≈ 1.2 on tokens already seen: z/θ if z > 0, else z·θ. In the plot, raise τ on an open step and watch how many samples come from the tail.`,
code:{src:`import torch
torch.manual_seed(0)
# mat floor sofa bed roof table moon car
z = torch.tensor([3, 2.2, 1.8, 1.5, .9, .5, -.5, -1])

1|# divide by τ (after subtracting the max)
1|def softmax_t(z, tau):        # by hand, stable
1|    e = ((z - z.max()) / tau).exp()
2|    return e / e.sum()       # softmax

2|ref = torch.softmax(z / 0.7, dim=-1)  # softmax: torch
2|print(torch.allclose(softmax_t(z, 0.7), ref))  # True
for tau in (0.5, 1.0, 2.0):
    print(tau, round(softmax_t(z, tau)[0].item(), 2))
# 0.5 0.73 · 1.0 0.45 · 2.0 0.27

3|print(z.argmax().item())                  # 0: greedy
3|print(softmax_t(z, 0.01)[0].item())       # 1.0

4|# sample: draw from p, 1,000 times
4|ids = torch.multinomial(softmax_t(z, 1.0), 1000,
4|                        replacement=True)
4|print(torch.bincount(ids, minlength=8)[:3])
# tensor([455, 205, 141]): about p · 1000`}},

{t:'Top-k and top-p (nucleus) sampling',
one:`Plain sampling has a long-tail problem. Thousands of unlikely tokens each have a tiny probability, but together they add up, so one of them gets picked often. So after τ ${K(1)} you keep only the k best ${K(2)}, then the smallest top set whose mass reaches top_p ${K(3)}, and renormalize before you sample ${K(4)}.`,
fig:{c:3,r:2,n:[['z',0,0,'Logits / τ','(V,)','on','data',1],['k',1,0,'Top-k cut','below k-th → −inf','on','fn',2],['p',2,0,'Top-p cut','sort, cumsum, cut','on','fn',3],['n',2,1,'Renormalize','softmax again','on','fn',4],['x',1,1,'Sample','next token id','on','fn',4]],
 e:[['z','k','go'],['k','p','go'],['p','n','go'],['n','x','go']]},
num:{h:'Top-p: keep the smallest set of top tokens whose probabilities sum to ≥ p',src:['Holtzman et al. 2019 (nucleus sampling)','https://arxiv.org/abs/1904.09751']},
plot:{alt:'Tokens that survive top-p, for the illustrative 50,257-token distributions of the previous page (p ∝ rank^(−s/τ); sure step s = 2.5, open step s = 1.3); the top-k line caps both (log scale)',
 in:[{k:'p',l:'top_p',min:.5,max:1,step:.01,v:.9,f:r=>r.toFixed(2)},{k:'k',l:'top_k',opts:[[0,'off'],[10,'10'],[50,'50'],[200,'200']],v:2},{k:'T',l:'Temperature τ',opts:[[.7,'0.7'],[1,'1'],[1.3,'1.3']],v:1}],
 x:{min:.5,max:1,l:'top_p',t:[.5,.6,.7,.8,.9,1]},y:{min:1,max:50257,log:1,l:'tokens kept',t:[[1,'1'],[100,'100'],[1e4,'10k']]},
 d:v=>{const xs=rng(.5,.99,99),K=n=>v.k?Math.min(v.k,n):n;return[{k:'line',p:xs.map(p=>[p,C24.nuc(2.5/v.T,p)]),c:3,l:'sure step'},{k:'line',p:xs.map(p=>[p,C24.nuc(1.3/v.T,p)]),c:3,dash:1,l:'open step'},
  ...(v.k?[{k:'hy',y:v.k,c:2,l:'top_k '+v.k}]:[]),{k:'vx',x:v.p,c:'mut'},{k:'dot',x:v.p,y:K(C24.nuc(2.5/v.T,v.p)),c:3},{k:'dot',x:v.p,y:K(C24.nuc(1.3/v.T,v.p)),c:3}]},
 out:v=>{const a=C24.nuc(2.5/v.T,v.p),b=C24.nuc(1.3/v.T,v.p);return`top_p ${nf(v.p,2)} keeps <b>${nf(a)}</b> token${a>1?'s':''} in a sure step and <b>${nf(b)}</b> in an open one`+(v.k&&b>v.k?` · top_k ${v.k} cuts the open step to ${v.k} (<b>${nf(100*C24.mk(1.3/v.T,v.k))}%</b> of its mass)`:v.k&&a<v.k?` · top_k ${v.k} alone would keep ${v.k} in the sure step`:'')}},
fx:`A fixed k does not fit every step. When the model is sure, k = 50 still keeps dozens of unlikely tokens, and when it is unsure, the same k can cut good ones. Top-p ${K(3)} adapts the size of the set to the distribution, so it does the main filtering, and a top-k stays on as a cheap cap. Raise top_p in the plot and watch the nucleus grow on the open step while the sure step barely changes.`,
code:{src:`import torch
z0 = torch.tensor([3, 2.2, 1.8, 1.5, .9, .5, -.5, -1])
def filt(z, tau, k, top_p):
1|    z = z / tau                         # logits / τ
2|    kth = z.topk(k).values[-1]  # top-k cut
2|    z = z.masked_fill(z < kth, float("-inf"))
3|    ps, idx = z.softmax(-1).sort(0, True)  # top-p cut
3|    drop = ps.cumsum(-1) - ps >= top_p  # mass before
3|    z[idx[drop]] = float("-inf")
4|    return z.softmax(-1)                # renormalize
def ref(z, tau, k, top_p):    # plain Python loop
    q = torch.softmax(z.double() / tau, -1).tolist()
    ids = sorted(range(8), key=lambda i: -q[i])[:k]
    keep, m, tot = [], 0, sum(q[i] for i in ids)
    for i in ids:            # m: renormalized over k
        if m >= top_p: break
        keep.append(i); m += q[i] / tot
    w = [v * (i in keep) for i, v in enumerate(q)]
    return torch.tensor(w).float() / sum(w)
for top_p in (0.5, 0.85, 0.9, 1.0):  # τ = 0.8, k = 5
    p = filt(z0, .8, 5, top_p)
    r = ref(z0, .8, 5, top_p)
    print((p > 0).sum().item(), torch.allclose(p, r))
# 1 True · 3 True · 4 True · 5 True`}},

{t:'Beam search',opt:1,
one:`Greedy decoding can miss a better text whose first token was less likely. Beam search keeps the B best prefixes by summed log-probability ${K(1)}, extends each of them with every token ${K(2)}, keeps the top B again ${K(3)}, and repeats. The finished ones ${K(5)} compete for the best sequence ${K(4)}.`,
fig:{c:3,r:2,n:[['b',0,0,'B beams','sum of log p','on','data',1],['x',1,0,'Extend','B × V candidates','on','fn',2],['k',2,0,'Keep top B','by sum log p','on','fn',3],['f',2,1,'Finished','score / L^α','on','metric',5],['o',1,1,'Best sequence','highest score','on','data',4]],
 e:[['b','x','go'],['x','k','go'],['k','b','back',-60,'next step'],['k','f','go',0,'hit EOS'],['f','o','go']]},
num:{h:'Simple length normalization: score = Σ log p / L^α; α = 0 favours short outputs',calc:1},
plot:{alt:'Two finished hypotheses (illustrative): short, 3 tokens, Σ log p = −2.1; long, 9 tokens, Σ log p = −3.6. Score = Σ log p / L^α (the simple form, as in Hugging Face length_penalty; GNMT divides by ((5 + L)/6)^α instead)',
 x:{min:0,max:1,l:'length exponent α',t:[0,.25,.5,.75,1]},y:{min:-4,max:0,l:'score',t:[-4,-2,0]},
 d:()=>{const s=a=>-2.1/3**a,l=a=>-3.6/9**a,xs=rng(0,1,41),c=Math.log(3.6/2.1)/Math.log(3);return[{k:'line',p:xs.map(a=>[a,s(a)]),c:'mut',l:'short (3)'},{k:'line',p:xs.map(a=>[a,l(a)]),c:5,l:'long (9)'},{k:'vx',x:c,c:5,l:'α = '+nf(c,2)},{k:'dot',x:c,y:s(c),c:5}]},
 out:()=>`At α = 0 the short answer wins (−2.1 vs −3.6); the long one wins once α > <b>${nf(Math.log(3.6/2.1)/Math.log(3),2)}</b>, where −2.1/3^α = −3.6/9^α`},
fx:`Beam search finds text the model rates as likely, which is not the same as good text. In open-ended chat the most likely text is generic and repetitive, unlike human writing (Holtzman 2019). So you use beam search for short outputs with one right answer, such as translation or speech recognition, and sampling for chat. And you normalize by length ${K(5)}, or the sum of negative log-probs always prefers short outputs.`,
code:{src:`import math
P = {"<s>": {"the": .6, "a": .4},  # next-token
     "the": {"cat": .4, "<e>": .35, "dog": .25},
     "a": {"cat": .9, "<e>": .1},
     "cat": {"<e>": .55, "sat": .45},
     "dog": {"<e>": 1.}, "sat": {"<e>": 1.}}  # table
def beam(B, a, steps=4):
1|    beams, done = [(["<s>"], 0.)], []   # Σ log p
    for _ in range(steps):
2|        cand = [(s + [w], lp + math.log(p))  # extend
2|                for s, lp in beams
2|                for w, p in P[s[-1]].items()]
3|        # keep top B by sum of log p
3|        cand = sorted(cand, key=lambda c: -c[1])[:B]
5|        # finished: beams that ended with <e> leave
5|        done += [c for c in cand if c[0][-1] == "<e>"]
3|        beams = [c for c in cand if c[0][-1] != "<e>"]
4|    L = lambda c: len(c[0]) - 1  # best: score / L^α
4|    return max(done, key=lambda c: c[1] / L(c) ** a)
for B, a in [(1, 0), (2, 0), (2, 1)]:  # B=1: greedy
    s, lp = beam(B, a)
    print(B, a, s[1:], round(math.exp(lp), 2))
# 1 0 ['the', 'cat', '<e>'] 0.13
# 2 0 ['a', 'cat', '<e>'] 0.2
# 2 1 ['a', 'cat', 'sat', '<e>'] 0.16  (α = 1)`}},

{t:'Stopping and constrained output',
one:`Generation has to end somewhere, so you stop at EOS, at a token limit or at a stop string ${K(3)}. When the output must be valid JSON, you also track a grammar state and set the logits of every forbidden token to −inf ${K(1)} before you pick the next token ${K(2)}, so an invalid prefix cannot appear.`,
fig:{c:3,r:2,n:[['z',0,0,'Logits','(V,)','on','data'],['g',0,1,'Grammar state','allowed next ids','on','fn',1],['m',1,0,'Mask','forbidden → −inf','on','fn',1],['s',2,0,'Pick token','sample or argmax','on','fn',2],['c',2,1,'Stop check','EOS · limit · string','on','fn',3]],
 e:[['z','m','go'],['g','m','go'],['m','s','go'],['s','c','go'],['c','g','back',0,'update state']]},
num:{h:'Masked logit = −inf → p = 0: every prefix stays valid (if EOS comes before the limit)',calc:1},
fx:`A common bug is in stop strings. A string like “\\n\\nUser:” can be split across several tokens, so a check token by token never sees it ${K(3)}. Instead you decode the tail of the text after each step, look for the stop string there, and trim it from the output. The mask has a catch of its own: the JSON is only complete if EOS comes before the token limit.`,
code:{src:`import json, torch
torch.manual_seed(0)
V = ['{', '}', '"age"', ': ', '7', '42', 'hi', 'EOS']
# grammar: allowed next ids after the last id
NEXT = {None: [0], 0: [2], 2: [3], 3: [4, 5],
        4: [1], 5: [1], 1: [7]}

1|def mask(z, last):    # mask: forbidden → -inf
1|    m = torch.full_like(z, float("-inf"))
1|    m[NEXT[last]] = 0
1|    return z + m

out, last = [], None
3|while len(out) < 20:  # stop check: token limit
    z = torch.randn(len(V))   # stand-in for a model
2|    # pick token: sample from the masked p
2|    p = (mask(z, last) / 0.8).softmax(-1)
2|    last = p.multinomial(1).item()
3|    if V[last] == 'EOS': break  # end of sequence
    out.append(last)

text = ''.join(V[i] for i in out)
# valid only because EOS came before the limit
print(text, json.loads(text))`}},

{t:'Speculative decoding',opt:1,
one:`A big model emits one token per forward pass, and a pass costs about the same for one token or five, because decoding is limited by memory. So a small draft model q guesses γ tokens ${K(1)}, and one pass of the big model p keeps each guess with chance min(1, p/q) ${K(2)} or resamples ${K(3)}.`,
fig:{c:3,r:2,n:[['d',0,0,'Draft model','q: proposes γ tokens','on','model',1],['t',1,0,'Target model','p: 1 pass, γ+1 spots','on','model'],['a',2,0,'Accept test','u < min(1, p/q)','on','fn',2],['r',2,1,'Resample','∝ max(0, p − q)','on','fn',3],['o',1,1,'Output tokens','follows target p','on','data',4]],
 e:[['d','t','go',0,'γ tokens'],['t','a','go'],['a','o','go',0,'accepted'],['a','r','slow',0,'1st rejected'],['r','o','go']]},
num:{h:'Tokens per target pass = (1 − a^(γ+1)) / (1 − a); acceptance a = 0.8, γ = 4 → 3.4',src:['Leviathan et al. 2023','https://arxiv.org/abs/2211.17192']},
plot:{alt:'Speed-up over plain decoding vs draft length γ, (1 − a^(γ+1)) / ((1 − a)(γc + 1)), with c = time of one draft pass / one target pass (Leviathan et al. 2023); grey dashed = tokens per target pass, the speed-up if the draft were free; each token accepted independently with probability a',
 in:[{k:'a',l:'Acceptance a',min:.5,max:.95,step:.05,v:.8},{k:'c',l:'Draft cost c',min:.01,max:.5,step:.01,v:.1,f:r=>r.toFixed(2)},{k:'g',l:'Draft tokens γ',min:1,max:12,step:1,v:4}],
 x:{min:0,max:12,l:'draft tokens γ',t:[0,2,4,6,8,10,12]},y:{min:0,max:6,l:'× speed',t:[0,3,6]},
 d:v=>{const gs=rng(1,12,12),b=C24.best(v.a,v.c);return[{k:'hy',y:1,c:'mut',l:'no draft'},{k:'line',p:C24.cut([[0,1],...gs.map(g=>[g,C24.tpp(v.a,g)])],0,6),c:'mut',dash:1,l:'draft free'},
  {k:'line',p:C24.cut([[0,1],...gs.map(g=>[g,C24.spd(v.a,v.c,g)])],0,6),c:2,l:'speed-up'},{k:'vx',x:b,c:'mut',l:'best γ = '+b},{k:'dot',x:v.g,y:C24.spd(v.a,v.c,v.g),c:2}]},
 out:v=>{const s=C24.spd(v.a,v.c,v.g),b=C24.best(v.a,v.c);return`γ = ${v.g}: <b>${nf(s,2)}×</b> (${nf(C24.tpp(v.a,v.g),1)} tokens per target pass) · best γ = <b>${b}</b>: ${nf(C24.spd(v.a,v.c,b),2)}× · `+(s<1?ok('slower than no draft',0):v.g>b?'extra draft tokens now cost more than they add':v.g<b?'a longer draft still pays':ok('the best γ',1))}},
fx:`The speed-up depends on how often the draft agrees with the target. A draft that rarely agrees still costs its own passes, and decoding can end up slower than without it. So the draft must share the target's tokenizer, you measure the acceptance rate on real traffic and tune γ to it, and you distill the draft if the rate is low. In the plot, lower the acceptance and watch the best γ shrink.`,
code:{src:`import torch
torch.manual_seed(0)
p = torch.tensor([0.5, 0.3, 0.15, 0.05])  # target
q = torch.tensor([0.4, 0.2, 0.3, 0.1])    # draft
N = 200_000                # one step, N times

1|# draft model: q proposes the tokens
1|x = torch.multinomial(q, N, replacement=True)
2|# accept test: u < min(1, p/q)
2|acc = torch.rand(N) < (p[x] / q[x]).clamp(max=1)
3|# resample: ∝ max(0, p − q)
3|res = (p - q).clamp(min=0)
3|res = res / res.sum()          # [0.5, 0.5, 0, 0]
3|y = torch.multinomial(res, N, replacement=True)
3|out = torch.where(acc, x, y)

4|# output tokens: they follow the target p
4|freq = torch.bincount(out, minlength=4) / N
4|print(torch.allclose(freq, p, atol=5e-3))  # True
# per-position β = Σ min(p, q); a = its mean
print(round(acc.float().mean().item(), 3))  # 0.8
print(round(torch.minimum(p, q).sum().item(), 3))
# 0.8`}}]};
TERMS_X.push(
 ['greedy decoding','Decoding that always picks the single most likely next token.'],
 ['argmax','The index of the largest value in a vector.'],
 ['top-p|nucleus(?: sampling)?','Sampling only from the smallest set of top tokens whose probabilities add up to at least p.'],
 ['renormaliz(?:e|ed|ing)','Divide the kept probabilities by their sum, so they add up to 1 again.'],
 ['repetition penalty','For tokens already generated: logit/θ if positive, logit·θ if negative (θ > 1), so repeats get less likely (Keskar et al. 2019).'],
 ['beam search|beams?','Decoding that keeps the B most likely partial sequences at every step instead of only one.'],
 ['length normali[sz]ation','Dividing a sequence’s total log-probability by its length raised to α, so long outputs are not unfairly penalized.'],
 ['speculative decoding','A small draft model guesses several tokens; the large model checks them in one pass and accepts each with chance min(1, p/q): output follows the large model.'],
 ['draft models?','The small, fast model that proposes tokens in speculative decoding.'],
 ['acceptance rate','The probability that one draft token is accepted: a = E[Σ min(p, q)] over positions.'],
 ['stop strings?','A text such as "\\nUser:" that ends generation when the output contains it.'],
 ['grammar state|grammar-constrained','Rules for which tokens may come next, e.g. a JSON Schema turned into a state machine.']);

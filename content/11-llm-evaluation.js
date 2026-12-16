/* c09 helpers. C09S: slice gap and the n at which it is significant (unpaired, 95%). C09P: power, paired vs unpaired */
const C11S=(h,dr)=>{const A=.9*(1-h)+.6*h,pb=.6-dr/100,B=.95*(1-h)+pb*h,vo=A*(1-A)+B*(1-B),vh=.24+pb*(1-pb),g=100*(B-A),z=1.96**2;
 return{g,cg:n=>196*Math.sqrt(vo/n),ch:n=>196*Math.sqrt(vh/(n*h)),no:Math.abs(g)<1e-9?Infinity:z*vo/(g/100)**2,nh:z*vh/(dr/100)**2/h}};
const C11P=(d,f)=>{const pb=Math.min(.8+d,.999),z=1.96+.8416;return{vp:f-d*d,vu:.16+pb*(1-pb),pw:(n,va)=>100*Phi(d/Math.sqrt(va/n)-1.96),n:va=>z*z*va/(d*d)}};
LES[11]={t:'Evaluating LLM systems',
cs:[
{t:'Eval sets and metrics',
one:`Before you can say a change helps, you need a fixed test to run it on. That is the golden set: a frozen, versioned set of items sampled from real traffic and past failures. Scorers ${K(2)} grade each answer, and the report ${K(3)} gives a pass rate per slice, not only overall.`,
fig:{c:3,r:2,n:[['logs',0,0,'Real traffic','sampled queries','on','data'],['fails',0,1,'Failure cases','bugs, complaints','on','data'],['gold',1,0,'Golden set v3','frozen, versioned','on','db'],['sys',2,0,'System','under test: prompt+LLM','on','model'],['score',2,1,'Scorers','match · F1 · rubric','on','fn',2],['rep',1,1,'Per-slice report','pass rate per slice','on','metric',3]],
 e:[['logs','gold','off'],['fails','gold','off'],['gold','sys','off'],['sys','score','off'],['score','rep','off']]},
num:{h:`“Paris, France” vs gold “Paris”: exact match 0 ${K(1)}, token F1 = 2PR/(P+R) = 0.67 ${K(2)}`,calc:1},
plot:{alt:'Gap between v2 and v1 with its 95% interval (unpaired) as the eval set grows, overall and on the hard slice alone. Illustrative slices: easy 90 → 95%, hard 60% → 60% minus the chosen drop',
 in:[{k:'h',l:'Hard items',min:5,max:50,step:5,v:10,u:'%'},{k:'dr',l:'Hard slice change',opts:[[5,'−5 pts'],[10,'−10 pts'],[20,'−20 pts']],v:1}],
 x:{min:100,max:20000,log:1,l:'eval items n (log scale)',t:[[100,'100'],[1000,'1k'],[10000,'10k']]},y:{min:-40,max:25,l:'v2 − v1 (points)',t:[-30,0,15]},
 d:v=>{const S=C11S(v.h/100,v.dr),ns=rng(2,Math.log10(2e4),40).map(e=>10**e),o=[{k:'hy',y:0,c:'mut'}];
  o.push({k:'band',p:ns.map(n=>[n,S.g-S.cg(n),S.g+S.cg(n)]),c:3},{k:'line',p:ns.map(n=>[n,S.g]),c:3,l:'overall'},
   {k:'band',p:ns.map(n=>[n,-v.dr-S.ch(n),-v.dr+S.ch(n)]),c:'hot'},{k:'line',p:ns.map(n=>[n,-v.dr]),c:'hot',l:'hard slice'});
  if(S.nh<=2e4)o.push({k:'vx',x:Math.max(S.nh,100),c:'hot',l:'drop visible'});return o},
 out:v=>{const S=C11S(v.h/100,v.dr),r=n=>n>2e5?'over 200k':nf(Math.round(n/50)*50);return`${v.h}% hard: overall ${S.g>0?'+':''}<b>${nf(S.g,1)}</b> pts, shows from ≈ ${r(S.no)} items · the hard-slice drop needs ≈ <b>${r(S.nh)}</b> items (${r(S.nh*v.h/100)} hard ones)`}},
fx:`The golden set only works while the system has never seen it. Once items leak into prompts or fine-tuning data, scores rise without the system getting better; this is contamination. So keep the set out of both and check for overlap. Then read every slice: in the plot, the overall line can show a gain while the hard slice drops, and that drop needs far more items to show.`,
code:{src:`import re
import pandas as pd
def toks(s):          # lower case, no punctuation
    s = re.sub(r"[^a-z0-9 ]", "", s.lower())
    return s.split()
1|def exact(pred, gold):      # exact match
1|    return float(toks(pred) == toks(gold))
2|def f1(pred, gold):         # scorers: token F1
2|    p, g = toks(pred), toks(gold)
2|    same = sum(min(p.count(w), g.count(w))
2|               for w in set(p))
2|    return 2 * same / (len(p) + len(g))  # = 2PR/(P+R)
df = pd.DataFrame({
    "slice": ["city", "city", "refund"],
    "pred": ["Paris, France", "Rome", "14 days"],
    "gold": ["Paris", "Rome", "within 14 days"]})
pairs = list(zip(df.pred, df.gold))
1|# scorers: exact match and F1 per answer
1|df["em"] = [exact(p, g) for p, g in pairs]
2|df["f1"] = [f1(p, g) for p, g in pairs]  # scorers: F1
3|# per-slice report: mean score per slice
3|res = df.groupby("slice")[["em", "f1"]].mean()
3|print(res.round(2))
# city: em 0.5, f1 0.83 · refund: em 0.0, f1 0.8`}},

{t:'LLM-as-judge and its pitfalls',
one:`Grading answers by hand is slow, so an LLM judge ${K(1)} often grades them against a rubric instead. But judges have biases: they favour the answer shown first, longer answers and their own model's outputs. So before you trust one, you check its agreement ${K(3)} with human labels.`,
fig:{c:3,r:2,n:[['out',0,0,'Model answers','300 items','on','data'],['judge',1,0,'LLM judge','rubric → pass/fail','hot','model',1],['kap',2,0,'Agreement','Cohen’s κ','on','metric',3],['swap',0,1,'Swap order','A, B → B, A','on','fn',2],['hum',1,1,'Human labels','same 300 items','on','data']],
 e:[['out','judge','off'],['swap','judge','off',0,'same verdict?'],['judge','kap','off'],['hum','kap','off']]},
num:{h:`κ = (pₒ − pₑ) / (1 − pₑ): pₒ = agreement seen, pₑ = agreement by chance ${K(3)}`,calc:1},
plot:{alt:'Raw agreement and Cohen’s kappa between a judge and humans as the judge passes more bad answers (assumed cause: long bad answers, verbosity bias). Judge passes 90% of good answers and 10% + the slider of bad ones (illustrative). κ ≥ 0.6 is a rule of thumb.',
 in:[{k:'b',l:'Bad answers passed',min:0,max:.5,step:.05,v:.2,f:r=>'+'+Math.round(r*100)+'%'},{k:'pi',l:'Humans pass',opts:[[.5,'50%'],[.7,'70%'],[.9,'90%']],v:1}],
 x:{min:0,max:.5,l:'extra bad answers the judge passes',t:[[0,'0'],[.25,'+25%'],[.5,'+50%']]},y:{min:0,max:1,l:'agreement',t:[0,.5,1]},
 d:v=>{const st=b=>{const po=v.pi*.9+(1-v.pi)*(.9-b),j=v.pi*.9+(1-v.pi)*(.1+b),pe=v.pi*j+(1-v.pi)*(1-j);return[po,(po-pe)/(1-pe)]};const xs=rng(0,.5,26),s=st(v.b);
  return[{k:'hy',y:.6,c:'hot',l:'κ 0.6'},{k:'line',p:xs.map(b=>[b,st(b)[0]]),c:'mut',dash:1,l:'raw agreement'},{k:'line',p:xs.map(b=>[b,st(b)[1]]),c:3,l:'κ'},{k:'dot',x:v.b,y:s[0],c:'mut'},{k:'dot',x:v.b,y:s[1],c:3}]},
 out:v=>{const po=v.pi*.9+(1-v.pi)*(.9-v.b),j=v.pi*.9+(1-v.pi)*(.1+v.b),pe=v.pi*j+(1-v.pi)*(1-j),k=(po-pe)/(1-pe);return`Judge passes <b>${nf(j*100)}%</b>, humans <b>${nf(v.pi*100)}%</b> · agreement <b>${nf(po,2)}</b> · κ <b>${nf(k,2)}</b> → ${ok(k>=.6?'κ ≥ 0.6 (rule of thumb)':'κ < 0.6 (rule of thumb): recalibrate',k>=.6)}`}},
fx:`Raw agreement flatters a judge when most answers pass, because a judge that passes everything already agrees most of the time. Cohen's κ removes that chance agreement, so report κ against blind human labels. Also judge each pair in both orders ${K(2)} and count how often the verdict flips. In the plot, let the judge pass more bad answers and watch κ fall faster than raw agreement.`,
code:{src:`import numpy as np
from sklearn.metrics import cohen_kappa_score

rng = np.random.default_rng(0)
n = 2000
human = rng.random(n) < 0.7        # human says pass
long = rng.random(n) < 0.5         # long answer?
1|# LLM judge: passes 90% of good, 10% of bad answers,
1|# +0.3 pass chance if a bad answer is long
1|p = np.where(human, 0.9, 0.1 + 0.3 * long)
1|judge = rng.random(n) < p
2|# swap order: same verdict for A, B and B, A?
2|# order bias: 30% of calls just pick the first
2|good_a = rng.random(n) < 0.5     # truth: A better
2|def pick_a(a_first):
2|    lazy = rng.random(n) < 0.3
2|    return np.where(lazy, a_first, good_a)
2|same = pick_a(True) == pick_a(False)
2|print(same.mean().round(2))      # 0.71 consistent
3|# agreement: raw, then Cohen's κ
3|print((judge == human).mean().round(2))   # 0.85
3|kappa = cohen_kappa_score(human, judge)
3|print(round(kappa, 2))                    # 0.64`}},

{t:'Agent success, cost and latency',
one:`An agent can pass a task once and fail the same task the next time, so one run per task tells you little. Run each task k times ${K(1)}, grade the end state and the steps ${K(2)}, and keep every trace so you can track cost and p95 latency ${K(3)}.`,
fig:{c:3,r:2,n:[['task',0,0,'Task + env','start state','on','data'],['agent',1,0,'Agent','k runs per task','on','svc',1],['grade',2,0,'Grader','end state + steps','on','fn',2],['trace',1,1,'Trace','steps, tokens, ms','on','data',3],['met',2,1,'Metrics','pass^k · p95 · cost','on','metric',3]],
 e:[['task','agent','off'],['agent','grade','off'],['agent','trace','off'],['grade','met','off'],['trace','met','off']]},
num:{h:`Mean success 67%: if tasks were alike, all 8 runs pass 0.67⁸ = 4%; tasks differ, so 13% ${K(2)}`,il:1},
plot:{alt:'pass@k and pass^k when the success rate p differs per task, p ~ Beta with the chosen mean and spread; the dashed line assumes every task has the mean p',
 in:[{k:'m',l:'Mean success',min:1/6,max:11/12,step:1/12,v:2/3,f:r=>r.toFixed(2)},{k:'s',l:'Tasks differ',opts:[[60,'little'],[6,'medium'],[2,'a lot']],v:1}],
 x:{min:1,max:10,l:'k (runs per task)',t:[1,2,4,6,8,10]},y:{min:0,max:100,l:'%',t:[0,50,100]},
 d:v=>{const a=v.m*v.s,b=(1-v.m)*v.s,E=(a,b,k)=>{let r=1;for(let i=0;i<k;i++)r*=(a+i)/(a+b+i);return r},ks=rng(1,10,10);
  return[{k:'line',p:ks.map(k=>[k,(1-E(b,a,k))*100]),c:2,l:'pass@k'},{k:'line',p:ks.map(k=>[k,E(a,b,k)*100]),c:'hot',l:'pass^k'},{k:'line',p:ks.map(k=>[k,v.m**k*100]),c:'mut',dash:1,l:'same p for all'}]},
 out:v=>{const a=v.m*v.s,b=(1-v.m)*v.s,E=(a,b,k)=>{let r=1;for(let i=0;i<k;i++)r*=(a+i)/(a+b+i);return r};return`k = 8: pass@8 <b>${nf((1-E(b,a,8))*100,1)}%</b> · pass^8 <b>${nf(E(a,b,8)*100,1)}%</b> · if all tasks had p = ${v.m.toFixed(2)}: <b>${nf(v.m**8*100,1)}%</b>`}},
fx:`The common mistake is to report pass@k, the share of tasks where at least one of k runs works. That hides an agent that fails one run in three, because users get one run, not the best of k. Report pass^k, where all k runs must work, and keep pass@k for when a checker such as unit tests picks the good run. In the plot, make tasks differ more and watch pass^k rise above the dashed line.`,
code:{src:`import numpy as np
from math import comb

rng = np.random.default_rng(0)
tasks, n = 50, 8             # 8 runs per task
p = rng.beta(4, 2, tasks)    # success rate per task
1|# agent: n = 8 runs of every task
1|ok = rng.random((tasks, n)) < p[:, None]
1|c = ok.sum(1)               # successes per task
2|# grader: successes per task give pass@k, pass^k
2|def pass_at(k):  # ≥ 1 of k works (Chen et al.)
2|    return np.mean([1 - comb(n - x, k) / comb(n, k)
2|                    for x in c])
2|def pass_hat(k):  # all k work (tau-bench)
2|    return np.mean([comb(x, k) / comb(n, k)
2|                    for x in c])
2|print(round(pass_at(1), 2))    # 0.59
2|print(round(pass_at(4), 2))    # 0.91
2|print(round(pass_hat(4), 2))   # 0.23
3|# trace and metrics: p95 seconds, tokens per success
3|secs = rng.lognormal(3, 0.5, (tasks, n))
3|toks = rng.integers(2_000, 20_000, (tasks, n))
3|print(np.percentile(secs, 95).round(1))  # 40.0 s
3|print(toks.sum() // ok.sum())  # 18933 per success`}},

{t:'How big must the eval set be?',
one:`A pass rate measured on a few hundred items is noisy. Its 95% interval is ±1.96·√(p(1−p)/n), so 200 items ${K(1)} at an 80% pass rate give about ±5.5 points, more than most real gains. To compare two versions, run both on the same items and use the paired difference ${K(2)}.`,
fig:{c:3,r:2,n:[['set',0,.5,'Eval set','n = 200 items','on','data',1],['a',1,0,'Version A','pass / fail per item','on','model'],['b',1,1,'Version B','same items','on','model'],['d',2,.5,'Paired diff','B − A per item','on','metric',2]],
 e:[['set','a','off'],['set','b','off'],['a','d','off'],['b','d','off']]},
num:{h:`p = 0.8, n = 200 → 80 ± 5.5 points (95% confidence interval) ${K(1)}`,calc:1},
plot:{alt:'Power to detect a true gain at the 5% level vs eval set size: paired (same items, test on the items that flip) and unpaired (two separate pass rates around 80%); normal approximation',
 in:[{k:'g',l:'True gain',min:1,max:10,step:1,v:5,u:' pts'},{k:'f',l:'Items that flip',opts:[[.1,'10%'],[.2,'20%'],[.3,'30%']],v:0}],
 x:{min:50,max:20000,log:1,l:'eval items n (log scale)',t:[[100,'100'],[1000,'1k'],[10000,'10k']]},y:{min:0,max:100,l:'power %',t:[0,50,100]},
 d:v=>{const P=C11P(v.g/100,v.f),ns=rng(Math.log10(50),Math.log10(2e4),50).map(e=>10**e),o=[{k:'hy',y:80,c:'hot',l:'80% power'},
  {k:'line',p:ns.map(n=>[n,P.pw(n,P.vu)]),c:'mut',dash:1},{k:'line',p:ns.map(n=>[n,P.pw(n,P.vp)]),c:2},
  {k:'txt',x:Math.min(1.2e4,Math.max(80,P.n(P.vp)*.4)),y:62,l:'paired',a:'end',c:2},{k:'txt',x:Math.min(1.5e4,Math.max(120,P.n(P.vu)*1.25)),y:42,l:'unpaired',a:'start',c:'mut'}];
  if(P.n(P.vp)<=2e4)o.push({k:'vx',x:Math.max(50,P.n(P.vp)),c:2});return o},
 out:v=>{const P=C11P(v.g/100,v.f),r=n=>nf(Math.ceil(n/10)*10);return`+${v.g} pts with 80% power: paired ≈ <b>${r(P.n(P.vp))}</b> items, unpaired ≈ <b>${r(P.n(P.vu))}</b> · at n = 200 power is ${nf(P.pw(200,P.vp))}% paired, ${nf(P.pw(200,P.vu))}% unpaired`}},
fx:`In practice someone sees a 2-point gain on 200 items and calls it a win, but it is inside the noise. Show the interval next to every score. Pairing helps most, because only the items that flip carry information, and a McNemar test uses just those. Beyond that, the interval shrinks with √n, so halving it takes 4× the items. In the plot, lower the true gain and see how fast the needed set grows.`,
code:{src:`import numpy as np
from math import comb

rng = np.random.default_rng(0)
n = 200
1|# eval set: 200 items, interval of one pass rate
1|a = rng.permutation(n) < 160    # A passes 160
1|pa = a.mean()
1|half = 1.96 * np.sqrt(pa * (1 - pa) / n)
1|print(pa, half.round(3))        # 0.8 0.055
2|# paired diff: B − A on the same items
2|b = a.copy()                    # B, same items:
2|b[np.flatnonzero(~a)[:14]] = True  # fixes 14
2|b[np.flatnonzero(a)[:4]] = False   # breaks 4
2|d = b.astype(int) - a.astype(int)  # -1, 0, 1
2|se = d.std(ddof=1) / np.sqrt(n)
2|print(d.mean(), (1.96 * se).round(3))  # 0.05 0.041
2|# McNemar exact test: only the 18 changed items
2|p_val = 2 * sum(comb(18, i) for i in range(5))
2|print(round(p_val / 2**18, 3))          # 0.031
pb = b.mean()
se_u = np.sqrt((pa*(1-pa) + pb*(1-pb)) / n)
print((1.96 * se_u).round(3))   # 0.074 (unpaired)`}},

{k:1,t:'Case: judge says better, users don’t',
one:`A new prompt scores +1.2 on the LLM judge ${K(1)}, so it looks like a clear win. But after launch, thumbs-down in production go up. The one obvious difference is length: the new answers are about twice as long ${K(2)}.`,
fig:{c:3,r:2,n:[['new',0,.5,'New prompt','answers 2× longer','on','model'],['judge',1,0,'LLM judge','score +1.2','on','model',1],['users',1,1,'Users','more thumbs-down','hot','user'],['len',2,0,'Length','explains the gain','hot','metric',2],['hum',2,1,'Human review','blind, both orders','on','data']],
 e:[['new','judge','off'],['new','users','go'],['judge','len','off'],['judge','hum','off',0,'audit']]},
num:{h:`Judge +1.2 ${K(1)}; at equal length the new prompt is −0.2 ${K(2)}`,il:1},
fx:`What you see is the judge and your users disagreeing, and users win that argument. So you check the judge first: label a sample of new outputs by hand, blind, and you find its κ against humans has dropped. Next you ask what the score tracks. It grows with length ${K(1)}, and at equal length the new prompt is slightly worse, −0.2 ${K(2)}. The fix is in the judge: control for length, judge both orders and recalibrate. From then on, ship only when humans and online metrics agree.`,
say:"If the judge and users disagree, I trust users and audit the judge: I check its agreement with fresh human labels and control for length. Here the gain was verbosity bias, so I fix the judge before I compare prompts again.",
code:{src:`import numpy as np

rng = np.random.default_rng(0)
n = 400
new = np.repeat([0, 1], n)           # old, new
words = rng.normal(120, 20, 2 * n)
words = words * (1 + new)            # new: 2× long
quality = rng.normal(0, 1, 2 * n)
quality = quality - 0.2 * new        # new: worse
1|# LLM judge: rewards length (verbosity bias)
1|noise = rng.normal(0, 0.5, 2 * n)
1|judge = quality + 0.01 * words + noise
1|gain = judge[new == 1].mean() - judge[new == 0].mean()
1|print(gain.round(1))                       # 1.2
2|# length: control for it, judge ~ 1 + new + words
2|X = np.column_stack([np.ones(2 * n), new, words])
2|coef = np.linalg.lstsq(X, judge, rcond=None)[0]
2|print(coef[1].round(1))                    # -0.2`}}]};
TERMS_X.push(
 ['golden sets?','A fixed, versioned set of inputs with known good answers or rubrics, used to score every new version.'],
 ['exact match','Score 1 if the normalised answer equals the gold answer exactly, else 0.'],
 ['token F1','Harmonic mean of precision and recall over the words shared by the answer and the gold answer.'],
 ['contamination','Eval items, or near copies, leak into training data or prompts, so scores look better than they are.'],
 ['rubrics?','A written checklist of what a good answer must contain; a grader scores the answer against it.'],
 ['LLM judge|LLM-as-(?:a-)?judge','An LLM that grades another model’s answers, given a rubric or two answers to compare.'],
 ['order bias','An LLM judge prefers the answer shown first (or second), whatever its quality.'],
 ['verbosity bias','A judge gives longer answers higher scores even when they are not better.'],
 ['self-preference','A judge rates outputs of its own model family higher than equally good others.'],
 ['Cohen’s κ|Cohen\'s kappa|κ','Agreement between two raters minus the agreement expected by chance, scaled so 1 = perfect, 0 = chance.'],
 ['pass@k|pass@\\d+','Share of tasks where at least one of k tries succeeds.'],
 ['pass\\^k|pass\\^\\d+','Share of tasks where all k tries succeed: a measure of reliability.'],
 ['trajector(?:y|ies)','The full sequence of an agent’s steps and tool calls in one run.'],
 ['graders?','Code that checks whether a task was done, e.g. by inspecting the final state of the environment.'],
 ['Beta','A distribution of probabilities between 0 and 1, e.g. Beta(successes + 1, failures + 1).','c'],
 ['confidence intervals?','A range built so that 95% of such ranges, over repeated samples, contain the true value.'],
 ['McNemar(?: test)?','A paired test for pass/fail: it uses only the items where the two versions disagree.']);

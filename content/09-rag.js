const C09={
 cut:(p,m)=>p.filter((q,i)=>q[1]<=m||(p[i-1]||q)[1]<=m||(p[i+1]||q)[1]<=m).map(q=>[q[0],Math.min(q[1],m)]), // drop the part of a line above the plot top
 ov:(c,o)=>Math.min(o,c/2),                                                     // overlap above half a chunk is not used
 whole:(c,o,a)=>100*Math.min(1,Math.max(0,(c-a)/(c-C09.ov(c,o)))),
 n:(c,o)=>Math.ceil((1e4-C09.ov(c,o))/(c-C09.ov(c,o))),                        // chunks per 10,000-token document
 use:(r,k)=>{const u=k>2?(r-1)/(k-1):0;return .92-.008*(k-1)-.8*u*(1-u)},       // model uses the needed chunk: worse in the middle, worse with more chunks
 acc:(k,q)=>{let s=0;for(let r=1;r<=k;r++)s+=.9*q*(1-q)**(r-1)*C09.use(r,k);return 100*s},
 best:q=>{let b=1;for(let k=2;k<=20;k++)if(C09.acc(k,q)>C09.acc(b,q))b=k;return b},
 sh:(p,n,x)=>Math.exp(-((x-100*p)**2)/(2*1e4*p*(1-p)/n))};                    // measured share on n questions, peak scaled to 1
LES[9]={t:'RAG: retrieval-augmented generation',
cs:[
{t:'Index offline, answer online',
one:`An LLM has never seen your company's documents, so you hand it the right pieces with each question. Offline, you split the documents into chunks and embed them ${K(1)}, then store the vectors in an index ${K(2)}. Online, the retriever fetches the nearest chunks ${K(3)} and the LLM answers from them ${K(4)}.`,
an:FIG.rag,
num:{h:'Re-embed 1M chunks × 300 tokens = 300M tokens ≈ $6 at $0.02 per 1M tokens',il:1},
fx:`A quiet failure comes from upgrading the embedding model. New questions are embedded with the new model, but the chunk vectors in the index ${K(2)} still come from the old one. The two no longer match, so retrieval returns poor chunks without any error. Store the model version with each vector and re-embed the whole index when it changes. In the key number's example, that costs about $6.`,
code:{src:`import zlib
import numpy as np

def embed(texts, dim=256):   # stand-in text encoder
    v = np.zeros((len(texts), dim))
    for i, t in enumerate(texts):
        for w in t.lower().split():
            v[i, zlib.crc32(w.encode()) % dim] += 1
    return v / np.linalg.norm(v, axis=1)[:, None]

1|# chunk + embed: documents split into small chunks
1|chunks = ["refunds are possible within 30 days",
1|          "shipping takes 3 to 5 days",
1|          "reset your password in settings"]
2|index = embed(chunks)  # offline vector index (3, 256)

3|# retriever: embed the question, take the top 2
3|q = embed(["refunds within how many days"])[0]
3|scores = index @ q      # cosine: unit-length vectors
3|top = np.argsort(-scores)[:2]
3|print(top, scores.round(2))   # [0 1] [0.55 0.18 0.  ]
4|# LLM: answer only from the retrieved chunks
4|context = "\\n".join(chunks[i] for i in top)
4|prompt = f"Answer only from:\\n{context}\\nQ: ..."`}},

{t:'Chunking: size and overlap',
one:`Documents are split into fixed-size chunks ${K(1)} before they are embedded, and the size is a trade-off. A chunk that is too small can cut the answer ${K(2)} in half, while one that is too big buries it among other topics. A small overlap between neighbouring chunks protects the cuts.`,
an:FIG.cuts,
num:{h:`A 10,000-token document becomes 40 chunks ${K(1)}`,
 f:TX`chunks = ⌈\frac{length − overlap}{size − overlap}⌉ = ⌈\frac{10,000 − 50}{300 − 50}⌉ = 40`,calc:1},
plot:{alt:'The answer is one contiguous span at a uniformly random position; left: chance it lies whole in one chunk, and the share of that chunk it fills. Exact for that assumption; overlap is capped at half a chunk',
 fix:{a:80},in:[{k:'c',l:'Chunk size',min:100,max:2000,step:50,v:300,u:' tok'},{k:'o',l:'Overlap',min:0,max:200,step:10,v:50,u:' tok'}],
 x:{min:100,max:2000,l:'chunk size (tokens)',t:[100,500,1000,1500,2000]},y:{min:0,max:100,l:'%',t:[0,50,100]}, d:V=>{const xs=rng(100,2000,96);return[{k:'line',p:xs.map(c=>[c,C09.whole(c,V.o,V.a)]),c:2,l:'answer whole'},{k:'line',p:xs.map(c=>[c,Math.min(1,V.a/c)*100]),c:3,l:'answer share'},{k:'vx',x:V.c,c:'ac'}]},
 out:V=>{const w=C09.whole(V.c,V.o,V.a),s=Math.min(1,V.a/V.c)*100,n=C09.n(V.c,V.o),n0=C09.n(V.c,0);return`Answer whole <b>${nf(w)}%</b> · fills <b>${nf(s)}%</b> of its chunk · <b>${nf(n)}</b> chunks per 10k-token doc (${nf(n0)} with no overlap) → ${ok(w<80?'answers get cut':s<10?'answer buried in noise':'balanced',w>=80&&s>=10)}`}},
fx:`One limit is easy to overlook. Embedding models have an input limit, 256 to 512 tokens for many open ones, and a longer chunk is cut without a warning, so its tail is never found. Keep chunks under that limit, and split on headings and paragraphs before falling back to a fixed size. In the plot, grow the chunk size and watch the answer stay whole more often while it fills less of the chunk.`,
code:{src:`import numpy as np

1|# chunks: 300 tokens, each overlapping the last by 50
1|def chunk(tokens, size=300, overlap=50):
1|    step = size - overlap
1|    n = max(1, -(-(len(tokens) - overlap) // step))
1|    return [tokens[i*step:i*step + size]
1|            for i in range(n)]

doc = list(range(10_000))      # 10,000 token ids
1|print(len(chunk(doc)))          # 40

2|# answer span: 80 tokens at a random start
2|rng = np.random.default_rng(0)
2|start = rng.integers(0, 10_000 - 80, 100_000)
2|offset = start % 250        # position in its chunk
2|whole = offset + 80 <= 300
2|print(whole.mean().round(3))    # 0.885
3|# answer share: how much of its chunk it fills
3|print(round(80 / 300, 2))       # 0.27 of the chunk`}},

{t:'Pack the context: k and the budget',
one:`More chunks in the prompt raise the chance that the answer is there. But every chunk costs tokens ${K(2)}, and models use facts in the middle of a long context less well. So you add chunks best first and stop when the next one would break a token budget ${K(1)}.`,
an:FIG.pack,
num:{h:'Facts in the middle of a long context are used worse than at the start or end',src:['Lost in the Middle','https://arxiv.org/abs/2307.03172']},
plot:{alt:'Illustrative: 90% of questions have the needed chunk among the 50 candidates; its rank is geometric (p = 0.12 without, 0.45 with a reranker); chunks go in best first. The model uses the needed chunk 92% of the time at the start or end, up to 20 points less in the middle, and 0.8 points less per extra chunk. Cost: 300-token chunks + 500 tokens, $3 per 1M input tokens',
 in:[{k:'k',l:'Chunks kept',min:1,max:20,step:1,v:5},{k:'q',l:'Reranker',opts:[[.12,'off'],[.45,'on']],v:1}],
 x:{min:1,max:20,l:'chunks kept in the prompt (k)',t:[1,5,10,15,20]},y:{min:0,max:100,l:'%',t:[0,50,100]},y2:{min:0,max:40,l:'$ / 1k q',t:[0,20,40]},
 d:V=>{const xs=rng(1,20,20),b=C09.best(V.q);return[{k:'line',p:xs.map(k=>[k,90*(1-(1-V.q)**k)]),c:1,dash:1,w:1.6,l:'chunk in prompt'},{k:'line',p:xs.map(k=>[k,C09.acc(k,V.q)]),c:'ac',l:'answered right'},
  {k:'line',p:xs.map(k=>[k,(k*300+500)*3/1000]),c:2,ax:2,l:'cost'},{k:'vx',x:b,c:'mut',l:'best k'},{k:'dot',x:V.k,y:C09.acc(V.k,V.q),c:'ac'},{k:'dot',x:V.k,y:(V.k*300+500)*3/1000,ax:2,c:2}]},
 out:V=>{const r=90*(1-(1-V.q)**V.k),t=V.k*300+500,b=C09.best(V.q);return`Toy model, not from the paper: k = ${V.k}, needed chunk in the prompt <b>${nf(r)}%</b>, answered right <b>${nf(C09.acc(V.k,V.q))}%</b> · $${nf(t*3/1000,2)} of input per 1k questions · best k = <b>${b}</b> (${nf(C09.acc(b,V.q))}%)`}},
fx:`Stuffing 20 chunks into the prompt feels safe, since the answer is surely in there somewhere. But cost and latency grow with every chunk, and models often miss facts buried in the middle. Keep the top few that fit the budget, with the best chunk first. In the plot, turn the reranker off: in this toy model the best k moves from 8 to 20, because the needed chunk now sits lower in the list.`,
code:{src:`import numpy as np
np.random.seed(0)

# 50 candidates, already reranked (chapter 8)
score = np.random.rand(50)        # reranker scores
n_tok = np.random.randint(150, 450, 50)

1|# pack context: best chunks first, ≤ 1,500 tokens
1|ctx, used = [], 0
1|for i in np.argsort(-score):      # best first
1|    if used + n_tok[i] > 1500:
1|        break
1|    ctx.append(int(i))
1|    used += int(n_tok[i])
1|print(len(ctx), used)             # 5 1449

2|# token cost per question, at $3 per 1M tokens
2|tokens = used + 500              # + question, rules
2|print(round(tokens * 3e-3, 2))  # $5.85 per 1k`}},

{t:'Retrieval error or generation error?',
one:`A wrong answer from a RAG system usually comes from one of two places. Either retrieval missed the right chunk ${K(1)}, or the chunk was there and the LLM did not stick to it ${K(2)}. You check retrieval first, and the answer tells you which part of the system to fix ${K(3)}.`,
an:FIG.ragcases,
num:{h:`Two numbers tell you which half to fix: recall@5 ${K(1)} and faithfulness ${K(2)}`,
 f:TX`faithfulness = \frac{\text{claims the context supports}}{\text{all claims in the answer}}`,src:['RAGAS paper','https://arxiv.org/abs/2309.15217']},
plot:{alt:'What a golden set of n questions measures: the spread (normal approximation) of the measured share of retrieval misses and of generation misses (faithful-but-wrong counted as generation), around the true shares. A question without its gold chunk counts as a retrieval miss; illustrative',
 fix:{g:85},in:[{k:'r',l:'Recall@5',min:50,max:100,step:5,v:80,u:'%'},{k:'n',l:'Golden set',opts:[[50,'50 q'],[200,'200 q'],[1000,'1,000 q']],v:1}],
 x:{min:0,max:50,l:'share of all questions (%)',t:[0,10,20,30,40,50]},y:{min:0,max:1.1,hide:1},
 d:V=>{const R=1-V.r/100,G=V.r/100*(1-V.g/100),X=rng(0,50,201);return[{k:'area',p:X.map(x=>[x,C09.sh(Math.max(R,.001),V.n,x)]),c:1},{k:'area',p:X.map(x=>[x,C09.sh(Math.max(G,.001),V.n,x)]),c:2},
  {k:'txt',x:100*R,y:1.03,l:'retrieval',c:1,a:R>=G?'start':'end'},{k:'txt',x:100*G,y:1.03,l:'generation',c:2,a:R>=G?'end':'start'}]},
 out:V=>{const R=1-V.r/100,G=V.r/100*(1-V.g/100),e=p=>nf(164.5*Math.sqrt(p*(1-p)/V.n),1),w=100*Phi(-Math.abs(R-G)/Math.sqrt((R+G-(R-G)**2)/V.n));
  return`Misses: retrieval <b>${nf(100*R)}% ± ${e(R)}</b>, generation <b>${nf(100*G)}% ± ${e(G)}</b> (90%) → fix ${R>=G?'retrieval':'generation'} first; on ${nf(V.n)} questions the order comes out wrong <b>${w<.1?'under 0.1':nf(w,w<1?1:0)}%</b> of the time`}},
fx:`If you only track end-to-end accuracy, a prompt change gets blamed for what was really an index bug. So log the retrieved chunk ids with every answer, and report recall@5 and faithfulness separately. If both are fine and the answer is still wrong, as in row 3, the source is wrong or out of date, or the answer misses the question. In the plot, shrink the golden set to 50 questions and see how often it points you at the wrong fix.`,
code:{src:`import numpy as np

gold = np.array([7, 3, 9, 4, 2])     # gold chunk ids
top5 = np.array([[7, 1, 2, 0, 5], [8, 6, 1, 0, 5],
                 [9, 3, 4, 1, 0], [4, 2, 6, 7, 1],
                 [6, 8, 1, 0, 3]])
1|# gold chunk in? recall@5 over the questions
1|hit = (top5 == gold[:, None]).any(axis=1)
1|print(hit.mean())              # recall@5 = 0.6

2|# claims backed? each claim vs the retrieved context
2|claims = [[1, 1], [1, 0, 0], [1], [1, 0], [0, 1]]
2|faith = np.array([np.mean(c) for c in claims])
2|print(faith.round(2))  # [1.   0.33 1.   0.5  0.5 ]

3|# which error: retrieval or generation?
3|correct = np.array([1, 0, 0, 0, 0])
3|for h, f, c in zip(hit, faith, correct):
3|    if c: continue
3|    print("retrieval" if not h else
3|          "generation" if f < 1 else
3|          "faithful, wrong")
# retrieval / faithful, wrong / generation / retrieval`}},

{t:'Nothing relevant? Say so',
one:`Retrieval always returns k chunks, even when none of them holds the answer, and the LLM then improvises from whatever it got. A threshold ${K(2)} on the top retrieval score ${K(1)} lets the system say "I don't know" instead.`,
an:FIG.gate,
num:{h:'Threshold 0.50 answers 93% of the answerable questions and stops 73% of the others',il:1},
plot:{alt:'Top retrieval score for questions with and without an answer in the index; Normal, sd 0.08, illustrative',in:[{k:'t',l:'Threshold',min:.3,max:.75,step:.01,v:.5,f:r=>r.toFixed(2)},{k:'m',l:'No-answer mean',opts:[[.35,'0.35'],[.45,'0.45'],[.55,'0.55']],v:1}],
 x:{min:.2,max:.9,l:'top cosine similarity',t:[.2,.4,.6,.8]},y:{hide:1},
 d:V=>{const xs=rng(.2,.9,141);return[{k:'area',p:xs.map(x=>[x,npdf(x,.62,.08)]),c:1},{k:'area',p:xs.map(x=>[x,npdf(x,V.m,.08)]),c:'hot',op:.45},{k:'vx',x:V.t,l:'threshold',c:2},{k:'txt',x:V.m-.1,y:3,l:'no answer',a:'end',c:'hot'},{k:'txt',x:.72,y:3,l:'has answer',a:'start',c:1}]},
 out:V=>{const a=(1-Phi((V.t-.62)/.08))*100,b=Phi((V.t-V.m)/.08)*100;return`Answers <b>${nf(a)}%</b> of answerable questions · abstains on <b>${nf(b)}%</b> of the others (red)`}},
fx:`The hard part is picking the number. Cosine scores shift with the embedding model and the domain, so tune the threshold on labelled answerable and unanswerable questions, and prefer reranker scores, because they separate the two groups better. Add a second gate in the prompt: answer only from the chunks, else say “I don’t know”. In the plot, move the no-answer mean up to 0.55 and see that no threshold keeps both rates high.`,
code:{src:`import numpy as np
rng = np.random.default_rng(0)

1|# retriever: top cosine score per question (simulated)
1|has_ans = rng.normal(0.62, 0.08, 10_000)
1|no_ans = rng.normal(0.45, 0.08, 10_000)

2|# threshold: answer at or above it, else abstain
2|t = 0.50
2|print((has_ans >= t).mean())    # 0.9355 answered
2|print((no_ans < t).mean())      # 0.7292 abstained`}},

{k:1,t:'Case: the bot quotes an old policy',
one:'A support assistant tells customers that refunds close after 14 days. The policy changed to 30 days last month and the help page was updated, yet the bot still quotes the old rule.',
an:FIG.stale,
num:{h:'Recall@5 for this question: 0 of 1 (the 30-day chunk ranks 6th)',calc:1},
fx:`The answer matches its context, so the LLM is not the problem. The logged chunk ids show what the model read: five chunks of the old policy ${K(1)}, with the 30-day chunk in 6th place, just outside the top 5. The index job adds chunks but never deletes old ones. So when a document changes, delete all its chunks, then insert the new ones, and filter on the latest version ${K(2)}. A second metadata filter, on the user's access rights, controls who may read what. To keep it fixed, add the question to the golden set and alert on recall@5.`,
say:"I'd first check the retrieved chunks. The answer matched its context, so generation was fine; five stale chunks pushed the new one out. I'd replace all chunks of a document when it changes, filter on the latest version, and add the case to the golden set.",
code:{src:`import numpy as np

1|# vector index: 5 old v1 chunks + 1 new v2 chunk (5)
1|doc = np.array([0, 0, 0, 0, 0, 0, 1, 2])
1|ver = np.array([1, 1, 1, 1, 1, 2, 1, 1])
1|score = np.array([.83, .81, .8, .79, .77, .74,
1|                  .4, .3])
1|print(5 in np.argsort(-score)[:5])   # False

2|# retriever: filter on the latest version per doc
2|latest = np.zeros(3, dtype=int)
2|np.maximum.at(latest, doc, ver)
2|keep = np.flatnonzero(ver == latest[doc])
2|print(keep[np.argsort(-score[keep])][:5])  # [5 6 7]`}}]};
TERMS_X.push(
 ['gold chunks?','The chunk that a labelled question needs to be answered correctly.'],
 ['chunk(?:s|ing)?(?! (?:long )?prefills?)|chunked(?! prefills?)','A piece of a document, e.g. 300 tokens, that is embedded, stored and retrieved on its own.'],
 ['text encoder|embedding model','A model that turns a text into one embedding vector; the same one must embed chunks and questions.'],
 ['rerank(?:s|ed|er|ers|ing)?','Re-score a short list of candidates with a slower, more precise model and reorder it.'],
 ['cosine similarity','Similarity of two vectors by their angle, from −1 to 1; for unit-length vectors it equals the dot product.'],
 ['faithful(?:ness)?','Whether every claim in the answer is supported by the retrieved context.'],
 ['abstains?|abstain(?:ed|ing)','Decline to answer, e.g. reply "I don\'t know" instead of guessing.'],
 ['upsert','Insert a record, or replace it if one with the same id already exists.'],
 ['metadata filter','A condition on stored fields (version, date, user access) applied at retrieval time.'],
 ['distractors?','A retrieved chunk that looks relevant but leads the model to a wrong answer.']);

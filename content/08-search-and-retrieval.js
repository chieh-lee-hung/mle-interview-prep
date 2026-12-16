const C08={
 cut:(p,m)=>p.filter((q,i)=>q[1]<=m||(p[i-1]||q)[1]<=m||(p[i+1]||q)[1]<=m).map(q=>[q[0],Math.min(q[1],m)]), // drop the part of a line above the plot top
 tf:(t,k1,b,L)=>t*(k1+1)/(t+k1*(1-b+b*L)),
 neg:(()=>{const r=rnd(6);return[...Array(1023)].map(()=>Math.max(-1,Math.min(1,.1+.15*gauss(r))))})(), // cosine of random in-batch negatives
 tw:{},twin:(t,B,d)=>{const key=[t,B,d].join();if(C08.tw[key])return C08.tw[key];
  const s=C08.neg.slice(0,B-1-d).sort((a,b)=>b-a);if(d)s.push(.65);const w=s.map(x=>Math.exp((x-.7)/t)),Z=w.reduce((a,b)=>a+b,0),k=Math.max(1,Math.round((B-1)/100));
  const ph=rng(-.375,.975,28).map(c=>[c,0]);s.forEach((x,i)=>{const j=Math.min(27,Math.max(0,Math.floor((x+.4)/.05)));ph[j][1]+=100*w[i]/Z});
  return C08.tw[key]={nh:hist(s,-.4,1,28),ph,top:[...w].sort((a,b)=>b-a).slice(0,k).reduce((a,b)=>a+b,0)/Z,dup:d?w[w.length-1]/Z:0,pp:1/(1+Z),k}},
 AN:[[[1,85.9,306],[2,94.9,471],[3,95.9,648],[4,97.5,825],[5,98,999],[7,99.4,1370],[10,100,1944],[15,100,2916],[20,100,3935]],
  [[10,94.1,235],[12,96.6,253],[14,97.9,269],[16,98.6,285],[20,99.2,316],[24,99.7,345],[32,99.8,399],[64,100,575],[128,100,1032]]], // measured on the code setup: [nprobe or efSearch, recall@10 %, distance computations per query]; IVF = the code (nlist 100), HNSW = usearch 2.21, M = 16
 an95:a=>C08.AN[a].find(p=>p[1]>=95),   // cheapest setting that reaches 95% recall@10
 rrf:(k,L,x)=>{const d=1/(k+L)-1/(k+x);return d<=0?160:Math.min(160,1/d-k)},   // rank in list 2 needed to beat a lone rank L
 ce:{Q:[.48,.53,.56],c:[.1,.4,1.5],n:['small','base','large']},ndcg:(m,n)=>.35+(C08.ce.Q[m]-.35)*(1-Math.exp(-n/120)),lat:(m,n)=>5+n*C08.ce.c[m],
 best:(B)=>[0,1,2].map(m=>{const n=Math.min(1000,Math.floor((B-5)/C08.ce.c[m]/10)*10);return[m,n,C08.ndcg(m,n)]}).sort((a,b)=>b[2]-a[2])[0]};
LES[8]={t:'Search and retrieval',
cs:[
{t:'BM25: lexical scoring',
one:`Keyword search scores a document by the query words it contains, but not every match is worth the same. A rare word like “trail” says more than a common one like “shoes” ${K(1)}. Repeats and long documents count less ${K(2)}, and the score sums over the query words ${K(3)}.`,
fig:{c:3,r:2,n:[['q',0,0,'Query','“trail shoes”','on','user'],['inv',1,0,'Inverted index','word → doc ids','on','db'],['idf',2,0,'IDF','rare words weigh more','on','fn',1],['tf',1,1,'TF part','saturates at k1+1','on','fn',2],['sc',2,1,'BM25 score','sum over words','on','metric',3]],
 e:[['q','inv','go'],['inv','idf','go'],['inv','tf','go'],['idf','sc','go'],['tf','sc','go']]},
num:{h:'tf·(k1+1) / (tf + k1·(1 − b + b·len/avglen)), with k1 ≈ 1.2–2.0, b = 0.75',src:['Okapi BM25','https://en.wikipedia.org/wiki/Okapi_BM25']},
plot:{alt:'BM25 term-frequency part against the raw count, IDF = 1. Colour: a document of the chosen length; thin grey: an average-length document',in:[{k:'k1',l:'k1',min:.2,max:3,step:.1,v:1.2},{k:'b',l:'b',min:0,max:1,step:.05,v:.75,f:r=>r.toFixed(2)},{k:'L',l:'Doc length',opts:[[.5,'½ avg'],[1,'avg'],[2,'2× avg'],[4,'4× avg']],v:1}],
 x:{min:0,max:20,l:'times the word appears in the document (tf)',t:[0,5,10,15,20]},y:{min:0,max:4,l:'score',t:[0,2,4]},
 d:v=>{const X=rng(0,20,81),R=[{k:'line',p:[[0,0],[4,4]],c:'mut',dash:1,l:'raw tf'},{k:'hy',y:v.k1+1,c:'mut'},{k:'txt',x:5,y:v.k1+1.25,l:'cap k1+1',c:'mut',a:'start'}];if(v.L!==1)R.push({k:'line',p:X.map(t=>[t,C08.tf(t,v.k1,v.b,1)]),c:'mut',w:1.4});
  return R.concat({k:'line',p:X.map(t=>[t,C08.tf(t,v.k1,v.b,v.L)]),c:2,l:'BM25'},{k:'dot',x:10,y:C08.tf(10,v.k1,v.b,v.L),c:2})},
 out:v=>{const f=t=>C08.tf(t,v.k1,v.b,v.L),n=v.k1*(1-v.b+v.b*v.L);return`tf 1 → <b>${nf(f(1),2)}</b> · tf 10 → <b>${nf(f(10),2)}</b> (not 10×) · cap ${nf(v.k1+1,1)}`+(v.L!==1?` · to match one mention in an average doc, this doc needs tf <b>${nf(n/v.k1,2)}</b>`:'')}},
fx:`If you scored by raw counts, keyword stuffing would win: a page that repeats a word 50 times would beat every honest page. BM25 stops that in two ways. The term-frequency part saturates at k1 + 1 ${K(2)}, so the tenth mention adds little, and it divides by document length, so a long page needs more mentions for the same score. In the plot, pick a long document and raise b to watch its curve drop.`,
code:{src:`import math
from collections import Counter

docs = ["red running shoes", "trail running shoes",
        "red dress", "blue trail shoes size 42",
        "shoes shoes shoes sale sale sale sale sale"]
toks = [d.split() for d in docs]
N = len(toks)
avgdl = sum(map(len, toks)) / N
df = Counter(w for t in toks for w in set(t))
1|# IDF: rare words weigh more
1|def idf(w):
1|    n = df[w]
1|    return math.log((N - n + .5) / (n + .5) + 1)
2|def bm25(query, t, k1=1.2, b=0.75):  # TF part
2|    tf = Counter(t)
2|    norm = k1 * (1 - b + b * len(t) / avgdl)
2|    return sum(idf(w) * tf[w] * (k1 + 1)
2|               / (tf[w] + norm)
2|               for w in query.split())
3|# BM25 score: sum over the query words
3|for d, t in zip(docs, toks):
3|    print(round(bm25("trail shoes", t), 2), d)
# 0.33 / 1.32 / 0.0 / 1.08 / 0.38`}},

{t:'Two-tower model',
one:`Keyword search misses a match when the query and the item use different words. A two-tower model ${K(1)} maps queries and items to vectors that land close together when they match. Items go into a vector index once, offline ${K(4)}, and each request runs one nearest-neighbour search ${K(5)}.`,
fig:{c:3,r:2,g:[['Online · per request',0,0,2,0],['Offline · daily',0,1,2,1]],n:[['q',0,0,'Query','user + context','on','user'],['qt',1,0,'Query tower','16-d vector','on','model',1],['knn',2,0,'Top-k search','dot product','on','svc',5],['cat',0,1,'Item catalog','5,000 items','','data'],['it',1,1,'Item tower','all items once','on','model',1],['ix',2,1,'Vector index','5,000 × 16','on','db',4]],
 e:[['q','qt','go'],['qt','knn','go'],['cat','it','off'],['it','ix','off'],['knn','ix','both']]},
num:{h:`u·v/τ for all B × B pairs in a batch ${K(2)}; diagonal = true pairs ${K(3)}; InfoNCE (17.2, 17.4)`,calc:1},
plot:{alt:'One query in a batch: the positive at cosine 0.7 and B − 1 in-batch negatives (simulated cosines, Normal(0.1, 0.15)). Grey: where the negatives lie; colour: how the loss gradient that pushes negatives away is shared among them',
 in:[{k:'t',l:'Temperature τ',min:.02,max:.5,step:.01,v:.05,f:r=>r.toFixed(2)},{k:'B',l:'Batch size B',opts:[[64,'64'],[256,'256'],[1024,'1,024']],v:1},{k:'d',l:'Duplicate of the positive',opts:[[0,'masked'],[1,'in batch']],v:0}],
 x:{min:-.4,max:1,l:'cosine similarity to the query',t:[-.4,0,.4,.7,1]},y:{min:0,max:20,l:'negatives %',t:[0,10,20]},y2:{min:0,max:100,l:'push %',t:[0,50,100]},
 d:v=>{const R=C08.twin(v.t,v.B,v.d);return[{k:'area',p:R.nh,c:'mut'},{k:'line',p:R.ph,c:3,ax:2,l:'share of push'},{k:'vx',x:.7,c:'ac',l:'positive'},...(v.d?[{k:'vx',x:.65,c:'hot',l:'duplicate'}]:[])]},
 out:v=>{const R=C08.twin(v.t,v.B,v.d);return`The hardest 1% of negatives (${R.k} of ${v.B-1}) take <b>${nf(100*R.top)}%</b> of the push`+(v.d?` (the duplicate alone ${nf(100*R.dup)}%)`:'')+` · positive gets p = <b>${nf(R.pp,2)}</b>, loss ${nf(-Math.log(R.pp),2)}`}},
fx:`In-batch negatives are cheap, because each query treats the other items in its batch as wrong answers ${K(3)}. The catch is that popular items appear in many batches, so the model learns to push them down. The logQ correction undoes that by subtracting log(item frequency) from each logit, and you mask duplicates of the positive. In the plot, put a duplicate in the batch and see how much of the push it takes.`,
code:{src:`import torch, torch.nn as nn, torch.nn.functional as F
torch.manual_seed(0); E, L = nn.Embedding, nn.Linear
1|# query tower and item tower: id -> 16-d vector
1|q_tower = nn.Sequential(E(1000, 32), L(32, 16))
1|i_tower = nn.Sequential(E(5000, 32), L(32, 16))
ps = [*q_tower.parameters(), *i_tower.parameters()]
opt = torch.optim.Adam(ps, lr=1e-2)
users = torch.randperm(1000)[:256]  # batch, B = 256
items = users * 5                   # toy clicks
for step in range(50):
2|    u = F.normalize(q_tower(users), dim=-1)  # u, v
2|    v = F.normalize(i_tower(items), dim=-1)
3|    logits = u @ v.T / 0.05  # B × B pairs (256, 256)
3|    y = torch.arange(256)            # the diagonal
3|    loss = F.cross_entropy(logits, y)
    opt.zero_grad(); loss.backward(); opt.step()
print(round(loss.item(), 3))  # 0.089 (chance 5.55)
with torch.no_grad():
4|    all_i = i_tower(torch.arange(5000))  # offline
4|    index = F.normalize(all_i, dim=-1)  # vector index
5|    # top-k search: one query, dot product
5|    q = F.normalize(q_tower(users[:1]), dim=-1)
5|    top3 = (index @ q[0]).topk(3).indices.tolist()
print(items[0].item(), top3)  # 4955 [4955, …]`}},

{t:'ANN indexes: IVF vs HNSW',
one:`Scoring every vector ${K(1)} gives the exact top-10, but it costs O(N) per query, too slow for, say, 100 million vectors. IVF clusters the vectors and scans only the nprobe clusters nearest to the query ${K(2)}. HNSW links each vector to its near neighbours and walks that graph, keeping efSearch candidates. Both give up a little recall ${K(3)} for speed.`,
fig:{c:3,r:3,g:[['IVF',0,1,0,2],['HNSW',2,1,2,2]],n:[['q',1,0,'Query vector','from query tower','on','data'],['cen',0,1,'Centroids','nearest nprobe of 100','on','data',2],['lst',0,2,'Probed lists','4.5% at nprobe 5','on','db'],
  ['up',2,1,'Upper layers','few nodes, long jumps','on','db'],['l0',2,2,'Layer 0','keeps efSearch best','on','db'],['bf',1,1,'Brute force','all N dot products','','fn',1],['rec',1,2,'Recall@10','vs exact top-10','on','metric',3]],
 e:[['q','cen','go'],['cen','lst','go'],['q','up','go'],['up','l0','go'],['lst','rec','go',0,'top 10'],['l0','rec','go',0,'top 10'],['q','bf','off'],['bf','rec','off',0,'ground truth']]},
num:{h:'HNSW: efSearch trades recall for query time; M adds recall, memory and build time',src:['HNSW paper','https://arxiv.org/abs/1603.09320']},
plot:{alt:'Recall@10 against distance computations per query (log scale), measured on the code setup: 20,000 × 32 vectors, 200 queries. IVF is the code with nlist 100; HNSW is the usearch library with M = 16. Colour: the chosen index; grey: the other. Distance computations stand in for latency',
 in:[{k:'a',l:'Index',opts:[[0,'IVF'],[1,'HNSW']],v:1},{k:'np',l:'IVF nprobe',min:0,max:8,step:1,v:4,f:r=>String(C08.AN[0][r][0])},{k:'ef',l:'HNSW efSearch',min:0,max:8,step:1,v:3,f:r=>String(C08.AN[1][r][0])}],
 x:{min:200,max:4000,log:1,l:'distance computations per query (log scale; brute force = 20,000)',t:[[200,'200'],[500,'500'],[1000,'1k'],[2000,'2k'],[4000,'4k']]},y:{min:84,max:100,l:'recall@10 %',t:[85,90,95,100]},
 d:v=>{const s=[v.np,v.ef],N=['IVF','HNSW'],P=a=>C08.AN[a].map(p=>[p[2],p[1]]),o=1-v.a,q=C08.AN[v.a][s[v.a]],r=C08.AN[o][s[o]];
  return[{k:'line',p:P(o),c:'mut',w:1.4,l:N[o]},{k:'dot',x:r[2],y:r[1],c:'mut',r:4},{k:'hy',y:95,l:'target 95%',c:'mut'},{k:'line',p:P(v.a),c:3,l:N[v.a]},{k:'dot',x:q[2],y:q[1],c:3,r:6}]},
 out:v=>{const s=[v.np,v.ef],N=['IVF','HNSW'],q=C08.AN[v.a][s[v.a]],b=C08.an95(v.a),c=C08.an95(1-v.a);
  return`${N[v.a]} ${['nprobe','efSearch'][v.a]} ${q[0]}: recall@10 <b>${q[1]}%</b> for <b>${nf(q[2])}</b> distances (${nf(q[2]/200,1)}% of brute force) ${ok(q[1]>=95?'meets 95%':'below 95%',q[1]>=95)} · cheapest ≥ 95%: ${N[v.a]} ${nf(b[2])}, ${N[1-v.a]} ${nf(c[2])}`}},
fx:`HNSW stores up to 2M links per vector and builds slowly, and deletes only mark nodes, so churn means rebuilds. IVF is cheap to build and appends new vectors to their nearest list, but its centroids go stale as data drifts. Filter during the search, not after, or fewer than 10 items may survive.`,
code:{src:`import numpy as np; from sklearn.cluster import KMeans
rng = np.random.default_rng(0)
unit = lambda a: a / (a**2).sum(1, keepdims=True)**.5
C = rng.standard_normal((200, 32))      # 200 topics
X = unit(C[rng.integers(0, 200, 20_000)]
         + 0.5 * rng.standard_normal((20_000, 32)))
noise = 0.1 * rng.standard_normal((200, 32))
Q = unit(X[:200] + noise)        # 200 queries
1|truth = np.argsort(-(Q @ X.T), 1)[:, :10]  # brute
2|# centroids: k-means lists; probe the nprobe nearest
2|km = KMeans(100, n_init=1, random_state=0).fit(X)
2|def ivf(q, nprobe):  # nprobe nearest centroids
2|    lists = np.argsort(-(km.cluster_centers_ @ q))
2|    ids = np.flatnonzero(
2|        np.isin(km.labels_, lists[:nprobe]))
2|    top = ids[np.argsort(-(X[ids] @ q))[:10]]
2|    return top, len(ids)
3|for nprobe in [1, 5, 20]:  # recall@10 vs exact top-10
3|    res = [ivf(q, nprobe) for q in Q]
3|    rec = np.mean([len(set(r) & set(t)) / 10
3|                   for (r, _), t in zip(res, truth)])
3|    scan = np.mean([n for _, n in res]) / len(X)
3|    print(nprobe, round(rec, 2), round(scan, 3))
# 1 0.86 0.01 / 5 0.98 0.045 / 20 1.0 0.192`}},

{t:'Hybrid search: BM25 + vectors',
one:`Keyword search finds exact codes and names, and vector search finds matches in other words. Each misses what the other finds, so you run both and merge the two ranked lists. Reciprocal rank fusion ${K(1)} merges by rank alone, so the two kinds of score never need to be comparable.`,
fig:{c:3,r:2,n:[['q',0,.5,'Query','“red trail shoes”','on','user'],['bm',1,0,'BM25','exact words','on','svc'],['vec',1,1,'Vector search','meaning','on','svc'],['rrf',2,.5,'RRF merge','Σ 1/(k + rank)','on','fn',1]],
 e:[['q','bm','go'],['q','vec','go'],['bm','rrf','go',0,'top 100'],['vec','rrf','go',0,'top 100']]},
num:{h:'RRF(d) = Σ over lists 1 / (k + rank), k = 60',src:['Cormack et al. 2009','https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf']},
plot:{alt:'Shaded: every pair of ranks (BM25 rank, vector rank) at which a document found by both lists outranks a document found by only one list at the chosen rank, under RRF. Grey dashed: the same boundary at k = 60',
 in:[{k:'k',l:'k',min:1,max:100,step:1,v:60},{k:'L',l:'Doc found by one list at',opts:[[1,'#1'],[5,'#5'],[20,'#20']],v:0}],
 x:{min:1,max:150,l:'rank in the BM25 list',t:[1,50,100,150]},y:{min:1,max:150,l:'vector rank',t:[1,75,150]},
 d:v=>{const X=rng(1,150,150),R=[{k:'area',p:X.map(x=>[x,C08.rrf(v.k,v.L,x)]),c:1,op:.22}];if(v.k!==60)R.push({k:'line',p:X.map(x=>[x,C08.rrf(60,v.L,x)]),c:'mut',dash:1,w:1.6,l:'k = 60'});
  const r=v.k+2*v.L;if(r<=150)R.push({k:'dot',x:r,y:r,c:1,l:`(${r}, ${r})`});return R},
 out:v=>{const r=v.k+2*v.L;return`k = ${v.k}: a document in the top <b>${r}</b> of both lists outranks one ranked #${v.L} by only one list · at k = 1 it must be in the top ${1+2*v.L}; at k = 100, the top ${100+2*v.L}`}},
fx:`Vector search tends to miss exact strings such as the product code “XJ-9000” or a rare name, because the embedding blurs them into something similar. So add BM25 next to it, keep the code as one token, and fuse the lists with RRF. Then track recall@10 on a slice of code queries, or the gain hides in the average. In the plot, lower k and see how much higher a document must rank in both lists to win.`,
code:{src:`bm25_top = ["A", "C", "D", "B"]   # lexical ranking
vec_top = ["E", "F", "G", "B"]    # vector ranking

1|# RRF merge: add 1/(k + rank) from every list
1|def rrf(lists, k=60):
1|    score = {}
1|    for ranked in lists:
1|        for rank, doc in enumerate(ranked, start=1):
1|            prev = score.get(doc, 0)
1|            score[doc] = prev + 1 / (k + rank)
1|    return sorted(score, key=score.get, reverse=True)

print(rrf([bm25_top, vec_top]))       # B, A, E, C, …
print(rrf([bm25_top, vec_top], k=1))  # A, E, B, C, …`}},

{t:'Reranking with a cross-encoder',
one:`Retrieval has to be fast, so it compares two vectors and ranks roughly ${K(1)}. A cross-encoder ${K(2)} reads the query and a document together, which ranks better but costs one model pass per pair. So you rerank only the top N candidates from retrieval and return the best 10 ${K(3)}.`,
fig:{c:3,r:1,n:[['ret',0,0,'Retrieval','1M docs → N','on','svc',1],['ce',1,0,'Cross-encoder','scores N pairs','on','model',2],['out',2,0,'Results','top 10','on','data',3]],
 e:[['ret','ce','go',0,'N candidates'],['ce','out','go',0,'10']]},
num:{h:'Cost = N candidates × one model pass; nothing per document can be precomputed',calc:1},
plot:{alt:'Left: NDCG@10 of the chosen reranker against the candidates it reranks (grey: the other two sizes); right: its latency, 5 ms plus 0.1, 0.4 or 1.5 ms per pair, against the budget. Illustrative curves and per-pair costs',
 in:[{k:'n',l:'Candidates N',min:10,max:1000,step:10,v:100},{k:'m',l:'Reranker',opts:[[0,'small'],[1,'base'],[2,'large']],v:1},{k:'B',l:'Budget',opts:[[50,'50 ms'],[100,'100 ms'],[200,'200 ms']],v:1}],
 x:{min:0,max:1000,l:'candidates reranked per query (N)',t:[0,250,500,750,1000]},y:{min:.3,max:.6,l:'NDCG@10',f:v=>nf(v,2),t:[.3,.45,.6]},y2:{min:0,max:400,l:'ms',t:[0,200,400]},
 d:v=>{const X=rng(10,1000,100);return[...[0,1,2].filter(m=>m!==v.m).map(m=>({k:'line',p:X.map(n=>[n,C08.ndcg(m,n)]),c:'mut',w:1.4})),{k:'line',p:X.map(n=>[n,C08.ndcg(v.m,n)]),c:2,l:'NDCG@10'},
  {k:'line',p:C08.cut(X.map(n=>[n,C08.lat(v.m,n)]),400),c:'ac',ax:2,l:'latency'},{k:'hy',y:v.B,ax:2,c:'hot',l:'budget'},{k:'dot',x:v.n,y:C08.ndcg(v.m,v.n),c:2},{k:'dot',x:v.n,y:Math.min(420,C08.lat(v.m,v.n)),ax:2,c:'ac'}]},
 out:v=>{const t=C08.lat(v.m,v.n),b=C08.best(v.B);return`NDCG@10 <b>${nf(C08.ndcg(v.m,v.n),3)}</b> in <b>${nf(t)} ms</b> ${ok(t>v.B?'over budget':'within budget',t<=v.B)} · best within ${v.B} ms: <b>${C08.ce.n[b[0]]}</b> at N = ${b[1]} (${nf(b[2],3)})`}},
fx:`The tempting move is to use the biggest reranker you have. But latency grows with every pair, so within a fixed budget a large model can only rerank a few candidates, and good documents just below that cut never get a chance. So pick model size and N together on one quality-versus-latency curve. In the plot, try the large reranker at a 100 ms budget: the base model with more candidates still wins.`,
code:{src:`import torch, torch.nn as nn
torch.manual_seed(0)
emb = nn.Embedding(1000, 32)
layer = nn.TransformerEncoderLayer(32, 4,
                                   batch_first=True)
enc = nn.TransformerEncoder(layer, 2).eval()
head = nn.Linear(32, 1)
q = torch.randint(0, 1000, (1, 8))      # query
docs = torch.randint(0, 1000, (100, 40))  # N = 100

with torch.no_grad():
1|    # retrieval: two vectors, documents offline
1|    d_vec = enc(emb(docs)).mean(1)  # (100, 32)
1|    q_vec = enc(emb(q)).mean(1)      # (1, 32)
1|    s_bi = (d_vec @ q_vec.T).squeeze(-1)
2|    # cross-encoder: one pass per (query, doc) pair
2|    pairs = torch.cat([q.expand(100, -1), docs], 1)
2|    h = enc(emb(pairs))              # (100, 48, 32)
2|    s_cross = head(h[:, 0]).squeeze(-1)  # (100,)
3|# results: the top 10 by cross-encoder score
3|top10 = s_cross.topk(10).indices
print(pairs.shape, top10.shape)  # [100, 48] [10]`}}
]};
TERMS_X.push(
 ['two-tower(?: models?)?','Two networks, one for queries and one for items, each producing a vector; the score is their dot product.'],
 ['(?:query|item) towers?','One of the two networks in a two-tower model: it turns a query (or an item) into a vector.'],
 ['in-batch negatives','The other items in the same training batch, used as wrong answers for each query at no extra cost.'],
 ['logQ correction','Subtract the log of how often an item is sampled from its logit, so popular items are not over-penalized.'],
 ['temperature(?! scaling)|τ','Divides the scores before the softmax; a small τ makes the softmax sharper.'],
 ['ANN','Approximate nearest neighbour search: finds most of the true nearest vectors, much faster than checking all of them.'],
 ['efSearch','HNSW setting: how many candidates the search keeps on layer 0. Higher means better recall, slower search.'],
 ['IVF','Inverted-file index: cluster the vectors, then search only the few clusters nearest to the query.'],
 ['nprobe','IVF setting: how many clusters to search. Higher means better recall, slower search.'],
 ['centroids?','The centre (mean vector) of one cluster.'],
 ['IDF','Inverse document frequency: a word in few documents gets a high weight, a word in all documents almost none.'],
 ['inverted index','A map from each word to the list of documents that contain it.'],
 ['lexical','Based on matching the exact words, not their meaning.'],
 ['reciprocal rank fusion|RRF','Merge ranked lists by summing 1/(k + rank) for each document over all lists.'],
 ['cross-encoders?','A reranker that reads the query and a document together and outputs one relevance score.'],
 ['bi-encoders?','A model that encodes query and document separately into vectors; a two-tower model.'],
 ['late interaction|ColBERT','Keep one vector per token and compare query and document tokens at search time: between a bi- and a cross-encoder.']);

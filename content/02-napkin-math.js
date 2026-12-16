const C02_M=v=>v>=1e9?nf(v/1e9,1)+'B':nf(v/1e6)+'M';
LES[2]={t:'Napkin math for ML',
cs:[
{t:'QPS and capacity',
one:`To size a service, you go from daily users to requests per second ${K(1)} and then to CPU cores ${K(3)}. Traffic is not flat, though. It peaks in the evening, say at three times the average ${K(2)}, so you size for the peak.`,
fig:{c:3,r:1,n:[['dau',0,0,'Users','10M a day','on','user'],['qps',1,0,'Peak QPS','≈ 3,500','on','metric',2],['cpu',2,0,'CPU','≈ 350 cores','on','gpu',3]],
 e:[['dau','qps','go',0,'× 10 ÷ 86,400'],['qps','cpu','go',0,'× 50 ms ÷ 50%']]},
num:{h:`10M × 10 ÷ 86,400 ≈ 1,160 QPS ${K(1)} · peak × 3 ≈ 3,500 ${K(2)}`,il:1},
plot:{alt:'Traffic over one day for 10M daily users × 10 requests, with the average and a 3× evening peak',
 x:{min:0,max:24,l:'hour of the day',t:[0,6,12,18,24]},y:{min:0,max:4000,l:'QPS',t:[0,2000,4000],f:v=>nf(v)},
 d:()=>{const a=1e7*10/86400,B=peakB(3),f=t=>a*Math.exp(B*Math.cos(2*Math.PI*(t-20)/24))/I0(B);return[{k:'area',p:rng(0,24,97).map(t=>[t,f(t)]),c:'ac'},{k:'hy',y:a,l:'average 1,157',c:1},{k:'hy',y:a*3,l:'peak 3,472',c:2}]},
 out:()=>`Size for the peak: <b>347</b> cores at 50% CPU. Sized for the average (116 cores), the evening peak would need <b>150%</b> CPU.`},
fx:`If you size for the average, the evening peak pushes the service past 100% CPU and it falls over at the busiest hour. So you size for the peak and plan to run at about 50% CPU, which leaves room for retries, a failed machine or a peak bigger than expected.`,
code:{t:'Python',src:`dau, per_user, peak_x = 10_000_000, 10, 3
cpu_sec = 0.050   # CPU time per request
latency = 0.100   # end-to-end time per request

1|# average QPS over the day
1|avg_qps = dau * per_user / 86_400   # 1,157
2|# peak QPS: the evening peak
2|peak_qps = avg_qps * peak_x         # 3,472
3|# CPU: cores needed at the peak
3|cores = peak_qps * cpu_sec / 0.5  # 347 at 50% use
4|# requests in flight at the peak
4|in_flight = peak_qps * latency      # Little's law: 347`}},

{t:'Vector index size',
one:`Before choosing an index, check whether the item vectors fit in memory on one machine. The arithmetic is one line: vectors × dimensions × bytes per number ${K(1)}.`,
fig:{c:3,r:1,n:[['items',0,0,'Items','10 million','on','data'],['vec',1,0,'Vectors','768 × float32','on','data',1],['idx',2,0,'HNSW index','+ 3 GB graph (M = 32)','on','db']],
 e:[['items','vec','go',0,'embed'],['vec','idx','go',0,'31 GB']]},
num:{h:'10⁷ × 768 × 4 bytes ≈ 31 GB',calc:1},
plot:{alt:'Memory for N vectors plus the HNSW graph (2M neighbour ids of 4 bytes per vector), for three number formats, against one 256 GB machine',
 in:[{k:'d',l:'Dimensions',opts:[[384,'384'],[768,'768'],[1536,'1536']],v:1},{k:'M',l:'HNSW M',opts:[[16,'16'],[32,'32'],[64,'64']],v:1}],
 x:{min:0,max:6e8,l:'items in the index',t:[[0,'0'],[1e8,'100M'],[2e8,'200M'],[4e8,'400M'],[6e8,'600M']]},y:{min:0,max:600,l:'GB',t:[0,256,600]},
 d:v=>{const g=8*v.M,r=[];[[4,1,'float32'],[2,2,'float16'],[1,3,'int8']].forEach(([b,c,l])=>{const per=v.d*b+g,end=Math.min(6e8,600e9/per),cap=256e9/per;
  r.push({k:'line',p:[[0,0],[end,end*per/1e9]],c,l});if(cap<6e8)r.push({k:'dot',x:cap,y:256,c,r:4})});
  return[...r,{k:'hy',y:256,l:'one machine, 256 GB',c:'hot'}]},
 out:v=>{const g=8*v.M,cap=b=>256e9/(v.d*b+g);return`One 256 GB machine holds <b>${C02_M(cap(4))}</b> float32, <b>${C02_M(cap(2))}</b> float16 or <b>${C02_M(cap(1))}</b> int8 vectors; the graph is <b>${nf(100*g/(v.d+g))}%</b> of int8 memory`}},
fx:`The trouble starts when the catalog grows ten times: the same vectors then need about 307 GB and no longer fit. You have three levers: store int8 ${K(3)} at a quarter of the memory, use fewer dimensions, or split the index into shards. In the plot, switch the dimensions and see where each number format runs out of one 256 GB machine.`,
code:{src:`import torch

emb = torch.randn(100_000, 768)          # float32
gb = lambda t: t.element_size() * t.nelement() / 1e9

1|# vectors: float32, 4 bytes per number
1|print(gb(emb))         # 0.3072 → 10M vectors: 31 GB
2|# float16: 2 bytes per number
2|print(gb(emb.half()))  # 0.1536: float16 halves it

3|# int8: one scale per vector
3|scale = emb.abs().amax(dim=1, keepdim=True) / 127
3|q = (emb / scale).round().to(torch.int8)
3|print(gb(q))           # 0.0768: a quarter`}},

{t:'Model weights and training memory',
one:`Does the model fit on one GPU? For inference you hold only the weights ${K(2)}, 2 bytes per parameter in bf16. Full fine-tuning with Adam also keeps gradients, an fp32 copy and two optimizer states, about 16 bytes per parameter ${K(3)}.`,
fig:{c:4,r:1,n:[['par',0,0,'7B parameters','','on','model',1],['w',1,0,'Inference','bf16 · 14 GB','on','model',2],['ft',2,0,'Full fine-tune','≈ 112 GB','hot','model',3],['gpu',3,0,'One GPU','80 GB','','gpu']],
 e:[['par','w','go',0,'× 2 B'],['w','ft','go',0,'× 8'],['ft','gpu','cut',0,'too big']]},
num:{h:`7B × 2 B = 14 GB ${K(2)} · fine-tune ≈ 16 B per parameter ≈ 112 GB ${K(3)}`,src:['ZeRO paper','https://arxiv.org/abs/1910.02054']},
plot:{alt:'GPU memory per GPU against model size: inference weights, and full fine-tuning with Adam (16 B per parameter) split over n GPUs by ZeRO-3; activations not included',
 in:[{k:'b',l:'Inference in',opts:[[2,'bf16'],[1,'int8'],[.5,'int4']],v:0},{k:'g',l:'GPUs (ZeRO-3)',opts:[[1,'1'],[2,'2'],[4,'4'],[8,'8']],v:0}],
 x:{min:0,max:75,l:'parameters (billions)',t:[[0,'0'],[7,'7B'],[13,'13B'],[30,'30B'],[70,'70B']]},y:{min:0,max:200,l:'GB',t:[0,80,200]},
 d:v=>{const L=(k,c,l,o={})=>({k:'line',p:[[0,0],[Math.min(75,200/k),Math.min(75,200/k)*k]],c,l,...o}),r=[];
  if(v.g>1)r.push(L(16,'mut','1 GPU',{dash:1}));
  const same=16/v.g===v.b;r.push(L(16/v.g,3,same?'fine-tune = inference':'fine-tune'),L(v.b,2,same?'':'inference'),{k:'hy',y:80,l:'one GPU, 80 GB',c:'hot'});
  [[16/v.g,3],[v.b,2]].forEach(([k,c])=>{if(80/k<75)r.push({k:'dot',x:80/k,y:80,c,r:4})});return r},
 out:v=>{const f=nf(5*v.g),i=nf(80/v.b);return`On 80 GB GPUs: inference fits up to <b>${i}B</b> parameters on one GPU; full fine-tuning fits <b>${f}B</b> on ${v.g} GPU${v.g>1?'s':''}, before activations`}},
fx:`A common mistake is to see that a 7B model takes 14 GB and assume you can fine-tune it on one 80 GB card. At 16 bytes per parameter it needs about 112 GB before activations. So you either train small adapters with LoRA (ch. 25) or split the training state across GPUs with ZeRO or FSDP. In the plot, add GPUs and watch where full fine-tuning starts to fit.`,
code:{src:`import torch

layer = torch.nn.TransformerEncoderLayer(
    d_model=512, nhead=8, batch_first=True)
model = torch.nn.TransformerEncoder(layer, 6)

1|# parameters: 18.9M here, 7B in the figure
1|n = sum(p.numel() for p in model.parameters())
1|print(f"{n / 1e6:.1f}M parameters")    # 18.9M
2|# inference: 2 bytes per parameter in bf16
2|print(f"{n * 2 / 1e9:.3f} GB bf16")    # 0.038
3|# full fine-tune: about 16 bytes per parameter
3|print(f"{n * 16 / 1e9:.3f} GB train")  # 0.303
# 16 B = 2 w + 2 grad + 4 fp32 copy + 4 m + 4 v`}},

{k:1,t:'Case: the catalog grows to 100M items',
one:`The catalog grows ten times, to 100 million items, and the float32 vectors now need 307 GB. That no longer fits on one machine, so you need a smaller copy to search and a way to win back the recall that compression costs.`,
fig:{c:4,r:1,n:[['f32',0,0,'float32','307 GB','hot','db'],['i8',1,0,'int8 copy','77 GB','on','db',1],['top',2,0,'Rough search','top 500','on','fn',2],['rs',3,0,'Re-score','full vectors','on','model',3]],
 e:[['f32','i8','go',0,'÷ 4'],['i8','top','go'],['top','rs','go',0,'500']]},
num:{h:'307 GB → 77 GB (int8) → 6.4 GB (PQ, 64 B per vector)',il:1},
fx:`You see memory alerts, or the index fails to load. The first check is the arithmetic: 100 million × 768 × 4 bytes is 307 GB. An int8 copy ${K(1)} brings that to 77 GB, and product quantization (PQ) at 64 bytes per vector to about 6.4 GB. Compression blurs the scores a little, so you do a rough search on the compressed copy for the top 500 ${K(2)} and re-score only those with the full vectors ${K(3)}. If even that does not fit, shard.`,
say:"I'd quantize to int8 or use product quantization for the search, then re-score the top few hundred candidates with the full-precision vectors to get the recall back.",
code:{src:`import torch
import torch.nn.functional as F

emb = F.normalize(torch.randn(100_000, 768), dim=-1)
1|# int8 copy: one scale per vector
1|scale = emb.abs().amax(dim=1, keepdim=True) / 127
1|q = (emb / scale).round().to(torch.int8)  # 4× smaller

query = F.normalize(torch.randn(768), dim=-1)
2|# rough search: top 500 on the int8 copy
2|rough = (q.float() * scale) @ query
2|cand = rough.topk(500).indices
3|# re-score: full vectors, only the 500
3|exact = emb[cand] @ query     # full vectors, only 500
3|top10 = cand[exact.topk(10).indices]`}}]};

/* =====================================================================
   PRACTICE
   ===================================================================== */
const LB=[['Gateway',10],['Retrieval',30],['Features',40],['Model',60],['Re-rank',10],['Network',20]];
const ibar=v=>({u:'ms',budget:200,tl:'One request at the p99:',items:LB.map(([l,b],i)=>[l,v[i],v[i]>b?'hot':''])});
const NORM=['app-gw:go','gw-svc:go','svc-retr:both','svc-fs:both','svc-model:both'];
const SLOWF=['app-gw:go','gw-svc:go','svc-retr:both','svc-fs:slow','fs-db:slow','svc-model:both'];
const PR={'inc-1':{t:'ranking p99 spike',ch:1,
brief:`<p class="lead">Tuesday 14:00: a new ranking version ships with one new feature, "restaurant 7-day average rating". At the dinner peak an alert fires: end-to-end p99 went from 123 ms to 268 ms (budget 200 ms), about 4% of requests time out, and orders dropped about 1.5%. All numbers are illustrative.</p>`,
stages:[
{t:'Step 1: stop the impact',q:'The peak is still going. What do you do first?',
start:{v:[8,25,180,30,5,20],x:[['Timeouts','4%','over']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:SLOWF,sub:{fs:'180 ms',db:'7-day average'}}},
opts:[
{t:'Double the number of model servers',ok:0,v:[8,25,180,28,5,20],x:[['Timeouts','4%','over']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:SLOWF,sub:{fs:'180 ms',db:'7-day average',model:'× 2'}},
why:'The slow stage is Features (180 ms), not Model (30 ms). Check the latency of each stage before you change anything.'},
{t:'Raise the gateway timeout from 250 ms to 400 ms',ok:0,v:[8,25,180,30,5,20],x:[['Timeouts','0.5%','over']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:SLOWF,sub:{fs:'180 ms',db:'7-day average',gw:'timeout 400'}},
why:'Fewer timeouts, but users still wait 268 ms. This hides the problem, and the peak can still get worse.'},
{t:'Roll back to the previous version (model and feature config together)',ok:2,v:[8,25,35,30,5,20],x:[['Timeouts','0%','good']],d:{on:['app','gw','svc','retr','fs','model'],fl:NORM,sub:{svc:'previous version'}},
why:'During an incident, stop the impact first. Rollback is the fastest, lowest-risk option, and it is known to work. It only works if model and feature config are versioned together.'},
{t:'Add an index or a read replica to the orders database',ok:1,v:[8,25,90,30,5,20],x:[['Timeouts','1%','over']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:SLOWF,sub:{fs:'90 ms',db:'+ index'}},
why:'It may help, but changing the database during an incident is risky, and you cannot tell how soon it will help. It is a later fix, not a way to stop the impact.'}]},
{t:'Step 2: fix the cause',q:'Everything is normal after the rollback. The feature raised offline NDCG@10 by about 1% (illustrative), and the product team wants it. How do you bring it back safely?',
start:{v:[8,25,35,30,5,20],x:[['Timeouts','0%','good'],['New feature missing','100%','']],d:{on:['app','gw','svc','retr','fs','model'],fl:NORM}},
opts:[
{t:'Precompute it every hour in a batch job; at request time, do one key-value lookup with its own timeout',ok:2,v:[8,25,36,30,5,20],x:[['Timeouts','0%','good'],['New feature missing','< 0.1%','good']],d:{on:['app','gw','svc','retr','fs','model','stream'],fl:[...NORM,'stream-fs:go'],sub:{stream:'every hour',fs:'+1 key'}},
why:'A 7-day average does not need to be fresh to the second; hourly is enough. Each request now does one key-value lookup, and the timeout is insurance.'},
{t:'Only give this feature a 20 ms timeout, with a default when it is missing',ok:1,v:[8,25,55,30,5,20],x:[['Timeouts','0%','good'],['New feature missing','≈ 60%','over']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:['app-gw:go','gw-svc:go','svc-retr:both','svc-fs:both','svc-model:both','fs-db:cut'],sub:{fs:'timeout 20 ms'}},
why:'A timeout is insurance, not a fix. At peak about 60% of requests get the default, so the model sees values unlike those in training (skew), and the gain is lost.'},
{t:'Put a 5-minute cache in front of the database',ok:1,v:[8,25,95,30,5,20],x:[['Timeouts','0.3%','over'],['New feature missing','0%','']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:['app-gw:go','gw-svc:go','svc-retr:both','svc-fs:both','svc-model:both','fs-db:slow'],sub:{fs:'5-minute cache',db:'cache misses'}},
why:'The cache absorbs most traffic, but misses still reach the database, and the misses set the p99. It is more complex than precomputing and works worse.'},
{t:'Precompute the ranking for every search each night',ok:0,v:null,
why:'There are far too many searches (text × address × time) to compute, and you lose real-time features. Changing the whole architecture for one feature costs too much.'}]}],
report:[['Impact','The new feature queried the database at request time. At peak, the features stage of a slow request took 180 ms, and about 4% of requests went over the 200 ms budget.'],['Stop','Rolled back the model and feature config; latency returned to about 123 ms.'],['Fix','An hourly batch job precomputes the feature; requests read the online store, and every feature has a timeout and a default.']],
say:"We rolled back first to stop the impact, then moved the aggregation into an hourly batch job that writes to the online store, and gave every feature its own timeout and default, so one slow feature can't break the latency budget again."}};

/* =====================================================================
   WORKED EXAMPLES AND REFERENCE
   ===================================================================== */
const EX=[
{t:'hotel search ranking',q:3,flow:[['Search','Paris, 2 nights'],['Free rooms','≈ 1,500 hotels · 30 ms'],['Feature store','1,500 keys · 40 ms'],['LambdaMART','1,500 scores · 60 ms'],['Top 10','5% of searches explore'],['Log','shown, clicked, booked',1],['Train','weekly',1]],sub:['bookings','NDCG@10','graded','price ratio','LambdaMART','feature store','5% explore'],s:[
['Optimize for bookings, not clicks. About 1–2 thousand candidates per city, ranked within about 200 ms, for logged-in and anonymous users.',"I'd optimize for bookings, not clicks, and rank within about 200 milliseconds."],
['Online: booking conversion per search. Offline: NDCG@10 on graded labels. Guardrails: p99 latency, cancellation rate, variety of results.',"I'd measure booking conversion per search online, and NDCG@10 offline."],
['Impressions, clicks and bookings from search logs. Graded labels: booking 3, click 1, nothing 0. Position bias: use a small randomized slice, or use position as a feature in training and set it to 1 for every item when serving. Split by time.',"Users click what is on top, so I'd correct for position bias with a small randomized slice."],
["Property: price, rating, number of reviews, distance to the center. User: past trips, device. Context: check-in date, nights, guests, season. Cross: price compared with the user's usual budget.","One strong cross feature is price relative to the user's usual budget."],
['Baseline: sort by rating and popularity. Main model: LambdaMART, trees trained on pairs, where a swap near the top counts more, like NDCG (17.4). Later: a neural ranker.','LambdaMART on gradient-boosted trees is a strong, explainable first model.'],
['The city and free rooms cut the list; with millions of listings, first fetch about 1,000 with BM25 and a two-tower model (8.4). 10M searches a day ≈ 350/s at the peak × 1,500 candidates ≈ 520,000 rows scored per second. Retrain weekly; shadow, canary, then an A/B test.','Candidates are filtered by availability, then ranked online with features from a feature store.'],
['Run the A/B test for about two weeks, with conversion as the main metric. Watch price drift across seasons. Keep about 5% exploration traffic, so the model does not only learn what is already on top.',"I'd keep around five percent exploration traffic to avoid a feedback loop."]]},
{t:'real-time payment fraud',q:5,flow:[['Payment','€80 on a new device'],['Counts per card','stream, seconds old · 10 ms'],['Rules + GBDT','P(fraud) · 20 ms'],['Decision','approve, step up, review, decline'],['Log','features as served',1],['Chargeback','joined weeks later',1],['Train','rows older than the window',1]],sub:['< 100 ms','PR-AUC','late labels','velocity','rules + GBDT','fallback','rules first'],s:[
['Decide before the payment is confirmed, within 100 ms. Fraud is rare (assume 0.1–1%). A missed fraud costs a chargeback; a wrong decline costs a lost order.',"A missed fraud and a false decline cost different amounts, so I'd set the threshold from those costs."],
['Offline: PR-AUC, and recall at a fixed precision. Online: chargeback rate, false decline rate, money lost. Guardrail: latency.',"With such imbalanced data, accuracy is meaningless, so I'd use PR-AUC."],
['Chargebacks take weeks: median about 20 days, some up to 90. Train and test only on rows older than a label window (4.3), here 30–60 days. Analyst reviews and customer reports give faster labels. Downsample negatives in training only, and correct the scores (4.4).',"Labels arrive weeks later, so I'd train and test only on rows older than the label window."],
['Velocity features, such as attempts per card or IP in the last hour, from a stream (Kafka, Flink). Also: device, card country against IP country, amount, account age.','Attempts per card in the last hour need a streaming pipeline.'],
['Baseline: rules. Main model: GBDT, with the threshold set from the costs. Later: graph features to find groups of fraud accounts.',"I'd start with rules plus a boosted tree, and set the threshold from the costs."],
['Score in real time on streamed features, then approve, step up, review or decline (14.2). If the model is down, fall back to rules. 5M payments a day ≈ 175/s at the peak, one row each: latency is the limit, not throughput.','If the model is down, rules decide: small payments pass, large or risky ones go to review.'],
['New attacks move in days and the newest training row is weeks old, so rules stop them first (14.3). Watch the scores every day and retrain often. A blocked payment never gets a label (14.4), so let a small random share through, with a cap on the amount. A/B test: run two weeks, then wait for the label window; until then watch decline rate, review precision and complaints.',"The labels are weeks behind, so rules catch a new attack first, and the model learns it later."]]},
{t:'drift monitoring platform',q:0,flow:[['Models','100s, one log format'],['Log','features, version, score'],['Statistics','per feature, every hour'],['Compare','with the same week last year'],['Alert','to the owner of the model'],['Retrain','on a schedule, or on real drift',1],['Gate','not worse offline',1],['Rollout','shadow, canary, all',1]],sub:['100s of models','time to detect','log + join','PSI · KS','seasonal','gated deploy','alert fatigue'],s:[
['The users are teams that own hundreds of models across the company. Goal: catch model decay early, retrain safely, and let teams set it up themselves.','The users are product teams with hundreds of models, so the platform must be self-service.'],
['Platform metrics: time to detect, false alert rate, share of models monitored, time from retraining to deployment.',"I'd track time to detect, false alert rate, and time from retraining to deployment."],
['Log every prediction with its request, features and model version. Join the labels when they arrive later.','Every prediction is logged with its features and model version, and joined with labels when they arrive.'],
['Input drift (PSI or KS per feature), prediction drift, data quality (nulls, schema changes), real performance once labels arrive, and features that differ between training and serving.',"I'd monitor input drift, prediction drift, data quality and training-serving skew."],
['Here the "model" is the detection logic: a threshold per feature, seasonal baselines (compare with the same week last year), and grouping related alerts.','The detection logic needs seasonal baselines; otherwise every holiday triggers an alert.'],
['Logs go to Kafka → Spark or Flink computes statistics → a metrics store → dashboards and alerts. Retraining runs on a schedule, or on drift once a data bug is ruled out → a validation gate (the new model must not be worse) → model registry → shadow → canary → full traffic, with rollback at any time.','Retraining is gated: a new model only ships if it is not worse than the current one offline and passes shadow and canary.'],
['Keep cutting false alerts, send each alert to the right owner, control compute cost, and review every incident.',"The biggest risk is alert fatigue, so I'd tune thresholds with the owning teams."]]},
{t:"RAG assistant for support staff",q:8,flow:[["Index","50k docs × 8 chunks",1],["Question","rewritten to stand alone"],["Rights","filter before the search"],["Hybrid search","BM25 + vectors, top 50"],["Rerank","top 5"],["LLM","streamed"],["Answer","with sources, or “I don’t know”"]],sub:["docs + rights", "retrieval · faithful", "eval set", "chunks + meta", "hybrid + rerank", "cite or refuse", "eval gate"],s:[
["Support staff ask questions that help articles and policies should answer: about 50k documents, updated daily, some visible only to some teams. Answers cite their sources, or say \"I don't know\".","First I'd ask who asks, and whether a wrong answer is worse than no answer."],
["Online: questions resolved without escalation. Offline, in two halves: retrieval (recall@k) and generation (faithfulness, correctness, correct refusals). Guardrails: p95 latency, cost per answer, no leaks across access rights.","I'd score retrieval and generation separately, so I know which half failed."],
["A few hundred real questions from past tickets, each with the document that answers it and a reference answer, plus some the documents cannot answer. Refresh it as documents change.","I'd start with a few hundred real questions, including some that should get \"I don't know\"."],
["Chunk by headings, a few hundred tokens each with some overlap. Keep metadata: title, date, product, access rights. Index every chunk twice, as a vector and in BM25.","Metadata such as access rights often matters as much as the embedding model."],
["Baseline: BM25 top-k and an off-the-shelf LLM. Then hybrid search merged with RRF (8.4), a cross-encoder reranker, and a prompt that asks for a citation per claim. Fine-tune the embedding model or the reranker only if the eval set shows retrieval is the weak half.","I'd start simple, and fine-tune the embedding model only if retrieval is the weak half."],
["50k documents × 8 chunks × 3 KB ≈ 1.2 GB of vectors, so one machine is enough (2.2). Replace all chunks of a document when it changes (9.6). Check that each citation points to a retrieved chunk. If scores are low, refuse or hand over.","Access rights apply at retrieval, so the model never sees a document the user may not read."],
["Log the question, chunk ids, answer and feedback. Track refusals, faithfulness on a daily sample (LLM judge, spot-checked by people), latency and cost. Every change must pass the eval set first.","Every change to the prompt, model or index has to pass the eval set."]]},
{t:"evaluation framework for an agent",q:9,flow:[["Task","start state, simulated customer"],["Agent","5 runs in a sandbox"],["Trace","messages, tool calls, cost"],["Grade","code checks, then a judge"],["Report","success in all 5 runs, ± interval"],["Gate","ship or stop"],["Live sample","failures become tasks",1]],sub:["risky actions", "success · cost", "task suite", "full traces", "checks + judge", "CI gate", "live sample"],s:[
["Example: a support agent that reads orders and can issue refunds through tools. The team runs the framework before every change. A wrong refund is far worse than handing over to a person.","I'd start with which actions are risky, so the evaluation weighs those mistakes most."],
["Task success: is the end state right? Also cost, latency, tool errors and policy violations, such as a refund above the limit. Outputs vary, so run each task several times and report how often all k runs succeed, with an interval.","Agent runs vary, so I'd report how often a task succeeds every time, not just once."],
["100–300 tasks from real conversations, edge cases and attacks, such as pushing for a refund above the limit. Each has a start state (a fake orders database), a simulated customer (an LLM) and an automatic end-state check.","Every production failure becomes a new task, and I'd keep a hidden set."],
["Here the \"features\" are what you record: the full trace with every message, tool call, argument and result, tokens and time. It shows where a run went wrong: wrong tool, bad argument, a loop.","I'd log full traces, so I can see at which step a task went wrong."],
["Here the \"model\" is the grader. Prefer code: compare the end state, validate tool arguments, apply policy rules. Use an LLM judge only for what code cannot check, such as tone, once it agrees with a few hundred human labels.","Code checks first; an LLM judge only for the rest, once it agrees with human labels."],
["Run old and new versions on the same tasks in CI. A change ships only if there is no new policy violation, and the paired interval (11.4) rules out a drop of more than, say, 5 points. If the interval is too wide, add tasks or runs.","The gate in CI: no new policy violation, and the interval rules out a real drop."],
["Online: people and an LLM judge review sampled conversations; track escalations, complaints and cost. A growing gap between online and offline success means the tasks no longer match real traffic.","If online results move away from the suite, it is out of date and needs new tasks."]]},
{t:'home-page recommendations',q:4,flow:[['Home page','user 42, evening'],['Retrieval','3 sources, ≈ 1,000 items · 30 ms'],['Feature store','1,000 keys · 40 ms'],['Ranker','click, order · 60 ms'],['Re-rank','at most 2 per seller'],['Log','the 10 shown items',1],['Train','every day',1]],sub:['orders','recall · NDCG','shown items','user × item','funnel','≈ 42 cores','explore'],s:[
['A shop home page: 10 items out of millions of products, for 10M visits a day, within 200 ms. Optimize for orders, because clicks alone reward clickbait.',"I'd optimize for orders rather than clicks, because clicks alone reward clickbait."],
['Online: orders per visit. Offline: recall@1000 for retrieval and NDCG@10 for the ranker. Guardrails: p99 latency, variety of sellers, share of new items, users who come back each week.',"I'd score the two stages apart: recall at 1,000 for retrieval, and NDCG at 10 for the ranker."],
['The ranker learns only from shown items: order 3, click 1, nothing 0. The two-tower model learns from clicks, with the other items in the batch as negatives (8.2), because it must search all products. Correct for position bias. Split by time.','The ranker learns from shown items; retrieval also needs in-batch negatives.'],
['User: last 50 items viewed, usual price, city. Item: category, price, age, sales in 7 days. Context: hour, device. Cross: user × category purchases.',"What the user did in the last few minutes often matters most, so I'd stream those features."],
['Baseline: the most popular items per category. Then three sources, two-tower, bought together and trending, leave about 1,000 items, and one multi-task ranker predicts clicks and orders and adds them with weights (13.1).','Cheap retrieval cuts millions to a thousand; the ranker spends its time there.'],
['Item vectors: every night, or when an item is listed. User vector: on each request. Re-rank: at most 2 items per seller, nothing already bought. 10M visits a day ≈ 350/s at the peak × 60 ms on one core ÷ 0.5 ≈ 42 cores (2.1). Shadow, canary, then an A/B test.',"At 350 requests a second and 60 ms of CPU each, I'd plan about 42 cores."],
['New users get what is popular in their city, new items get a few guaranteed slots (13.3). Keep a small random slice, so early winners do not take over (13.4). Watch drift and the share of items that are ever shown.',"Without exploration the model only learns from what it already shows, so I'd keep a small random slice."]]}];
const DRILLS=[
['Stable softmax and cross-entropy (logsumexp)',17,2,'Softmax · Cross-Entropy Loss'],
['Linear layer, Kaiming init, GELU MLP',22,1,'Linear Layer · Kaiming Init · GELU · SwiGLU MLP',[[21,3]]],
['Embedding lookup',23,1,'Embedding'],
['LayerNorm, RMSNorm, BatchNorm',21,4,'LayerNorm · RMSNorm · BatchNorm'],
['Scaled dot-product, causal and multi-head attention',23,3,'Scaled Dot-Product · Causal Self-Attention · Multi-Head Attention'],
['RoPE',23,4,'RoPE'],
['One decode step with a KV cache',23,5,'KV Cache Attention'],
['Pre-norm Transformer block',22,5,'GPT-2 Block'],
['Convolution via unfold',22,3,'Conv2d'],
['AdamW step, warmup + cosine schedule',21,1,'Adam Optimizer · Cosine LR Scheduler',[[21,2]]],
['Gradient clipping and accumulation',21,5,'Gradient Clipping · Gradient Accumulation'],
['LoRA linear layer',25,3,'LoRA'],
['DPO loss from log-probs',25,4,'DPO Loss'],
['Temperature, top-k, top-p; beam search',24,2,'Top-k / Top-p Sampling · Beam Search',[[24,3]]],
['Speculative decoding accept / reject',24,5,'Speculative Decoding']];
const QS=[  /* number, group, question, the page to compare with */
[1,'Warm-up','Walk through the steps of building an ML pipeline','#/o/3'],
[2,'Warm-up','Forecast demand for a product or restaurant over the next 7 days','#/c/15/1'],
[3,'Full design','Search ranking for a delivery or e-commerce app','#/x/0'],
[4,'Full design','Personalized home-page recommendations','#/x/5'],
[5,'Full design','Transaction fraud detection','#/x/1'],
[6,'Full design','Dynamic pricing suggestions','#/c/15/3'],
[7,'Full design','Summarize reviews with an LLM, and design the evaluation','#/c/11/2'],
[8,'Full design','A RAG question-answering assistant for support or internal staff','#/x/3'],
[9,'Full design','Design an evaluation framework for an agent product','#/x/4'],
[10,'Full design','Design a search system that AI agents call as a tool','#/c/8/4'],
[11,'Follow-up','Cut the cost and latency of an LLM service (serving, caching, model routing)','#/c/12/4'],
[12,'Follow-up','Offline NDCG improved, but online A/B conversion did not move. How do you find out why?','#/c/5/6'],
[13,'Follow-up','A model gets worse a week after launch, and there are no labels yet','#/c/7/6'],
[14,'Follow-up','Move from batch inference to real-time inference: what has to change?','#/c/6/1']];

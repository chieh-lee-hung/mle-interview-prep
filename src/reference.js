/* =====================================================================
   PRACTICE
   ===================================================================== */
const LB=[['Gateway',10],['Retrieval',30],['Features',40],['Model',60],['Re-rank',10],['Network',20]];
const ibar=v=>({u:'ms',budget:200,tl:'End-to-end p99',items:LB.map(([l,b],i)=>[l,v[i],v[i]>b?'hot':''])});
const NORM=['app-gw:go','gw-svc:go','svc-retr:both','svc-fs:both','svc-model:both'];
const SLOWF=['app-gw:go','gw-svc:go','svc-retr:both','svc-fs:slow','fs-db:slow','svc-model:both'];
const PR={'inc-1':{t:'ranking p99 spike',ch:1,
brief:`<p class="lead">Tuesday 14:00: a new ranking version ships with one new feature, "restaurant 7-day average rating". At the dinner peak an alert fires: end-to-end p99 went from 123 ms to 268 ms (budget 200 ms), about 4% of requests time out, and orders dropped about 1.5%. All numbers are illustrative.</p>`,
stages:[
{t:'Step 1: stop the impact',q:'The peak is still going. What do you do first?',
start:{v:[8,25,180,30,5,20],x:[['Timeouts','4%','over']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:SLOWF,sub:{fs:'p99 180 ms',db:'7-day average'}}},
opts:[
{t:'Double the number of model servers',ok:0,v:[8,25,180,28,5,20],x:[['Timeouts','4%','over']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:SLOWF,sub:{fs:'p99 180 ms',db:'7-day average',model:'× 2'}},
why:'The slow stage is Features (180 ms), not Model (30 ms). Check the latency of each stage before you change anything.'},
{t:'Raise the gateway timeout from 250 ms to 400 ms',ok:0,v:[8,25,180,30,5,20],x:[['Timeouts','0.5%','over']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:SLOWF,sub:{fs:'p99 180 ms',db:'7-day average',gw:'timeout 400'}},
why:'Fewer timeouts, but users still wait 268 ms. This hides the problem, and the peak can still get worse.'},
{t:'Roll back to the previous version (model and feature config together)',ok:2,v:[8,25,35,30,5,20],x:[['Timeouts','0%','good']],d:{on:['app','gw','svc','retr','fs','model'],fl:NORM,sub:{svc:'previous version'}},
why:'During an incident, stop the impact first. Rollback is the fastest, lowest-risk option, and it is known to work. It only works if model and feature config are versioned together.'},
{t:'Add an index or a read replica to the orders database',ok:1,v:[8,25,90,30,5,20],x:[['Timeouts','1%','over']],d:{on:['app','gw','svc','retr','model','db'],hot:['fs'],fl:SLOWF,sub:{fs:'p99 90 ms',db:'+ index'}},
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
report:[['Impact','The new feature queried the database at request time. At peak, Features p99 hit 180 ms, and about 4% of requests went over the 200 ms budget.'],['Stop','Rolled back the model and feature config; latency returned to about 123 ms.'],['Fix','An hourly batch job precomputes the feature; requests read the online store, and every feature has a timeout and a default.']],
say:"We rolled back first to stop the impact, then moved the aggregation into an hourly batch job that writes to the online store, and gave every feature its own timeout and default, so one slow feature can't break the latency budget again."}};

/* =====================================================================
   WORKED EXAMPLES AND REFERENCE
   ===================================================================== */
const EX=[
{t:'hotel search ranking',q:3,sub:['bookings','NDCG@10','graded','price ratio','LambdaMART','feature store','5% explore'],s:[
['Optimize for bookings, not clicks. About 1–2 thousand candidates per city, ranked within about 200 ms, for logged-in and anonymous users.',"I'd optimize for bookings, not clicks, and rank within about 200 milliseconds."],
['Online: booking conversion per search. Offline: NDCG@10 with bookings as labels. Guardrails: p99 latency, cancellation rate, variety of results.',"I'd measure booking conversion per search online, and NDCG@10 offline."],
['Impressions, clicks and bookings from search logs. Graded labels: booking 3, click 1, nothing 0. Position bias: use a small randomized slice, or use position as a feature. Split by time.',"Users click what is on top, so I'd correct for position bias with a small randomized slice."],
["Property: price, rating, number of reviews, distance to the center. User: past trips, device. Context: check-in date, nights, guests, season. Cross: price compared with the user's usual budget.","One strong cross feature is price relative to the user's usual budget."],
['Baseline: sort by rating and popularity. Main model: LambdaMART on gradient-boosted trees. Later: a two-tower model for retrieval and a neural ranker.','LambdaMART on gradient-boosted trees is a strong, explainable first model.'],
['Filter out properties with no free rooms, then rank online. Features come from an online feature store. Compute property vectors daily and cache popular searches. Retrain weekly; run in shadow first, then an A/B test.','Candidates are filtered by availability, then ranked online with features from a feature store.'],
['Run the A/B test for about two weeks, with conversion as the main metric. Watch price drift across seasons. Keep about 5% exploration traffic, so the model does not only learn what is already on top.',"I'd keep around five percent exploration traffic to avoid a feedback loop."]]},
{t:'real-time payment fraud',q:5,sub:['< 100 ms','PR-AUC','30–90 day lag','velocity','rules + GBDT','fallback','retrain'],s:[
['Decide before the payment is confirmed, within 100 ms. Fraud is rare (assume 0.1–1%). A missed fraud costs a chargeback; a wrong decline costs a lost order.',"A missed fraud costs a chargeback and a false decline costs a booking, so I'd set the threshold from those costs."],
['Offline: PR-AUC, and recall at a fixed precision. Online: chargeback rate, false decline rate, money lost. Guardrail: latency.',"With such imbalanced data, accuracy is meaningless, so I'd use PR-AUC."],
['Labels come from chargebacks, which arrive 30–90 days later (label delay). The data is very imbalanced, so downsample negatives and reweight. Split by time.',"Labels arrive weeks later, so I'd evaluate on an older time window."],
['Velocity features, such as attempts per card or per IP in the last hour, computed in a stream (Kafka, Flink). Also: device fingerprint, whether card country matches IP country, order amount, days until check-in.','Velocity features such as attempts per card in the last hour need a streaming pipeline.'],
['Baseline: rules. Main model: GBDT, with the threshold set from the costs. Later: graph features to find groups of fraud accounts.',"I'd start with rules plus a gradient-boosted tree, and pick the threshold from the cost matrix."],
['A real-time scoring service with a streaming feature pipeline. Three outcomes: approve, manual review, decline. If the model is down, fall back to rules.','If the model service is down, we fall back to rules so payments are never blocked.'],
['Fraudsters change their methods, so retrain often. Watch the score distribution. Keep a small holdout group the model does not touch, to measure its real effect. Manual review results feed back as labels.',"Fraudsters adapt, so I expect drift and would retrain often."]]},
{t:'drift monitoring platform',q:13,sub:['100s of models','time to detect','log + join','PSI · KS','seasonal','gated deploy','alert fatigue'],s:[
['The users are teams that own hundreds of models across the company. Goal: catch model decay early, retrain safely, and let teams set it up themselves.','The users are product teams with hundreds of models, so the platform must be self-service.'],
['Platform metrics: time to detect, false alert rate, share of models monitored, time from retraining to deployment.',"I'd track time to detect, false alert rate, and time from retraining to deployment."],
['Log every prediction with its request, features and model version. Join the labels when they arrive later.','Every prediction is logged with its features and model version, and joined with labels when they arrive.'],
['Input drift (PSI or KS per feature), prediction drift, data quality (nulls, schema changes), real performance once labels arrive, and features that differ between training and serving.',"I'd monitor input drift, prediction drift, data quality and training-serving skew."],
['Here the "model" is the detection logic: a threshold per feature, seasonal baselines (compare with the same week last year), and grouping related alerts.','The detection logic needs seasonal baselines; otherwise every holiday triggers an alert.'],
['Logs go to Kafka → Spark or Flink computes statistics → a metrics store → dashboards and alerts. Retraining runs on a schedule or on drift → a validation gate (the new model must not be worse) → model registry → shadow → canary → full traffic, with rollback at any time.','Retraining is gated: a new model only ships if it beats the current one offline and passes shadow and canary.'],
['Keep cutting false alerts, send each alert to the right owner, control compute cost, and review every incident.',"The biggest risk is alert fatigue, so I'd tune thresholds with the owning teams."]]},
{t:"RAG assistant for support staff",q:8,sub:["docs + rights", "retrieval · faithful", "eval set", "chunks + meta", "hybrid + rerank", "cite or refuse", "eval gate"],s:[
["Support staff ask questions that help-center articles and policies should answer (assume about 50k documents, updated daily). Answers must cite their sources and say \"I don't know\" when the documents don't cover it. Some documents are visible only to some teams.","First I'd ask who asks, what the documents are, and whether a wrong answer is worse than no answer."],
["Online: share of questions resolved without escalation, thumbs up or down, time per ticket. Offline, in two halves: retrieval (recall@k: is the right chunk in the top k?) and generation (faithfulness, correctness, correct refusals). Guardrails: p95 latency, cost per answer, no leaks across access rights.","I'd score retrieval and generation separately, so when an answer is wrong I know which half failed."],
["Build an eval set of a few hundred real questions from past tickets, each with the document that answers it and a reference answer. Include questions the documents cannot answer, and refresh the set as documents change.","I'd start with a few hundred real questions with known answers, including some that should get \"I don't know\"."],
["Here the \"features\" are what goes into the index and the prompt. Chunk by headings (assume a few hundred tokens, with overlap) and keep metadata: title, date, product, access rights. Embed every chunk and also keep a BM25 index.","Chunking by document structure, and keeping metadata such as access rights, often matters as much as the embedding model."],
["Baseline: BM25 top-k and an off-the-shelf LLM. Then hybrid retrieval (BM25 plus vectors, merged with reciprocal rank fusion), a cross-encoder reranker on the top candidates, and a prompt that asks for a citation per claim. Fine-tune the embedder or reranker only if the eval set shows retrieval is the weak half.","I'd start simple, add hybrid search and a reranker, and fine-tune only once the eval set shows where the errors are."],
["Question → rewrite follow-ups into a standalone query → filter by access rights → hybrid retrieval → rerank → LLM, streamed. Re-index documents when they change. Make sure each citation points to a retrieved chunk. If scores are low, refuse or hand over.","Access rights are applied at retrieval time, so the model never sees a document the user may not read."],
["Log the question, retrieved chunk ids, answer and feedback. Track refusals and low-score retrievals (topics the documents miss), faithfulness on a daily sample (LLM judge, spot-checked by people), latency and cost. Every change to prompt, model or index must pass the eval set first.","Every change to the prompt, model or index has to pass the eval set before it ships."]]},
{t:"evaluation framework for an agent",q:9,sub:["risky actions", "success · cost", "task suite", "full traces", "checks + judge", "CI gate", "live sample"],s:[
["Example product: a customer-support agent that reads order data and can issue refunds through tools. The team uses the framework before every change to prompt, model or tools. A wrong refund is far worse than handing over to a person.","I'd start by asking which actions are risky, because the evaluation should weigh those mistakes most."],
["Task success rate: is the end state right? Also cost, latency and steps per task, tool-call errors, and policy violations such as a refund above the limit. Outputs vary between runs, so run each task several times: report how often it succeeds in all k runs, not just in one, with a confidence interval.","Agent runs vary, so I'd run each task several times and report how often it succeeds every time, not just once."],
["A task suite (assume 100–300 tasks) from real conversations, edge cases and attacks, such as pushing for a refund above the limit. Each task has a start state (a fake orders database), a simulated customer (an LLM playing a role) and an automatic end-state check. Keep a hidden set; add every production failure as a task.","Each task comes with a sandbox state and an automatic check, and every production failure becomes a new task."],
["Here the \"features\" are what you record. Log the full trace: every message, every tool call with its arguments and result, tokens and time. Then you can score steps, not only the final answer, and see where a run went wrong: wrong tool, bad argument, a loop.","I'd log full traces, so a failed task can be traced to the step where it went wrong."],
["Here the \"model\" is the grader. Prefer checks in code: compare the end state of the database, validate tool arguments, apply policy rules. Use an LLM judge only for what code cannot check, such as tone. First check the judge agrees with a few hundred human labels, and watch its biases: position, length, its own outputs.","Code checks first; an LLM judge only for what code can't check, and only after it agrees with human labels."],
["Run tasks in parallel in sandboxes with fake tools, in CI. Compare old and new versions on the same tasks. A change ships only if success drops by no more than the noise, and cost and latency stay within budget. Risky changes go to shadow or to a small share of traffic first.","The suite runs in CI as a gate: a prompt or model change can't ship if success drops by more than the noise."],
["Online: sample live conversations for review by an LLM judge and by people, and track escalation rate, complaints and cost per conversation. Compare online and offline success: a growing gap means the task suite no longer matches real traffic.","If online results move away from the offline suite, the suite is out of date and needs new tasks."]]}];
const DRILLS=[
['Stable softmax and cross-entropy (logsumexp)',17,2,'Softmax · Cross-Entropy Loss'],
['Linear layer, Kaiming init, GELU MLP',22,1,'Linear Layer · Kaiming Init · GELU · SwiGLU MLP'],
['Embedding lookup',23,1,'Embedding'],
['LayerNorm, RMSNorm, BatchNorm',21,4,'LayerNorm · RMSNorm · BatchNorm'],
['Scaled dot-product, causal and multi-head attention',23,3,'Scaled Dot-Product · Causal Self-Attention · Multi-Head Attention'],
['RoPE',23,4,'RoPE'],
['One decode step with a KV cache',23,5,'KV Cache Attention'],
['Pre-norm Transformer block',22,5,'GPT-2 Block'],
['Convolution via unfold',22,3,'Conv2d'],
['AdamW step, warmup + cosine schedule',21,2,'Adam Optimizer · Cosine LR Scheduler'],
['Gradient clipping and accumulation',21,5,'Gradient Clipping · Gradient Accumulation'],
['LoRA linear layer',25,3,'LoRA'],
['DPO loss from log-probs',25,4,'DPO Loss'],
['Temperature, top-k, top-p; beam search',24,2,'Top-k / Top-p Sampling · Beam Search'],
['Speculative decoding accept / reject',24,5,'Speculative Decoding']];
const QS=[  /* number, group, question, the page to compare with */
[1,'Warm-up','Walk through the steps of building an ML pipeline','#/o/3'],
[2,'Warm-up','Forecast demand for a product or restaurant over the next 7 days','#/o/15'],
[3,'Full design','Search ranking for a delivery or e-commerce app','#/x/0'],
[4,'Full design','Personalized home-page recommendations','#/o/13'],
[5,'Full design','Transaction fraud detection','#/x/1'],
[6,'Full design','Dynamic pricing suggestions','#/o/15'],
[7,'Full design','Summarize reviews with an LLM, and design the evaluation','#/o/11'],
[8,'Full design','A RAG question-answering assistant for support or internal staff','#/x/3'],
[9,'Full design','Design an evaluation framework for an agent product','#/x/4'],
[10,'Full design','Design a search system that AI agents call as a tool','#/o/8'],
[11,'Follow-up','Cut the cost and latency of an LLM service (serving, caching, model routing)','#/o/12'],
[12,'Follow-up','Offline NDCG improved, but online A/B conversion did not move. How do you find out why?','#/c/5/6'],
[13,'Follow-up','A model gets worse a week after launch, and there are no labels yet','#/x/2'],
[14,'Follow-up','Move from batch inference to real-time inference: what has to change?','#/c/6/1']];

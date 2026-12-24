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
   REFERENCE
   ===================================================================== */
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
[5,'Full design','Ad click prediction for an auction','#/x/6'],
[6,'Full design','Transaction fraud detection','#/x/1'],
[7,'Full design','Detect harmful posts on a social platform','#/x/7'],
[8,'Full design','Delivery time prediction for a food app','#/x/8'],
[9,'Full design','Price suggestions for the hosts of holiday homes','#/x/9'],
[10,'Full design','A RAG question-answering assistant for support or internal staff','#/x/3'],
[11,'Full design','Summarize reviews with an LLM, and design the evaluation','#/x/10'],
[12,'Full design','A support agent that can look up orders and make refunds','#/x/12'],
[13,'Full design','Design an evaluation framework for an agent product','#/x/4'],
[14,'Full design','Design a search system that AI agents call as a tool','#/x/11'],
[15,'Full design','A platform that watches hundreds of models for drift','#/x/2'],
[16,'Follow-up','Cut the cost and latency of an LLM service (serving, caching, model routing)','#/c/12/4'],
[17,'Follow-up','A model gets worse a week after launch, and there are no labels yet','#/c/7/6'],
[18,'Follow-up','Move from batch inference to real-time inference: what has to change?','#/c/6/1']];

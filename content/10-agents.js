const C10={
 cut:(p,m)=>p.filter((q,i)=>q[1]<=m||(p[i-1]||q)[1]<=m||(p[i+1]||q)[1]<=m).map(q=>[q[0],Math.min(q[1],m)]), // drop the part of a line above the plot top
 ok:(n,p,r,L)=>{if(n>L)return 0;let t=p**n,s=t;for(let j=1;j<=L-n;j++){t*=(n-1+j)/j*(1-p)*r;s+=t}return 100*s}, // n good steps, j noticed-and-redone failures, n+j ≤ L
 run:(n,a,m)=>{let s=0;for(let i=0;i<n;i++){const x=3000+a*i;s+=m===0?x*3e-6:m===1?(i?(x-a)*.3e-6+a*3.75e-6:x*3.75e-6):(i?3000*.3e-6:3000*3.75e-6)+a*Math.min(i,3)*3e-6}return s}, // $: 0 no cache, 1 full + prefix cache, 2 last 3 steps
 rt:{},retry:(f,o)=>{const key=f+'|'+o;if(C10.rt[key])return C10.rt[key];const r=rnd(11),N=2000,S=[0,0,0,0,0,0],T=[[],[],[],[],[],[]],A=[0,0,0,0,0,0];
  for(let c=0;c<N;c++){const down=o&&r()<f?-30*Math.log(1-r()):0,u=[...Array(6)].map(()=>r()),jit=[...Array(5)].map(()=>r());
   for(let k=0;k<=5;k++){let t=0,done=0,i=0;for(;i<=k;i++){const fail=o?t<down:u[i]<f;if(!fail){t+=.5;done=1;i++;break}t+=2;if(i<k)t+=jit[i]*2**i}
    if(done)S[k]++;T[k].push(t);A[k]+=i}}
  return C10.rt[key]={s:S.map(x=>100*x/N),p99:T.map(a=>qtl(a,.99)),calls:A.map(x=>x/N)}},
 cost:n=>(3000*n+1000*n*(n-1)/2)*3e-6,
 len:(()=>{const r=rnd(3),h={};for(let i=0;i<2000;i++){const l=Math.max(1,Math.ceil(8*Math.exp(.4*gauss(r))));h[l]=(h[l]||0)+1}return Object.entries(h).map(([l,n])=>[+l,n/2000])})(), // legit run lengths (median ~8 steps): [steps, share]
 legit:N=>{let s=0,cut=0;for(const[l,w]of C10.len){s+=w*C10.cost(Math.min(l,N));if(l>N)cut+=w}return{c:s,cut:100*cut}}};
LES[10]={t:'Agents and the harness around them',
cs:[
{t:'The agent loop',
one:`An LLM on its own only writes text. An agent lets it act: at each step the LLM ${K(1)} either answers or asks for a tool. Your loop ${K(3)} runs the tool ${K(2)}, appends the result to the messages ${K(4)}, and asks again until there is an answer or the step limit is hit.`,
fig:{c:3,r:2,g:[['Harness · your code',1,0,2,1]],n:[['user',0,0,'User','gives a task','on','user'],['loop',1,0,'Agent loop','step ≤ max_steps','on','svc',3],['llm',2,0,'LLM','tool call or answer','on','model',1],['tool',2,1,'Tool','weather()','on','fn',2],['obs',1,1,'Observation','appended to messages','on','data',4]],
 e:[['user','loop','both',0,'task · answer'],['loop','llm','both',0,'messages'],['loop','tool','go',0,'run the call'],['tool','obs','go',0,'result'],['obs','loop','back']]},
num:{h:'0.95¹⁰ ≈ 0.60: ten steps at 95% each all succeed only 60% of the time',calc:1},
plot:{alt:'Chance that a task of n steps finishes, if each step succeeds independently with probability p. Grey dashed: errors never recovered, pⁿ. Colour: a share of failed steps is noticed (e.g. from a clear tool error) and redone, which costs a step; the run must finish within max_steps (across runs see pass^k, chapter 11)',
 in:[{k:'p',l:'Each step OK',opts:[[.9,'90%'],[.95,'95%'],[.98,'98%'],[.99,'99%']],v:1},{k:'r',l:'Failures noticed and redone',min:0,max:90,step:10,v:50,u:'%'},{k:'L',l:'max_steps',min:5,max:60,step:1,v:20}],
 x:{min:1,max:40,l:'steps the task needs (n)',t:[1,10,20,30,40]},y:{min:0,max:100,l:'% of tasks done',t:[0,50,100]},
 d:v=>{const X=rng(1,40,40);return[{k:'line',p:X.map(n=>[n,100*v.p**n]),c:'mut',dash:1,l:'no recovery'},{k:'line',p:X.map(n=>[n,C10.ok(n,v.p,v.r/100,v.L)]),c:3,l:'with recovery'},...(v.L<=40?[{k:'vx',x:v.L,c:'hot',l:'max_steps'}]:[])]},
 out:v=>{const a=C10.ok(10,v.p,v.r/100,v.L);let h=0;for(let n=1;n<=60;n++)if(C10.ok(n,v.p,v.r/100,v.L)>=50)h=n;return`10-step task: <b>${nf(100*v.p**10)}%</b> with no recovery → <b>${nf(a)}%</b> with ${v.r}% of failures redone · tasks up to <b>${h}</b> steps finish at least half the time`}},
fx:`Errors compound over steps. If each step works 95% of the time and nothing is ever recovered, a ten-step task finishes only 60% of the time, because one bad step derails the rest. That pⁿ is the worst case, though. Keep runs short, return tool errors clear enough for the LLM to recover from, and set a hard step limit. In the plot, raise the share of failures redone and watch longer tasks finish.`,
code:{src:`import json
1|def fake_llm(msgs):   # LLM: scripted, no real model
1|    res = [m for m in msgs if m["role"] == "tool"]
1|    if not res:            # step 1: call a tool
1|        return {"id": "c1", "name": "weather",
1|                "arguments": '{"city": "Delft"}'}
1|    return {"answer": res[-1]["content"]}
2|# tool: a real function the loop calls
2|TOOLS = {"weather": lambda city: "12°C and rain"}
def run(task, max_steps=5):
    msgs = [{"role": "user", "content": task}]
3|    for step in range(1, max_steps + 1):  # agent loop
3|        out = fake_llm(msgs)                 # plan
3|        if "answer" in out:
3|            return out["answer"], step
3|        msgs += [{"role": "assistant", "call": out}]
2|        args = json.loads(out["arguments"])  # tool
2|        res = TOOLS[out["name"]](**args)      # act
4|        # observation: appended to messages
4|        msgs += [{"role": "tool", "id": out["id"],
4|                  "content": res}]
3|    return "stopped: step limit", max_steps  # loop
print(run("Weather in Delft?"))
# ('12°C and rain', 2)`}},

{t:'Tools: schemas and dispatch',
one:`The LLM cannot run code; it only writes text. To use a tool, it names one and writes the arguments as JSON, following a schema ${K(1)} that you send in every prompt. Your dispatcher ${K(3)} checks the call against that schema and only then runs the real function ${K(2)}.`,
fig:{c:3,r:2,n:[['sch',0,1,'Tool schemas','name, args, types','on','data',1],['llm',0,0,'LLM','writes a JSON call','on','model'],['disp',1,0,'Dispatcher','validate, then run','on','svc',3],['fn',2,0,'search_hotels','a real function','on','fn',2],['res',1,1,'Result or error','as text','on','data']],
 e:[['sch','llm','go',0,'in every prompt'],['llm','disp','go',0,'JSON call'],['disp','fn','both'],['disp','res','go'],['res','llm','back']]},
num:{h:'20 tools × ~150 tokens of schema = 3,000 tokens sent on every step',il:1},
fx:`The LLM will sometimes write broken JSON, call a tool that does not exist, or pass a number where a string belongs. If the dispatcher crashes on that, the whole run dies, and a vague error only makes the LLM guess. So validate every call and return the error as plain text the LLM can act on, such as “city must be string”. A bad call then costs one step instead of the run.`,
code:{src:`import json
1|PROPS = {"city": {"type": "string"}}  # tool schema
1|PARAMS = {"type": "object", "properties": PROPS,
1|          "required": ["city"]}
2|def search_hotels(city):  # a real function
2|    return {"Delft": [["A", 95]]}.get(city, [])
TOOLS = {"search_hotels": search_hotels}
PY = {"string": str, "integer": int}
3|def call(name, text):  # dispatcher; args from the LLM
3|    if name not in TOOLS: return "error: unknown tool"
3|    try: args = json.loads(text)
3|    except ValueError: return "error: bad JSON"
3|    for k in PARAMS["required"]:
3|        if k not in args: return f"error: missing {k}"
3|    for k, v in args.items():
3|        t = PROPS.get(k, {}).get("type")
3|        if t is None or not isinstance(v, PY[t]):
3|            return f"error: {k} must be {t}"
3|    return json.dumps(TOOLS[name](**args))
s = "search_hotels"
print(call(s, '{"city": "Delft"}'))  # [["A", 95]]
print(call(s, '{"city": Delft}'))    # error: bad JSON
print(call(s, '{"city": 7}'))
# error: city must be string`}},

{t:'Context: what the LLM sees each step',
one:`The LLM keeps no memory between calls, so each step re-sends the system prompt, the tools, saved memory ${K(1)} and every past step. The input tokens of a run ${K(3)} therefore grow with the square of the steps, unless you trim old steps ${K(2)} before each call.`,
fig:{c:3,r:3,n:[['sys',0,0,'System + tools','fixed, ~3k tokens','on','data',1],['mem',0,1,'Memory','facts the agent saved','on','db',1],['hist',0,2,'History','every past step','on','data'],['asm',1,1,'Assemble + trim','keep last 3 steps','on','fn',2],['llm',2,1,'LLM call','pays per token','on','model',3]],
 e:[['sys','asm','go'],['mem','asm','go'],['hist','asm','go',0,'trimmed'],['asm','llm','go',0,'context']]},
num:{h:'20 steps, +800 tokens each: 20 × 3k + 800 × (0+1+…+19) = 212k input tokens',il:1},
plot:{alt:'Input cost of one run against its steps, 3k-token fixed prompt. Grey dashed: full history, no cache. Full history + prefix cache: all but the newest step is a cache read. Last 3 steps: only the fixed prompt stays cached. Illustrative prices: $3 per million input tokens; cache reads 10%, cache writes 125% of that',
 in:[{k:'n',l:'Steps in the run',min:1,max:60,step:1,v:20},{k:'a',l:'Tokens per step',opts:[[300,'300'],[800,'800'],[1500,'1,500']],v:1}],
 x:{min:1,max:60,l:'steps in one run',t:[1,10,20,30,40,50,60]},y:{min:0,max:1,l:'$ per run',t:[0,.5,1],f:v=>'$'+v.toFixed(1)},
 d:v=>{const X=rng(1,60,60),P=m=>C10.cut(X.map(n=>[n,C10.run(n,v.a,m)]),1);return[{k:'line',p:P(0),c:'mut',dash:1,l:'no cache'},{k:'line',p:P(1),c:3,l:'full + cache'},{k:'line',p:P(2),c:2,l:'last 3 steps'},
  {k:'vx',x:v.n,c:'mut'},{k:'dot',x:v.n,y:Math.min(1.05,C10.run(v.n,v.a,1)),c:3},{k:'dot',x:v.n,y:Math.min(1.05,C10.run(v.n,v.a,2)),c:2}]},
 out:v=>{const c=m=>C10.run(v.n,v.a,m);let x=0;for(let n=6;n<=60;n++)if(!x&&C10.run(n,v.a,2)<C10.run(n,v.a,1))x=n;return`${v.n} step${v.n>1?'s':''}: no cache <b>$${nf(c(0),2)}</b> · full history + cache <b>$${nf(c(1),2)}</b> · last 3 steps <b>$${nf(c(2),2)}</b> · in long runs, trimming wins ${x?'from step '+x:'only past 60 steps'}`}},
fx:`Long runs fill the context window, the cost grows with the square of the steps, and the original task gets buried under old tool output. A prefix cache helps, but only while the start of the prompt stays the same. That is why you keep the prefix stable and trim only old tool output. In the plot, add steps and find where trimming starts to beat full history with a cache.`,
code:{src:`1|# system + tools and memory: sent on every call
1|SYSTEM = "Book hotels. " * 1500         # 3k words
1|memory = ["user budget: 150 EUR"]      # kept facts

def n_tok(msgs):      # crude: 1 word = 1 token
    return sum(len(m.split()) for m in msgs)

2|# assemble + trim: keep only the last 3 steps
2|def context(history, keep=3):  # drop oldest steps
2|    old = len(history) - keep
2|    note = [f"[{old} trimmed]"] * (old > 0)
2|    return [SYSTEM] + memory + note + history[-keep:]

obs = "hotel " * 800          # one tool result
history, full, trimmed = [], 0, 0
for step in range(20):
3|    # LLM call: pays for every input token
3|    full += n_tok([SYSTEM] + memory + history)
3|    trimmed += n_tok(context(history))
    history.append(obs)

print(full, trimmed)   # 212080 103312`}},

{t:'Agent guardrails, retries and approval',
one:`An agent can pick the wrong tool, be tricked by text it reads, or hit a flaky service. A prompt cannot reliably prevent any of that, so the checks live in your code: an allow-list of tools ${K(1)}, human approval for risky actions ${K(2)}, and retries with backoff ${K(3)}.`,
fig:{c:3,r:2,n:[['llm',0,0,'LLM','proposes a call','on','model'],['chk',1,0,'Permission check','allow-list','on','svc',1],['hum',2,0,'Human approval','book, pay, delete','on','user',2],['tool',2,1,'Tool + retries','backoff on timeout','on','fn',3],['no',0,1,'Refused','error to the LLM','hot','data']],
 e:[['llm','chk','go'],['chk','hum','go',0,'risky'],['hum','tool','go',0,'approved'],['chk','tool','go',0,'safe'],['chk','no','cut',0,'not allowed']]},
num:{h:'Tool fails 30% of the time, 2 retries: 1 − 0.3³ = 97.3% success',calc:1},
plot:{alt:'2,000 simulated tool calls: a good try takes 0.5 s, a failed one times out after 2 s, then backoff waits up to 1, 2, 4 … s (full jitter). Independent: each try fails at the given rate. Outages: the tool is down that share of the time, for 30 s on average, and every try fails while it is down. Bars: success; line: p99 time to an answer or a final error',
 in:[{k:'f',l:'Failure rate',opts:[[.1,'10%'],[.3,'30%'],[.5,'50%']],v:1},{k:'o',l:'Failures',opts:[[0,'independent'],[1,'in outages']],v:0},{k:'r',l:'Retries',min:0,max:5,step:1,v:2}],
 x:{min:-.5,max:5.5,l:'retries allowed',t:[0,1,2,3,4,5]},y:{min:0,max:100,l:'% success',t:[0,50,100]},y2:{min:0,max:60,l:'p99 s',t:[0,30,60]},
 d:v=>{const R=C10.retry(v.f,v.o),X=rng(0,5,6),B=X.map(k=>({k:'bar',x:k,w:.6,y:R.s[k],c:k===v.r?3:'mut',l:k===v.r?nf(R.s[k],1)+'%':''}));
  if(v.o)B.push({k:'line',p:X.map(k=>[k,C10.retry(v.f,0).s[k]]),c:'mut',dash:1,l:'if independent'});return B.concat({k:'line',p:X.map(k=>[k,R.p99[k]]),c:'ac',ax:2,l:'p99 wait'})},
 out:v=>{const R=C10.retry(v.f,v.o),I=C10.retry(v.f,0);return`${v.r} retries: success <b>${nf(R.s[v.r],1)}%</b>, p99 wait <b>${nf(R.p99[v.r],1)} s</b>, tries per call ${nf(R.calls[v.r],2)}`+(v.o?` · independent failures would give ${nf(I.s[v.r],1)}%`:'')}},
fx:`The classic failure is prompt injection. A web page that a tool read says “delete everything”, and the LLM obeys, because to the model it is just more text. So treat tool output as data, never as instructions, and enforce permissions and approval in code, where the model cannot talk its way past them. In the plot, switch the failures to outages and see how little the extra retries help.`,
code:{src:`import random, time
fails = iter([1, 1, 0])           # fails twice
def search(q):
    if next(fails): raise TimeoutError("timeout")
    return "Hotel A 95 EUR"
TOOLS = {"search": search, "book": lambda **kw: "ok"}
1|# permission check: an allow-list of tools
1|ALLOWED, RISKY = {"search", "book"}, {"book"}
2|# human approval before risky calls (here: no)
2|def ask_human(name, args): return False
def guard(name, args, retries=3):
1|    if name not in ALLOWED: return "error: forbidden"
2|    if name in RISKY and not ask_human(name, args):
2|        return "denied by human"
3|    n = 1 if name in RISKY else retries + 1  # retries
3|    for i in range(n):          # never retry writes
3|        try: return TOOLS[name](**args)
3|        except TimeoutError:             # transient
3|            if i < n - 1:      # backoff + jitter
3|                time.sleep(random.random() * 2**i / 9)
3|    return "error: still failing"
print(guard("search", {"q": "Ede"}))  # Hotel A 95 EUR
print(guard("book", {"name": "A"}))  # denied by human
print(guard("rm", {}))              # error: forbidden`}},

{t:'Multi-agent: when it helps',
one:'Some tasks split into independent parts, for example one per source. Subagents can then work on the parts in parallel, each in its own context, and send short summaries back to a lead agent that merges them. The price is many more tokens.',
fig:{c:4,r:3,g:[['Parallel · own context each',2,0,3,2]],n:[['user',0,1,'User','one question','on','user'],['lead',1,1,'Lead agent','splits, then merges','on','svc'],['s1',2,0,'Subagent 1','source A','on','svc'],['s2',2,1,'Subagent 2','source B','on','svc'],['s3',2,2,'Subagent 3','source C','on','svc'],['t1',3,0,'Search tool','many calls','','fn'],['t2',3,1,'Search tool','many calls','','fn'],['t3',3,2,'Search tool','many calls','','fn']],
 e:[['user','lead','both'],['lead','s1','both',0,'summary'],['lead','s2','both'],['lead','s3','both'],['s1','t1','both'],['s2','t2','both'],['s3','t3','both']]},
num:{h:'Agents use ~4× more tokens than chats; multi-agent systems ~15× (one report)',src:['Anthropic: multi-agent research system','https://www.anthropic.com/engineering/built-multi-agent-research-system']},
plot:{alt:'Speed-up against the number of subagents when a share of the work must run in order: 1 / (s + (1 − s) / n), Amdahl’s law, with no time for splitting or merging. The token line is 15 / 4 = 3.75, from the report above',
 in:[{k:'n',l:'Subagents',min:1,max:10,step:1,v:4},{k:'s',l:'Work that must run in order',min:0,max:80,step:5,v:20,u:'%'}],
 x:{min:1,max:10,l:'subagents',t:[1,2,4,6,8,10]},y:{min:0,max:10,l:'× one agent',t:[0,5,10]},
 d:v=>{const f=n=>1/(v.s/100+(1-v.s/100)/n),X=rng(1,10,46);return[{k:'line',p:X.map(n=>[n,n]),c:'mut',dash:1,l:'all parallel'},{k:'line',p:X.map(n=>[n,f(n)]),c:'ac'},{k:'hy',y:3.75,c:'hot',l:'tokens'},{k:'dot',x:v.n,y:f(v.n),c:'ac'}]},
 out:v=>{const s=v.s/100;return v.n===1?'One agent: no speed-up and no extra tokens':`${v.n} subagents: at most <b>${nf(1/(s+(1-s)/v.n),1)}×</b> faster for <b>3.75×</b> the tokens${s?` · limit ${nf(1/s,1)}×`:''}`}},
fx:`Multi-agent goes wrong when the parts depend on each other. Each subagent sees only its own context, so it misses what the others know, and the pieces do not fit together. The speed-up shrinks too: in the plot, raise the work that must run in order and extra agents soon stop helping, while the token bill stays. So start with one agent, and split only when the parts are truly independent.`,
},

{t:'Case: an agent stuck in a loop',k:1,
one:`A search tool returns “no results”, and the LLM ${K(1)} keeps sending the same call until it hits the step limit. Every step re-sends a longer context, so one stuck run costs many normal ones. You need a budget ${K(2)} and a loop detector ${K(3)} to stop it.`,
fig:{c:3,r:2,n:[['llm',0,0,'LLM','same call again','hot','model',1],['tool',2,0,'search()','“no results”','on','fn'],['det',1,1,'Loop detector','same call ×3 → stop','on','svc',3],['bud',0,1,'Budget','$ per run','on','metric',2]],
 e:[['llm','tool','slow',-30,'search(q)'],['tool','llm','back',30,'no results'],['llm','det','go',0,'each call'],['llm','bud','go',0,'tokens, $']]},
num:{h:'Normal run 8 steps; a stuck run hits a 50-step limit: ~26× the tokens',il:1},
plot:{alt:'Average cost per run against the step limit when some runs get stuck. Legit runs take a median of 8 steps (log-normal, 2,000 simulated); 3k prompt + 1k tokens per step, $3 per million input tokens. Right axis: legit runs the limit cuts off. The detector stops a stuck run at step 4; illustrative',
 in:[{k:'N',l:'Step limit',min:10,max:100,step:5,v:50},{k:'q',l:'Runs that get stuck',opts:[[.01,'1%'],[.05,'5%'],[.1,'10%']],v:1}],
 x:{min:10,max:100,l:'step limit',t:[10,25,50,75,100]},y:{min:0,max:2,l:'$ per run',t:[0,1,2],f:v=>'$'+v.toFixed(1)},y2:{min:0,max:40,l:'% cut',t:[0,20,40]},
 d:v=>{const X=rng(10,100,46),avg=(N,d)=>(1-v.q)*C10.legit(N).c+v.q*C10.cost(d?4:N);return[{k:'line',p:X.map(N=>[N,avg(N,0)]),c:2,l:'no detector'},{k:'line',p:X.map(N=>[N,avg(N,1)]),c:3,l:'detector'},
  {k:'line',p:X.map(N=>[N,C10.legit(N).cut]),c:'hot',ax:2,dash:1,w:1.6},{k:'txt',x:12,y:34,ax:2,l:'legit runs cut',c:'hot',a:'start'},{k:'vx',x:v.N,c:'mut'},{k:'dot',x:v.N,y:avg(v.N,0),c:2},{k:'dot',x:v.N,y:avg(v.N,1),c:3}]},
 out:v=>{const L=C10.legit(v.N),s=v.q*C10.cost(v.N),a=(1-v.q)*L.c+s;return`Limit ${v.N}: no detector <b>$${nf(a,3)}</b> per run (${nf(100*s/a)}% from stuck runs) · detector <b>$${nf((1-v.q)*L.c+v.q*C10.cost(4),3)}</b> · legit runs cut <b>${nf(L.cut,1)}%</b>`}},
fx:`What you see first is the cost per run jumping. The traces explain it: one call repeated again and again, because “no results” gives the LLM nothing to change. To stop it, add a loop detector ${K(3)} that ends the run when the same call comes 3 times, with a hard dollar budget ${K(2)} as the backstop. Then fix the cause: make the tool say why it failed, and add the trace to the golden set (chapter 11). In the plot, turn on the detector and see that you no longer need a low step limit that cuts legitimate runs.`,
say:"When an agent burns budget, the trace usually shows one call repeated because the tool gives no useful feedback. I add a loop detector and a hard cost cap, then fix the tool's error message.",
code:{src:`1|def stuck(msgs):  # LLM bug: ignores the results
1|    return {"name": "search", "args": "Delft hotel"}

def search(q): return "no results"
PROMPT, STEP, PRICE = 3000, 1000, 3e-6   # tokens, $
def run(llm, max_steps=50, budget=0.5, max_same=3):
    msgs, seen, cost = [], {}, 0.0
    for step in range(1, max_steps + 1):
2|        # budget: stop once $ per run is spent
2|        cost += (PROMPT + STEP * len(msgs)) * PRICE
2|        if cost > budget:
2|            return f"budget, step {step}"
        out = llm(msgs)
3|        # loop detector: same call 3 times, then stop
3|        key = (out["name"], out["args"])
3|        seen[key] = seen.get(key, 0) + 1
3|        if seen[key] > max_same:
3|            return f"repeat, step {step}"
        msgs.append(search(out["args"]))
    return f"step limit, \${cost:.3f}"

print(run(stuck, 50, 99, 99))   # step limit, $4.125
print(run(stuck, max_same=99))  # budget, step 16
print(run(stuck))               # repeat, step 4`}}
]};
TERMS_X.push(
 ['harness','The code around the LLM: tool schemas, context assembly, memory, limits, retries and permission checks.'],
 ['tool calls?','A structured request written by the LLM, e.g. a tool name and JSON arguments, that your code executes.'],
 ['JSON Schema','A JSON description of allowed fields and their types; it tells the LLM a tool\'s arguments and lets code validate them.'],
 ['dispatcher','Code that maps a tool call\'s name to the real function, validates the arguments, and runs it.'],
 ['backoff','Waiting longer before each retry, e.g. 1, 2, 4 s, so a struggling service can recover.'],
 ['jitter','A random part added to each retry wait, so many clients do not retry at the same moment.'],
 ['idempotent','Safe to run twice: a repeat has the same effect as one run, e.g. a search, but not a booking.'],
 ['agent guardrails?|safety checks?','Checks in the harness code on an agent\'s inputs, outputs and actions: allow-lists, approvals, limits.'],
 ['prompt injection','Text inside data, e.g. a web page a tool read, that tries to make the LLM follow new instructions.'],
 ['subagents?','An agent started by a lead agent for one sub-task, with its own context; it returns a short summary.'],
 ['traces?','The recorded sequence of LLM calls, tool calls and results of one agent run.']);

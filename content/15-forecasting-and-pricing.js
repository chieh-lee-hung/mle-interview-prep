/* C13N: newsvendor, demand Normal(100, sg), unit short costs cs, unit left over €1 */
const C15N=(cs,sg)=>{const q=cs/(cs+1);let a=-5,b=5;for(let i=0;i<50;i++){const m=(a+b)/2;Phi(m)<q?a=m:b=m}
 return{q,s:100+sg*a,L:f=>{const z=(f-100)/sg;return sg*(cs+1)*(npdf(z,0,1)+z*(Phi(z)-q))}}};
LES[15]={t:'Forecasting and pricing',
cs:[
{t:'Forecasting: baselines and backtests',
one:`A forecast is only useful if it beats a simple rule, such as the last value or the seasonal naive ${K(1)}, the same weekday last week. Once you have that baseline, try boosted trees ${K(4)} on lag features ${K(2)}. Score both the way production will use them, with a backtest ${K(3)} at the real horizon.`,
fig:{c:3,r:2,n:[['h',0,.5,'Daily sales','2 years','on','data'],['nv',1,0,'Seasonal naive','same weekday, last wk','on','fn',1],['ft',1,1,'Lag features','lags, weekday, holiday','on','fn',2],['gb',2,1,'Boosted trees','GBDT on the features','on','model',4],['bt',2,0,'Backtest','MAE per origin','on','metric',3]],
 e:[['h','nv','off'],['h','ft','off'],['ft','gb','off'],['nv','bt','off'],['gb','bt','off']]},
num:{h:`Forecast horizon 14 days, simulated: backtest MAE ${K(1)} naive 2.83 vs ${K(4)} boosted 2.33`,il:1},
plot:{alt:'Simulated daily sales with a weekly pattern, a drifting level and noise (the code on the right). One forecast origin; forecasts and backtest MAE computed by that code for each horizon',in:[{k:'h',l:'Horizon',opts:[[7,'7 days'],[14,'14 days'],[21,'21 days'],[28,'28 days']],v:1}],
 x:{min:-28,max:28,l:'day (0 = forecast origin)',t:[-28,-14,-7,0,7,14,21,28]},y:{min:38,max:60,l:'sales',t:[40,45,50,55,60]},
 d:v=>{const Y=[45.2,44.3,44.2,47.8,50.4,54.3,48.6,41.1,43.6,40.8,43,48.7,55.5,51.2,41.6,45.2,45,47.5,51.2,53.8,44.6,44.2,46.8,43.8,49.6,49.7,52.9,48.1,43.6,42.6,44,48.1,53,52.1,49.1,43.3,44.5,46.6,46.7,49.1,51.5,44.7,42.6,43.4,44,46,50.7,48.3,49.2,41.4,47,45.3,47.5,49,53.9,44],
  N=[44.2,46.8,43.8,49.6,49.7,52.9,48.1],G={7:[43.5,45.2,44.5,47.7,49.9,54.2,48.7],14:[43.6,45.7,45.2,46.2,50.2,54.2,47.7,44.6,45.4,45.7,46.3,50.1,54.1,47.6],21:[42.5,45.2,45.5,44.1,48.5,54.7,48,44.5,45,46.2,46.4,50.1,53.4,48.7,45.3,44.1,45.9,47.6,51.3,54.6,46.8],28:[44.2,46.1,46.3,45.7,50.2,54.2,47.6,45.4,45.9,45.8,46.5,49.9,53.5,48.7,45.8,45.1,44.9,46.5,50.5,56.8,48.7,43.6,44.6,45.5,47.3,50.1,55.2,48.7]}[v.h],
  d=[...Array(v.h).keys()];return[{k:'line',p:Y.slice(0,28).map((y,i)=>[i-28,y]),c:'mut'},{k:'line',p:d.map(j=>[j,Y[28+j]]),c:'mut',dash:1,l:'actual'},
  {k:'line',p:d.map(j=>[j,N[j%7]]),c:1,l:'naive'},{k:'line',p:d.map(j=>[j,G[j]]),c:4,l:'boosted'},{k:'vx',x:0,l:'forecast origin',c:3}]},
 out:v=>{const M={7:[2.68,2.24],14:[2.83,2.33],21:[2.82,2.49],28:[2.85,2.62]}[v.h];return`Backtest MAE at ${v.h} days: naive <b>${nf(M[0],2)}</b> · boosted <b>${nf(M[1],2)}</b> · gain ${ok(nf(100*(1-M[1]/M[0]))+'%',M[1]<M[0])}`}},
fx:`The usual bug is leakage through the lags. When you forecast a day h days ahead, any lag shorter than h is not known yet at the forecast origin, but nothing in the code stops you from using it. So use only lags of at least the horizon H, as the code does, or train one model per day ahead, and always split by time (ch. 4, 16). In the plot, lengthen the horizon past 14 days and watch the gain over naive shrink.`,
code:{src:`import numpy as np, pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
rng = np.random.default_rng(0)
t = np.arange(730)                   # 2 years, daily
week = np.array([0, 1, 1, 2, 6, 10, 4])  # Mon..Sun
level = 50 + np.cumsum(rng.normal(0, .5, 730))
y = level + week[t % 7] + rng.normal(0, 2, 730)
H = 14                         # forecast horizon
2|X = pd.DataFrame({f'lag{k}': np.roll(y, k)  # lags ≥ H
2|                  for k in range(H, H + 28)})  # >= H
2|X['dow'] = t % 7                        # calendar
res = {'naive': [], 'gbm': []}
3|for o in range(450, 730 - H, 14):   # backtest origins
3|    te = np.arange(o, o + H)        # next H days
1|    gap = (np.arange(H) // 7 + 1) * 7  # same weekday
1|    naive = y[te - gap]             # seasonal naive
4|    # boosted trees: GBDT on the lag features
4|    m = GradientBoostingRegressor(random_state=0)
4|    m.fit(X[H + 28:o], y[H + 28:o])  # past only
4|    gbm = m.predict(X.iloc[te])
    for k, f in [('naive', naive), ('gbm', gbm)]:
        res[k].append(np.abs(f - y[te]).mean())
for k, v in res.items():
    print(k, round(np.mean(v), 2))  # 2.83, 2.33`}},

{t:'Quantile forecasts and pinball loss',opt:1,
one:`For stock and capacity, the question is not the average day but how much covers, say, 90% of days. So you forecast that quantile directly ${K(2)}, training with pinball loss ${K(1)}, whose minimum sits exactly at the quantile you ask for.`,
fig:{c:3,r:2,n:[['x',0,.5,'Features','lags, calendar','on','data'],['mn',1,0,'Mean model','squared error','','model'],['q9',1,1,'Model q = 0.9','pinball loss','on','model',2],['s1',2,0,'Stock = mean','short on 48% of days','hot','metric'],['s9',2,1,'Stock = q 0.9','short on 9% of days','on','metric',3]],
 e:[['x','mn','off'],['x','q9','off'],['mn','s1','off'],['q9','s9','off']]},
num:{h:`${K(1)} L_q(y, ŷ) = max(q·(y − ŷ), (q − 1)·(y − ŷ)); its minimum is the q-quantile`,calc:1},
plot:{alt:'Demand Normal(100, σ), illustrative. Expected cost per day of each stock level ŷ when a unit short costs the slider value and a unit left over costs €1; this is the pinball loss for q = short ÷ (short + over), scaled, so the minimum sits at the q-quantile',in:[{k:'cs',l:'Cost of a unit short',min:1,max:20,step:1,v:9,f:r=>'€'+r},{k:'sg',l:'Demand spread σ',opts:[[10,'10'],[20,'20'],[40,'40']],v:1}],
 x:{min:40,max:200,l:'stock ŷ (units)',t:[40,80,120,160,200]},y:{min:0,max:300,l:'€ per day',t:[0,150,300]},
 d:v=>{const N=C15N(v.cs,v.sg);return[{k:'line',p:rng(40,200,81).map(f=>[f,N.L(f)]),c:1},{k:'vx',x:100,l:'mean',c:'mut'},{k:'vx',x:N.s,l:'q-quantile',c:2},{k:'dot',x:100,y:N.L(100),c:'mut'},{k:'dot',x:N.s,y:N.L(N.s),c:2}]},
 out:v=>{const N=C15N(v.cs,v.sg);return`q = ${v.cs}/(${v.cs}+1) = <b>${nf(N.q,2)}</b>: stock <b>${nf(N.s)}</b> (mean ${N.s>=99.5?'+':'−'} ${nf(Math.abs(Math.round(N.s-100)))}), short on ${nf(100*(1-N.q))}% of days · <b>€${nf(N.L(N.s))}</b>/day vs €${nf(N.L(100))} stocking the mean`}},
fx:`If you stock the mean forecast, you run short on about half the days when demand is symmetric; in the code it is 48%. Pick q from the costs instead: q = cost of a unit short ÷ (cost short + cost of a unit left over). Then check in the backtest that the share of days below the forecast is close to q ${K(3)}. In the plot, raise the cost of a unit short and watch the best stock move above the mean.`,
code:{src:`import numpy as np
from sklearn.ensemble import (
    GradientBoostingRegressor as GBR)
from sklearn.metrics import mean_pinball_loss
rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 3000)         # e.g. promo size
y = 100 + 5 * x + rng.normal(0, 5 + 2 * x)
X = x[:, None]
tr, te = slice(0, 2000), slice(2000, None)
1|def pinball(y, f, q):           # pinball loss
1|    d = y - f                  # > 0: forecast too low
1|    return np.mean(np.maximum(q * d, (q - 1) * d))
q = 0.9
2|# model q = 0.9: gradient boosting, pinball loss
2|m90 = GBR(loss='quantile', alpha=q, random_state=0)
2|f = m90.fit(X[tr], y[tr]).predict(X[te])
avg = GBR(random_state=0).fit(X[tr], y[tr])
g = avg.predict(X[te])                 # mean forecast
yt = y[te]
1|print(round(pinball(yt, f, q), 2))          # 2.72
1|ref = mean_pinball_loss(yt, f, alpha=q)
1|print(np.isclose(pinball(yt, f, q), ref))   # True
3|print((yt <= f).mean(), (yt <= g).mean())  # stock
3|# 0.906 0.518: share of days covered by the stock`}},

{t:'Pricing: price changes what you see',opt:1,
one:`To set a price you need the elasticity ε, the % change in demand for a 1% change in price. Past prices ${K(1)} can mislead: if prices went up on busy days, high prices and high demand show up together. A random price test ${K(2)} breaks that link.`,
fig:{c:3,r:2,n:[['r',0,0,'Price test','random price per day','on','fn',2],['b',1.5,0,'Busy day','not in the data','hot','data'],['p',0,1,'Price','past: high when busy','on','data',1],['d',2,1,'Demand','what you observe','on','metric']],
 e:[['r','p','go',0,'coin flip'],['b','p','cut',0,'cut by the test'],['b','d','slow',0,'raises demand'],['p','d','go',0,'true ε = −1.5']]},
num:{h:'Constant ε < −1, unit cost c: best price p = c·ε / (1 + ε); ε = −1.5 → 3c',calc:1},
plot:{alt:'Simulated days (deterministic pseudo-random): half are busy, with +0.7 log demand. Price rises on busy days by the chosen amount; other price moves are random (std ±5–20%). True elasticity −1.5; the line is a least-squares fit of log demand on log price. A lift of 0% is the same as a random price test; more random moves dilute the bias',in:[{k:'g',l:'Busy-day price lift',min:0,max:.5,step:.05,v:.2,f:r=>'+'+Math.round((Math.exp(r)-1)*100)+'%'},{k:'n',l:'Other price moves',opts:[[.1,'±5%'],[.2,'±10%'],[.4,'±20%']],v:1}],
 x:{min:6,max:30,log:1,l:'price (log scale)',t:[6,10,20,30]},y:{min:30,max:600,log:1,l:'demand (log scale)',t:[[50,'50'],[100,'100'],[400,'400']]},
 d:v=>{const P=[],u=i=>hash01(i)+hash01(i+3001)+hash01(i+6007)-1.5;for(let i=0;i<150;i++){const b=hash01(i+9011)<.5?1:0,lp=Math.log(10)+v.g*b+v.n*u(i),ld=Math.log(100)-1.5*(lp-Math.log(10))+.7*b+.4*u(i+12007);P.push([lp,ld,b])}
  const mx=P.reduce((s,q)=>s+q[0],0)/150,my=P.reduce((s,q)=>s+q[1],0)/150,sl=P.reduce((s,q)=>s+(q[0]-mx)*(q[1]-my),0)/P.reduce((s,q)=>s+(q[0]-mx)**2,0),E=Math.exp;
  return[...P.map(q=>({k:'dot',x:E(q[0]),y:E(q[1]),c:q[2]?'hot':'mut',r:2})),{k:'line',p:[6.5,28].map(x=>[x,100*(x/10)**-1.5]),c:'mut',dash:1,l:'true ε'},{k:'line',p:[6.5,28].map(x=>[x,E(my+sl*(Math.log(x)-mx))]),c:1,l:'naive fit'}]},
 out:v=>{const P=[],u=i=>hash01(i)+hash01(i+3001)+hash01(i+6007)-1.5;for(let i=0;i<150;i++){const b=hash01(i+9011)<.5?1:0,lp=Math.log(10)+v.g*b+v.n*u(i),ld=Math.log(100)-1.5*(lp-Math.log(10))+.7*b+.4*u(i+12007);P.push([lp,ld])}
  const mx=P.reduce((s,q)=>s+q[0],0)/150,my=P.reduce((s,q)=>s+q[1],0)/150,sl=P.reduce((s,q)=>s+(q[0]-mx)*(q[1]-my),0)/P.reduce((s,q)=>s+(q[0]-mx)**2,0);return`Naive elasticity <b>${sl>0?'+':''}${nf(sl,2)}</b> vs true <b>−1.5</b> → ${ok(Math.abs(sl+1.5)<.3?'close':'biased',Math.abs(sl+1.5)<.3)}`}},
fx:`In past data, busy days come with both high prices and high demand, so a regression of demand on price can even show demand rising with price. In the code the naive fit gives +0.28 instead of −1.5. Randomize prices in a test ${K(2)}, or use price changes that were not driven by demand, and fit on those. In the plot, set the busy-day lift to 0% and the naive fit moves back to the true line.`,
code:{src:`import numpy as np
rng = np.random.default_rng(0)
n, e = 5000, -1.5                 # true elasticity
busy = rng.random(n) < 0.5        # not in the fit
base = np.log(10)                 # usual price 10

def log_demand(logp):
    return (np.log(100) + e * (logp - base)
            + 0.7 * busy + rng.normal(0, .2, n))
1|# past prices: higher on busy days (log + 0.2)
1|logp = base + 0.2 * busy + rng.normal(0, .1, n)
1|naive = np.polyfit(logp, log_demand(logp), 1)[0]
1|print(round(naive, 2))     # 0.28: wrong sign
2|# price test: a random price per day
2|logp_r = base + rng.normal(0, .1, n)   # random
2|test = np.polyfit(logp_r, log_demand(logp_r), 1)[0]
2|print(round(test, 2))      # -1.42: close to -1.5
c = 4                                   # unit cost
# 12 with the true ε = −1.5
print(round(c * test / (1 + test), 1))  # 13.5
# true e gives 12: near -1 the price is very sensitive`}}
]};
TERMS_X.push(
 ['seasonal naive','Forecast baseline: repeat the value from one season ago, e.g. the same weekday last week.'],
 ['forecast horizons?','How far ahead a forecast must reach, e.g. 14 days. Error usually grows with it.'],
 ['lag features?','Past values of the series used as features, e.g. sales 14 days ago (lag 14).'],
 ['rolling-origin(?: backtest)?|backtests?','Time-series evaluation: train on data before a cutoff, forecast the next horizon, move the cutoff forward, repeat (like TimeSeriesSplit, ch. 16).'],
 ['forecast origins?','The cutoff time of a forecast: everything before it is known, everything after is predicted.'],
 ['quantiles?','The q-quantile is the value that a share q of outcomes fall below, e.g. the 0.9-quantile of daily demand.'],
 ['pinball loss','Loss for quantile q: q·(y − ŷ) if the forecast is too low, (1 − q)·(ŷ − y) if too high. Its minimum is the q-quantile.'],
 ['elasticity','The % change in demand for a 1% change in price: d ln(demand) / d ln(price). Usually negative.']);

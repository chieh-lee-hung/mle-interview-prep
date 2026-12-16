/* real scikit-learn runs (1.7.2) of the code's setups: tree[flip_leaf] = [train acc, val acc] by max_depth 1–15; gb[lr_depth] = [train MSE, val MSE] at N trees, [best N, best val MSE]; rf = RandomForestRegressor(300) val MSE */
const C19D={tree:{"0_1":[[0.677,0.741,0.789,0.84,0.887,0.937,0.957,0.966,0.977,0.994,0.999,0.999,1.0,1.0,1.0],[0.637,0.707,0.72,0.747,0.757,0.813,0.803,0.8,0.817,0.797,0.787,0.787,0.787,0.787,0.787]],"0_5":[[0.677,0.741,0.786,0.837,0.879,0.913,0.919,0.923,0.929,0.929,0.929,0.929,0.929,0.929,0.929],[0.637,0.707,0.727,0.743,0.743,0.797,0.807,0.797,0.79,0.79,0.79,0.79,0.79,0.79,0.79]],"0_20":[[0.677,0.741,0.773,0.819,0.853,0.864,0.864,0.864,0.864,0.864,0.864,0.864,0.864,0.864,0.864],[0.637,0.707,0.723,0.747,0.77,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.78,0.78]],"0.2_1":[[0.626,0.699,0.737,0.773,0.806,0.857,0.881,0.916,0.943,0.963,0.983,0.993,0.996,0.999,0.999],[0.587,0.62,0.687,0.757,0.77,0.743,0.75,0.787,0.793,0.767,0.74,0.733,0.737,0.743,0.74]],"0.2_5":[[0.626,0.699,0.733,0.764,0.803,0.843,0.859,0.877,0.89,0.894,0.899,0.899,0.899,0.899,0.899],[0.587,0.62,0.687,0.753,0.747,0.72,0.71,0.77,0.74,0.737,0.74,0.743,0.743,0.743,0.743]],"0.2_20":[[0.626,0.696,0.729,0.756,0.783,0.794,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8],[0.587,0.617,0.687,0.75,0.747,0.75,0.783,0.783,0.783,0.783,0.783,0.783,0.783,0.783,0.783]]},
 N:[1,2,3,4,5,6,8,10,13,16,20,25,30,40,50,60,70,85,100,120,140,170,200,250,300],gb:{"0.02_1":[[26.23,25.92,25.62,25.34,25.06,24.8,24.3,23.84,23.21,22.65,21.97,21.18,20.44,19.09,17.89,16.83,15.88,14.64,13.58,12.41,11.41,10.17,9.14,7.81,6.77],[26.33,26.04,25.75,25.47,25.2,24.95,24.46,24.01,23.41,22.86,22.24,21.47,20.78,19.47,18.33,17.35,16.43,15.25,14.27,13.13,12.15,10.91,9.9,8.58,7.58],[300,7.58]],"0.02_3":[[25.87,25.21,24.57,23.97,23.38,22.83,21.77,20.79,19.41,18.17,16.72,15.15,13.78,11.58,9.91,8.59,7.52,6.23,5.23,4.21,3.47,2.7,2.2,1.66,1.33],[25.99,25.36,24.76,24.17,23.62,23.12,22.14,21.23,19.95,18.8,17.47,16.0,14.69,12.59,10.88,9.6,8.61,7.33,6.38,5.39,4.65,3.89,3.42,2.91,2.62],[300,2.62]],"0.02_6":[[25.64,24.77,23.93,23.13,22.35,21.6,20.18,18.87,17.08,15.46,13.54,11.48,9.78,7.16,5.3,3.97,3.01,2.04,1.44,0.94,0.63,0.37,0.25,0.15,0.1],[25.84,25.05,24.32,23.62,22.95,22.28,21.03,19.9,18.37,16.97,15.3,13.52,12.05,9.72,8.1,6.93,6.01,5.03,4.41,3.87,3.49,3.12,2.93,2.75,2.67],[300,2.67]],"0.05_1":[[25.76,25.04,24.39,23.81,23.27,22.79,21.92,21.12,20.02,19.02,17.81,16.49,15.35,13.49,12.05,10.87,9.89,8.68,7.72,6.69,5.87,4.94,4.26,3.49,3.02],[25.88,25.19,24.55,23.98,23.45,23.0,22.22,21.43,20.34,19.45,18.26,16.97,15.87,14.13,12.76,11.6,10.62,9.44,8.5,7.5,6.66,5.73,5.02,4.22,3.72],[300,3.72]],"0.05_3":[[24.86,23.34,21.99,20.71,19.59,18.53,16.62,15.08,13.08,11.51,9.84,8.22,6.98,5.14,3.95,3.15,2.58,2.0,1.63,1.31,1.09,0.89,0.77,0.64,0.53],[25.03,23.58,22.36,21.15,20.09,19.14,17.44,16.02,14.07,12.55,10.89,9.39,8.2,6.42,5.2,4.42,3.83,3.29,2.94,2.64,2.45,2.29,2.21,2.14,2.07],[300,2.07]],"0.05_6":[[24.32,22.3,20.46,18.78,17.26,15.87,13.4,11.34,8.88,7.03,5.19,3.62,2.58,1.39,0.81,0.49,0.33,0.2,0.14,0.1,0.07,0.04,0.03,0.02,0.01],[24.66,22.88,21.27,19.8,18.48,17.16,15.05,13.24,11.15,9.54,7.92,6.53,5.51,4.3,3.63,3.22,3.0,2.82,2.73,2.67,2.65,2.61,2.6,2.6,2.59],[281,2.59]],"0.1_1":[[25.0,23.75,22.71,21.86,21.04,20.27,18.91,17.67,16.09,14.78,13.33,11.89,10.71,8.9,7.57,6.55,5.74,4.82,4.16,3.53,3.12,2.73,2.49,2.25,2.11],[25.15,23.91,22.94,22.1,21.38,20.62,19.46,18.1,16.55,15.29,14.05,12.7,11.43,9.65,8.4,7.45,6.58,5.64,4.95,4.28,3.83,3.44,3.2,3.01,2.91],[300,2.91]],"0.1_3":[[23.26,20.64,18.33,16.46,14.84,13.54,11.32,9.67,7.8,6.37,5.02,3.85,3.07,2.11,1.62,1.23,1.02,0.87,0.72,0.61,0.54,0.44,0.35,0.25,0.19],[23.49,21.13,19.03,17.35,15.88,14.73,12.62,10.95,9.12,7.77,6.39,5.21,4.42,3.5,2.98,2.64,2.45,2.32,2.21,2.12,2.09,2.03,1.95,1.93,1.93],[278,1.92]],"0.1_6":[[22.19,18.64,15.67,13.23,11.17,9.46,6.84,5.02,3.27,2.19,1.36,0.8,0.49,0.23,0.14,0.1,0.07,0.04,0.03,0.02,0.01,0.01,0.0,0.0,0.0],[22.79,19.83,17.25,15.05,13.33,11.79,9.54,7.81,6.2,5.09,4.24,3.64,3.24,2.89,2.75,2.68,2.64,2.62,2.6,2.6,2.6,2.6,2.61,2.61,2.61],[150,2.6]],"0.2_1":[[23.62,21.71,20.15,18.68,17.41,16.39,14.44,13.05,11.36,10.03,8.59,7.33,6.32,4.9,4.01,3.43,3.04,2.69,2.48,2.29,2.16,2.03,1.94,1.83,1.76],[23.82,21.92,20.57,19.13,18.07,17.33,15.02,13.72,12.04,10.61,9.28,8.02,7.0,5.65,4.68,4.08,3.74,3.33,3.13,2.98,2.91,2.84,2.81,2.79,2.8],[243,2.79]],"0.2_3":[[20.32,16.24,13.39,11.14,9.48,8.19,6.3,4.96,3.7,2.82,2.17,1.59,1.31,0.96,0.79,0.66,0.56,0.47,0.4,0.31,0.25,0.17,0.12,0.08,0.05],[20.68,17.08,14.49,12.29,10.75,9.49,7.67,6.46,5.18,4.33,3.68,3.12,2.86,2.58,2.46,2.43,2.41,2.42,2.39,2.34,2.35,2.31,2.3,2.3,2.31],[237,2.28]],"0.2_6":[[18.3,12.86,9.09,6.44,4.71,3.49,2.0,1.25,0.68,0.43,0.29,0.16,0.11,0.07,0.04,0.02,0.01,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[19.37,14.63,11.32,9.04,7.47,6.42,5.06,4.34,3.65,3.36,3.11,2.9,2.86,2.83,2.8,2.77,2.77,2.78,2.79,2.79,2.79,2.78,2.79,2.79,2.79],[73,2.77]],"0.5_1":[[20.45,17.22,14.21,12.3,11.17,10.15,8.2,6.94,5.55,4.56,3.82,3.23,2.96,2.64,2.45,2.33,2.25,2.15,2.07,1.98,1.91,1.82,1.74,1.64,1.55],[20.77,18.05,15.01,12.54,11.29,10.76,8.61,7.62,6.04,5.41,4.66,4.05,3.69,3.47,3.38,3.32,3.3,3.29,3.25,3.23,3.2,3.18,3.13,3.1,3.07],[300,3.07]],"0.5_3":[[13.56,8.8,6.31,4.6,3.74,3.03,2.34,1.92,1.47,1.3,1.01,0.79,0.71,0.51,0.37,0.26,0.2,0.15,0.1,0.06,0.04,0.02,0.01,0.0,0.0],[14.31,10.03,8.13,6.31,5.44,4.53,4.05,3.54,3.34,3.32,3.04,2.97,2.97,3.17,3.09,3.09,3.11,3.14,3.18,3.2,3.18,3.18,3.19,3.19,3.2],[22,2.95]],"0.5_6":[[9.35,3.91,2.11,1.29,0.82,0.65,0.39,0.28,0.15,0.11,0.07,0.03,0.01,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0],[11.76,7.16,5.48,4.89,4.42,4.28,4.05,4.01,4.1,4.09,4.14,4.21,4.22,4.2,4.21,4.21,4.22,4.22,4.22,4.22,4.22,4.22,4.22,4.22,4.22],[11,4.0]]},rf:3.62};
/* logistic regression on one feature: x ~ N(−1.5, 1) for class 0, N(+1.5, 1) for class 1 (true w = 3, b = 0); n training rows, 2,000 validation rows; sklearn objective ½w² + C·Σ log-loss (b not penalized), Newton steps */
/* 19.4: toy data on a 10 × 3 plane. svm = dual coefficients of scikit-learn 1.7.2 SVC(kernel='rbf', C=1, gamma=.5) on T.tr; lin = [w, b] of SVC(kernel='linear', C=1) */
const C19M=(()=>{const r2=v=>Math.round(v*100)/100,
 two=(seed,n)=>{const r=rnd(seed),o=[];while(o.length<n){const x=r2(10*r()),y=r2(3*r());o.push([x,y,y+.28*gauss(r)>1.5+.75*Math.sin(x*.95)?1:2])}return o},
 tr=two(5,90),te=two(6,600),svm=[0,-1,0,0,0,0,0,0,.01,1,0,1,0,0,0,0,0,0,0,-1,-.94,0,-.1,0,0,1,-1,0,0,-1,-1,0,0,0,0,0,-1,1,1,1,-.04,0,0,-1,0,1,-.28,-.21,0,-.82,0,1,1,-1,1,1,0,0,0,1,0,-.92,0,0,0,0,.63,0,1,0,0,1,-1,0,1,-1,-1,-1,0,0,0,-1,0,0,0,1,-.33,1,-1,.0],lin=[[.011015,1.846187],-2.818074],
 bl=(()=>{const r=rnd(2),o=[];for(const[a,b]of[[1.5,.8],[4,2.2],[6.3,.8],[8.6,2.1]])for(let i=0;i<22;i++)o.push([a+.55*gauss(r),Math.max(.05,Math.min(2.95,b+.35*gauss(r)))]);return o})(),
 d2=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2,
 cls={knn:(x,y,v)=>{const d=tr.map(p=>[d2(p,[x,y]),p[2]]).sort((a,b)=>a[0]-b[0]).slice(0,v.n);return d.filter(q=>q[1]===1).length*2>v.n?1:2},
  svm:(x,y,v)=>(v.r?tr.reduce((s,p,i)=>svm[i]?s+svm[i]*Math.exp(-.5*d2(p,[x,y])):s,-.074337):lin[0][0]*x+lin[0][1]*y+lin[1])>0?1:2},
 memo={},run=v=>{const key=[v.m,v.m==='knn'?v.n:v.r].join();if(memo[key])return memo[key];const f=cls[v.m],g=[],nx=50,ny=15;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=(i+.5)*10/nx,y=(j+.5)*3/ny;g.push([x,y,f(x,y,v)])}
  const acc=s=>100*s.filter(p=>f(p[0],p[1],v)===p[2]).length/s.length;return memo[key]={g,w:10/nx,h:3/ny,tr:acc(tr),te:acc(te)}},
 km=(k,seed)=>{const r=rnd(seed),id=[];while(id.length<k){const i=Math.floor(r()*bl.length);if(!id.includes(i))id.push(i)}let c=id.map(i=>bl[i]),a=[];
  for(let t=0;t<60;t++){a=bl.map(p=>c.reduce((b,q,j)=>d2(p,q)<d2(p,c[b])?j:b,0));c=c.map((q,j)=>{const z=bl.filter((_,i)=>a[i]===j);return z.length?[0,1].map(u=>z.reduce((s,p)=>s+p[u],0)/z.length):q})}
  return{a,c,sse:bl.reduce((s,p,i)=>s+d2(p,c[a[i]]),0)}},
 best=k=>memo['b'+k]??=Math.min(...[...Array(50)].map((_,s)=>km(k,s+1).sse));
 return{tr,bl,run,km,best}})();
const C19L=(()=>{let D=null;const F={},mu=1.5;
 const data=()=>D||(D=(()=>{const r=rnd(2),mk=n=>[...Array(n)].map((_,i)=>{const y=i%2;return[(y?mu:-mu)+gauss(r),y,r()]}),va=mk(2000);return{va,10:mk(10),30:mk(30),1000:mk(1000)}})());
 const ll=(R,w,b)=>R.reduce((s,[x,y])=>{const z=w*x+b;return s+Math.log1p(Math.exp(-Math.abs(z)))+Math.max(z,0)-y*z},0)/R.length;
 const fit=(n,lc)=>{const k=n+'_'+lc;if(F[k])return F[k];const R=data()[n],C=10**lc,obj=(w,b)=>.5*w*w+C*R.length*ll(R,w,b);let w=0,b=0;
  for(let it=0;it<100;it++){let gw=w,gb=0,hww=1,hwb=0,hbb=1e-9;for(const[x,y]of R){const p=1/(1+Math.exp(-(w*x+b))),s=p*(1-p);gw+=C*(p-y)*x;gb+=C*(p-y);hww+=C*s*x*x;hwb+=C*s*x;hbb+=C*s}
   const det=hww*hbb-hwb*hwb,dw=(hbb*gw-hwb*gb)/det,db=(hww*gb-hwb*gw)/det,o=obj(w,b);let t=1;while(t>1e-6&&obj(w-t*dw,b-t*db)>o)t/=2;w-=t*dw;b-=t*db;if(Math.abs(t*dw)+Math.abs(t*db)<1e-9)break}
  return F[k]={w,b,va:ll(data().va,w,b),tv:ll(data().va,2*mu,0)}};
 return{data,fit}})();
LES[19]={t:'Classic models and scikit-learn',
cs:[
{t:'Linear and logistic regression',
one:`Linear and logistic regression both start from a weighted sum z = w·x + b ${K(1)}. Linear regression outputs z and is fit on squared error. Logistic regression passes z through a sigmoid to get P(y = 1), and is fit on log-loss ${K(2)}.`,
fig:{c:3,r:2,n:[['x',0,0,'Features x','one row','on','data'],['z',1,0,'Score z','w·x + b','on','fn',1],['p',2,0,'P(y = 1)','σ(z)','on','data',1],['y',1,1,'Label y','0 or 1','','data'],['loss',2,1,'Log-loss','gradient: p − y','on','metric',2]],
 e:[['x','z','go'],['z','p','go'],['p','loss','go'],['y','loss','go']]},
num:{h:`Weight w: each +1 in x multiplies the odds p/(1 − p) by eʷ; sklearn gives the same w ${K(3)}`,calc:1},
plot:{alt:'Logistic regression on one feature: x ~ N(−1.5, 1) for class 0 and N(+1.5, 1) for class 1, n training rows (dots), illustrative. Dashed: the true P(y = 1 | x) = σ(3x); colour: the fit with regularization C (scikit-learn form: larger C, weaker penalty).',in:[{k:'lc',l:'C',min:-3,max:4,step:.5,v:0,f:r=>r<0?nf(10**r,3):nf(10**r)},{k:'n',l:'Training rows',opts:[[10,'10'],[30,'30'],[1000,'1,000']],v:0}],
 x:{min:-5,max:5,l:'feature x',t:[-4,-2,0,2,4]},y:{min:0,max:1,l:'P(y = 1)',t:[0,.5,1]},
 d:v=>{const F=C19L.fit(v.n,v.lc),G=rng(-5,5,161),s=z=>1/(1+Math.exp(-z)),R=C19L.data()[v.n],r=v.n>100?2:3.5;return[{k:'sc',p:R.filter(q=>q[1]).map(([x,,u])=>[x,.96-.07*u]),c:'ac',r},{k:'sc',p:R.filter(q=>!q[1]).map(([x,,u])=>[x,.04+.07*u]),c:'mut',r},
  {k:'line',p:G.map(x=>[x,s(3*x)]),c:'mut',dash:1},{k:'txt',x:.6,y:.12,l:'dashed: true',a:'start',c:'mut'},{k:'line',p:G.map(x=>[x,s(F.w*x+F.b)]),c:3,w:2.4,l:'fit'}]},
 out:v=>{const F=C19L.fit(v.n,v.lc),g=F.va/F.tv<1.05;return`C = ${v.lc<0?nf(10**v.lc,3):nf(10**v.lc)}, ${nf(v.n)} rows: w = <b>${nf(F.w,1)}</b> (true 3) · validation log-loss <b>${nf(F.va,3)}</b> (true model ${nf(F.tv,3)}) → ${ok(g?'close to the truth':F.w>3?'overconfident: weak penalty':'too flat: strong penalty',g)}`}},
fx:`People often read the weights as feature importance, and that goes wrong in two ways. If features have different units, a weight mostly reflects the unit. If features are correlated, a weight is the effect with the others held fixed, not a causal one. So standardize first and read weights as conditional effects. In the plot, raise C on 10 rows and watch the fit get overconfident.`,
code:{src:`import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
X, y = make_classification(1000, 3, n_informative=3,
    n_redundant=0, random_state=0)
sig = lambda z: 1 / (1 + np.exp(-z))

w, b = np.zeros(3), 0.0
for _ in range(3000):
1|    # score z = w·x + b, then P(y = 1) = σ(z)
1|    p = sig(X @ w + b)
2|    # log-loss: its gradient is p − y
2|    g = p - y                     # d log-loss / d z
2|    w -= 0.5 * (X.T @ g + w) / len(y)  # + w: L2, C=1
2|    b -= 0.5 * g.mean()

3|# sklearn gives the same w
3|m = LogisticRegression().fit(X, y)  # L2 by default
print(w.round(2))          # [-0.32  0.31  1.35]
3|print(m.coef_.round(2))   # [[-0.32  0.31  1.35]]
print(np.exp(w[2]).round(2))   # 3.86: odds × per +1`}},

{t:'Decision trees',
one:`A decision tree predicts by asking yes/no questions, such as tenure < 6? At each step it tries every feature and threshold and keeps the split that makes both halves purest, which means the lowest Gini impurity ${K(1)}. Then it repeats on each half.`,
fig:{c:3,r:3,n:[['root',1,0,'tenure < 6?','Gini 0.48','on','fn',1],['l',0,1,'Yes','Gini 0.30','on','data'],['r',2,1,'No','Gini 0.18','on','data'],['ll',0,2,'Leaf','churn 0.82','on','metric'],['rr',2,2,'Deeper splits','fit the noise','hot','fn',2]],
 e:[['root','l','go'],['root','r','go'],['l','ll','go'],['r','rr','slow',0,'depth 15']]},
num:{h:`Gini = 1 − Σ p²: a 50/50 node → 0.5, a pure node → 0 ${K(1)}`,calc:1},
plot:{alt:'Train and validation accuracy of one tree by max depth: real scikit-learn runs of the code (1,000 rows, 300 for validation) for each min_samples_leaf and label-noise share. Thin grey: validation with leaf 1.',in:[{k:'l',l:'min_samples_leaf',opts:[[1,'1'],[5,'5'],[20,'20']],v:0},{k:'f',l:'Flipped labels',opts:[[0,'0%'],[.2,'20%']],v:1}],
 x:{min:1,max:15,l:'max depth',t:[1,5,10,15]},y:{min:.6,max:1,l:'accuracy',t:[.6,.8,1]},
 d:v=>{const[T,V]=C19D.tree[v.f+'_'+v.l],B=C19D.tree[v.f+'_1'][1],P=a=>a.map((y,i)=>[i+1,y]),b=V.indexOf(Math.max(...V))+1,o=[];
  if(v.l>1)o.push({k:'line',p:P(B),c:'mut',w:1.2,l:'leaf 1'});return o.concat([{k:'line',p:P(T),c:'mut',dash:1,l:'train'},{k:'line',p:P(V),c:2,w:2.4,l:'validation'},{k:'vx',x:b,c:2,l:'best depth'}])},
 out:v=>{const[T,V]=C19D.tree[v.f+'_'+v.l],B=C19D.tree[v.f+'_1'],m=Math.max(...V),b=V.indexOf(m)+1;return`Best validation <b>${nf(m*100,1)}%</b> at depth ${b} · depth 15: train <b>${nf(T[14]*100,1)}%</b>, validation <b>${nf(V[14]*100,1)}%</b>`+(v.l>1?` (leaf 1: ${nf(B[0][14]*100,1)}%, ${nf(B[1][14]*100,1)}%)`:'')+' · ±2.3 points is noise (1 SE on 300 rows)'}},
fx:`Left alone, a tree keeps splitting until it has memorized the training rows. In the code, depth 15 reaches 99.9% training accuracy, while validation falls from 79.3% at depth 9 to 74% ${K(2)}. So you limit max_depth or min_samples_leaf, or average many trees. Set min_samples_leaf to 20 in the plot and depth 15 keeps 78.3% on validation.`,
code:{src:`import numpy as np
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier as DT

1|# tenure < 6? Gini of a node: 1 − Σ p²
1|def gini(y):
1|    p = np.bincount(y) / len(y)
1|    return 1 - (p ** 2).sum()
1|print(gini(np.array([0, 0, 1, 1])))   # 0.5
1|print(gini(np.array([1, 1, 1, 1])))   # 0.0

X, y = make_classification(1000, 10, n_informative=4,
                           flip_y=0.2, random_state=0)
Xt, Xv, yt, yv = train_test_split(X, y, test_size=0.3,
                                  random_state=0)
2|# deeper splits fit the noise: try 3 depths
2|for d in (2, 9, 15):
2|    t = DT(max_depth=d, random_state=0).fit(Xt, yt)
2|    a, b = t.score(Xt, yt), t.score(Xv, yv)
2|    print(d, round(a, 3), round(b, 3))
# 2 0.699 0.62 · 9 0.943 0.793 · 15 0.999 0.74`}},

{t:'Gradient boosting vs random forest',
one:`One tree is unstable, so practical models combine many. A random forest averages deep trees grown on resampled rows. Gradient boosting starts from the mean ${K(1)} and adds small trees one by one, each fitting the errors left so far ${K(2)}, scaled by a learning rate η ${K(3)}.`,
fig:{c:3,r:2,g:[['Boosting · in sequence',0,0,2,0],['Random forest · in parallel',0,1,2,1]],n:[['f0',0,0,'Start','mean of y','on','fn',1],['t1',1,0,'Tree 1','fits residual','on','model',2],['tn',2,0,'Tree 100','fits what is left','on','model',3],['b1',0,1,'Bootstrap 1','rows resampled','','data'],['bt',1,1,'Deep trees','random features/split','','model'],['avg',2,1,'Average','lower variance','','metric']],
 e:[['f0','t1','off'],['t1','tn','off',0,'+ η·tree'],['b1','bt','off'],['bt','avg','off']]},
num:{h:`Squared loss: each tree fits the residual (y − F) ${K(2)}; F ← F + η·tree. Other losses: −∂L/∂F`,calc:1},
plot:{alt:'Gradient boosting on the code’s make_friedman1 data: real scikit-learn runs, 300 trees, for each learning rate η and max_depth. Dashed: train; colour: validation; blue dashed: a random forest of 300 deep trees.',in:[{k:'lr',l:'Learning rate η',opts:[[.02,'0.02'],[.05,'0.05'],[.1,'0.1'],[.2,'0.2'],[.5,'0.5']],v:1},{k:'d',l:'max_depth',opts:[[1,'1'],[3,'3'],[6,'6']],v:1}],
 x:{min:1,max:300,log:1,l:'number of trees (log scale)',t:[[1,'1'],[10,'10'],[100,'100'],[300,'300']]},y:{min:0,max:10,l:'squared error',t:[0,5,10]},
 d:v=>{const[T,V,B]=C19D.gb[v.lr+'_'+v.d],N=C19D.N;return[{k:'hy',y:C19D.rf,c:'ac',l:'random forest'},{k:'line',p:N.map((n,i)=>[n,T[i]]),c:'mut',dash:1,l:'train'},{k:'line',p:N.map((n,i)=>[n,V[i]]),c:4,w:2.4,l:'validation'},{k:'vx',x:B[0],c:4,l:'best: '+B[0]}]},
 out:v=>{const[T,V,B]=C19D.gb[v.lr+'_'+v.d],g=B[1]<=2.1;return`η ${v.lr}, depth ${v.d}: best validation error <b>${nf(B[1],2)}</b> at <b>${B[0]}</b> trees`+(B[0]===300?' (still falling)':`, ${nf(V[V.length-1],2)} at 300`)+` · forest ${nf(C19D.rf,2)} → ${ok(g?'near the best setting':'not the best setting',g)}`}},
fx:`Boosting can overfit, and a large learning rate gets there fast. With η = 0.5, validation error is lowest after 22 trees and rises after that. So you use a small η with many trees, and stop early on a validation set ${K(4)}. Step η up in the plot and watch the best number of trees move left.`,
code:{src:`import numpy as np
from sklearn.datasets import make_friedman1
from sklearn.tree import DecisionTreeRegressor as Tree
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_squared_error as mse
GBR = GradientBoostingRegressor
X, y = make_friedman1(1000, noise=1.0, random_state=0)
Xt, Xv, yt, yv = X[:700], X[700:], y[:700], y[700:]

1|pred = np.full(700, yt.mean())      # start: the mean
for _ in range(100):
2|    # tree 1, 2, ...: each fits the residual
2|    r = yt - pred
2|    t = Tree(max_depth=3).fit(Xt, r)
3|    pred += 0.1 * t.predict(Xt)       # + η·tree
gb = GBR(learning_rate=0.1).fit(Xt, yt)  # same setup
print(abs(pred - gb.predict(Xt)).max())  # ≈ 1e-14
4|# learning rate η: best tree count on validation
4|for lr in (0.05, 0.5):
4|    g = GBR(n_estimators=300, learning_rate=lr,
4|            random_state=0).fit(Xt, yt)
4|    v = [mse(yv, p) for p in g.staged_predict(Xv)]
4|    print(lr, np.argmin(v) + 1, round(min(v), 2))
# 0.05 300 2.07 · 0.5 22 2.95`}},

{t:'k-means, nearest neighbours, SVM',opt:1,
one:'Three classic models cover different situations. k-means groups rows when you have no labels. k-nearest neighbours (kNN) copies the labels of the closest rows. A support vector machine (SVM) draws the boundary with the widest margin between the classes.',
fig:{c:3,r:2,n:[['km',0,0,'k-means','k centroids','on','model'],['kn',1,0,'kNN','vote of k closest','on','model'],['sv',2,0,'SVM','widest margin','on','model'],['u',0,1,'No labels','group similar rows','','data'],['l',1,1,'Labels, small n','scale features first','','data'],['h',2,1,'Labels, mid n','kernel for curves','','data']],
 e:[]},
num:{h:'Brute-force kNN on 1M rows × 64 dims: 64M multiply-adds per query',calc:1},
plot:{alt:'Three models on simulated points. k-means: 88 unlabelled points, coloured by cluster, large dots are the centroids. kNN and SVM: 90 labelled training points, the background shows the predicted class, accuracy on 600 new points; the SVMs were fitted with scikit-learn',
 in:[{k:'m',l:'Model',opts:[['km','k-means'],['knn','kNN'],['svm','SVM']],v:0},
  {k:'k',l:'Clusters k',min:2,max:5,step:1,v:4,on:['m','km']},{k:'s',l:'Start',opts:[[1,'A'],[3,'B'],[10,'C']],v:0,on:['m','km']},
  {k:'n',l:'Neighbours k',min:1,max:45,step:2,v:5,on:['m','knn']},{k:'r',l:'Kernel',opts:[[0,'linear'],[1,'RBF']],v:0,on:['m','svm']}],
 x:{min:0,max:10,t:[]},y:{min:0,max:3,hide:1},
 d:v=>{if(v.m==='km'){const R=C19M.km(v.k,v.s);return[{k:'sc',p:C19M.bl.map((p,i)=>[p[0],p[1],R.a[i]+1]),r:3.6,op:.6},...R.c.map((q,j)=>({k:'dot',x:q[0],y:q[1],c:j+1,r:8}))]}
  const R=C19M.run(v);return[...R.g.map(q=>({k:'cell',x:q[0],y:q[1],w:R.w,h:R.h,c:q[2],v:.16})),{k:'sc',p:C19M.tr,r:3.8,op:.95}]},
 out:v=>{if(v.m==='km'){const s=C19M.km(v.k,v.s).sse,b=C19M.best(v.k);return`Squared distance to the centroids: <b>${nf(s,1)}</b> · best of 50 starts: <b>${nf(b,1)}</b>${s>b*1.2?' · '+ok('stuck in a bad split',0):''}`}
  const R=C19M.run(v);return`Training accuracy <b>${nf(R.tr)}%</b> · new points <b>${nf(R.te)}%</b>${v.m==='knn'?v.n===1?' · k = 1 memorises every training row':v.n>=25?' · k is too large, the curve is gone':'':''}`}},
fx:`Each has its own catch. k-means makes you pick k, and the result depends on the starting centroids: in the plot, start B gets stuck at k = 4, so you run it several times and keep the best. kNN has no training step, but it is slow at scale and needs scaled features. A small k follows the noise and a large k blurs the boundary. A linear SVM can only draw a straight line, and a kernel lets it bend. Kernel SVMs are slow on millions of rows, so they suit small and mid-sized data.`,k:1,
},

{t:'The scikit-learn pattern',opt:1,
one:`A common leak is fitting the scaler or encoder on all rows before the split. In scikit-learn every step has fit, then transform or predict. A Pipeline ${K(2)} chains the steps, so preprocessing ${K(1)} is fitted again on each training fold ${K(3)}.`,
fig:{c:3,r:2,g:[['Pipeline · fitted per CV fold',0,0,2,0]],n:[['ct',0,0,'Preprocess','ColumnTransformer','on','fn',1],['lr',1,0,'Model','LogisticRegression','on','model',2],['cv',2,0,'cross_val_score','5 folds','on','metric',3],['df',0,1,'DataFrame','numbers + categories','','data'],['gs',2,1,'GridSearchCV','tries C values','on','fn',4]],
 e:[['df','ct','off'],['ct','lr','off'],['lr','cv','off'],['gs','cv','off',0,'per C value']]},
num:{h:'5 folds → the scaler mean/std is refitted 5 times, each on training rows only',calc:1},
fx:`This leak is easy to miss, because the code still runs. If you scale or encode all rows before the split, statistics from the test rows flow into training, and the score can come out too good. So put every preprocessing step inside the Pipeline and cross-validate the whole Pipeline ${K(3)}. GridSearchCV ${K(4)} works the same way and refits everything for each C value.`,
code:{src:`import numpy as np, pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder as OHE
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import (cross_val_score,
                                     GridSearchCV)
r = np.random.default_rng(0)
df = pd.DataFrame({"tenure": r.integers(1, 60, 1000),
  "spend": r.gamma(2, 30, 1000),
  "plan": r.choice(["basic", "pro", "team"], 1000)})
y = r.random(1000) < 0.6 - df.tenure / 100
1|pre = ColumnTransformer([  # preprocess
1|    ("num", StandardScaler(), ["tenure", "spend"]),
1|    ("cat", OHE(handle_unknown="ignore"), ["plan"])])
2|# Pipeline: preprocess, then model, per fold
2|model = make_pipeline(pre, LogisticRegression())
3|print(cross_val_score(model, df, y,  # 5 folds
3|    scoring="roc_auc").mean().round(3))  # 0.785
4|# GridSearchCV tries C (≥1.10: deprecated, alpha=1/C)
4|grid = {"logisticregression__C": [0.01, 1, 100]}
4|gs = GridSearchCV(model, grid, scoring="roc_auc")
4|print(gs.fit(df, y).best_params_)   # C: 1`}}
]};
TERMS_X.push(
 ['log-odds|odds','Odds = p / (1 − p); log-odds is its natural log, the linear score z in logistic regression.'],
 ['log-loss','Binary cross-entropy: −[y·ln p + (1 − y)·ln(1 − p)], averaged over rows.'],
 ['standardiz(?:e|ed|ing)|StandardScaler','Subtract each feature\'s mean and divide by its standard deviation, using training rows only.'],
 ['Gini(?: impurity)?','1 − Σ p² over the classes in a node: 0 when the node is pure, 0.5 for a 50/50 binary node.'],
 ['entropy','−Σ p·log p over the classes in a node; another impurity measure for tree splits.'],
 ['residuals? \\(y − F\\)','Label minus current prediction, y − F(x): what the model still gets wrong.'],
 ['gradient boosting|boosting','Adds trees one at a time, each fitted to the negative gradient of the loss (the residual for squared error).'],
 ['XGBoost|LightGBM','Fast gradient-boosting libraries with regularized, histogram-based tree building; common defaults for tabular data.'],
 ['random forests?','Many deep trees, each on a bootstrap sample and random feature subsets; predictions are averaged.'],
 ['bootstrap(?: sample)?','A sample of n rows drawn with replacement from n rows.'],
 ['k-means','Clusters points into k groups: assign each point to its nearest centroid, move each centroid to its points\' mean, repeat.'],
 ['kNN|k-nearest neighbou?rs','Predicts by majority vote (or mean) of the k closest training rows.'],
 ['SVM','Support vector machine: picks the boundary with the widest margin to the closest points; kernels make it non-linear.'],
 ['ColumnTransformer','scikit-learn step that applies a different transformer to each group of columns, e.g. scale numbers, one-hot categories.'],
 ['Pipeline|make_pipeline','A chain of steps run in order; in scikit-learn a Pipeline chains preprocessing and a model so fit/predict run every step.'],
 ['GridSearchCV','Tries every hyperparameter combination in a grid with cross-validation and keeps the best.'],
 ['cross_val_score','Fits and scores a model on k train/validation splits (folds); returns one score per fold.']);

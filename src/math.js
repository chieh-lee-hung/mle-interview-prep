/* =====================================================================
   MATH HELPERS for the interactive plots
   ===================================================================== */
const rng=(a,b,n)=>[...Array(n)].map((_,i)=>a+(b-a)*i/(n-1));
const erf=x=>{const s=Math.sign(x),t=1/(1+.3275911*Math.abs(x));return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))};
const Phi=z=>.5*(1+erf(z/Math.SQRT2));
const lnpdf=(x,m,s)=>x<=0?0:Math.exp(-(Math.log(x/m)**2)/(2*s*s))/(x*s*Math.sqrt(2*Math.PI));
const npdf=(x,mu,s)=>Math.exp(-(((x-mu)/s)**2)/2)/(s*Math.sqrt(2*Math.PI));
const DEC=[-1.2816,-.8416,-.5244,-.2533,0,.2533,.5244,.8416,1.2816];
const psiN=(mu,sd)=>{let s=0,prev=0;for(let i=0;i<=9;i++){const c=i<9?Phi((DEC[i]-mu)/sd):1,a=Math.max(c-prev,1e-4);s+=(a-.1)*Math.log(a/.1);prev=c}return s};
const I0=B=>{let s=0,t=1;for(let k=0;k<40;k++){s+=t;t*=(B/2)**2/((k+1)**2)}return s};
const peakB=pk=>{let a=0,b=6;for(let i=0;i<50;i++){const m=(a+b)/2;Math.exp(m)/I0(m)<pk?a=m:b=m}return(a+b)/2};
const hash01=i=>{const x=Math.sin(i*12.9898+4.1)*43758.5453;return x-Math.floor(x)};
const ok=(t,good)=>`<span class="${good?'good':'over'}">${t}</span>`;
/* simulation helpers: a seeded random stream, so a plot looks the same on every visit */
const rnd=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
const qtl=(a,q)=>{const s=[...a].sort((x,y)=>x-y),i=(s.length-1)*q,lo=Math.floor(i);return s[lo]+(s[Math.min(lo+1,s.length-1)]-s[lo])*(i-lo)};
/* histogram as [[bin centre, share in %]] over n bins from lo to hi */
const hist=(a,lo,hi,n)=>{const c=Array(n).fill(0),w=(hi-lo)/n;a.forEach(v=>{const i=Math.floor((v-lo)/w);if(i>=0&&i<n)c[i]++});return c.map((k,i)=>[lo+w*(i+.5),k/a.length*100])};


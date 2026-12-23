/* =====================================================================
   FORMULAS: a short text form → MathML, which the browser typesets itself (no library)
   \frac{a}{b} · \sqrt{a} · \hat{y} · \bar{y} · x_{i} · x^{2} · \sum_{i} · \text{words} · \k2{…} colour of code block 2
   \under{a}{label} brace with a label · \cases{a & when ; b & when}
   A run of letters is one upright name (tf, log); a single letter is an italic variable. * is a centred dot.
   ===================================================================== */
function Tex(src){
 let i=0;const fail=m=>{throw Error(`formula "${src}": ${m}`)};
 const tag=(t,x,a='')=>`<${t}${a}>${x}</${t}>`,row=x=>tag('mrow',x);
 const arg=()=>{while(src[i]===' ')i++;if(src[i]!=='{')fail(`{ expected at ${i}`);i++;const r=seq('}');if(src[i]!=='}')fail('} missing');i++;return row(r)};
 const raw=()=>{if(src[i]!=='{')fail(`{ expected at ${i}`);const a=++i;while(i<src.length&&src[i]!=='}')i++;return src.slice(a,i++)};
 const CLOSE={'(':')','[':']','⌈':'⌉'};
 function atom(){
  const c=src[i];let m;
  if(c==='{')return arg();
  if(CLOSE[c]){i++;const r=seq(CLOSE[c]);if(src[i]!==CLOSE[c])fail(`${CLOSE[c]} missing`);i++;const st=/mfrac|munder|mtable/.test(r)?'':' stretchy="false"';return row(tag('mo',c,` lspace="0" rspace="0"${st}`)+r+tag('mo',CLOSE[c],` lspace="0" rspace="0"${st}`))}
  if(c==='\\'){m=/^\\([a-z]+)(\d?)/.exec(src.slice(i));if(!m)fail(`unknown command at ${i}`);i+=m[0].length;
   switch(m[1]){
    case'frac':{const a=arg(),b=arg();return tag('mfrac',a+b)}
    case'sqrt':return tag('msqrt',arg());
    case'hat':return tag('mover',arg()+'<mo stretchy="false">^</mo>',' accent="true"');
    case'bar':return tag('mover',arg()+'<mo stretchy="false">¯</mo>',' accent="true"');
    case'text':return tag('mtext',esc(raw()).replace(/^\s|\s$/g,'\u00a0'));
    case'k':return tag('mrow',arg(),` class="fk" data-k="${m[2]}" style="--c:var(--k${m[2]})"`);
    case'sum':return'<mo movablelimits="false">∑</mo>';
    case'under':{const a=arg();return tag('munder',tag('munder',a+'<mo>⏟</mo>')+tag('mtext',esc(raw())))}
    case'cases':{if(src[i]!=='{')fail('{ expected');i++;const rows=[];for(;;){const a=seq('&');i++;const b=seq(';}');rows.push(tag('mtr',tag('mtd',a)+tag('mtd',b)));if(src[i++]==='}')break;if(i>src.length)fail('} missing')}
     return row('<mo>{</mo>'+tag('mtable',rows.join(''),' class="fc2"'))}
    default:fail(`unknown command \\${m[1]}`)}}
  if((m=/^\d[\d,]*\d(\.\d+)?|^\d+(\.\d+)?|^\.\d+/.exec(src.slice(i)))){i+=m[0].length;return tag('mn',m[0])}
  if((m=/^[A-Za-z]+/.exec(src.slice(i)))){i+=m[0].length;return tag('mi',m[0])}
  i++;
  if(/[α-ωΑ-Ωℓ∂∞½]/.test(c)&&c!=='Σ')return tag('mi',c);
  if('%€$⊤'.includes(c))return tag('mtext',c);
  if(c==='′')return tag('mo',c,' lspace="0" rspace="0"');
  if(c==='~')return'<mspace width="1em"/>';
  if('|‖'.includes(c))return tag('mo',c,' stretchy="false" lspace="0.08em" rspace="0.08em"');
  if('+−-=≈≤≥<>·×→÷/,;:*←!…±⇒'.includes(c))return tag('mo',c==='*'?'·':c==='-'?'−':esc(c),c==='/'?' lspace="0.1em" rspace="0.1em"':'');
  fail(`character "${c}" is not supported`)}
 function seq(stop){
  let o='';
  while(i<src.length&&!stop.includes(src[i])){
   if(src[i]===' '){i++;if(/<mi>[A-Za-z]{2,}<\/mi>$/.test(o)&&/[A-Za-z0-9α-ω\\]/.test(src[i]||''))o+='<mspace width="0.2em"/>';continue}
   const big=src.startsWith('\\sum',i)||src.startsWith('\\under',i);let a=atom(),sub='',sup='';
   while(src[i]==='_'||src[i]==='^'){const s=src[i++];if(s==='_')sub=atom();else sup=atom()}
   const S=big?['munder','mover','munderover']:['msub','msup','msubsup'];
   o+=sub&&sup?tag(S[2],a+sub+sup):sub?tag(S[0],a+sub):sup?tag(S[1],a+sup):a}
  return o}
 const r=seq('');if(i<src.length)fail(`stopped at ${i}`);return r}
const TX=String.raw;
const Mx=(s,big)=>`<math${big?' display="block"':''}>${big?'<mstyle displaystyle="true">':''}${Tex(s)}${big?'</mstyle>':''}</math>`;
/* the formula block of a page: num.f = the formula (or several, one per line), num.w = [[symbol, meaning], …] */
const Formula=n=>`<div class="fm"><div class="fe">${[].concat(n.f).map(s=>Mx(s,1)).join('')}</div>${n.w?`<dl class="fw">${n.w.map(([s,t])=>`<div><dt>${Mx(s)}</dt><dd>${mathH(t)}</dd></div>`).join('')}</dl>`:''}</div>`;

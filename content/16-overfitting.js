const C16=(()=>{const D={"xtr":[-1.0,-0.857,-0.714,-0.571,-0.429,-0.286,-0.143,0.0,0.143,0.286,0.429,0.571,0.714,0.857,1.0],"ytr":[-0.317,-0.682,-0.665,-1.189,-1.144,-1.238,-0.197,0.242,0.273,0.805,0.572,0.848,1.254,0.58,0.834],"fit":[[-1.078,-1.042,-1.006,-0.971,-0.935,-0.899,-0.863,-0.827,-0.791,-0.755,-0.719,-0.683,-0.648,-0.612,-0.576,-0.54,-0.504,-0.468,-0.432,-0.396,-0.36,-0.324,-0.289,-0.253,-0.217,-0.181,-0.145,-0.109,-0.073,-0.037,-0.001,0.034,0.07,0.106,0.142,0.178,0.214,0.25,0.286,0.322,0.358,0.393,0.429,0.465,0.501,0.537,0.573,0.609,0.645,0.681,0.716,0.752,0.788,0.824,0.86,0.896,0.932,0.968,1.004,1.04,1.075],[-0.897,-0.881,-0.863,-0.845,-0.827,-0.807,-0.787,-0.767,-0.745,-0.723,-0.701,-0.678,-0.654,-0.629,-0.604,-0.578,-0.552,-0.525,-0.497,-0.468,-0.439,-0.41,-0.379,-0.348,-0.316,-0.284,-0.251,-0.218,-0.183,-0.148,-0.113,-0.077,-0.04,-0.002,0.036,0.075,0.114,0.154,0.195,0.237,0.279,0.321,0.365,0.409,0.453,0.499,0.545,0.591,0.639,0.686,0.735,0.784,0.834,0.885,0.936,0.988,1.04,1.093,1.147,1.201,1.256],[-0.253,-0.386,-0.505,-0.611,-0.705,-0.786,-0.855,-0.912,-0.959,-0.995,-1.021,-1.037,-1.044,-1.042,-1.033,-1.015,-0.99,-0.957,-0.919,-0.874,-0.824,-0.769,-0.709,-0.644,-0.576,-0.505,-0.43,-0.353,-0.275,-0.194,-0.113,-0.031,0.052,0.134,0.215,0.295,0.374,0.45,0.525,0.596,0.663,0.727,0.787,0.842,0.891,0.935,0.973,1.005,1.029,1.046,1.055,1.056,1.047,1.03,1.003,0.966,0.918,0.859,0.789,0.707,0.612],[-0.168,-0.339,-0.49,-0.622,-0.736,-0.833,-0.914,-0.98,-1.032,-1.069,-1.095,-1.108,-1.11,-1.102,-1.084,-1.057,-1.022,-0.98,-0.931,-0.876,-0.816,-0.751,-0.682,-0.609,-0.534,-0.456,-0.376,-0.294,-0.213,-0.13,-0.048,0.033,0.114,0.193,0.27,0.344,0.416,0.485,0.551,0.613,0.671,0.725,0.774,0.819,0.859,0.893,0.922,0.945,0.963,0.975,0.981,0.981,0.975,0.962,0.943,0.918,0.887,0.849,0.805,0.754,0.698],[-0.299,-0.363,-0.435,-0.513,-0.593,-0.673,-0.75,-0.823,-0.891,-0.951,-1.003,-1.046,-1.078,-1.1,-1.111,-1.11,-1.099,-1.076,-1.043,-0.999,-0.945,-0.883,-0.811,-0.732,-0.647,-0.555,-0.459,-0.359,-0.257,-0.153,-0.048,0.056,0.158,0.258,0.353,0.444,0.53,0.609,0.681,0.745,0.801,0.848,0.886,0.915,0.935,0.946,0.949,0.944,0.932,0.913,0.89,0.863,0.834,0.805,0.779,0.757,0.743,0.74,0.75,0.779,0.829],[-0.36,-0.332,-0.348,-0.397,-0.47,-0.558,-0.655,-0.754,-0.851,-0.94,-1.02,-1.087,-1.14,-1.177,-1.198,-1.202,-1.189,-1.161,-1.118,-1.061,-0.992,-0.912,-0.822,-0.724,-0.621,-0.513,-0.402,-0.29,-0.179,-0.069,0.037,0.139,0.236,0.327,0.41,0.487,0.556,0.617,0.67,0.716,0.754,0.785,0.81,0.83,0.845,0.855,0.862,0.867,0.87,0.872,0.873,0.874,0.874,0.875,0.874,0.871,0.866,0.856,0.838,0.81,0.768],[-0.366,-0.32,-0.327,-0.375,-0.451,-0.544,-0.648,-0.753,-0.856,-0.95,-1.033,-1.102,-1.155,-1.191,-1.209,-1.211,-1.195,-1.163,-1.116,-1.056,-0.984,-0.901,-0.81,-0.711,-0.608,-0.5,-0.391,-0.281,-0.173,-0.066,0.037,0.136,0.23,0.318,0.399,0.474,0.542,0.603,0.658,0.705,0.746,0.78,0.809,0.832,0.85,0.864,0.874,0.881,0.885,0.886,0.886,0.883,0.879,0.874,0.866,0.858,0.847,0.834,0.818,0.798,0.774],[-0.315,-0.623,-0.738,-0.744,-0.702,-0.652,-0.619,-0.616,-0.647,-0.709,-0.796,-0.9,-1.009,-1.113,-1.205,-1.275,-1.319,-1.332,-1.313,-1.261,-1.179,-1.07,-0.939,-0.791,-0.632,-0.469,-0.307,-0.151,-0.007,0.122,0.233,0.324,0.396,0.448,0.484,0.506,0.517,0.523,0.528,0.536,0.55,0.575,0.612,0.663,0.726,0.8,0.879,0.959,1.031,1.089,1.122,1.124,1.088,1.011,0.896,0.75,0.596,0.464,0.407,0.494,0.825],[-0.319,-0.542,-0.643,-0.673,-0.667,-0.652,-0.646,-0.658,-0.693,-0.749,-0.824,-0.912,-1.004,-1.095,-1.176,-1.24,-1.283,-1.299,-1.287,-1.246,-1.175,-1.078,-0.957,-0.817,-0.664,-0.502,-0.339,-0.178,-0.027,0.112,0.233,0.334,0.415,0.475,0.516,0.539,0.549,0.549,0.546,0.543,0.546,0.56,0.587,0.63,0.69,0.765,0.85,0.94,1.027,1.101,1.15,1.164,1.134,1.054,0.923,0.751,0.561,0.393,0.312,0.413,0.829],[-0.316,-0.772,-0.882,-0.825,-0.716,-0.619,-0.566,-0.566,-0.616,-0.705,-0.817,-0.938,-1.056,-1.159,-1.239,-1.292,-1.316,-1.309,-1.273,-1.211,-1.126,-1.021,-0.902,-0.771,-0.632,-0.489,-0.345,-0.204,-0.068,0.06,0.178,0.283,0.374,0.45,0.509,0.553,0.581,0.596,0.601,0.6,0.596,0.595,0.601,0.621,0.657,0.712,0.786,0.876,0.976,1.074,1.157,1.209,1.211,1.145,1.003,0.784,0.512,0.241,0.074,0.183,0.833],[-0.318,-0.264,-0.399,-0.551,-0.655,-0.7,-0.704,-0.695,-0.695,-0.721,-0.778,-0.865,-0.972,-1.086,-1.194,-1.282,-1.339,-1.359,-1.339,-1.279,-1.183,-1.058,-0.912,-0.753,-0.591,-0.432,-0.282,-0.144,-0.022,0.085,0.178,0.258,0.328,0.39,0.445,0.495,0.54,0.579,0.611,0.636,0.653,0.662,0.667,0.672,0.681,0.702,0.741,0.804,0.892,1.001,1.119,1.226,1.29,1.274,1.141,0.865,0.45,-0.034,-0.409,-0.325,0.834],[-0.317,-1.234,-1.263,-1.003,-0.737,-0.569,-0.513,-0.544,-0.628,-0.736,-0.848,-0.952,-1.045,-1.124,-1.191,-1.244,-1.281,-1.297,-1.289,-1.252,-1.184,-1.086,-0.959,-0.808,-0.642,-0.468,-0.296,-0.134,0.01,0.133,0.231,0.306,0.36,0.4,0.431,0.459,0.489,0.524,0.564,0.608,0.651,0.689,0.717,0.734,0.739,0.739,0.743,0.765,0.819,0.914,1.05,1.211,1.357,1.425,1.333,0.995,0.368,-0.486,-1.274,-1.294,0.835],[-0.317,-9.0,-9.0,-5.145,-1.42,0.52,0.939,0.479,-0.267,-0.914,-1.294,-1.401,-1.321,-1.168,-1.036,-0.983,-1.02,-1.123,-1.246,-1.341,-1.367,-1.301,-1.143,-0.912,-0.641,-0.366,-0.123,0.063,0.179,0.229,0.231,0.209,0.192,0.204,0.258,0.357,0.488,0.628,0.749,0.823,0.833,0.778,0.675,0.56,0.478,0.478,0.588,0.809,1.095,1.363,1.497,1.389,0.996,0.402,-0.119,-0.093,1.051,3.656,7.129,8.63,0.834],[-0.317,-9.0,-7.986,-4.355,-1.297,0.332,0.703,0.325,-0.316,-0.888,-1.238,-1.351,-1.297,-1.17,-1.056,-1.007,-1.037,-1.128,-1.24,-1.328,-1.352,-1.291,-1.141,-0.918,-0.651,-0.377,-0.131,0.06,0.183,0.238,0.242,0.218,0.196,0.201,0.25,0.346,0.478,0.623,0.751,0.833,0.847,0.791,0.681,0.555,0.462,0.455,0.569,0.806,1.12,1.412,1.553,1.416,0.947,0.247,-0.355,-0.281,1.174,4.446,8.809,9.0,0.834]],"err":[[0.207,0.329],[0.1972,0.342],[0.0644,0.151],[0.0612,0.153],[0.0491,0.135],[0.0439,0.152],[0.0438,0.149],[0.0189,0.163],[0.0183,0.157],[0.0166,0.168],[0.0145,0.166],[0.0133,0.332],[0.0,8.813],[0.0,9.067]],"ridge":[[-0.317,-0.791,-0.874,-0.805,-0.704,-0.627,-0.591,-0.599,-0.645,-0.72,-0.815,-0.92,-1.027,-1.127,-1.212,-1.276,-1.314,-1.321,-1.297,-1.242,-1.157,-1.048,-0.918,-0.774,-0.621,-0.466,-0.313,-0.169,-0.036,0.084,0.189,0.278,0.354,0.416,0.468,0.51,0.545,0.574,0.597,0.617,0.633,0.647,0.659,0.672,0.689,0.715,0.753,0.811,0.89,0.99,1.105,1.217,1.298,1.306,1.19,0.903,0.426,-0.186,-0.725,-0.704,0.834],[-0.317,-0.836,-0.933,-0.848,-0.717,-0.61,-0.557,-0.562,-0.618,-0.711,-0.825,-0.945,-1.061,-1.16,-1.238,-1.289,-1.312,-1.305,-1.269,-1.208,-1.123,-1.019,-0.899,-0.767,-0.627,-0.484,-0.34,-0.199,-0.065,0.061,0.175,0.277,0.364,0.437,0.494,0.538,0.569,0.589,0.599,0.604,0.607,0.611,0.62,0.639,0.671,0.718,0.783,0.863,0.956,1.052,1.142,1.207,1.227,1.181,1.046,0.813,0.492,0.139,-0.118,-0.031,0.833],[-0.318,-0.834,-0.925,-0.835,-0.704,-0.602,-0.556,-0.57,-0.634,-0.733,-0.849,-0.97,-1.081,-1.175,-1.245,-1.287,-1.3,-1.285,-1.242,-1.176,-1.088,-0.984,-0.866,-0.738,-0.605,-0.469,-0.335,-0.204,-0.079,0.037,0.144,0.239,0.322,0.393,0.452,0.499,0.536,0.565,0.587,0.605,0.621,0.638,0.66,0.689,0.726,0.774,0.833,0.9,0.974,1.046,1.109,1.149,1.151,1.1,0.982,0.792,0.542,0.275,0.089,0.168,0.83],[-0.327,-0.525,-0.582,-0.588,-0.591,-0.612,-0.656,-0.722,-0.802,-0.888,-0.973,-1.048,-1.111,-1.156,-1.183,-1.191,-1.179,-1.149,-1.102,-1.041,-0.967,-0.883,-0.79,-0.691,-0.588,-0.483,-0.377,-0.272,-0.169,-0.069,0.026,0.117,0.202,0.281,0.354,0.422,0.484,0.54,0.592,0.64,0.685,0.727,0.768,0.807,0.845,0.883,0.919,0.954,0.984,1.008,1.022,1.02,0.998,0.95,0.874,0.769,0.644,0.522,0.448,0.503,0.822],[-0.321,-0.323,-0.377,-0.463,-0.564,-0.669,-0.77,-0.861,-0.939,-1.001,-1.048,-1.079,-1.095,-1.097,-1.086,-1.063,-1.03,-0.987,-0.937,-0.88,-0.817,-0.75,-0.679,-0.604,-0.528,-0.45,-0.371,-0.291,-0.211,-0.131,-0.052,0.026,0.103,0.179,0.252,0.325,0.395,0.462,0.528,0.591,0.65,0.707,0.76,0.809,0.854,0.894,0.927,0.954,0.973,0.982,0.981,0.969,0.943,0.905,0.854,0.794,0.73,0.675,0.647,0.676,0.809],[-0.291,-0.455,-0.589,-0.694,-0.776,-0.836,-0.878,-0.904,-0.917,-0.919,-0.912,-0.896,-0.874,-0.846,-0.814,-0.778,-0.739,-0.698,-0.655,-0.61,-0.564,-0.517,-0.469,-0.42,-0.371,-0.322,-0.273,-0.223,-0.174,-0.124,-0.074,-0.025,0.025,0.075,0.124,0.174,0.223,0.273,0.322,0.371,0.419,0.468,0.515,0.563,0.609,0.655,0.698,0.741,0.78,0.817,0.85,0.879,0.902,0.919,0.928,0.928,0.918,0.898,0.867,0.827,0.781],[-0.306,-0.277,-0.252,-0.23,-0.211,-0.195,-0.181,-0.168,-0.157,-0.146,-0.137,-0.129,-0.122,-0.115,-0.108,-0.102,-0.097,-0.091,-0.086,-0.082,-0.077,-0.073,-0.068,-0.064,-0.06,-0.056,-0.052,-0.048,-0.045,-0.041,-0.037,-0.033,-0.029,-0.025,-0.02,-0.016,-0.011,-0.007,-0.001,0.004,0.009,0.015,0.022,0.029,0.036,0.044,0.053,0.063,0.074,0.087,0.101,0.118,0.137,0.16,0.188,0.221,0.261,0.312,0.375,0.456,0.559]],"rerr":[[0.014,0.213,6771.6],[0.016,0.173,127.8],[0.017,0.16,73.7],[0.031,0.127,15.9],[0.051,0.132,3.1],[0.103,0.209,0.9],[0.487,0.518,0.0]],"bv":{"15":[[0.1788,0.0111,0.2803],[0.1788,0.0161,0.2855],[0.0038,0.0208,0.1154],[0.0038,0.026,0.1208],[0.0,0.0314,0.1225],[0.0,0.0371,0.1281],[0.0,0.0437,0.135],[0.0,0.0511,0.1419],[0.0,0.0647,0.1553],[0.0,0.0839,0.174],[0.0,0.1392,0.2315],[0.0,0.4625,0.5647]],"30":[[0.1724,0.0063,0.2679],[0.1724,0.0088,0.2704],[0.0033,0.0114,0.1053],[0.0033,0.0138,0.1078],[0.0,0.0167,0.1072],[0.0,0.0191,0.1098],[0.0,0.0218,0.1122],[0.0,0.0245,0.115],[0.0,0.0282,0.1185],[0.0,0.0312,0.1217],[0.0,0.0347,0.1253],[0.0,0.0386,0.1293]],"60":[[0.1712,0.0033,0.2656],[0.1712,0.0045,0.2666],[0.0032,0.0059,0.0999],[0.0032,0.0072,0.1014],[0.0,0.0086,0.0994],[0.0,0.0102,0.1008],[0.0,0.0114,0.1018],[0.0,0.0129,0.1036],[0.0,0.0145,0.105],[0.0,0.0162,0.1069],[0.0,0.0176,0.1082],[0.0,0.0188,0.1092]],"120":[[0.1711,0.0016,0.2629],[0.1711,0.0024,0.2637],[0.0032,0.0031,0.0966],[0.0032,0.0037,0.0973],[0.0,0.0045,0.0947],[0.0,0.0051,0.0954],[0.0,0.0059,0.096],[0.0,0.0067,0.0969],[0.0,0.0074,0.0975],[0.0,0.0082,0.0983],[0.0,0.0089,0.0991],[0.0,0.0097,0.1]]},"sp":{"kf":[[1,8,18,19],[6,10,13,17],[2,4,5,14],[7,9,11,16],[0,3,12,15]],"gk":[[6,10,15,18],[4,9,14,19],[3,8,12,17],[1,5,11,16],[0,2,7,13]],"ts":[[[0,1,2,3],[4,5,6,7]],[[0,1,2,3,4,5,6,7],[8,9,10,11]],[[0,1,2,3,4,5,6,7,8,9,10,11],[12,13,14,15]],[[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],[16,17,18,19]]]},"groups":[0,1,0,2,3,1,4,0,2,3,4,1,2,0,3,4,1,2,4,3],"H":[[0.6479,0.6764],[0.6189,0.6576],[0.5917,0.6419],[0.5659,0.6288],[0.5399,0.6174],[0.5159,0.6088],[0.4933,0.6027],[0.4723,0.6005],[0.4527,0.6002],[0.4344,0.6009],[0.4173,0.6037],[0.4011,0.6095],[0.3856,0.6158],[0.3707,0.6222],[0.3564,0.6278],[0.3425,0.6338],[0.3288,0.6406],[0.315,0.6458],[0.3019,0.6516],[0.2889,0.6587],[0.2761,0.662],[0.2634,0.6675],[0.2511,0.6725],[0.239,0.6808],[0.2273,0.6879],[0.216,0.6944],[0.2051,0.6994],[0.1943,0.7046],[0.1839,0.7111],[0.1741,0.7178],[0.1648,0.7261],[0.1558,0.7325],[0.1472,0.7408],[0.1392,0.7497],[0.1313,0.7581],[0.1241,0.7671],[0.1173,0.772],[0.1109,0.7801],[0.1048,0.7885],[0.0991,0.7995]]};
 D.xs=rng(-1,1,61);
 D.bvt=n=>D.bv[n].map(r=>r[0]+r[1]+.09);
 D.bvm=n=>D.bv[n].map(r=>r[2]);
 D.best=a=>a.indexOf(Math.min(...a))+1;
 D.cur=s=>{const e=rng(1,40,40),h=Math.exp,q=hash01;
  const T={H:e.map(t=>[.28+1.1*h(-t/6),.34+1.1*h(-t/6.5)]),
   O:e.map(t=>[.06+1.2*h(-t/7),.5+.95*h(-t/4)+.004*Math.max(0,t-6)**1.5]),
   U:e.map(t=>[.95+.45*h(-t/4),.99+.45*h(-t/4)]),
   L:e.map(t=>{const a=.8+.45*q(t*7);return[a,a+.04+.12*q(t*3+1)]}),
   V:e.map(t=>[.42+1.1*h(-t/6),.3+1.05*h(-t/6)]),
   N:e.map(t=>[.28+1.1*h(-t/6),.34+1.1*h(-t/6.5)+.2*(q(t*5)-.5)]),
   D:e.map(t=>{const a=.3+1.1*h(-t/6)+(t>14?.05*1.45**(t-14):0);return[Math.min(a,1.6),Math.min(a+.06,1.6)]}),
   F:e.map(t=>[.693+.004*(q(t*11)-.5),.695+.006*(q(t*13)-.5)])}[s];
  return T.map((r,i)=>[i+1,r[0],r[1]])};
 return D})();
/* early stopping on a noisy validation curve: the code's curve + noise of sd 0.5/√rows (each epoch measured on a fresh sample), 1,000 runs */
const C16ES=(()=>{const NZ={},RS={},T=C16.H.map(r=>r[1]),mn=Math.min(...T);
 const nz=n=>NZ[n]||(NZ[n]=(()=>{const r=rnd(n*7+1),s=.5/Math.sqrt(n);return[...Array(1000)].map(()=>T.map(t=>t+s*gauss(r)))})());
 return{T,mn,nz,run:(n,p)=>{const k=n+'_'+p;if(RS[k])return RS[k];const h=Array(40).fill(0),st=[],ex=[];
  for(const c of nz(n)){let b=1/0,be=0,s=40;for(let e=1;e<=40;e++){const v=c[e-1];if(v<b){b=v;be=e}else if(e-be>=p){s=e;break}}h[be-1]++;st.push(s);ex.push(T[be-1]-mn)}
  return RS[k]={h:h.map((c,i)=>[i+1,c/10]),stop:qtl(st,.5),early:st.filter(x=>x<10).length/10,ex:ex.reduce((a,b)=>a+b,0)/1000}}}})();
LES[16]={t:'Overfitting and loss curves',
cs:[
{t:'Underfitting and overfitting',
one:`A model can be too simple to follow the pattern, or so flexible that it follows the noise too. To see both, fit polynomials of rising degree ${K(1)} to 15 noisy points. Training error ${K(2)} only ever falls, but validation error ${K(3)} falls and then rises again.`,
fig:{c:3,r:2,n:[['tr',0,0,'Training set','15 noisy points','on','data'],['fit',1,0,'Fit degree d','least squares','on','fn',1],['te',2,0,'Training error','on seen points','on','metric',2],['va',0,1,'Validation set','200 new points','on','data'],['ve',2,1,'Validation error','on new points','on','metric',3]],
 e:[['tr','fit','off'],['fit','te','off'],['fit','ve','off'],['va','ve','off']]},
num:{h:`Degree 5: validation ${K(3)} 0.135. Degree 14 hits all 15: training ${K(2)} 0.000, validation 9.07`,il:1},
plot:{alt:'The data of the code: 15 training points from sin(3x) plus noise (σ = 0.3), and the least-squares polynomial of the chosen degree. Dashed: the true sin(3x).',in:[{k:'d',l:'Degree',min:1,max:14,step:1,v:3}],
 x:{min:-1,max:1,l:'x',t:[-1,-.5,0,.5,1]},y:{min:-2,max:2,t:[-2,-1,0,1,2]},
 d:v=>[{k:'line',p:C16.xs.map(x=>[x,Math.sin(3*x)]),c:'mut',dash:1},{k:'line',p:C16.xs.map((x,i)=>[x,C16.fit[v.d-1][i]]),c:1,w:2.4},...C16.xtr.map((x,i)=>({k:'dot',x,y:C16.ytr[i],c:2,r:4}))],
 out:v=>{const[tr,va]=C16.err[v.d-1];return`Degree ${v.d}: training <b>${nf(tr,3)}</b> · validation <b>${nf(va,3)}</b> → ${tr>.15?ok('underfitting: both high',0):va>.2?ok('overfitting: it fits the noise',0):ok(v.d===5?'lowest validation error':'about right',1)}`}},
fx:`A flexible model trained on few rows learns the noise, and its training error then looks perfect. Slide the degree to 14: the curve passes through every point, yet validation error is 9.07. So you choose the complexity by validation error ${K(3)}, never by training error ${K(2)}. If you need the flexible model, add rows or regularize it instead.`,
code:{src:`import numpy as np
rng = np.random.default_rng(0)
f = lambda x: np.sin(3 * x)              # the truth
x_tr = np.linspace(-1, 1, 15)
x_va = rng.uniform(-1, 1, 200)
y_tr = f(x_tr) + rng.normal(0, 0.3, 15)  # σ = 0.3
y_va = f(x_va) + rng.normal(0, 0.3, 200)
P = np.polynomial.Polynomial

for d in [1, 5, 14]:
1|    # fit degree d: least squares
1|    p = P.fit(x_tr, y_tr, deg=d)
2|    # training error: on the seen points
2|    tr = np.mean((p(x_tr) - y_tr) ** 2)
3|    # validation error: on 200 new points
3|    va = np.mean((p(x_va) - y_va) ** 2)
    print(d, round(tr, 3), round(va, 3))
# 1 0.207 0.329    underfitting
# 5 0.049 0.135    about right
# 14 0.0 9.067     overfitting`}},

{t:'Reading train and validation curves',
one:'Training loss alone cannot show overfitting, because it keeps falling either way. So you log training and validation loss every epoch and read the two shapes together. If training falls while validation rises, the model overfits from the validation minimum on.',
fig:{c:2,r:4,n:[['q1',0,0,'Both high, flat','train ≈ validation','','metric'],['a1',1,0,'Underfitting','bigger model, longer','on','fn'],['q2',0,1,'Validation rises','train still falls','hot','metric'],['a2',1,1,'Overfitting','stop early, regularize','hot','fn'],['q3',0,2,'Jumps, or NaN','no downward trend','','metric'],['a3',1,2,'LR too high','or a bug: lower, clip','on','fn'],['q4',0,3,'Val below train','for the whole run','','metric'],['a4',1,3,'Check first','dropout, leak, split','on','fn']],
 e:[['q1','a1','go'],['q2','a2','go'],['q3','a3','go'],['q4','a4','go']]},
num:{h:'Gap = val − train loss; stop at the validation minimum, not when the gap first grows',calc:1},
plot:{alt:'Illustrative shapes of training (grey, dashed) and validation (accent) loss per epoch.',in:[{k:'s',l:'Pattern',opts:[['H','healthy'],['O','overfitting'],['U','underfitting'],['L','LR too high'],['V','val < train'],['N','noisy val'],['D','diverges'],['F','flat']],v:0}],
 x:{min:1,max:40,l:'epoch',t:[1,10,20,30,40]},y:{min:0,max:1.6,l:'loss',t:[0,.4,.8,1.2,1.6]},
 d:v=>{const p=C16.cur(v.s),o=[{k:'line',p:p.map(r=>[r[0],r[1]]),c:'mut',dash:1,l:'train'},{k:'line',p:p.map(r=>[r[0],r[2]]),c:'ac',w:2.4,l:'validation'}];
  if(v.s==='O'){const b=C16.best(p.map(r=>r[2]));o.push({k:'vx',x:b,l:'overfitting starts',c:'hot'},{k:'dot',x:b,y:p[b-1][2],c:'hot'})}return o},
 out:v=>{const p=C16.cur(v.s),b=C16.best(p.map(r=>r[2]));return{H:'Healthy: both fall and flatten, small gap → keep this run',
  O:`Overfitting from epoch <b>${b}</b>: train falls, validation rises → ${ok('stop early, regularize',0)}`,
  U:'Underfitting: both high and flat → bigger model, better features, less regularization',
  L:ok('Learning rate too high: jumps, no trend → lower it, warmup, clip gradients',0),
  V:'Val below train: dropout or strong augmentation only in training, epoch-averaged train loss, or an easy or leaked val set',
  N:'Noisy validation: too few validation rows → more rows, or wait a few epochs before stopping',
  D:ok('Diverges: loss shoots up, then NaN → LR far too high or a bug (see the NaN case in 20.6)',0),
  F:ok('Flat from epoch 1 at ln 2 ≈ 0.69: nothing is learned → a bug: labels, no opt.step(), LR far too low',0)}[v.s]}},
fx:`The usual mistake is to watch only training loss, which keeps falling while the model gets worse on new data. The opposite mistake is to react to one noisy validation point, which can fake a rise. So plot both curves for the whole run and save the weights from the epoch with the lowest validation loss, not the last one. Switch the pattern in the plot to see each shape.`,
},

{t:'Bias and variance',
one:`Imagine fitting the same kind of model on many random training sets. Bias ${K(1)} is how far their average fit sits from the truth, which happens when the model is too simple. Variance ${K(2)} is how much the fits disagree, which happens when it is too flexible.`,
fig:{c:3,r:3,n:[['b',0,0,'Bias²','model too simple','on','metric',1],['v',0,1,'Variance','fit moves with data','on','metric',2],['n',0,2,'Noise σ²','in the labels: 0.09','','metric'],['t',2,1,'Expected error','on new data','on','metric',3]],
 e:[['b','t','off'],['v','t','off'],['n','t','off']]},
num:{h:`E[(y − ŷ(x))²] = bias² ${K(1)} + variance ${K(2)} + σ² ${K(3)}, over training sets, at fixed x`,src:['Wikipedia: bias–variance tradeoff','https://en.wikipedia.org/wiki/Bias%E2%80%93variance_tradeoff']},
plot:{alt:'As in the code: 300 training sets of n evenly spaced points from sin(3x) + noise (σ = 0.3), a polynomial fit per degree, everything averaged over x in [−1, 1]. Line: the sum bias² + variance + σ². Dots: test error measured on fresh noisy labels.',in:[{k:'n',l:'Training rows',opts:[[15,'15'],[30,'30'],[60,'60'],[120,'120']],v:0}],
 x:{min:1,max:12,l:'polynomial degree',t:[1,3,5,7,9,12]},y:{min:0,max:.6,t:[0,.2,.4,.6]},
 d:v=>{const B=C16.bv[v.n],t=C16.bvt(v.n),b=C16.best(t);return[{k:'hy',y:.09,l:'σ² = 0.09',c:'mut'},{k:'line',p:B.map((r,i)=>[i+1,r[0]]),c:1,l:'bias²'},{k:'line',p:B.map((r,i)=>[i+1,r[1]]),c:2,l:'variance'},{k:'line',p:t.map((y,i)=>[i+1,y]),c:3,w:3,l:'sum of the three'},...C16.bvm(v.n).map((y,i)=>({k:'dot',x:i+1,y,c:3,r:3}))]},
 out:v=>{const B=C16.bv[v.n],t=C16.bvt(v.n),b=C16.best(t);return`n = ${v.n}: lowest error <b>${nf(t[b-1],3)}</b> (measured ${nf(C16.bvm(v.n)[b-1],3)}) at degree <b>${b}</b> · degree 12 variance <b>${nf(B[11][1],3)}</b> → more rows shrink variance`}},
fx:`The two problems need opposite fixes, so diagnose first. With high bias, more data does not help, because even the average fit is wrong; you need a richer model or better features. With high variance, more data and regularization do help, because they make the fits agree. Raise the training rows in the plot and watch variance ${K(2)} shrink at high degrees.`,
code:{src:`import numpy as np
rng = np.random.default_rng(0)
f = lambda x: np.sin(3 * x)
P = np.polynomial.Polynomial
x = np.linspace(-1, 1, 15)
x_te = np.linspace(-1, 1, 101)
Y = f(x) + rng.normal(0, 0.3, (300, 15))  # 300 sets
Y_te = f(x_te) + rng.normal(0, 0.3, (300, 101))

for d in [1, 5, 12]:
    pred = np.array([P.fit(x, y, d)(x_te) for y in Y])
    avg_fit = P.fit(x, f(x), d)(x_te)  # exact bias
1|    # bias²: how far the average fit is from f
1|    bias2 = np.mean((avg_fit - f(x_te)) ** 2)
2|    # variance: how much the 300 fits disagree
2|    var = np.mean(pred.var(0))
3|    # expected error: measured on new noisy labels
3|    err = np.mean((pred - Y_te) ** 2)
    s = bias2 + var + 0.09
    print(d, *np.round([bias2, var, s, err], 4))
# 1 0.1788 0.0111 0.2799 0.2803
# 5 0.0 0.0314 0.1214 0.1225
# 12 0.0 0.4625 0.5525 0.5647`}},

{t:'Regularization: L1, L2, dropout and more',
one:`With few rows, a flexible model fits the noise along with the signal. Regularization holds it back on purpose. The classic form is a penalty on the weights: L2 ${K(1)} shrinks them all, and L1 ${K(3)} pushes the small ones to exactly 0. Weight decay ${K(2)} shrinks weights in each step, dropout zeroes random units, and early stopping keeps the best epoch.`,
fig:{c:3,r:2,n:[['l2',0,0,'L1 / L2 penalty','+ α·Σ|w| or + α·Σw²','on','fn',1],['wd',1,0,'Weight decay','shrink w each step','on','fn',2],['do',2,0,'Dropout','zero random units','on','fn'],['aug',0,1,'Augmentation','altered copies of rows','','data'],['m',1,1,'Model','smoother fit','on','model'],['es',2,1,'Early stopping','keep best val epoch','','fn']],
 e:[['l2','m','off'],['wd','m','off'],['do','m','off'],['aug','m','off'],['es','m','off']]},
num:{h:`Ridge minimizes Σ(y − ŷ)² + α·Σw² ${K(1)}`,src:['scikit-learn Ridge docs','https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.Ridge.html']},
plot:{alt:'The data of the code: a degree-14 polynomial fitted with Ridge at the chosen α (features standardized). Dashed: the true sin(3x).',in:[{k:'a',l:'α',opts:[[0,'0.000001'],[1,'0.0001'],[2,'0.001'],[3,'0.01'],[4,'0.1'],[5,'1'],[6,'100']],v:3}],
 x:{min:-1,max:1,l:'x',t:[-1,-.5,0,.5,1]},y:{min:-2,max:2,t:[-2,-1,0,1,2]},
 d:v=>[{k:'line',p:C16.xs.map(x=>[x,Math.sin(3*x)]),c:'mut',dash:1},{k:'line',p:C16.xs.map((x,i)=>[x,C16.ridge[v.a][i]]),c:1,w:2.4},...C16.xtr.map((x,i)=>({k:'dot',x,y:C16.ytr[i],c:'ac',r:4}))],
 out:v=>{const[tr,va,w]=C16.rerr[v.a];return`Training <b>${nf(tr,3)}</b> · validation <b>${nf(va,3)}</b> · Σw² <b>${nf(w,1)}</b> → ${v.a<2?ok('too weak: still overfits',0):v.a>4?ok('too strong: underfits',0):ok(v.a===3?'lowest validation error':'about right',1)}`}},
fx:`A penalty compares weights, but a weight depends on the unit of its feature: a price in cents needs a weight 100 times smaller than in euros, so it is penalized far less. So scale the features first, inside the Pipeline as the code does. Then tune α on validation data, because a penalty can also go too far: α = 100 underfits (validation 0.518). Weight decay equals an L2 penalty only with plain SGD (wd = 2α); with Adam, use AdamW (21.1).`,
code:{src:`import numpy as np, torch
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import (
    PolynomialFeatures as PF, StandardScaler)
from sklearn.linear_model import Lasso, Ridge
rng = np.random.default_rng(0)
f = lambda x: np.sin(3 * x)
x_tr = np.linspace(-1, 1, 15)[:, None]
x_va = rng.uniform(-1, 1, (200, 1))
y_tr = f(x_tr[:, 0]) + rng.normal(0, 0.3, 15)
y_va = f(x_va[:, 0]) + rng.normal(0, 0.3, 200)
for a in [1e-6, 1e-2, 100]:            # degree 14
1|    # L2 penalty: Ridge adds α·Σw² to the loss
1|    m = make_pipeline(PF(14), StandardScaler(),
1|                      Ridge(alpha=a)).fit(x_tr, y_tr)
    va = np.mean((m.predict(x_va) - y_va) ** 2)
    print(a, round(va, 3))    # 0.213, 0.127, 0.518
2|# weight decay: shrink w each step
2|w = torch.ones(1, requires_grad=True)
2|opt = torch.optim.SGD([w], lr=0.1, weight_decay=0.1)
2|(0 * w).sum().backward(); opt.step()
2|print(w.item())    # 0.99: shrinks with zero gradient
3|# L1 penalty: Lasso adds α·Σ|w| (loss scaled 1/2n)
3|m.steps[-1] = ("l1", Lasso(alpha=0.01))
3|print((m.fit(x_tr, y_tr)[-1].coef_ != 0).sum())  # 5`}},

{t:'Validation and cross-validation',
one:`A score on rows you tuned on is too optimistic, because you kept the settings that happened to do well there. So you lock a test set away first ${K(1)}, tune with k-fold cross-validation on the rest ${K(2)}, and score the test set once ${K(4)}. For time data, validate on later rows ${K(3)}.`,
fig:{c:3,r:2,n:[['all',0,0,'All rows','300','on','data'],['dev',1,0,'Dev set','80%','on','data'],['cv',2,0,'5-fold CV','choose α','on','fn',2],['te',1,1,'Test set','20%, locked away','on','data',1],['fin',2,1,'Final score','once, at the end','on','metric',4]],
 e:[['all','dev','off'],['all','te','off'],['dev','cv','off'],['cv','fin','off'],['te','fin','off']]},
num:{h:'5 folds: each row is validated once and trained on 4 times; report mean ± std',calc:1},
plot:{alt:'Real splits from scikit-learn on 20 rows (columns); each row of cells is one round. Letters: the user each data row belongs to.',in:[{k:'s',l:'Split',opts:[['kf','KFold, shuffled'],['gk','GroupKFold by user'],['ts','TimeSeriesSplit']],v:0}],
 x:{min:.5,max:20.5,l:'data rows (in time order)',t:[1,5,10,15,20]},y:{min:.5,max:5.5,l:'round',t:[1,2,3,4,5],f:v=>String(6-v)},
 d:v=>{const S=C16.sp[v.s],L='ABCDE',o=[];S.forEach((f,j)=>{const va=v.s==='ts'?f[1]:f,tr=v.s==='ts'?f[0]:null;
  for(let i=0;i<20;i++){const isV=va.includes(i),isT=tr?tr.includes(i):!isV;o.push({k:'cell',x:i+1,y:5-j,w:1,h:1,v:isV?.9:isT?.3:0,c:isV?(v.s==='ts'?3:2):'mut',l:v.s==='ts'?undefined:L[C16.groups[i]]})}});return o},
 out:v=>({kf:ok('KFold: user A sits in training and validation in the same round → per-user leak',0),gk:ok('GroupKFold: each user is wholly in training or wholly in validation',1),ts:ok('TimeSeriesSplit: train on the past, validate on the next block; never the reverse',1)})[v.s]},
fx:`Any score you optimized against is biased upward, and that includes the best cross-validation score after many tries. So you report the locked test score ${K(4)}, once. For time data the test set is the latest 20%, not a random sample. With too few rows for a test set, use nested cross-validation. Switch the split in the plot to see plain KFold put one user on both sides.`,
code:{src:`from sklearn.datasets import make_regression
from sklearn.linear_model import Ridge
from sklearn.model_selection import (KFold,
    TimeSeriesSplit, cross_val_score,
    train_test_split)
X, y = make_regression(300, 50, n_informative=10,
                       noise=50, random_state=0)

1|# test set: 20%, locked away
1|X_dev, X_te, y_dev, y_te = train_test_split(
1|    X, y, test_size=0.2, random_state=0)
2|# 5-fold CV on the dev set: choose α
2|kf = KFold(5, shuffle=True, random_state=0)
2|for a in [0.1, 10, 1000]:     # α = 10 wins: R² 0.904
2|    s = cross_val_score(Ridge(a), X_dev, y_dev, cv=kf)
2|    print(a, s.mean().round(3), s.std().round(3))
3|# time split: later rows validate (if in time order)
3|for tr, va in TimeSeriesSplit(4).split(X_dev):
3|    print(len(tr), len(va))    # 48 48, 96 48, ...
4|# final score: once, at the end
4|best = Ridge(alpha=10).fit(X_dev, y_dev)
4|print(round(best.score(X_te, y_te), 3))  # 0.81, once`}},

{k:1,t:'Case: val loss rises after epoch 9',
one:'Training loss keeps falling, but validation loss is lowest at epoch 9 and then climbs. The training data has 20% flipped labels, so the likely story is that the model has started to fit them. You need to decide when to stop and which weights to keep.',
fig:{c:3,r:2,n:[['tr',0,0,'Training loss','0.65 → 0.10','on','metric'],['va',0,1,'Validation loss','lowest at epoch 9','hot','metric'],['es',1,0.5,'Early stopping','wait 5 epochs','on','fn',2],['ck',2,0,'Checkpoint','best weights so far','on','db',1],['rs',2,1,'Restore','load epoch 9','on','fn',3]],
 e:[['tr','es','off'],['va','es','off'],['es','ck','off'],['ck','rs','off']]},
num:{h:`Patience 5: stop at epoch 14 ${K(2)}, restore epoch 9 ${K(3)}`,il:1},
plot:{alt:'The code’s training and validation loss over 40 epochs (grey dashed, blue), plus noise of sd 0.5/√rows when each epoch is scored on a fresh sample of validation rows (illustrative). Dots: one noisy run. Shaded: where 1,000 such runs restore their checkpoint.',in:[{k:'p',l:'Patience',min:1,max:10,step:1,v:5},{k:'n',l:'Validation rows',opts:[[100,'100'],[1000,'1,000'],[10000,'10,000']],v:1}],
 x:{min:1,max:40,l:'epoch',t:[1,10,20,30,40]},y:{min:0,max:.8,l:'loss',t:[0,.4,.8]},y2:{min:0,max:100,l:'% runs',t:[0,50,100]},
 d:v=>{const R=C16ES.run(v.n,v.p),H=C16.H;return[{k:'area',p:R.h.flatMap(q=>[[q[0]-.5,q[1]],[q[0]+.5,q[1]]]),ax:2,c:1,op:.3},{k:'line',p:H.map((r,i)=>[i+1,r[0]]),c:'mut',dash:1,l:'train'},{k:'line',p:H.map((r,i)=>[i+1,r[1]]),c:'ac',w:2.4,l:'validation'},
  {k:'sc',p:C16ES.nz(v.n)[0].map((y,i)=>[i+1,Math.min(.8,y)]),c:'ac',r:2},{k:'vx',x:9,c:'mut',l:'true best 9'},{k:'vx',x:R.stop,c:2,l:'median stop'}]},
 out:v=>{const R=C16ES.run(v.n,v.p);return`Median stop: epoch <b>${nf(R.stop)}</b> · <b>${nf(R.early,1)}%</b> of runs stop before epoch 10 ${ok(R.early<5?'patience covers the noise':'stopped by noise',R.early<5)} · kept checkpoint +<b>${nf(R.ex,4)}</b> above the true best`}},
fx:`You see validation loss turn up at epoch 9 while training loss keeps falling. First check that the rise is real and not noise: it should last several epochs while the gap to training loss keeps growing. Here it does, so you stop with patience ${K(2)}, save the best checkpoint ${K(1)} and restore it ${K(3)}. Then add weight decay or dropout, or get more or cleaner rows. In the plot, cut the validation rows to 100 and see a short patience stop on noise.`,
say:"Validation loss bottoms out at epoch 9 while training loss keeps falling, so I'd stop early with some patience and restore the epoch-9 checkpoint. Then I'd try weight decay or cleaner labels, because the rise looks like the model fitting the flipped labels.",
code:{src:`import copy, torch
from torch import nn
torch.manual_seed(0)
X, flip = torch.randn(1200, 20), torch.rand(1200) < .2
y = ((X[:, 0] + X[:, 1] > 0) ^ flip).float()  # noisy
Xt, yt, Xv, yv = X[:200], y[:200], X[200:], y[200:]
net = nn.Sequential(nn.Linear(20, 128), nn.ReLU(),
                    nn.Linear(128, 1), nn.Flatten(0))
opt = torch.optim.Adam(net.parameters(), lr=3e-3)
bce = nn.BCEWithLogitsLoss()
best, best_ep, patience = float("inf"), 0, 5
for ep in range(1, 101):
    for i in torch.randperm(200).split(50):
        opt.zero_grad()
        bce(net(Xt[i]), yt[i]).backward(); opt.step()
    with torch.no_grad(): v = bce(net(Xv), yv).item()
1|    # checkpoint: save the best weights so far
1|    if v < best:
1|        best, best_ep = v, ep
1|        state = copy.deepcopy(net.state_dict())
2|    # early stopping: no gain for 5 epochs
2|    elif ep - best_ep >= patience: break
3|net.load_state_dict(state)  # restore: load epoch 9
print(best_ep, ep, round(best, 3))    # 9 14 0.6`}}]};
TERMS_X.push(
 ['nested CV','Cross-validation inside cross-validation: inner folds pick the settings, outer folds score that whole choice.'],
 ['overfit(?:s|ting|ted)?','The model learns the noise in its training rows: training error is low, error on new data is high.'],
 ['underfit(?:s|ting|ted)?','The model is too simple or trained too little: error is high on training and on new data.'],
 ['validation (?:set|rows|data)|val set','Held-out rows used to choose settings and the stopping epoch; the model never trains on them.'],
 ['test set','Held-out rows used once, at the end, to report the final score; never used to choose anything.'],
 ['dev set','The rows left after the test set is removed; split into training and validation folds.'],
 ['regulariz(?:e|ation|ed|ing)','Anything that limits how closely a model can fit its training rows, so it does better on new data.'],
 ['weight decay','Shrinks every weight a little each step: w ← w − lr·wd·w. With SGD it equals an L2 penalty; AdamW applies it separately.'],
 ['L2 penalty','Adds α·Σw² to the loss, so large weights cost extra (scikit-learn Ridge form).'],
 ['L1|Lasso','Penalty α·Σ|w|: pushes small weights to exactly 0.'],
 ['Ridge','Linear regression with an L2 penalty α·Σw² (scikit-learn: Ridge(alpha)).','c'],
 ['early stopping','Stop training when validation loss has not improved for a set number of epochs; keep the best weights.'],
 ['augmentation','Extra training rows made by changing existing ones in ways that keep the label, e.g. flip or crop an image.'],
 ['cross-validation','Split the data into k folds; train on k − 1 and validate on the one left, k times; average the scores.'],
 ['k-fold','One of k equal parts of the rows in cross-validation; each part is the validation set once.'],
 ['StratifiedKFold|stratified','Folds that each keep the same share of every class as the full data.'],
 ['GroupKFold|group folds?','Folds that keep all rows of one group, e.g. one user, on the same side.'],
 ['TimeSeriesSplit','Folds that always train on earlier rows and validate on the block right after them.'],
 ['bias²','Error from a model too simple for the truth: how far its average prediction is from the true value.'],
 ['noise σ²|σ²(?!/)','Variance of the label noise: error that no model can remove.'],
 ['LR','Learning rate: the step size of each optimizer update.','c'],
 ['patience','In early stopping: how many epochs without a new best validation loss to wait before stopping.'],
 ['checkpoint','A saved copy of the model weights, e.g. from the epoch with the best validation loss.'],
 ['least squares','Choose the parameters that minimize the sum of squared errors on the training rows.']);

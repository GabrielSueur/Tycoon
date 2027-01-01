// Routes, chemins et postes de travail
/* ================= RÈGLES ================= */
function relink(){ // carrefours reliés à la base
  const h=port();HEART=new Set(h?under('port',h.x,h.y):[]);R=new Set(S.paths);L=new Set(RIMN);LS=new Set();const q=[...RIMN];
  while(q.length){const n=q.pop(),x=nx_(n),y=ny_(n);for(const[i,j]of NEAR){const u=x+i,v=y+j;if(!onMap(u,v))continue;const m=node(u,v),g=seg(n,m);if(!R.has(g))continue;LS.add(g);if(!L.has(m)){L.add(m);q.push(m)}}}
  ROADS=null}
let ROADS=null;
/* chemin le moins cher entre des carrefours de départ [carrefour, coût] et une arrivée : goal(n) donne son coût, ou undefined */
const wD=new Float64Array(M*M),wP=new Int16Array(M*M),wS=new Uint8Array(M*M);
function way(from,goal,cost){wD.fill(1e9);wS.fill(0);const H=[];
  const push=(d,n)=>{let i=H.length;H.push([d,n]);while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}};
  const pop=()=>{const o=H[0],e=H.pop();if(H.length){H[0]=e;let i=0;for(;;){let k=i*2+1;if(k>=H.length)break;if(k+1<H.length&&H[k+1][0]<H[k][0])k++;if(H[i][0]<=H[k][0])break;[H[i],H[k]]=[H[k],H[i]];i=k}}return o};
  for(const[n,d]of from)if(d<wD[n]){wD[n]=d;wP[n]=-1;push(d,n)}
  let best=1e9,end=-1;while(H.length){const[d,n]=pop();if(wS[n])continue;if(d>=best)break;wS[n]=1;const g=goal(n);if(g!==undefined&&d+g<best){best=d+g;end=n}
    const x=nx_(n),y=ny_(n),pr=wP[n];for(const[i,j]of NEAR){const u=x+i,v=y+j;if(!onMap(u,v))continue;const m=node(u,v),w=d+cost(seg(n,m))+(pr>=0&&n-pr!==m-n?.03:0);if(w<wD[m]){wD[m]=w;wP[m]=n;push(w,m)}}}
  if(end<0)return null;const o=[];for(let n=end;n>=0;n=wP[n])o.unshift(n);return o}
const stroll=g=>R.has(g)||RIMS.has(g)?.5:wet(g)?60:1, paved=g=>R.has(g)||RIMS.has(g)?.02:wet(g)?2.5:1, only=g=>LS.has(g)||RIMS.has(g)?1:1e6;
const segs=p=>p.slice(1).map((n,i)=>seg(p[i],n)), lenOf=p=>{let l=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return l};
const wall=(a,b,u,v)=>{const x=(a+u)/2,y=(b+v)/2,X=Math.floor(x),Y=Math.floor(y),i=x-X,j=y-Y;if(i<.08||j<.08||i>.92||j>.92||!inside(X,Y))return 0;const q=at(X,Y);return q&&q.t!=='park'&&q.t!=='plaza'||!plaza()&&X>=BX&&X<BX+2&&Y>=BY&&Y<BY+2||G[key(X,Y)]?.k==='rock'||G[key(X,Y)]?.k==='eau'?40:0}; // traverse un bâtiment ?
function steps(a,b,u,v){ // carrefours à suivre à pied entre deux points
  if(Math.hypot(u-a,v-b)<1.3&&!wall(a,b,u,v))return[];const near=(x,y)=>corners(Math.max(0,Math.min(N-1,Math.floor(x))),Math.max(0,Math.min(N-1,Math.floor(y)))).map(n=>[n,Math.hypot(nx_(n)-x,ny_(n)-y)+wall(x,y,nx_(n),ny_(n))]),to=new Map(near(u,v));
  return way(near(a,b),n=>to.get(n),stroll)||[]}
const melted=q=>S.soil[key(q.x,q.y)]>=1, worn=b=>b.t==='drill'&&!b.pump&&melted(b); // glace fondue : la foreuse tourne au ralenti jusqu'à devenir une pompe
const half=b=>b.site||worn(b)?.5:1, yard=()=>sites().filter(b=>!b.site.pump).length>=SITES, sites=()=>S.b.filter(b=>b.site), maxL=b=>B[b.t].uniq||b.t==='port'?1:b.t==='module'&&S.era?4:3;
const linked=b=>b.on!==false&&around(b).some(n=>L.has(n));
const WORKS=b=>{const d=B[b.t];return d.sell?70:d.fam==='pla'?90:d.cut?85:!d.make?80:S[Object.keys(d.make)[0]]};
function staff(){ // les colons vont d'abord là où la réserve est la plus basse, sans changer de poste pour rien
  let free=S.pop-S.folk.filter(f=>f.ill).length;const off=b=>S.folk.filter(f=>f.ill&&same(f.pj,b)).length,work=S.b.filter(b=>B[b.t].jobs&&linked(b)).map(b=>[WORKS(b)-(b.w?30:0),b]).sort((a,b)=>a[0]-b[0]);
  for(const b of S.b)b.w=0;for(const[,b]of work){b.w=Math.min(free,Math.max(0,B[b.t].jobs-off(b)));free-=b.w}
  settle()}

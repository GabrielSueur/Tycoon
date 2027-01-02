// État de la partie et terrain
/* ================= ÉTAT ================= */
const VITRINE=['vitrine','village','max'].find(k=>new URLSearchParams(location.search).has(k)); // ?vitrine, ?village, ?max : villes de démonstration, sauvegardes à part
const KEY=VITRINE?'eclore-'+VITRINE:'eclore-2',$=id=>document.getElementById(id);
const fresh=seed=>({seed,n:N,v:4,wood:0,wide:false,cut:{},clear:[],name:'',money:0,...START,pop:0,landed:false,flights:0,ship:null,b:[],paths:[],gent:'',pend:{metal:0,glass:0},mk:{metal:0,glass:0},due:0,rained:false,chap:0,intro:0,fete:0,expo:null,tour:null,vu:0,drizzle:240,sale:{metal:0,glass:0},folk:[],nid:0,bots:[['metal',.3],['glass',1.5],['metal',4]].map(([res,w])=>({k:'scout',res,w})),goal:0,keep:{metal:-1,glass:-1},soil:Array(N*N).fill(0),sick:Array(N*N).fill(0),air:0,clock:0,free:false,era:0,kids:[],bus:false,ev:null,calm:EVENTS.first,prev:'',next:'',seen:{},loot:[],debt:null,lack:0,come:0,time:0,melt:0,fauna:{},zt:0,trust:0,belly:null,born:0});
let S=fresh(Math.random()*1e9|0),speed=0,G=[],R=new Set(),L=new Set(),LS=new Set(),F,mode=null,sel=null,fam='res',more=false,ghost=null,ra=null,rb=null,path=null,naming=false,wipe=false,space=false,sv=0,crew=0;
const key=(x,y)=>y*N+x, MID=N/2, far_=(x,y)=>Math.hypot(x+.5-MID,y+.5-MID), BX=MID-1,BY=MID-1;let RAY=RAYS[0];const inside=(x,y)=>far_(x,y)<=RAY; // terrain rond
const isBase=(x,y)=>x>=BX&&x<BX+4&&y>=BY&&y<BY+2; // base 2×2, puis aire de navette 2×2
const dim=t=>B[t].size||[1,1];let BM=[],BMs=null,BMn=-1; // index des bâtiments par case
const at=(x,y)=>{if(BMs!==S.b||BMn!==S.b.length){BMs=S.b;BMn=S.b.length;BM=[];for(const b of S.b){const[w,d]=dim(b.t);for(let j=0;j<d;j++)for(let i=0;i<w;i++)BM[key(b.x+i,b.y+j)]=b}}return x<0||y<0||x>=N||y>=N?undefined:BM[key(x,y)]};
/* les routes suivent les bords des cases : un carrefour (node) est un coin de case, un tronçon (seg) relie deux carrefours voisins */
const M=N+1,node=(x,y)=>y*M+x,nx_=n=>n%M,ny_=n=>n/M|0,seg=(a,b)=>Math.min(a,b)*2+(Math.abs(a-b)===1?0:1);
let HEART=new Set(); // carrefours cachés sous le port volant
const core=(x,y)=>x>BX&&x<BX+4&&y>BY&&y<BY+2, rimAt=(x,y)=>x>=BX&&x<=BX+4&&y>=BY&&y<=BY+2&&!core(x,y);
const onMap=(x,y)=>x>=0&&y>=0&&x<=N&&y<=N&&!core(x,y)&&!HEART.has(node(x,y))&&(inside(x,y)||inside(x-1,y)||inside(x,y-1)||inside(x-1,y-1));
const RIMN=[],RIMS=new Set();{for(let y=BY;y<=BY+2;y++)for(let x=BX;x<=BX+4;x++)if(rimAt(x,y)){RIMN.push(node(x,y));if(rimAt(x+1,y)&&x<BX+4)RIMS.add(seg(node(x,y),node(x+1,y)));if(rimAt(x,y+1)&&y<BY+2)RIMS.add(seg(node(x,y),node(x,y+1)))}}
const corners=(x,y)=>[node(x,y),node(x+1,y),node(x,y+1),node(x+1,y+1)].filter(n=>onMap(nx_(n),ny_(n)));
const around=b=>{const[w,d]=dim(b.t||'solar'),o=[];for(let j=0;j<=d;j++)for(let i=0;i<=w;i++)if(onMap(b.x+i,b.y+j)&&!(i&&j&&i<w&&j<d))o.push(node(b.x+i,b.y+j));return o};
const under=(t,x,y)=>{const[w,d]=dim(t),o=[];for(let j=1;j<d;j++)for(let i=1;i<w;i++)o.push(node(x+i,y+j));return o}; // carrefours recouverts
const port=()=>S.b.find(b=>b.t==='port'),plaza=()=>S.b.find(b=>b.t==='plaza'),dock=()=>{const b=port();return b?[b.x,b.y+1]:[BX+2,BY]}; // dock : là où se pose la navette // carrefours au bord d'un bâtiment
const NEAR=[[1,0],[-1,0],[0,1],[0,-1]];
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function makeMap(){ // terrain tiré de la graine : même planète à chaque ouverture
  RAY=RAYS[S.wide?1:0];FELL=[];GROW=null;
  // le cœur (20 cases) se tire toujours dans le même ordre : les anciennes planètes ne changent pas
  const r=rng(S.seed),r2=rng(S.seed^4242),O=(N-20)/2,E=N-O,IN=(x,y)=>far_(x,y)<=RAYS[0];G=Array.from({length:N*N},()=>({k:'',v:0,w:0}));
  for(let y=O;y<E;y++)for(let x=O;x<E;x++)Object.assign(G[key(x,y)],{v:r(),w:r()});for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!IN(x,y))Object.assign(G[key(x,y)],{v:r2(),w:r2()});
  const a=r()*6.28,blob=(k,ang,d,rad)=>{const cx=MID-.5+Math.cos(ang)*d,cy=MID-.5+Math.sin(ang)*d;
    for(let y=O;y<E;y++)for(let x=O;x<E;x++){const g=G[key(x,y)];if(!g.k&&IN(x,y)&&!nearBase(x,y,1)&&Math.hypot(x-cx,y-cy)<rad+g.v*.5-.25)g.k=k}};
  blob('ore',a,5,1.35);blob('ice',a+2,5.2,1.35);blob('fault',a+4.1,5.5,1.1);
  blob('ore',a+3.1,7.8,1.5);blob('ice',a+5.2,7.8,1.5);blob('ore',a+1.1,7.8,1.2);blob('fault',a+.5,8.4,1);
  for(let y=O;y<E;y++)for(let x=O;x<E;x++){const g=G[key(x,y)];if(!g.k&&IN(x,y)&&!nearBase(x,y,2)&&r()<.055)g.k='rock'}
  // la couronne du village : rivière, lac, forêt, un gisement et de la glace
  makeRiver();FOR=[];BANK=[];const ext=(k,ang,d,rad)=>{const[cx,cy]=polar(ang,d);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=G[key(x,y)];if(!g.k&&!IN(x,y)&&Math.hypot(x+.5-cx,y+.5-cy)<rad+g.v*.4)g.k=k}};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!IN(x,y)&&waterAt(x+.5,y+.5)<.12)G[key(x,y)].k='eau';
  ext('ore',78,12.3,1.2);ext('ice',-168,12.3,1.1);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=key(x,y),g=G[k];if(g.k||IN(x,y)||far_(x,y)>RAYS[1])continue;if(wooded(x,y)){if(!S.clear.includes(k)){g.f=1;g.v=.12+g.v*.88;FOR.push(k)}}else if(r2()<.04)g.k='rock';if(!g.k&&NEAR.some(([i,j])=>G[key(x+i,y+j)]?.k==='eau'))BANK.push([x,y])}
  makeWorld();survey();paintWorld();
}
/* rivière, lac et forêt : angles en degrés autour de la ville, en miroir une planète sur deux */
let RIV=[],FLIP=1,FOR=[],BANK=[];const LAKE=[15,13.4,2.7];
const polar=(a,d)=>{a*=Math.PI/180;const x=Math.cos(a)*d,y=Math.sin(a)*d;return FLIP>0?[MID+x,MID+y]:[MID+y,MID+x]};
function makeRiver(){const r=rng(S.seed^77),u=r()*6;FLIP=r()<.5?-1:1;RIV=[];for(let a=-205;a<=6;a+=1.2)RIV.push(polar(a,11.55+.3*Math.sin(a*.09+u)+(a<-135?((-a-135)/40)**1.6*12:0)))}
const waterAt=(x,y)=>{let m=1e9;for(const p of RIV){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<m)m=d}const[a,b]=polar(LAKE[0],LAKE[1]);return Math.min(Math.sqrt(m)-.62,Math.hypot(x-a,y-b)-LAKE[2])}; // distance au bord de l'eau, négative dans l'eau
const wooded=(x,y)=>{const[a,b]=FLIP>0?[x+.5-MID,y+.5-MID]:[y+.5-MID,x+.5-MID],q=Math.abs(Math.atan2(b,a)*180/Math.PI-135),d=Math.hypot(a,b),h=hash(x,y);return d>RAYS[0]+.3&&d<23&&(q<38||q>322)&&h<(q<32?.97:.65)&&waterAt(x+.5,y+.5)>.5};
const wet=g=>{const n=g>>1,x=nx_(n),y=ny_(n),q=(a,b)=>a>=0&&b>=0&&a<N&&b<N&&G[key(a,b)].k==='eau';return g&1?q(x-1,y)&&q(x,y):q(x,y-1)&&q(x,y)}; // ce tronçon passe-t-il au-dessus de l'eau ?
/* anciennes parties : la grille était plus petite, tout est recentré */
function recentre(o){const a=o.n||20,d=(N-a)/2;if(!d)return o;const K=k=>(k/a|0)*N+d*N+k%a+d,J=p=>p&&[p[0]+d,p[1]+d],mv=q=>{if(q&&q.x!==undefined){q.x+=d;q.y+=d}return q};
  for(const k of['soil','sick'])if(o[k]){const z=Array(N*N).fill(0);o[k].forEach((v,i)=>z[K(i)]=v);o[k]=z}
  if(o.paths)o.paths=o.paths.map(g=>{const n=g>>1;return((((n/(a+1)|0)+d)*M+n%(a+1)+d)*2)+(g&1)});if(o.roads)o.roads=o.roads.map(K);
  o.b.forEach(mv);(o.loot||[]).forEach(mv);if(o.ev){mv(o.ev);(o.ev.l||[]).forEach(mv)}
  for(const f of[...(o.folk||[]),...(o.kids||[])]){mv(f);for(const k of['j','h','pj','bed','on'])if(f[k])f[k]=J(f[k]);if(f.pts)f.pts=f.pts.map(J)}
  for(const q of o.bots||[]){if(q.pts)q.pts=q.pts.map(J);mv(q);if(q.hx!==undefined){q.hx+=d;q.hy+=d}}
  o.n=N;return o}
/* ancienne petite place (2 × 2) : retirée et entièrement remboursée, la grande place remplace désormais la base */
function oldPlaza(o){if(o.v)return;o.v=2;const b=o.b.find(b=>b.t==='plaza');if(o.goal>33)o.goal=33;if(!b)return;o.b=o.b.filter(q=>q!==b);const c=[[120,0,80,800],[150,150,140,2000],[250,200,240,4000]].slice(0,b.l+(b.site?1:0));for(const q of c)['metal','glass','wood','money'].forEach((k,i)=>o[k]=(o[k]||0)+q[i])}
/* parties d'avant les pompes : les foreuses dont la glace a déjà fondu deviennent des pompes, pour ne pas manquer d'eau d'un coup */
function oldDrills(o){if(o.v<3){o.v=3;for(const b of o.b)if(b.t==='drill'&&o.soil?.[key(b.x,b.y)]>=1){b.pump=1;if(b.site?.pump)b.site=null}}}
/* trois objectifs se sont glissés dans la liste : la naissance, le potager, la boulangerie */
function oldGoals(o){if(o.v<4){o.v=4;o.goal+=(o.goal>23)+(o.goal>32)+(o.goal>34);if(o.kids?.length)o.seen={...o.seen,bus:1}}
  if(VITRINE&&!Object.keys(o.fauna||{}).length){o.fauna={};for(const k in FAUNA)if(o.wide||!['poisson','cerf'].includes(k))o.fauna[k]=1}} // les villes de démonstration déjà ouvertes montrent tout de suite leurs animaux
const nearBase=(x,y,m)=>x>=BX-m&&x<BX+4+m&&y>=BY-m&&y<BY+2+m;


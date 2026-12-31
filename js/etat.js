// État de la partie et terrain
/* ================= ÉTAT ================= */
const VITRINE=new URLSearchParams(location.search).has('vitrine'); // ?vitrine : ville de démonstration, sauvegarde à part
const KEY=VITRINE?'eclore-vitrine':'eclore-2',$=id=>document.getElementById(id);
const fresh=seed=>({seed,name:'',money:0,...START,pop:0,landed:false,flights:0,ship:null,b:[],paths:[],gent:'',pend:{metal:0,glass:0},mk:{metal:0,glass:0},due:0,rained:false,chap:0,drizzle:240,sale:{metal:0,glass:0},folk:[],nid:0,bots:[['metal',.3],['glass',1.5],['metal',4]].map(([res,w])=>({k:'scout',res,w})),goal:0,keep:{metal:-1,glass:-1},soil:Array(N*N).fill(0),sick:Array(N*N).fill(0),air:0,clock:0,free:false,era:0,kids:[],bus:false,ev:null,calm:EVENTS.first,prev:'',next:'',seen:{},loot:[],debt:null,lack:0,come:0,time:0});
let S=fresh(Math.random()*1e9|0),speed=0,G=[],R=new Set(),L=new Set(),LS=new Set(),F,mode=null,sel=null,fam='res',more=false,ghost=null,ra=null,rb=null,path=null,naming=false,wipe=false,space=false,sv=0,spin=0,crew=0;
const key=(x,y)=>y*N+x, MID=N/2, inside=(x,y)=>Math.hypot(x+.5-MID,y+.5-MID)<=MID, BX=9,BY=9; // terrain rond
const isBase=(x,y)=>x>=BX&&x<BX+4&&y>=BY&&y<BY+2; // base 2×2, puis aire de navette 2×2
let BM=[],BMs=null,BMn=-1; // index des bâtiments par case
const at=(x,y)=>{if(BMs!==S.b||BMn!==S.b.length){BMs=S.b;BMn=S.b.length;BM=[];for(const b of S.b)BM[key(b.x,b.y)]=b}return x<0||y<0||x>=N||y>=N?undefined:BM[key(x,y)]};
/* les routes suivent les bords des cases : un carrefour (node) est un coin de case, un tronçon (seg) relie deux carrefours voisins */
const M=N+1,node=(x,y)=>y*M+x,nx_=n=>n%M,ny_=n=>n/M|0,seg=(a,b)=>Math.min(a,b)*2+(Math.abs(a-b)===1?0:1);
const core=(x,y)=>x>BX&&x<BX+4&&y>BY&&y<BY+2, rimAt=(x,y)=>x>=BX&&x<=BX+4&&y>=BY&&y<=BY+2&&!core(x,y);
const onMap=(x,y)=>x>=0&&y>=0&&x<=N&&y<=N&&!core(x,y)&&(inside(x,y)||inside(x-1,y)||inside(x,y-1)||inside(x-1,y-1));
const RIMN=[],RIMS=new Set();{for(let y=BY;y<=BY+2;y++)for(let x=BX;x<=BX+4;x++)if(rimAt(x,y)){RIMN.push(node(x,y));if(rimAt(x+1,y)&&x<BX+4)RIMS.add(seg(node(x,y),node(x+1,y)));if(rimAt(x,y+1)&&y<BY+2)RIMS.add(seg(node(x,y),node(x,y+1)))}}
const corners=(x,y)=>[node(x,y),node(x+1,y),node(x,y+1),node(x+1,y+1)].filter(n=>onMap(nx_(n),ny_(n)));
const NEAR=[[1,0],[-1,0],[0,1],[0,-1]];
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

function makeMap(){ // terrain tiré de la graine : même planète à chaque ouverture
  const r=rng(S.seed);G=Array.from({length:N*N},()=>({k:'',v:r(),w:r()}));
  const a=r()*6.28,blob=(k,ang,d,rad)=>{const cx=9.5+Math.cos(ang)*d,cy=9.5+Math.sin(ang)*d;
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=G[key(x,y)];if(!g.k&&inside(x,y)&&!nearBase(x,y,1)&&Math.hypot(x-cx,y-cy)<rad+g.v*.5-.25)g.k=k}};
  blob('ore',a,5,1.35);blob('ice',a+2,5.2,1.35);blob('fault',a+4.1,5.5,1.1);
  blob('ore',a+3.1,7.8,1.5);blob('ice',a+5.2,7.8,1.5);blob('ore',a+1.1,7.8,1.2);blob('fault',a+.5,8.4,1);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=G[key(x,y)];if(!g.k&&inside(x,y)&&!nearBase(x,y,2)&&r()<.055)g.k='rock'}
  paintGround();survey();paintLife();
}
const nearBase=(x,y,m)=>x>=BX-m&&x<BX+4+m&&y>=BY-m&&y<BY+2+m;


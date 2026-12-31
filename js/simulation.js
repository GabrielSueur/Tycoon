// Boucle du jeu, chantiers, pose et prix
function build(dt){ // chantiers : le nouveau niveau n'arrive qu'à la fin
  for(const b of sites()){b.site.t+=dt;if(b.site.t<b.site.d)continue;b.site=null;b.l++;staff();FX.push({m:b.l>3?'Maison !':`Niveau ${b.l}`,x:b.x,y:b.y,col:'#fff',t:0})}
  if(!S.era&&S.landed&&LV.all>=HAMLET.all&&S.pop>=HAMLET.pop){S.era=1;toast(`${S.name} devient un hameau : place aux maisons et aux parcs !`)}}
function gang(b){ // deux colons proches viennent travailler sur le chantier
  if(night()>.5)return;const c=S.folk.filter(f=>!f.ill&&!['exit','hush','build','party'].includes(f.act)&&!(f.act==='go'&&(f.next==='hush'||f.next==='build'))&&!SCENE?.ids.includes(f.id));
  c.sort((p,q)=>(p.j?3:0)+Math.hypot(p.x-b.x,p.y-b.y)-(q.j?3:0)-Math.hypot(q.x-b.x,q.y-b.y));
  c.slice(0,2).forEach((f,i)=>{f.on=[b.x,b.y];goTo(f,b.x+.24+i*.5,b.y+1.04,'build',[b.x,b.y])})}
/* impôt : chaque matin, une pièce monte au-dessus des logements, selon le nombre de travailleurs qui y habitent */
let COINS=[];
const payers=b=>S.folk.filter(f=>f.j&&same(f.h,b)).length;
function levy(){const total=Math.floor(S.due);if(total<1)return;S.due-=total;S.money+=total;
  let q=S.b.filter(b=>b.t==='module').map(b=>[b.x,b.y,payers(b)]).filter(q=>q[2]);if(!q.length)q=[[BX+.5,BY+.5,1]];
  const sum=q.reduce((n,q)=>n+q[2],0);let seen=0,paid=0;COINS=q.sort((a,b)=>a[0]+a[1]-b[0]-b[1]).map(([x,y,n],i)=>{seen+=n;const v=Math.round(total*seen/sum)-paid;paid+=v;return{x,y,n:v,t:-Math.min(i*.18,2.5)}});
  toast(`Impôt du jour : +${f0(total)} €`)}
function tick(dt){
  build(dt);happen(dt);nurse(dt);
  if((crew-=dt)<0){crew=4;staff()}
  F=flow();S.time+=dt;S.due+=F.tax*dt;
  for(const k of['metal','glass']){S.mk[k]=Math.max(0,S.mk[k]-dt/MARKET.cool);S.sale[k]=S.keep[k]<0?0:Math.min(Math.max(0,S[k]-S.keep[k]+5),S.sale[k]+F.sold[k]*dt);if(S[k]<F.store)S.pend[k]=Math.min(20,S.pend[k]+BASE[k]*dt)}
  for(const b of S.b)if(cargo(b)){b.q=Math.min(60*b.l,(b.q||0)+b.r*dt);if(cargo(b)==='glass')b.s=Math.max(0,(b.s??6)-b.r*dt)}
  let gap=F.prod-F.use;const sunny=gap>=0&&night()<.5; // le jour, si rien ne manque, toutes les batteries se remplissent ensemble (une minute)
  for(const b of S.b){const d=B[b.t];if(!d.cap||!linked(b))continue;const m=MULT[b.l];if(sunny){b.e=Math.min(d.cap*m,(b.e||0)+DAY.flow*m*dt);continue}const v=Math.max(-(b.e||0),Math.min(d.cap*m-(b.e||0),Math.max(-DAY.flow*m*dt,Math.min(DAY.flow*m*dt,gap*dt))));b.e=(b.e||0)+v;gap-=v/dt}
  if(S.landed){const n=night(),d=S.clock/DAY.len|0;S.clock+=dt;if((S.clock/DAY.len|0)>d)levy();if(n<.5&&night()>=.5&&S.clock<DAY.len*2)toast('La nuit tombe : les panneaux solaires produisent moitié moins.')}
  S.air=Math.min(100,S.air+(F.air+LV.fit*LIFE.leaf)*dt);
  if((gacc+=dt)>=1){bloom(gacc);feel(gacc);gacc=0}
  if(RAIN)rain(dt);else if(S.chap&&!SCENE&&!S.ev&&S.ship===null&&(S.drizzle-=dt)<0){S.drizzle=rnd(280,460);RAIN={soft:1,t:0}}
  if(SCENE)play(dt);else if(!RAIN&&!S.free&&LV.all>=BREATH&&S.air>=BREATH&&night()<.1&&!mode&&!space&&S.ship===null&&!S.ev)openScene();
  drive(dt);ferry(dt);walk(dt);
  for(const k of['water','food'])S[k]=Math.max(0,Math.min(Math.max(F.store,S[k]),S[k]+(F[k]-(k==='water'?F.ice:0))*dt));
  if(S.ship!==null){const a=S.ship;S.ship+=dt;if(a<DOCK.land&&S.ship>=DOCK.land)land();if(S.ship>=DOCK.end)S.ship=null}
  const dry=S.water<=0&&F.water<0||S.food<=0&&F.food<0;
  if(dry){S.lack+=dt;if(S.lack>GRACE&&S.pop>CORE&&upset()){const who=leave();S.lack=GRACE-15;toast(`${who} : il manque ${S.water<=0?"de l'eau":'de la nourriture'}.`)}}
  else{S.lack=Math.max(0,S.lack-dt*2);
    if(S.pop>Math.max(CORE,F.home)){S.come+=dt;if(S.come>GRACE&&upset()){S.come=GRACE-15;toast(`${leave()} : il manque des logements.`)}}else S.come=0}
  const g=GOALS[S.goal];if(g){const[a,b]=g[1]();if(a>=b){S.goal++;for(const k in g[2])S[k]+=g[2][k];toast(S.goal===GOALS.length?`Chapitre 1 terminé. ${S.name} est vivante !`:S.goal===STEP1?`Étape 1 terminée ! ${S.name} est prête à éclore.`:`Objectif atteint : ${prize(g[2])}`)}}
}
const priceOf=t=>{const d=B[t],q=1+(RISE[t]||RISES)*S.b.filter(b=>b.t===t).length,f=v=>v?Math.min(PMAX,Math.round(v*q)):0;return{...d,metal:f(d.metal),glass:f(d.glass)}};
const buyCost=k=>Math.round(20*TRADE[k].buy*(1+MARKET.up*Math.ceil(S.mk[k]-1e-9)));
const upCost=b=>b.l===3?HOUSE:({metal:Math.round(B[b.t].metal*UPCOST[b.l+1]),glass:Math.round(Math.max(8,B[b.t].glass)*UPCOST[b.l+1]),money:(B[b.t].money||0)*UPCOST[b.l+1]});
const refund=b=>Object.fromEntries(['metal','glass','money'].map(k=>[k,Math.floor(((B[b.t][k]||0)*SPENT[b.l]+(b.l>3?HOUSE[k]:0))/2)]));
const can=c=>S.metal>=(c.metal||0)&&S.glass>=(c.glass||0)&&S.money>=(c.money||0);
const pay=c=>{S.metal-=c.metal||0;S.glass-=c.glass||0;S.money-=c.money||0};
const why=(t,x,y)=>{ // raison d'un refus, '' si la pose est possible
  if(!inside(x,y))return'Hors de la carte.';const g=G[key(x,y)],d=B[t];
  if(g.k==='rock')return'Un rocher bloque cette case.';
  if(isBase(x,y)||at(x,y)||S.ev&&S.ev.x===x&&S.ev.y===y)return'Cette case est déjà occupée.';
  if(d.on&&g.k!==d.on)return{ore:'À poser sur un gisement (cristaux gris).',ice:'À poser sur la glace (cases bleues).',fault:'À poser sur une faille chaude (lignes orange).'}[d.on];
  if(!can(priceOf(t)))return'Pas encore de quoi le construire.';return''};
const block=(x,y)=>!inside(x,y)||G[key(x,y)].k==='rock'||isBase(x,y)||!!at(x,y)||S.ev?.k==='wreck'&&S.ev.x===x&&S.ev.y===y;
const roadCost=p=>p.filter(g=>!R.has(g)&&!RIMS.has(g)).length*ROAD;
const pave=p=>{S.paths=[...new Set([...S.paths,...p.filter(g=>!RIMS.has(g))])];relink()};
function layRoad(p){const c=roadCost(p);if(c>S.metal)return toast('Pas assez de métal pour cette route.'),false;S.metal-=c;pave(p);staff();return true}
const linkCost=(b,p)=>(b.on===false?HOOK:0)+roadCost(p);
const linkPath=b=>segs(way(corners(b.x,b.y).map(n=>[n,0]),n=>L.has(n)?0:undefined,paved)||[]);
/* pose : le prix comprend la route jusqu'au réseau */
let GP={};const plot=()=>{const k=ghost.x+','+ghost.y+','+S.paths.length;if(GP.k!==k){const p=linkPath({x:ghost.x,y:ghost.y});GP={k,p,n:HOOK+roadCost(p)}}return GP};
const bill=()=>{const d=priceOf(ghost.t);return{...d,metal:d.metal+plot().n}};
const stop=()=>why(ghost.t,ghost.x,ghost.y)||(can(bill())?'':'Pas encore de quoi le construire.');
function reroad(old){ // anciennes parties : les routes d'une case deviennent des routes fines, sans rien payer
  const O=new Set(old),K=new Set(),q=[],add=(x,y)=>{const k=key(x,y);if(inside(x,y)&&O.has(k)&&!K.has(k)){K.add(k);q.push([x,y])}};
  for(let y=BY;y<BY+2;y++)for(let x=BX;x<BX+4;x++)for(const[i,j]of NEAR)add(x+i,y+j);while(q.length){const[x,y]=q.pop();for(const[i,j]of NEAR)add(x+i,y+j)}
  const was=S.b.filter(b=>b.on!==false&&NEAR.some(([i,j])=>isBase(b.x+i,b.y+j)||inside(b.x+i,b.y+j)&&K.has(key(b.x+i,b.y+j)))),d=b=>Math.hypot(b.x+.5-BX-2,b.y+.5-BY-1);
  S.paths=[];relink();for(const b of was.sort((a,b)=>d(a)-d(b))){b.on=true;pave(linkPath(b))}for(const b of S.b)if(!was.includes(b))b.on=false;for(const o of S.bots){o.pts=null;o.n=0;o.w=1}for(const f of S.folk)if(f.act==='go'){f.act='look';f.pts=null;f.w=1}}


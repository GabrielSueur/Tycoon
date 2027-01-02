// Robots, ventes et navette
/* robots porteurs : le stock ne monte qu'à la livraison ; une pompe envoie son eau directement, sans robot */
const cargo=b=>{if(b.pump)return'';const m=B[b.t].make||{};return m.metal?'metal':m.glass?'glass':m.water?'ice':m.wood?'wood':''};
const stock=k=>k==='ice'?'water':k; // la glace livrée devient de l'eau
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],ctr=(x,y)=>[x+.5,y+.5];
let FX=[];const GARAGE=[node(BX+4,BY),node(BX+4,BY+1)];
const full=b=>SAND*MULT[b.l];
function dig(o){ // robot de sable : de la verrerie la moins remplie vers une case de sable proche
  const b=S.b.filter(b=>cargo(b)==='glass'&&linked(b)&&(b.s??6)<full(b)*.6&&!S.bots.some(z=>z.k==='sand'&&z.pts&&z.hx===b.x&&z.hy===b.y)).sort((a,b)=>a.s/full(a)-b.s/full(b))[0];if(!b)return;
  const c=[];for(let y=b.y-4;y<=b.y+4;y++)for(let x=b.x-4;x<=b.x+4;x++){const d=Math.hypot(x-b.x,y-b.y);if(inside(x,y)&&d>1.2&&d<4.2&&!G[key(x,y)].k&&!block(x,y))c.push([d+Math.random()*1.5+(S.soil[key(x,y)]>=2?4:0),x,y])}
  c.sort((a,b)=>a[0]-b[0]);
  for(const[,x,y]of c.slice(0,4)){const to=corners(x,y),p=way(around(b).map(n=>[n,0]),n=>to.includes(n)?.7:undefined,stroll);if(!p||p.length>9)continue;
    const q=p.map(n=>[nx_(n),ny_(n)]),pts=[mix(q[0],ctr(b.x,b.y),.15),...q,ctr(x,y)];
    return Object.assign(o,{pts,len:lenOf(pts),d:0,ph:0,n:0,x,y,hx:b.x,hy:b.y})}
  b.s=full(b)} // verrerie enclavée : jamais bloquée
function plan(o){ // choisit une destination et un trajet aller, de la base vers la cible
  if(S[o.res]>=F.store&&o.k==='scout')return;let from,p,tip;
  if(o.k==='scout'){const c=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=G[key(x,y)],d=Math.hypot(x+.5-MID,y+.5-MID);if(inside(x,y)&&!block(x,y)&&(o.res==='metal'?g.k==='ore':!g.k&&d>3.2&&d<5.5))c.push([d+Math.random(),x,y])}
    c.sort((a,b)=>a[0]-b[0]);const t=c[Math.random()*Math.min(o.res==='metal'?5:30,c.length)|0];if(!t)return;from=[t[1],t[2]];tip=1}
  else{const b=o.k==='site'?sites().filter(b=>linked(b)&&b.site.d-b.site.t>3).sort((p,q)=>S.bots.filter(z=>z.pts&&z.k==='site'&&z.x===p.x&&z.y===p.y).length-S.bots.filter(z=>z.pts&&z.k==='site'&&z.x===q.x&&z.y===q.y).length)[0]:S.b.filter(b=>cargo(b)&&(b.q||0)>=3&&linked(b)&&S[stock(cargo(b))]<room(stock(cargo(b)))&&!S.bots.some(z=>z.k==='haul'&&z.pts&&z.x===b.x&&z.y===b.y)).sort((a,b)=>b.q-a.q)[0];if(!b)return;
    from=[b.x,b.y];o.res=o.k==='site'?(o.res==='metal'?'glass':'metal'):cargo(b);tip=.12}
  const q=at(...from),to=q?around(q):corners(...from);const trip=from=>way(from.map(n=>[n,0]),n=>to.includes(n)?.1:undefined,o.k==='scout'?stroll:only);p=trip(RIMN);if(!p)return;const near=p.length;if(square())p=trip(GARAGE)||p; // les robots partent du garage de la mairie
  const pts=p.map(n=>[nx_(n),ny_(n)]);if(square())pts.unshift([BX+3.85,BY+.6]);if(pts.length<2)pts.unshift(mix(pts[0],[BX+2,BY+1],.12));pts.push(mix(pts.at(-1),ctr(...from),tip));
  Object.assign(o,{pts,v:Math.min(1.7,Math.max(1,pts.length/(near+1))),len:lenOf(pts),d:0,ph:0,n:o.k==='site'?1:0,x:from[0],y:from[1]})}
function where(o){let d=Math.max(0,Math.min(o.len,o.d));for(let i=1;i<o.pts.length;i++){const a=o.pts[i-1],b=o.pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l||i===o.pts.length-1){const t=l?Math.min(1,d/l):0,q=o.ph===2?-1:1;return[...mix(a,b,t),q*((b[0]-a[0])-(b[1]-a[1]))]}d-=l}return[...o.pts[0],1]}
function drive(dt){
  const want=Math.min(TRIP.max,S.b.filter(b=>cargo(b)&&linked(b)).length),have=S.bots.filter(o=>o.k==='haul').length;
  if(have<want)S.bots.push({k:'haul',res:'metal',w:.5});else if(have>want){const i=S.bots.findIndex(o=>o.k==='haul'&&!o.pts);if(i>=0)S.bots.splice(i,1)}
  const ws=Math.min(3,sites().filter(linked).length),wb=S.bots.filter(o=>o.k==='site').length;
  if(wb<ws)S.bots.push({k:'site',res:'metal',w:.1});else if(wb>ws){const i=S.bots.findIndex(o=>o.k==='site'&&!o.pts);if(i>=0)S.bots.splice(i,1)}
  const kilns=Math.min(DIGGERS,S.b.filter(b=>cargo(b)==='glass'&&linked(b)).length),digs=S.bots.filter(o=>o.k==='sand').length;
  if(digs<kilns)S.bots.push({k:'sand',res:'sand',w:.5});else if(digs>kilns){const i=S.bots.findIndex(o=>o.k==='sand'&&!o.pts);if(i>=0)S.bots.splice(i,1)}
  for(const o of S.bots){const v=TRIP[o.k]*(o.v||1)*dt; // v : le détour par la mairie ne ralentit pas les livraisons
   
    if(!o.pts){if((o.w-=dt)<=0){o.k==='sand'?dig(o):plan(o);if(!o.pts)o.w=1.5}}
    else if(o.ph===0){if((o.d+=v)>=o.len){o.d=o.len;o.ph=1;o.w=o.k==='haul'||o.k==='site'?TRIP.load:TRIP.dig}}
    else if(o.ph===1){if((o.w-=dt)<=0){
      if(o.k==='scout'){o.n=Math.floor(S.pend[o.res]);if(!o.n){o.w=.5;continue}S.pend[o.res]-=o.n}
      else if(o.k==='site')o.n=0;
      else if(o.k==='sand'){const b=at(o.hx,o.hy);o.n=b&&cargo(b)==='glass'?Math.max(1,Math.ceil(full(b)-b.s)):0}
      else{const b=at(o.x,o.y);o.n=b&&cargo(b)===o.res?Math.floor(b.q||0):0;if(o.n)b.q-=o.n}
      o.ph=2}}
    else if((o.d-=v)<=0){if(o.n&&o.k==='sand'){const b=at(o.hx,o.hy);if(b&&cargo(b)==='glass')b.s+=o.n}else if(o.n){son(o.res,MID-.5,MID-.5);const k=stock(o.res);S[k]=Math.max(S[k],Math.min(room(k),S[k]+o.n));const f=FX.find(f=>f.res===o.res&&f.t<.7);if(f)f.n+=o.n;else FX.push({n:o.n,res:o.res,t:0});if(FX.length>8)FX.shift()}o.pts=null;o.n=0;o.w=.6}}}
/* ventes : le stock baisse et l'argent rentre quand la caisse quitte le comptoir */
let FLY=[];
function ferry(dt){
  const ready=()=>Math.floor(S.sale.metal)+Math.floor(S.sale.glass);
  if(S.landed)for(const b of S.b)if(B[b.t].sell&&linked(b)){b.c=(b.c??2)-dt;if(b.c<=0&&ready()>=CRATE.min&&!FLY.some(f=>!f.sold)){b.c=CRATE.every;FLY.push({x:b.x,y:b.y,t:0})}}
  for(const f of FLY){f.t+=dt;if(!f.sold&&f.t>=CRATE.pick){f.sold=true;let gain=0;f.n=0;
    if(at(f.x,f.y))for(const k of['metal','glass']){const n=Math.min(Math.floor(S.sale[k]),Math.max(0,Math.floor(S[k])));if(n>0){S.sale[k]-=n;S[k]-=n;f.n+=n;f[k]=n;gain+=n*TRADE[k].sell}}
    if(gain){S.money+=gain;son('vente',f.x,f.y);FX.push({m:`${['metal','glass'].filter(k=>f[k]).map(k=>`${f[k]} ${WORD[k]}`).join(' + ')} → ${f1(gain).slice(1)} €`,x:f.x,y:f.y,col:'#ffd76a',t:0})}}}
  FLY=FLY.filter(f=>f.t<CRATE.end)}
const checks=()=>[[F.home>=CREW,`${CREW} places de logement`],[F.prod>=F.use,'Énergie suffisante'],[has('drill')()[0]>0,'Foreuse en marche'],[has('green')()[0]>0,'Serre en marche'],[S.water>=NEED.water,'','water',NEED.water],[S.food>=NEED.food,'','food',NEED.food]];
const fare=()=>S.landed?Math.round(SHIP.cost*SHIP.grow**S.flights):0;
const boarding=()=>S.landed?[[F.home>=S.pop+CREW,`${CREW} places libres (${Math.max(0,F.home-S.pop)})`],[S.money>=fare(),'','money',fare()]]:checks();
const canFly=()=>!film()&&S.ship===null&&!S.bus&&boarding().every(c=>c[0]);
function land(){const[dx,dy]=dock(); // les colons descendent un par un
  if(S.bus||S.era&&has('school')()[0]){const n=Math.min(S.bus?3:2,KIDS-S.kids.length);for(let i=0;i<n;i++)S.kids.push(Object.assign(person(),{kid:1,age:BIRTHS.child+.5+i,m:.9,act:'exit',k:S.bus?i:3.5+i*.4,w:(S.bus?.5:3.4)+i*.75,civ:0,x:dx+1.05,y:dy+1.45}))}
  if(S.bus){S.bus=false;const l=S.kids.filter(f=>f.act==='exit');FOLLOW={ids:l.map(f=>f.id),t:9};son('arrivee');return toast(`${l.map(f=>f.name).join(', ')} : les premiers élèves de l’école !`)}
  const crew=[];for(let k=0;k<CREW&&S.folk.length<CROWD;k++){const f=person();Object.assign(f,{act:'exit',k,w:.5+k*.75,civ:0,x:dx+1.05,y:dy+1.45});S.folk.push(f);crew.push(f)}
  son('arrivee');S.pop+=CREW;const first=!S.landed;S.landed=true;staff();
  if(first&&crew.length){FOLLOW={ids:crew.map(f=>f.id),t:11};if(cam.z<1.7)cam.z=1.7}
  const n=crew.map(f=>f.name);toast(first?`Premiers pas sur ${S.name} ! Bienvenue à ${n.slice(0,-1).join(', ')} et ${n.at(-1)}.`:n.length?`Bienvenue à ${n.length>1?n.slice(0,-1).join(', ')+' et ':''}${n.at(-1)} !`:`${CREW} nouveaux colons arrivent.`)}

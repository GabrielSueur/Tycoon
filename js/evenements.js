// Événements
/* ---------- événements : jamais deux à la fois, jamais pendant une scène, une navette ou une panne ---------- */
const dust=()=>S.ev?.k==='storm'?ease(0,6,S.ev.t)*(1-ease(46,52,S.ev.t)):0;
const spare=(a,b)=>{const c=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const d=Math.hypot(x+.5-MID,y+.5-MID);if(d>=a&&d<=b&&!block(x,y)&&G[key(x,y)].k===''&&!G[key(x,y)].f&&!pond(x,y)&&!S.loot.some(l=>l.x===x&&l.y===y))c.push([x,y])}return c};
const any=c=>c[Math.random()*c.length|0];
const HAPPEN={
 meteor(){const c=spare(3,9),l=[];for(let i=0;i<5&&c.length;i++){const[x,y]=c.splice(Math.random()*c.length|0,1)[0];l.push({x,y,t:1.6+i*1.1+Math.random()*.5,n:EVENTS.loot+(Math.random()*8|0)})}if(!l.length)return;S.loot=[];return{l}},
 aurora:()=>({}),storm:()=>({}),
 party(){const f=any(S.folk.filter(f=>f.h&&!f.ill&&f.act!=='exit')),h=f&&at(...f.h);if(!h)return;if(square())return gala(S.folk.filter(q=>!['exit','hush','build'].includes(q.act)&&!q.ill).slice(0,14)),toast(`C'est l'anniversaire de ${f.name} !`),{x:BX+2,y:BY+1,sq:1};const p=spare(0,9).map(([x,y])=>[Math.hypot(x-h.x,y-h.y),x,y]).sort((a,b)=>a[0]-b[0])[0];if(!p||p[0]>5)return;const[,x,y]=p;
  const g=[f,...S.folk.filter(q=>q!==f&&!q.ill&&!['exit','hush','build'].includes(q.act)).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,6)],o=[[-.06,1.06],[1.06,-.06],[-.12,.62],[.62,-.12],[-.12,.2],[.2,-.12],[1.12,.36]];
  g.forEach((q,i)=>goTo(q,x+o[i][0]*.98,y+o[i][1]*.98,'party',[x,y]));toast(`C'est l'anniversaire de ${f.name} !`);return{x,y}},
 wreck(){const p=any(spare(3.2,5.5))||any(spare(3,9.3));if(!p)return;return{x:p[0],y:p[1]}}};
function happen(dt){
  if(S.debt&&(S.debt.t-=dt)<=0){S.money+=S.debt.n;FX.push({m:`+${f0(S.debt.n)} €`,x:BX+.5,y:BY+.5,col:'#ffd76a',t:0});son('merci');toast(`Les voyageurs réparés vous remercient : +${f0(S.debt.n)} €`);S.debt=null}
  const e=S.ev;if(e){
    if(e.k==='wreck'){const w=e.t;e.t+=dt;if(w<4&&e.t>=4){son('detresse');toast('Un vaisseau en détresse s’est posé. Touchez-le.');if(!mode&&!sel&&!SCENE&&!VUE)look(e.x,e.y)}
      if(!e.go&&w<EVENTS.wait&&e.t>=EVENTS.wait){e.go=.01;e.how='mend';if(sel?.wreck)quit();toast('Les voyageurs ont réparé seuls et reprennent leur route.')} // personne ne répond : l'histoire continue
    if(e.go&&(e.go+=dt)>5)done();return}
    const w=e.t;e.t+=dt;if(e.k==='meteor')for(const m of e.l)if(w<m.t&&e.t>=m.t&&!block(m.x,m.y)){S.loot.push({x:m.x,y:m.y,n:m.n});son('meteore',m.x,m.y)}
    if(e.t>=EVENTS[e.k])done();return}
  if(!S.landed)return;S.calm-=dt;
  if(SCENE||BIRTH||RAIN||S.ship!==null||S.bus||F.pw<LIFE.run||S.water<=0||S.food<=0)return;
  if(S.era&&!S.seen.bus&&!S.kids.some(f=>!f.born)&&S.kids.length<KIDS&&has('school')()[0]){S.bus=true;S.seen.bus=1;S.ship=0;son('navette');return toast('L’école est ouverte : une navette amène des familles !')}
  if(S.calm>0)return;
  const q=S.clock%DAY.len,day=q<58,when={meteor:()=>true,aurora:()=>q>DAY.night&&q<DAY.dawn-24,storm:()=>day&&LV.all<60,party:()=>S.era&&day,wreck:()=>S.era&&F.home>=S.pop+CREW};
  if(!S.next||S.calm<-DAY.len*1.2){ // l'événement est tiré d'abord, puis il attend son moment (jour, nuit…)
    const o=[['meteor',2],['aurora',1.8]];if(S.goal>=11&&S.b.some(b=>b.t==='battery')&&LV.all<60)o.push(['storm',2*(1-LV.all/60)]);if(S.era)o.push(['party',2]);if(S.era&&F.home>=S.pop+CREW)o.push(['wreck',1.8]);
    const c=o.filter(z=>z[0]!==S.prev);let v=Math.random()*c.reduce((n,z)=>n+z[1],0);S.next=c[0][0];for(const z of c)if((v-=z[1])<0){S.next=z[0];break}S.calm=0}
  if(when[S.next]()){const k=S.next;S.next='';begin(k)}}
function begin(k){const e=HAPPEN[k]();if(!e){S.calm=15;return}S.ev={k,t:0,...e};S.prev=k;if(k==='aurora')son('aurore');if(k==='party')son('fete');
  if(k==='aurora')for(const f of S.folk)if(f.act==='in'&&!f.ill)f.w=rnd(0,4);
  if(!S.seen[k]){S.seen[k]=1;if(k==='meteor')toast('Pluie de météorites ! Touchez-les pour ramasser le métal.');if(k==='aurora')toast('Une aurore se lève.')}}
const done=()=>{S.ev=null;S.calm=rnd(...EVENTS.gap)};
const thanks=()=>Math.round(fare()*.8/50)*50;
function pick(l){S.loot=S.loot.filter(q=>q!==l);S.metal+=l.n;son('ramasse');FX.push({m:`+${l.n} métal`,x:l.x,y:l.y,col:'#e6edf2',t:0})}

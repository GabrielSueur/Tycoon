// La grande fête du village : fin du chapitre 2
/* un soir, quand le marché est ouvert : tout le monde danse sur la place, lanternes, feu d'artifice, puis une lumière s'allume au loin */
let FETE=null; // la scène en cours : {t, skip : secondes à sauter pour arriver à la nuit, band : musiciens, tirs}
const FETE_T={lamp:8,feux:13,calme:27,large:30,lueur:34,fin:41};
const festive=()=>square()>2&&!plaza().site&&!S.fete&&!!S.chap;
const TABLES=[[2.98,1.42],[3.1,1.06]];
function revel(dt){
  if(!FETE){if(!festive())return;S.calm=Math.max(S.calm,5);S.drizzle=Math.max(S.drizzle,5); // rien d'autre ne commence avant la fête
    const q=S.clock%DAY.len;if(q<EVENING[0]+2||q>DAY.night||!calm()||sel||FEAST>0)return;
    quit();FOLLOW=null;const l=all().filter(f=>!f.ill&&!babe(f)&&!['exit','hush','build'].includes(f.act)).slice(-30),band=l.filter(f=>!f.kid&&!f.pram).slice(0,3);
    S.ev={k:'party',t:-9,x:BX+2,y:BY+1,sq:1};for(const f of l)if(!band.includes(f)){let p,n=0;do p=spot();while(n++<20&&TABLES.some(([a,b])=>Math.hypot(p[0]-BX-a,p[1]-BY-b)<.34));goTo(f,...p,'party')}
    band.forEach((f,i)=>goTo(f,BX+1.95+i*.42,BY+1.9,'party'));
    FETE={t:0,skip:DAY.night+4-q,band:band.map(f=>f.id),n:0};son('fete');toast('Ce soir, tout le village fait la fête !');return}
  const w=FETE.t,t=FETE.t+=dt,past=v=>w<v&&t>=v,T=FETE_T;
  if(t>1&&t<9)S.clock+=dt*FETE.skip/8;
  for(const v of[3.2,11.5,19.8])if(past(v))son('bal');
  if(t>T.feux&&t<T.calme&&t>T.feux+FETE.n*.6){FETE.n++;son('feu')}
  if(past(T.large)){space=true;ui()}
  if(past(T.lueur)){son('lueur');toast('Là-bas… une lumière !')}
  if(t>=T.fin){FETE=null;S.fete=1;space=true;if(S.ev?.k==='party')done();save();ui();return}
  const k=v=>1-Math.exp(-dt*v);
  if(t<T.large){if(!FETE.own){glide(BX+2,BY+1,k(1.6));cam.z*=((t<T.feux?1.55:1.1)/cam.z)**k(1)}}
  else if(t>T.large+1.5){cam.lo+=wrap(LX.lueur.lo+.62-cam.lo)*k(1.1);cam.la+=(LX.lueur.la*.5-cam.la)*k(1.1)}}

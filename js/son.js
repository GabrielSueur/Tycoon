// Sons : tout est fabriqué ici, sans fichier audio. Bois, verre, gouttes et clochettes, tous accordés sur la même gamme
/* son('nom', x, y) joue un son ; avec une case, il est plus faible au loin et vient du bon côté.
   Un son qui revient souvent baisse de lui-même (fatigue) et ne se joue jamais deux fois trop vite (pause). */
const SON=(()=>{
  const gamme=[0,2,4,7,9],nt=i=>261.63*2**((gamme[(i%5+5)%5]+12*Math.floor(i/5))/12),R=(a,b)=>a+Math.random()*(b-a),un=(...l)=>l[Math.random()*l.length|0];
  let A=null,sfx,mus,amb,echo,bruit,nappes=null; // A : moteur audio, créé au premier toucher
  const pref={bruits:1,musique:1};try{Object.assign(pref,JSON.parse(localStorage.getItem('eclore-son')))}catch{}
  const gain=(v,out)=>{const g=A.createGain();g.gain.value=v;g.connect(out);return g};
  const filtre=(type,f,q,out)=>{const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(out);return b};
  function moteur(ctx){ // ctx : pour mesurer les sons dans tests/sons.html
    A=ctx||new(window.AudioContext||window.webkitAudioContext)();const lim=A.createDynamicsCompressor();lim.threshold.value=-20;lim.knee.value=18;lim.ratio.value=5;lim.attack.value=.004;lim.release.value=.25;lim.connect(A.destination);
    const doux=filtre('lowpass',5200,.4,lim),n=A.sampleRate; // plus rien d'aigu ne passe
    sfx=gain(pref.bruits,doux);amb=gain(pref.bruits,doux);mus=gain(pref.musique,doux);
    bruit=A.createBuffer(1,n*3,n);const d=bruit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const salle=A.createConvolver(),r=A.createBuffer(2,n*1.7|0,n);for(let k=0;k<2;k++){const q=r.getChannelData(k);let m=0;for(let i=0;i<q.length;i++){m+=(Math.random()*2-1-m)*.22;q[i]=m*(1-i/q.length)**2.6}}salle.buffer=r;salle.connect(gain(.5,doux));echo=salle}
  /* instruments : o = sortie, t = début, f = hauteur, v = volume, d = durée */
  const env=(o,t,v,a,d)=>{const g=A.createGain(),p=g.gain;p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+a);p.setTargetAtTime(0,t+a,d/4);g.connect(o);return g};
  const onde=(o,t,f,v,d,{a=.006,w='sine',f2=0,ft=d}={})=>{const q=A.createOscillator();q.type=w;q.frequency.setValueAtTime(f,t);if(f2)q.frequency.exponentialRampToValueAtTime(f2,t+ft);q.connect(env(o,t,v,a,d));q.start(t);q.stop(t+a+d*1.6)};
  const souffle=(o,t,f,v,d,{a=.01,q=1,type='bandpass',f2=0}={})=>{const s=A.createBufferSource();s.buffer=bruit;s.loop=true;const b=filtre(type,f,q,env(o,t,v,a,d));b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+a+d);s.connect(b);s.start(t,R(0,2));s.stop(t+a+d*1.6)};
  const bois=(o,t,f,v,d=.3)=>{onde(o,t,f,v,d);onde(o,t,f*3.93,v*.13,d*.25);souffle(o,t,900,v*.5,.03,{a:.002})}; // lame de bois
  const verre=(o,t,f,v,d=.9)=>{onde(o,t,f,v,d,{a:.008});onde(o,t,f*2.01,v*.22,d*.55,{a:.008});onde(o,t,f*3.01,v*.06,d*.3)}; // clochette
  const goutte=(o,t,f,v)=>onde(o,t,f,v,.14,{a:.012,f2:f*1.7,ft:.07});
  const sourd=(o,t,v,f=130)=>{onde(o,t,f,v,.24,{a:.005,f2:f*.55,ft:.12});souffle(o,t,420,v*.45,.06,{a:.003})}; // objet posé
  const suite=(o,t,l,pas,jeu,v,d)=>l.forEach((i,k)=>jeu(o,t+k*pas,nt(i),v,d));
  /* [titre, pause minimale en s, ce qui est joué, famille] */
  const LISTE={
   // gestes
   clic:['Bouton',.05,(o,t)=>bois(o,t,nt(5),.05,.12),'Gestes'],
   touche:['Toucher un bâtiment',.08,(o,t)=>bois(o,t,nt(un(2,3)),.07,.2),'Gestes'],
   habitant:['Toucher un habitant',.1,(o,t)=>{const i=un(4,5,6);onde(o,t,nt(i),.05,.12,{a:.02,w:'triangle'});onde(o,t+.1,nt(i+1),.05,.18,{a:.02,w:'triangle'})},'Gestes'],
   non:['Pas possible',.25,(o,t)=>{bois(o,t,nt(0)*1.5,.06,.14);bois(o,t+.11,nt(0)*1.333,.055,.2)},'Gestes'],
   pose:['Poser un bâtiment',.1,(o,t)=>{sourd(o,t,.16);bois(o,t+.07,nt(2),.08,.3);bois(o,t+.15,nt(5),.08,.4)},'Construire'],
   route:['Poser une route',.1,(o,t)=>[0,1,2,3].forEach(i=>{souffle(o,t+i*.06,700+i*90,.05,.05);bois(o,t+i*.06,nt(i),.05,.14)}),'Construire'],
   demolir:['Démolir',.1,(o,t)=>{sourd(o,t,.13,110);souffle(o,t+.03,600,.07,.35,{f2:200});bois(o,t+.1,nt(1)*.5,.06,.2)},'Construire'],
   chantier:['Lancer une amélioration',.1,(o,t)=>{bois(o,t,nt(0),.09,.15);bois(o,t+.13,nt(0),.07,.15);bois(o,t+.26,nt(3),.1,.35)},'Construire'],
   marteau:['Chantier en cours',2.6,(o,t)=>{const n=un(2,3);for(let i=0;i<n;i++)bois(o,t+i*.2,nt(un(0,1))*.75,.022,.08)},'Construire'],
   niveau:['Amélioration terminée',.15,(o,t)=>{suite(o,t,[3,5,7,8],.085,bois,.085,.4);verre(o,t+.34,nt(10),.05,1.3)},'Construire'],
   maison:['Une maison est prête',.15,(o,t)=>{suite(o,t,[2,3,5,7],.11,bois,.085,.45);for(const i of[5,7,8])verre(o,t+.46,nt(i),.045,1.6)},'Construire'],
   pompe:['Pompe prête',.15,(o,t)=>{[3,5,7].forEach((i,k)=>goutte(o,t+k*.1,nt(i),.09));verre(o,t+.32,nt(8),.05,1)},'Construire'],
   // gains, du plus fréquent au plus rare
   metal:['Métal livré',.7,(o,t)=>{const f=nt(un(3,4,5));bois(o,t,f,.026,.22);onde(o,t,f*2.4,.006,.35)},'Gains'],
   glass:['Verre livré',.7,(o,t)=>verre(o,t,nt(un(8,9,10)),.02,.6),'Gains'],
   ice:['Glace livrée',.7,(o,t)=>{goutte(o,t,nt(un(5,6)),.026);verre(o,t+.05,nt(8),.01,.4)},'Gains'],
   wood:['Bois livré',.7,(o,t)=>{bois(o,t,nt(un(0,1)),.032,.14);bois(o,t+.09,nt(2),.022,.14)},'Gains'],
   eau:['Eau pompée',1.2,(o,t)=>{const i=un(4,5,6);goutte(o,t,nt(i),.022);goutte(o,t+.11,nt(i+1),.016)},'Gains'],
   vente:['Vente au comptoir',1,(o,t)=>{verre(o,t,nt(7),.026,.3);verre(o,t+.08,nt(9),.03,.6)},'Gains'],
   achat:['Acheter',.1,(o,t)=>{verre(o,t,nt(9),.05,.25);bois(o,t+.09,nt(5),.07,.3)},'Gains'],
   impot:['Impôt du jour',1,(o,t)=>[5,7,8,7,9,10].forEach((i,k)=>verre(o,t+k*.1,nt(i),.032,.6)),'Gains'],
   ramasse:['Ramasser une météorite',.06,(o,t)=>{bois(o,t,nt(5),.08,.15);verre(o,t+.07,nt(8),.06,.7)},'Gains'],
   merci:['Argent des voyageurs',1,(o,t)=>suite(o,t,[5,7,10],.12,verre,.05,1),'Gains'],
   objectif:['Objectif atteint',.5,(o,t)=>{suite(o,t,[5,7,8,10],.1,verre,.055,.9);for(const i of[0,3])onde(o,t+.3,nt(i),.05,1.2,{a:.05,w:'triangle'})},'Gains'],
   // habitants
   arrivee:['Nouveaux habitants',1,(o,t)=>[4,5,7,5].forEach((i,k)=>onde(o,t+k*.14,nt(i),.05,.22,{a:.03,w:'triangle'})),'Habitants'],
   etape:['Un enfant grandit',1,(o,t)=>suite(o,t,[7,8,10],.13,verre,.045,.8),'Habitants'],
   depart:['Quelqu’un s’en va',1,(o,t)=>[5,4,2].forEach((i,k)=>onde(o,t+k*.2,nt(i),.05,.35,{a:.04,w:'triangle'})),'Habitants'],
   casque:['Le premier souffle',2,(o,t)=>{souffle(o,t,900,.05,.9,{a:.15,f2:350,q:.7});[0,3,5,7,9].forEach((i,k)=>onde(o,t+.7+k*.16,nt(i),.05,2.6,{a:.25}))},'Habitants'],
   fenetre:['La fenêtre s’allume',2,(o,t)=>suite(o,t,[10,8,7,5],.34,verre,.04,1.6),'Habitants'],
   berceuse:['Un enfant est né',2,(o,t)=>{[7,8,7,5,7,8,10,9,7,5].forEach((i,k)=>verre(o,t+k*.3,nt(i+(k===7?1:0)),.05,1.3));for(const[k,i]of[[0,0],[4,-2],[8,0]])onde(o,t+k*.3,nt(i),.05,1.8,{a:.1})},'Habitants'],
   bienvenue:['Bienvenue au bébé',2,(o,t)=>{suite(o,t,[5,7,8,10,12],.1,verre,.05,1.3);for(const i of[0,2,3])onde(o,t+.45,nt(i),.045,2,{a:.1,w:'triangle'})},'Habitants'],
   fete:['Une fête commence',2,(o,t)=>{[5,5,7,8,7,5,8,10].forEach((i,k)=>bois(o,t+k*.17,nt(i),.075,.35));for(let k=0;k<4;k++)sourd(o,t+k*.34,.07,110)},'Habitants'],
   // moments et événements
   navette:['La navette arrive',2,(o,t)=>{souffle(o,t,260,.11,2.6,{a:2.2,f2:130,q:.6,type:'lowpass'});sourd(o,t+4,.13,90);[3,5].forEach((i,k)=>verre(o,t+4.2+k*.14,nt(i),.045,.9))},'Moments'],
   envol:['La navette repart',2,(o,t)=>souffle(o,t,220,.2,2,{a:.6,f2:520,q:.6,type:'lowpass'}),'Moments'],
   meteore:['Météorite qui tombe',.3,(o,t)=>{sourd(o,t,.1,95);verre(o,t+.06,nt(un(5,7)),.025,.7)},'Moments'],
   aurore:['Une aurore se lève',2,(o,t)=>[5,7,9,10,12].forEach((i,k)=>onde(o,t+k*.45,nt(i),.028,3.4,{a:.8})),'Moments'],
   detresse:['Vaisseau en détresse',2,(o,t)=>[7,5,7,5].forEach((i,k)=>onde(o,t+k*.28,nt(i),.05,.24,{a:.03,w:'triangle'})),'Moments'],
   alerte:['Nouvelle alerte',6,(o,t)=>{onde(o,t,nt(4),.05,.3,{a:.02});onde(o,t+.2,nt(2),.05,.45,{a:.02})},'Moments'],
   nuage:['La station appelle la pluie',2,(o,t)=>[0,2,3,5,7,8].forEach((i,k)=>onde(o,t+k*.3,nt(i),.045,2,{a:.2})),'Moments'],
   chapitre:['Grand moment du village',2,(o,t)=>{suite(o,t,[0,2,3,5,7,8,10],.12,bois,.08,.5);for(const i of[0,3,5,7])onde(o,t+.8,nt(i),.05,3,{a:.15,w:'triangle'});for(const[k,i]of[[0,10],[1,12],[2,15]])verre(o,t+.84+k*.16,nt(i),.035,1.8)},'Moments'],
   // animaux
   papillon:['Papillons',1,(o,t)=>suite(o,t,[12,13,12,15],.09,verre,.022,.5),'Animaux'],
   oiseau:['Oiseau',.5,(o,t)=>{const f=R(1500,2100);for(let i=0;i<un(2,3,4);i++)onde(o,t+i*.13,f*un(1,1.12,.9),.016,.08,{a:.015,f2:f*un(1.25,.82),ft:.07})},'Animaux'],
   canard:['Canard',.6,(o,t)=>{for(let i=0;i<2;i++){const b=filtre('bandpass',850,2.5,o);onde(b,t+i*.17,290,.06,.09,{a:.014,w:'sawtooth',f2:215})}},'Animaux'],
   lapin:['Lapin',.5,(o,t)=>[0,.12,.24].forEach((d,k)=>bois(o,t+d,nt(k+3),.035,.08)),'Animaux'],
   poisson:['Poisson',.5,(o,t)=>{goutte(o,t,420,.06);souffle(o,t+.05,1300,.025,.18,{f2:600});goutte(o,t+.16,560,.035)},'Animaux'],
   cerf:['Chevreuil',.8,(o,t)=>{onde(o,t,nt(0)*.75,.055,.5,{a:.08,w:'triangle',f2:nt(0)*.9,ft:.25});souffle(o,t+.1,900,.02,.3)},'Animaux'],
   grillon:['Grillons',.5,(o,t)=>{for(let i=0;i<3;i++)onde(o,t+i*.09,2900,.005,.045,{a:.015})},'Animaux']};
  const der={},las={},FOND=new Set(['metal','glass','ice','wood','eau','vente','marteau']);let compte_=0,fond=-99; // FOND : sons qui reviennent sans cesse, jamais à moins de 2,5 s les uns des autres
  function place(x,y){ // volume et côté selon l'endroit à l'écran
    if(x===undefined||typeof cam==='undefined')return[1,0];if(space)return[0,0];const[a,b]=P(x+.5,y+.5),u=a*cam.z+W/2,v=b*cam.z+CY,h=Math.max(0,-u,u-W)/W+Math.max(0,-v,v-H)/H;
    return[Math.max(0,1-h*1.6)*Math.min(1,.45+cam.z*.45),Math.max(-.6,Math.min(.6,(u/W-.5)*1.2))]}
  function jouer(n,x,y){compte_++;const s=LISTE[n];if(!A||A.state!=='running'||!pref.bruits||!s)return;const t=A.currentTime+.01;if(t-(der[n]??-99)<s[1]||FOND.has(n)&&t-fond<2.5)return;
    const[v,cote]=place(x,y);if(v<.06)return;if(FOND.has(n))fond=t;las[n]=Math.max(0,(las[n]||0)-(t-(der[n]??t))/6);der[n]=t;emettre(n,t,v/(1+las[n]*.35),cote);las[n]=Math.min(5,las[n]+1)}
  function emettre(n,t,v=1,cote=0){const g=gain(v,sfx),o=A.createStereoPanner?A.createStereoPanner():gain(1,g);if(o.pan){o.pan.value=cote;o.connect(g)}g.connect(gain(.22,echo));LISTE[n][2](o,t)}
  /* ambiance : le vent d'une planète morte laisse peu à peu la place à l'eau, aux oiseaux et aux grillons */
  function nappe(type,f,q){const s=A.createBufferSource();s.buffer=bruit;s.loop=true;const g=gain(0,amb);s.connect(filtre(type,f,q,g));s.start();return g.gain}
  let pioche=2,pas=0,prochain=0,acc=0,melo=5;
  function ambiance(dt){if(!A||A.state!=='running'||(acc+=dt)<.2)return;const d=acc;acc=0;
    nappes??={vent:nappe('lowpass',260,.5),pluie:nappe('bandpass',1500,.35),eau:nappe('bandpass',520,.6)};
    const vie=LV.all/100,t=A.currentTime,va=(p,v)=>p.setTargetAtTime(v,t,.8),pres=space?0:Math.min(1,cam.z),ciel=SKY(),r=ciel?ciel.fall:0;let lac=0;if(S.wide&&!space){const[x,y]=lakeMid();lac=place(x-.5,y-.5)[0]}
    va(nappes.vent,((1-vie)*.05+.006)*(.75+.25*Math.sin(t*.35)+.15*Math.sin(t*.9))+dust()*.1);va(nappes.pluie,r*.035);va(nappes.eau,lac*.012*(.8+.2*Math.sin(t*.7)));
    if((pioche-=d)<0){pioche=R(3,8);const nuit=night()>.5;if(pres>.3&&!r&&dust()<.1){if(nuit){if(LV.green>15)jouer('grillon')}else if(S.fauna.oiseau&&Math.random()<.7){const a=ZOO.filter(a=>a.k==='oiseau'),b=a[Math.random()*a.length|0];if(b)jouer('oiseau',b.x-.5,b.y-.5)}else if(S.fauna.canard&&Math.random()<.25){const b=ZOO.find(a=>a.k==='canard');if(b)jouer('canard',b.x-.5,b.y-.5)}}}
    const q=S.b.find(b=>b.site);if(q&&!naming)jouer('marteau',q.x,q.y);
    if(pref.musique)musique(t,vie,night())}
  /* musique : une nappe et quelques notes au hasard de la gamme, plus riches quand la planète vit ; elle se tait par moments */
  const ACCORDS=[[0,2,3],[-1,2,5],[-3,0,2],[-2,1,3]];
  function musique(t,vie,nuit){if(prochain<t-1)prochain=t+1;while(prochain<t+.6){const k=pas%96,T=prochain,b=.52;pas++;prochain+=b;if(k>=64)continue; // 64 temps de musique, 32 de silence
      if(k%8===0){for(const i of ACCORDS[k/8%4])for(const[h,v]of[[.5,.011],[1.003,.006]])onde(mus,T,nt(i)*h,v,5.2,{a:1.6,w:'triangle'})}
      if(Math.random()<(k%2?.16:.42)*(.45+vie*.55)*(1-nuit*.4)){melo=Math.max(2,Math.min(10,melo+un(-2,-1,-1,1,1,2)));const g=gain(1,mus);g.connect(gain(.5,echo));(nuit>.5?verre:bois)(g,T,nt(melo),.02,nuit>.5?1.6:.7)}
      if(vie>.5&&k%4===0&&nuit<.5)onde(mus,T,nt(ACCORDS[(k/8|0)%4][0])*.5,.016,.9,{a:.02})}}
  /* le téléphone n'autorise le son qu'après un toucher */
  function reveil(){try{if(!A)moteur();if(A.state!=='running'&&!document.hidden)A.resume()}catch{}}
  for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,reveil,{passive:true,capture:true});
  document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend():A.resume()});
  function regle(k){pref[k]=pref[k]?0:1;try{localStorage.setItem('eclore-son',JSON.stringify(pref))}catch{}if(!A)return;const t=A.currentTime;for(const g of k==='musique'?[mus]:[sfx,amb])g.gain.setTargetAtTime(pref[k],t,.1)}
  return{jouer,ambiance,regle,pref,LISTE,nombre:()=>compte_,
    mesure(ctx,n){const g={A,sfx,mus,amb,echo,bruit};moteur(ctx);if(n==='musique'){pas=0;prochain=0;musique(0,1,0);for(let i=1;i<36;i++)musique(i*.5,1,0)}else emettre(n,.01);({A,sfx,mus,amb,echo,bruit}=g)}}})();
const son=SON.jouer;

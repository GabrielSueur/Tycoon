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
  const fer=(o,t,f,v,d)=>{for(const[m,g,l]of[[1,1,1],[2.76,.4,.6],[5.4,.1,.3]])onde(o,t,f*m,v*g,d*l,{a:.003});souffle(o,t,1800,v*.5,.02,{a:.002})}; // métal : résonances qui ne tombent pas juste
  const tinte=(o,t,f,v,d)=>{onde(o,t,f,v,d,{a:.003});onde(o,t,f*2.32,v*.25,d*.5,{a:.002})}; // pièce, verre qu'on entrechoque
  const clou=(o,t,v)=>{onde(o,t,330,v,.07,{a:.002,f2:210});onde(o,t,1150,v*.3,.05,{a:.002});souffle(o,t,1700,v*.9,.022,{a:.001})}; // coup de marteau
  const voix=(o,t,f,v,d,f2=f,voyelle=[620,1150],q=3)=>{for(const[k,h]of voyelle.entries())onde(filtre('bandpass',h,q,o),t,f,v*(k?.9:1.6),d,{a:.03,w:'sawtooth',f2,ft:d})}; // petite voix sans paroles
  const reacteur=(o,t,d,f,f2,v)=>{souffle(o,t,f*1.6,v,d*.35,{a:d*.65,f2:f2*1.6,q:.6});souffle(o,t,f*.6,v,d*.35,{a:d*.65,f2:f2*.6,q:.5,type:'lowpass'});onde(o,t,f,v*.13,d*.35,{a:d*.65,f2,ft:d,w:'triangle'})};
  const suite=(o,t,l,pas,jeu,v,d)=>l.forEach((i,k)=>jeu(o,t+k*pas,nt(i),v,d));
  /* [titre, pause minimale en s, ce qui est joué, famille] */
  const LISTE={
   // gestes
   clic:['Bouton',.05,(o,t)=>bois(o,t,nt(5),.05,.12),'Gestes'],
   touche:['Toucher un bâtiment',.08,(o,t)=>bois(o,t,nt(un(2,3)),.07,.2),'Gestes'],
   habitant:['Toucher un habitant',.1,(o,t)=>{const f=R(210,300);voix(o,t,f,.05,.13,f*1.15);voix(o,t+.17,f*1.2,.045,.2,f*.95)},'Gestes'],
   non:['Pas possible',.25,(o,t)=>{bois(o,t,nt(0)*1.5,.06,.14);bois(o,t+.11,nt(0)*1.333,.055,.2)},'Gestes'],
   pose:['Poser un bâtiment',.1,(o,t)=>{sourd(o,t,.16);bois(o,t+.07,nt(2),.08,.3);bois(o,t+.15,nt(5),.08,.4)},'Construire'],
   route:['Poser une route',.1,(o,t)=>{for(let i=0;i<5;i++)souffle(o,t+i*.055+R(0,.02),R(900,1500),.045,.05,{a:.004});sourd(o,t+.3,.07,150)},'Construire'],
   demolir:['Démolir',.1,(o,t)=>{sourd(o,t,.1,120);for(let i=0;i<7;i++){const d=.05+i*.06+R(0,.03),v=.055*(1-i/9);souffle(o,t+d,R(500,1100),v,.07,{a:.003});bois(o,t+d,R(130,230),v*.6,.07)}},'Construire'],
   chantier:['Lancer une amélioration',.1,(o,t)=>{for(const[d,v]of[[0,.07],[.17,.06],[.34,.08]])clou(o,t+d,v);verre(o,t+.5,nt(7),.03,.6)},'Construire'],
   marteau:['Chantier en cours',2.6,(o,t)=>{const n=un(2,3);for(let i=0;i<n;i++)clou(o,t+i*.24,.02)},'Construire'],
   niveau:['Amélioration terminée',.15,(o,t)=>{clou(o,t,.05);suite(o,t+.14,[3,5,7,8],.085,bois,.05,.4);verre(o,t+.5,nt(10),.03,1.2)},'Construire'],
   maison:['Une maison est prête',.15,(o,t)=>{souffle(o,t,500,.03,.22,{a:.08,f2:900});sourd(o,t+.26,.07,150);for(const[d,i]of[[.5,8],[.72,5]])verre(o,t+d,nt(i),.045,1.3)},'Construire'],
   pompe:['Pompe prête',.15,(o,t)=>{for(let i=0;i<6;i++)goutte(o,t+i*.085+R(0,.02),R(330,420)+i*55,.05);souffle(o,t+.15,900,.022,.5,{a:.15,f2:1600})},'Construire'],
   // gains, du plus fréquent au plus rare
   metal:['Métal livré',.7,(o,t)=>fer(o,t,un(620,700,780),.02,.35),'Gains'],
   glass:['Verre livré',.7,(o,t)=>{const f=un(1500,1680,1850);tinte(o,t,f,.017,.3);tinte(o,t+.075,f*1.19,.014,.4)},'Gains'],
   ice:['Glace livrée',.7,(o,t)=>{for(const d of[0,.035,.06])souffle(o,t+d,R(2200,3000),.03,.018,{a:.002,q:2});tinte(o,t+.09,2100,.009,.2)},'Gains'],
   wood:['Bois livré',.7,(o,t)=>{for(const[d,f,v]of[[0,210,.034],[.11,170,.03],[.19,235,.018]]){onde(o,t+d,f,v,.09,{a:.003});onde(o,t+d,f*2.6,v*.4,.05,{a:.002});souffle(o,t+d,1100,v*.8,.025,{a:.002})}},'Gains'],
   eau:['Eau pompée',1.2,(o,t)=>{for(let i=0;i<4;i++)goutte(o,t+i*.09+R(0,.03),R(380,720),.014)},'Gains'],
   vente:['Vente au comptoir',1,(o,t)=>{tinte(o,t,1480,.012,.12);tinte(o,t+.07,1976,.016,.45)},'Gains'],
   achat:['Acheter',.1,(o,t)=>{for(const[d,f]of[[0,1480],[.07,1976],[.17,1700],[.23,2217]])tinte(o,t+d,f,.02,.25);clou(o,t+.32,.03)},'Gains'],
   impot:['Impôt du jour',1,(o,t)=>{for(let i=0;i<8;i++)tinte(o,t+i*.085+R(0,.025),un(1480,1661,1976,2217),.017,.22)},'Gains'],
   ramasse:['Ramasser une météorite',.06,(o,t)=>{sourd(o,t,.05,190);fer(o,t+.05,760,.035,.5)},'Gains'],
   merci:['Argent des voyageurs',1,(o,t)=>{for(let i=0;i<4;i++)tinte(o,t+i*.08,un(1661,1976,2217),.018,.25);suite(o,t+.36,[5,7],.13,verre,.035,.9)},'Gains'],
   objectif:['Objectif atteint',.5,(o,t)=>{suite(o,t,[5,7,8,10],.1,verre,.055,.9);for(const i of[0,3])onde(o,t+.3,nt(i),.05,1.2,{a:.05,w:'triangle'})},'Gains'],
   // habitants
   arrivee:['Nouveaux habitants',1,(o,t)=>{for(const[d,f]of[[0,230],[.16,290],[.3,195],[.42,330]]){voix(o,t+d,f,.032,.12,f*1.25);voix(o,t+d+.15,f*1.25,.03,.2,f)}},'Habitants'],
   etape:['Un enfant grandit',1,(o,t)=>suite(o,t,[7,8,10],.13,verre,.045,.8),'Habitants'],
   depart:['Quelqu’un s’en va',1,(o,t)=>{voix(o,t,260,.04,.25,230);voix(o,t+.34,220,.035,.45,165)},'Habitants'],
   casque:['Le premier souffle',2,(o,t)=>{souffle(o,t,700,.09,.5,{a:.7,f2:1500,q:.8});souffle(o,t+1.35,1300,.08,1.1,{a:.15,f2:420,q:.8});[0,3,5,7].forEach((i,k)=>onde(o,t+1.9+k*.18,nt(i),.022,2.4,{a:.3}))},'Habitants'],
   fenetre:['La fenêtre s’allume',2,(o,t)=>{clou(o,t,.03);suite(o,t+.3,[10,8,7,5],.34,verre,.028,1.6)},'Habitants'],
   berceuse:['Un enfant est né',2,(o,t)=>{[7,8,7,5,7,8,10,9,7,5].forEach((i,k)=>verre(o,t+k*.3,nt(i+(k===7?1:0)),.05,1.3));for(const[k,i]of[[0,0],[4,-2],[8,0]])onde(o,t+k*.3,nt(i),.05,1.8,{a:.1})},'Habitants'],
   bienvenue:['Bienvenue au bébé',2,(o,t)=>{suite(o,t,[5,7,8,10,12],.1,verre,.05,1.3);for(const i of[0,2,3])onde(o,t+.45,nt(i),.045,2,{a:.1,w:'triangle'})},'Habitants'],
   fete:['Une fête commence',2,(o,t)=>{[5,5,7,8,7,5,8,10].forEach((i,k)=>bois(o,t+k*.17,nt(i),.075,.35));for(let k=0;k<4;k++)sourd(o,t+k*.34,.07,110)},'Habitants'],
   // moments et événements
   bal:['L’orchestre du village',3,(o,t)=>{const p=.21;[5,7,8,7,5,7,10,8,7,5,3,5,7,8,7,5,4,5,7,10,8,7,5,8,10,8,7,5,3,5,2,5].forEach((i,k)=>{if(k%8!==5)bois(o,t+k*p,nt(i),.05,.32)});for(let k=0;k<32;k+=2){sourd(o,t+k*p,k%4?.022:.045,120);if(k%4)souffle(o,t+k*p,1900,.014,.05,{a:.004})}for(const[k,l]of[[0,[0,2,3]],[8,[-2,0,3]],[16,[1,3,4]],[24,[0,2,3]]])for(const i of l)onde(o,t+k*p,nt(i),.016,1.5,{a:.05,w:'triangle'})},'Moments'],
   feu:['Feu d’artifice',.3,(o,t)=>{onde(o,t,420,.014,.5,{a:.2,f2:1150,ft:.5});sourd(o,t+.55,.06,85);souffle(o,t+.56,900,.04,.5,{a:.01,f2:350});for(let i=0;i<7;i++)souffle(o,t+.75+i*.09+R(0,.05),R(1800,3000),.011,.03,{a:.003})},'Moments'],
   trouve:['Un bel endroit découvert',1,(o,t)=>{suite(o,t,[5,7,10],.14,bois,.06,.5);for(const i of[3,5,7])onde(o,t+.42,nt(i),.022,2,{a:.12,w:'triangle'});verre(o,t+.5,nt(12),.028,1.4)},'Moments'],
   navette:['La navette arrive',2,(o,t)=>{reacteur(o,t,3.4,420,170,.09);sourd(o,t+4,.09,120);souffle(o,t+4.1,1600,.03,.7,{a:.05,f2:700})},'Moments'],
   envol:['La navette repart',2,(o,t)=>{souffle(o,t,1400,.025,.5,{a:.1,f2:700});reacteur(o,t+.2,2.6,170,480,.09)},'Moments'],
   meteore:['Météorite qui tombe',.3,(o,t)=>{onde(o,t,1250,.022,.5,{a:.12,f2:300,ft:.5});sourd(o,t+.52,.085,110);for(let i=0;i<4;i++)souffle(o,t+.56+i*.06,R(600,1200),.02,.05,{a:.003})},'Moments'],
   aurore:['Une aurore se lève',2,(o,t)=>[5,7,9,10,12].forEach((i,k)=>onde(o,t+k*.45,nt(i),.028,3.4,{a:.8})),'Moments'],
   detresse:['Vaisseau en détresse',2,(o,t)=>{for(const[d,l]of[[0,.07],[.16,.07],[.32,.07],[.6,.2],[.9,.2]])onde(o,t+d,880,.03,l,{a:.012});souffle(o,t,1800,.008,1.1,{a:.1})},'Moments'],
   alerte:['Nouvelle alerte',6,(o,t)=>{verre(o,t,nt(8),.045,.6);verre(o,t+.24,nt(6),.045,1)},'Moments'],
   nuage:['La station appelle la pluie',2,(o,t)=>{for(const[d,v]of[[0,.16],[.45,.12],[.95,.14],[1.6,.08]])souffle(o,t+d,260,v,1.1,{a:.18,f2:130,q:.5,type:'lowpass'});souffle(o,t,500,.03,2.4,{a:1,f2:900,q:.6});for(let i=0;i<9;i++)goutte(o,t+1.5+i*.17+R(0,.08),R(500,950),.02)},'Moments'],
   chapitre:['Nouveau chapitre, grand moment',2,(o,t)=>{suite(o,t,[0,2,3,5,7,8,10],.12,bois,.08,.5);for(const i of[0,3,5,7])onde(o,t+.8,nt(i),.05,3,{a:.15,w:'triangle'});for(const[k,i]of[[0,10],[1,12],[2,15]])verre(o,t+.84+k*.16,nt(i),.035,1.8)},'Moments'],
   // animaux
   papillon:['Papillons',1,(o,t)=>{for(let i=0;i<12;i++)souffle(o,t+i*.055,1100+i%2*350,.02,.025,{a:.012});suite(o,t+.15,[12,13,15],.14,verre,.011,.5)},'Animaux'],
   oiseau:['Oiseau',.5,(o,t)=>{const f=R(1500,2100);for(let i=0;i<un(2,3,4);i++)onde(o,t+i*.13,f*un(1,1.12,.9),.016,.08,{a:.015,f2:f*un(1.25,.82),ft:.07})},'Animaux'],
   canard:['Canard',.6,(o,t)=>{for(const[d,v]of[[0,.075],[.2,.06],[.37,.05]])voix(o,t+d,235,v,.12,185,[950,1750],4)},'Animaux'],
   lapin:['Lapin',.5,(o,t)=>{for(const d of[0,.16,.32]){souffle(o,t+d,1500,.022,.07,{a:.015,f2:700});sourd(o,t+d+.06,.045,150)}},'Animaux'],
   poisson:['Poisson',.5,(o,t)=>{souffle(o,t,1700,.05,.28,{a:.012,f2:500,q:.7});for(const[d,f]of[[.12,420],[.24,600],[.33,510]])goutte(o,t+d,f,.035)},'Animaux'],
   cerf:['Chevreuil',.8,(o,t)=>{voix(o,t,150,.06,.35,215,[480,900]);voix(o,t+.38,215,.055,.55,140,[480,900])},'Animaux'],
   grillon:['Grillons',.5,(o,t)=>{for(let i=0;i<3;i++)onde(o,t+i*.09,2900,.005,.045,{a:.015})},'Animaux']};
  /* de près : ce que fait chaque bâtiment, en boucle, entendu seulement quand la caméra s'en approche. [titre, durée de la boucle en s, ce qui est joué] */
  const moteur_=(o,t,f,v,d=1.1,lp=380)=>{const b=filtre('lowpass',lp,.7,o);onde(b,t,f,v,d,{a:d*.35,w:'sawtooth',f2:f*1.12});onde(b,t,f*1.5,v*.4,d,{a:d*.35,w:'triangle'})}; // ronron de machine
  const pas_=(o,t,v)=>{sourd(o,t,v,170);souffle(o,t+.02,800,v*.5,.04,{a:.004})};
  const PRES={
   drill:['Foreuse',1.2,(o,t)=>{moteur_(o,t,64,.13);souffle(o,t,760,.05,.9,{a:.35,q:1.6,f2:1050});for(let i=0;i<7;i++)souffle(o,t+R(0,1.1),R(1300,2400),.022,.03,{a:.003,q:2});sourd(o,t+.05,.06,90)}],
   pompe:['Pompe à eau',1.5,(o,t)=>{sourd(o,t,.07,100);souffle(o,t+.1,620,.035,.45,{a:.2,f2:1100});sourd(o,t+.75,.05,130);for(let i=0;i<5;i++)goutte(o,t+.5+i*.13+R(0,.05),R(330,700),.03)}],
   mine:['Mine',1.9,(o,t)=>{for(const[d,f]of[[0,540],[.62,500]]){fer(o,t+d,f,.035,.3);for(let i=0;i<4;i++)souffle(o,t+d+.06+i*.05+R(0,.02),R(400,900),.03,.05,{a:.003})}moteur_(o,t+1,52,.07,.8);for(let i=0;i<4;i++)sourd(o,t+1.1+i*.17,.03,R(100,150))}],
   kiln:['Verrerie',2,(o,t)=>{souffle(o,t,320,.085,1.7,{a:.7,type:'lowpass',q:.5,f2:420});for(let i=0;i<7;i++)souffle(o,t+R(0,1.9),R(900,1900),.022,.02,{a:.002});tinte(o,t+R(.3,1.4),un(1500,1700),.012,.5)}],
   saw:['Scierie',1.6,(o,t)=>{for(const[d,f,h]of[[0,1000,1500],[.72,1350,850]])souffle(o,t+d,f,.065,.34,{a:.22,q:2.2,f2:h});moteur_(o,t,82,.05,1.3);bois(o,t+1.35,190,.03,.09)}],
   solar:['Panneau solaire',2.4,(o,t)=>{onde(o,t,196,.022,2,{a:.8});onde(o,t,294.5,.012,2,{a:.8});clou(o,t+1.5,.007)}],
   battery:['Batterie',1.8,(o,t)=>{onde(o,t,98,.06,1.5,{a:.6,w:'triangle'});onde(o,t,197,.02,1.5,{a:.6});for(let i=0;i<2;i++)souffle(o,t+R(.2,1.6),2300,.012,.015,{a:.002,q:3})}],
   green:['Serre',2.2,(o,t)=>{for(let i=0;i<5;i++)goutte(o,t+i*.4+R(0,.2),R(520,1000),.022);souffle(o,t+.3,1300,.018,.9,{a:.5,q:.6})}],
   garden:['Potager',2.2,(o,t)=>{for(const d of[0,.5])souffle(o,t+d,700,.045,.12,{a:.05,f2:450});for(let i=0;i<8;i++)goutte(o,t+1.1+i*.08+R(0,.04),R(700,1100),.012)}],
   nursery:['Pépinière',2.4,(o,t)=>{souffle(o,t,1500,.026,.7,{a:.5,q:.6,f2:1000});souffle(o,t+1.1,1100,.02,.7,{a:.4,q:.6});for(let i=0;i<3;i++)goutte(o,t+R(0,2.2),R(600,950),.018)}],
   tower:['Château d’eau',2.6,(o,t)=>{for(const[d,f]of[[0,300],[.9,390],[1.5,340]]){goutte(o,t+d+R(0,.2),f,.05);goutte(o,t+d+.3,f*1.01,.014)}souffle(o,t,300,.03,2,{a:.8,type:'lowpass'})}],
   silo:['Grenier',2.4,(o,t)=>{souffle(o,t,1700,.03,1.2,{a:.35,q:.8,f2:1100});sourd(o,t+1.7,.05,110);for(let i=0;i<6;i++)souffle(o,t+1.3+R(0,.7),R(1500,2400),.01,.015,{a:.002})}],
   bakery:['Boulangerie',2.2,(o,t)=>{for(const d of[0,.42])pas_(o,t+d,.07);souffle(o,t+.8,350,.045,1,{a:.4,type:'lowpass'});for(let i=0;i<5;i++)souffle(o,t+.8+R(0,1.2),R(1100,1900),.014,.02,{a:.002});tinte(o,t+1.7,1320,.008,.5)}],
   heater:['Chauffage',1.9,(o,t)=>{souffle(o,t,240,.08,1.5,{a:.6,type:'lowpass',q:.5});for(let i=0;i<5;i++)goutte(o,t+R(0,1.7),R(130,240),.05);souffle(o,t+1.1,1500,.022,.45,{a:.12,q:.7,f2:800})}],
   oxygen:['Générateur d’oxygène',3,(o,t)=>{souffle(o,t,600,.055,.5,{a:.9,f2:1100,q:.7});souffle(o,t+1.55,1000,.05,.8,{a:.3,f2:420,q:.7});onde(o,t,110,.03,2.4,{a:.8,w:'triangle'})}],
   station:['Station météo',2.1,(o,t)=>{for(let i=0;i<5;i++)souffle(o,t+i*.42,900,.02,.16,{a:.14,q:1.4,f2:620});for(const d of[.5,.66])onde(o,t+d,880,.014,.07,{a:.01})}],
   port:['Port volant',2.6,(o,t)=>{souffle(o,t,420,.045,2,{a:.9,type:'lowpass',q:.5});moteur_(o,t+.3,74,.04,1.6);onde(o,t+1.6,nt(5),.014,.25,{a:.02})}],
   module:['Maison',2.6,(o,t)=>{const f=R(150,250);for(const[d,k]of[[0,1],[.17,1.15],[.36,.95]])voix(o,t+d,f*k,.028,.12,f*k*1.06);voix(o,t+1.2,f*1.4,.022,.16,f*1.25);tinte(o,t+R(1.5,2.2),un(1250,1500),.008,.25);pas_(o,t+.8,.02)}],
   shop:['Comptoir',2.4,(o,t)=>{const f=R(170,260);voix(o,t,f,.028,.13,f*1.15);voix(o,t+.2,f*.95,.026,.2,f*.9);tinte(o,t+.8,1480,.014,.14);tinte(o,t+.9,1976,.016,.4);sourd(o,t+1.5,.05,150)}],
   clinic:['Clinique',2.4,(o,t)=>{for(const d of[0,1.2])onde(o,t+d,740,.016,.09,{a:.012});for(const d of[.4,.8])pas_(o,t+d,.022);voix(o,t+1.5,R(190,250),.02,.2,200)}],
   school:['École',2.4,(o,t)=>{for(let i=0;i<6;i++){const f=R(300,460);voix(o,t+i*.33+R(0,.15),f,.02,.11,f*un(1.25,.85))}if(Math.random()<.3)verre(o,t+1.9,nt(8),.018,.8)}],
   park:['Parc',2.6,(o,t)=>{souffle(o,t,1200,.018,1.6,{a:.8,q:.5});for(let i=0;i<3;i++){const f=R(320,460);voix(o,t+.3+i*.16,f,.017,.08,f*1.2)}if(Math.random()<.6){const f=R(1600,2000);for(const d of[1.4,1.55])onde(o,t+d,f,.012,.08,{a:.015,f2:f*1.2})}}],
   plaza:['Place du village',2.2,(o,t)=>{souffle(o,t,900,.03,1.7,{a:.8,q:.5});for(let i=0;i<4;i++)goutte(o,t+R(0,2.1),R(450,900),.016);for(let i=0;i<5;i++){const f=R(150,320);voix(o,t+R(0,2),f,.017,.13,f*un(1.12,.9))}}],
   base:['Base',2.4,(o,t)=>{onde(o,t,82,.06,2,{a:.8,w:'triangle'});onde(o,t,164.5,.016,2,{a:.8});for(const[d,i]of[[.6,5],[.74,7]])onde(o,t+d,nt(i),.012,.07,{a:.01});moteur_(o,t+1.3,70,.03,.5)}],
   chantier:['Chantier',1.7,(o,t)=>{for(let i=0;i<3;i++)clou(o,t+i*.26,.045);for(const d of[.9,1.2])souffle(o,t+d,1100,.035,.18,{a:.1,q:2,f2:1400})}]};
  const DOSE={bakery:1.4,base:0.4,battery:0.4,chantier:2.8,clinic:2,drill:0.4,garden:2.8,green:1.6,heater:1.4,kiln:2.8,mine:1,module:2.8,nursery:2,oxygen:1.4,park:2.8,plaza:1.6,pompe:1.3,port:0.7,saw:1,school:3.5,shop:1.4,silo:1.4,solar:0.8,station:3.5,tower:1}; // pour que tous s'entendent pareil, les machines un peu plus que le reste
  for(const k in PRES)LISTE['pres_'+k]=[PRES[k][0],.1,(o,t)=>{o=gain(DOSE[k]*1.1,o);for(const i of[0,1])PRES[k][2](o,t+i*PRES[k][1])},'De près, en zoomant'];
  const FORCE={chantier:.8,pose:.7,objectif:.5,etape:.7,berceuse:.7,bienvenue:.5,fete:.6,bal:.8,aurore:.8,chapitre:.55}; // les plus forts, baissés
  const der={},las={},FOND=new Set(['metal','glass','ice','wood','eau','vente','marteau']);let compte_=0,fond=-99,proche=0,coin=null; // FOND : sons qui reviennent sans cesse, jamais à moins de 2,5 s les uns des autres
  function place(x,y){ // volume et côté selon l'endroit à l'écran
    if(x===undefined||typeof cam==='undefined')return[1,0];if(space)return[0,0];const[a,b]=P(x+.5,y+.5),u=a*cam.z+W/2,v=b*cam.z+CY,h=Math.max(0,-u,u-W)/W+Math.max(0,-v,v-H)/H;
    return[Math.max(0,1-h*1.6)*Math.min(1,.45+cam.z*.45),Math.max(-.6,Math.min(.6,(u/W-.5)*1.2))]}
  function jouer(n,x,y){compte_++;const s=LISTE[n];if(!A||A.state!=='running'||!pref.bruits||!s)return;const t=A.currentTime+.01;if(t-(der[n]??-99)<s[1]||FOND.has(n)&&t-fond<2.5)return;
    let[v,cote]=place(x,y);if(FOND.has(n)||s[3]==='Animaux'&&x!==undefined||n==='grillon')v*=1-proche;if(v<.06)return;if(FOND.has(n))fond=t;las[n]=Math.max(0,(las[n]||0)-(t-(der[n]??t))/6);der[n]=t;emettre(n,t,v/(1+las[n]*.35),cote);las[n]=Math.min(5,las[n]+1)}
  function emettre(n,t,v=1,cote=0){const g=gain(v*(FORCE[n]||1),sfx),o=A.createStereoPanner?A.createStereoPanner():gain(1,g);if(o.pan){o.pan.value=cote;o.connect(g)}g.connect(gain(.22,echo));LISTE[n][2](o,t)}
  /* ambiance : le vent d'une planète morte laisse peu à peu la place à l'eau, aux oiseaux et aux grillons */
  function nappe(type,f,q){const s=A.createBufferSource();s.buffer=bruit;s.loop=true;const g=gain(0,amb);s.connect(filtre(type,f,q,g));s.start();return g.gain}
  /* la caméra s'approche : le bâtiment au centre se fait entendre de plus en plus fort, tout le reste s'efface */
  const DEJOUR=new Set(['solar','school','shop','park']);
  function ecoute(){if(space||naming||film()||FOLLOW)return[0];const z=ease(Math.min(1.5,Math.max(1.05,W/360)),2.4,cam.z);if(!z)return[0];const[u,v]=toSpot(W/2,midY),l=S.b.map(b=>[b.x,b.y,...dim(b.t),b]);
    if(!plaza())l.push([BX,BY,4,2]);if(VUE&&S.expo?.st>1)l.push([S.expo.x,S.expo.y,4,2]);let best=null,d=9;
    for(const q of l){const e=Math.hypot(Math.max(0,q[0]-u,u-q[0]-q[2]),Math.max(0,q[1]-v,v-q[1]-q[3]))+Math.hypot(q[0]+q[2]/2-u,q[1]+q[3]/2-v)*.1;if(e<d){d=e;best=q}}
    if(!best||d>1.3)return[0];const b=best[4],k=!b?'base':b.site?'chantier':b.t==='drill'&&b.pump?'pompe':b.t;
    if(!PRES[k]||b&&!b.site&&(!linked(b)||b.r===0&&B[b.t].make&&!B[b.t].make.energy||DEJOUR.has(k)&&night()>.5))return[0];return[z*(1-ease(.25,1.3,d)),k,best[0]+','+best[1]+k]}
  function depres(t){const[v,k,id]=ecoute(),va=(p,x)=>p.setTargetAtTime(x,t,.22);
    if(coin&&coin.id!==id){const g=coin.g;va(g.gain,0);setTimeout(()=>g.disconnect(),2500);coin=null}
    if(k&&!coin){coin={id,k,g:gain(0,sfx),n:t};coin.g.connect(gain(.12,echo))}
    proche=pref.bruits?v:0;va(mus.gain,pref.musique*(1-proche*.9));va(amb.gain,pref.bruits*(1-proche*.9));
    if(coin){va(coin.g.gain,v*1.1*DOSE[k]);if(coin.n<t+.35){const s=Math.max(coin.n,t+.03);PRES[k][2](coin.g,s);coin.n=s+PRES[k][1]}}}
  let pioche=2,pas=0,prochain=0,acc=0,melo=5;
  function ambiance(dt){if(!A||A.state!=='running'||(acc+=dt)<.2)return;const d=acc;acc=0;
    nappes??={vent:nappe('lowpass',260,.5),pluie:nappe('bandpass',1500,.35),eau:nappe('bandpass',520,.6)};
    depres(A.currentTime);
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
  function regle(k){pref[k]=pref[k]?0:1;try{localStorage.setItem('eclore-son',JSON.stringify(pref))}catch{}if(!A)return;if(k==='bruits'&&!pref.bruits)proche=0;const t=A.currentTime;for(const g of k==='musique'?[mus]:[sfx,amb])g.gain.setTargetAtTime(pref[k],t,.1)}
  return{jouer,pres:()=>[proche,coin?.k],ecoute,ambiance,regle,pref,LISTE,nombre:()=>compte_,
    mesure(ctx,n){const g={A,sfx,mus,amb,echo,bruit};moteur(ctx);if(n==='musique'){pas=0;prochain=0;musique(0,1,0);for(let i=1;i<36;i++)musique(i*.5,1,0)}else emettre(n,.01);({A,sfx,mus,amb,echo,bruit}=g)}}})();
const son=SON.jouer;

// Équilibrage : tous les chiffres du jeu
/* ================= RÉGLAGES : tout l'équilibrage est ici =================
   N : côté de la grille ; RAYS : rayon du terrain constructible (en cases) au chapitre 1, puis au village.
   Valeurs par seconde, en vitesse ×1. MULT / USE : effet des niveaux 1, 2, 3. */
const N=28, RAYS=[10,14], MULT=[0,1,2,3.5,3.5], USE=[0,1,1.5,2,2], UPCOST=[0,0,2.5,4.5], SPENT=[0,1,3,7,7];
const EAT=.08, WAGE=.125, CORE=4, CREW=4, ROAD=4, HOOK=5, STORE=300, GRACE=20, ROBOT=.5; // WAGE : impôt en € par seconde et par travailleur, versé chaque matin ; ROAD : métal par tronçon (la longueur d'une case), HOOK : métal par branchement, ROBOT : rendement sans colon
const START={metal:110,glass:30,water:10,food:10};
const BASE={energy:3,metal:.4,glass:.2,water:.4,food:.4};
const SHIP={cost:300,grow:1.25}, TRADE={metal:{sell:.8,buy:5},glass:{sell:1,buy:6}}; // € par unité
const RISE={solar:.05}, RISES=.15, PMAX=280; // chaque exemplaire déjà construit renchérit le suivant (part du prix de départ), prix maximal
const MARKET={up:.25,cool:40}; // achat au comptoir : hausse à chaque lot, secondes pour redescendre d'un cran
const NEED={water:150,food:150}; // réserves exigées avant la première navette
const WORKS_T=[0,0,10,25,45], SITES=2; // chantier : durée en secondes pour atteindre le niveau 2, 3, puis la maison ; chantiers à la fois
const HOUSE={metal:80,glass:50,money:350}, HAMLET={all:30,pop:16}; // prix d'une maison ; planète vivante (%) et colons pour devenir un hameau
const B={
 solar:{name:'Panneau solaire',short:'Solaire',fam:'res',metal:10,glass:10,make:{energy:4}},
 mine:{name:'Mine de métal',short:'Mine',fam:'res',metal:25,glass:0,make:{metal:.65},use:2,jobs:2,on:'ore'},
 kiln:{name:'Verrerie',short:'Verrerie',fam:'res',metal:30,glass:0,make:{glass:.6},use:3,jobs:1},
 drill:{name:'Foreuse à glace',short:'Foreuse',fam:'res',metal:35,glass:0,make:{water:1},use:2,jobs:1,on:'ice'},
 saw:{name:'Scierie',short:'Scierie',fam:'res',metal:50,glass:20,money:150,make:{wood:.6},use:2,jobs:2,cut:4.2,chap:1},
 green:{name:'Serre',short:'Serre',fam:'vie',metal:15,glass:30,make:{food:1},drink:.5,use:2,jobs:1},
 module:{name:'Module',short:'Module',fam:'vie',metal:30,glass:10,home:[0,4,8,14,18],use:1},
 tower:{name:'Château d’eau',short:'Château',fam:'vie',metal:40,glass:20,hold:['water',300],use:1},
 silo:{name:'Grenier',short:'Grenier',fam:'vie',metal:45,glass:10,hold:['food',300]},
 garden:{name:'Potager',short:'Potager',fam:'vie',metal:15,glass:0,wood:25,make:{food:.6},drink:.3,jobs:1,chap:1},
 bakery:{name:'Boulangerie',short:'Fournil',fam:'vie',metal:50,glass:30,wood:50,money:500,use:2,jobs:1,bread:[0,4,5,6],chap:1,era:2},
 battery:{name:'Batterie',short:'Batterie',fam:'res',metal:30,glass:20,cap:360,late:1},
 heater:{name:'Chauffage',short:'Chauffage',fam:'pla',metal:60,glass:10,use:4,on:'fault',heat:[0,3.5,5,6.5],late:1},
 oxygen:{name:'Oxygène',short:'Oxygène',fam:'pla',metal:50,glass:30,make:{air:.022},drink:.4,use:4,jobs:1,late:1},
 nursery:{name:'Pépinière',short:'Pépinière',fam:'pla',metal:30,glass:40,drink:.4,use:2,jobs:1,grow:[0,3,4,5.2],late:1},
 shop:{name:'Comptoir',short:'Comptoir',fam:'ser',metal:40,glass:20,sell:2,use:1,jobs:2,late:1},
 park:{name:'Parc',short:'Parc',fam:'ser',metal:20,glass:10,money:200,joy:[0,3,4,5],era:1},
 school:{name:'École',short:'École',fam:'ser',metal:60,glass:40,money:500,learn:[0,4,6,8],use:2,jobs:1,era:1},
 clinic:{name:'Clinique',short:'Clinique',fam:'ser',metal:50,glass:60,money:600,care:[0,4,6,8],use:2,jobs:1,era:1},
 plaza:{name:'Place du village',short:'Place',fam:'ser',size:[4,2],metal:180,wood:100,money:1500,merry:[0,.1,.16,.24],chap:1,one:1},
 port:{name:'Port volant',short:'Port',fam:'ser',size:[3,3],chap:1,one:1},
 station:{name:'Station météo',short:'Météo',fam:'pla',metal:150,glass:150,money:1500,use:3,jobs:1,era:1,uniq:1}};
const PLAZA=[null,null,{metal:200,glass:200,wood:150,money:3000},{metal:300,glass:250,wood:280,money:5500}], SQUARE_T=[30,20,30], MARKET_DAY=6; // place : prix de la fontaine, puis du marché ; durée de chaque chantier (s) ; € par habitant et par jour au marché
const PUMP={metal:20,glass:10}, PUMPS={gain:1.5,time:8}; // foreuse dont la glace a fondu : prix, rendement et durée de sa transformation en pompe
const TREE={wood:8,grow:100,min:5}, BRIDGE=5; // bois par arbre, secondes pour repousser, arbres nécessaires pour poser une scierie ; bois par tronçon de pont
const PORT_FAR=10.5; // distance minimale du port volant au centre de la ville (cases)
const EVENING=[96,140]; // heures (en secondes du jour) où l'on se retrouve sur la place
const RAINY=80; // planète vivante (%) à partir de laquelle la station peut appeler la pluie
/* planète : reach = cases gagnées par seconde autour d'un bâtiment ; warm, wet, grass, bush = secondes pour changer d'état ;
   sick, heal = secondes pour jaunir et reverdir ; leaf = air produit par case d'herbe ; run = énergie minimale pour ne pas jaunir */
const LIFE={reach:.022,warm:8,wet:12,grass:14,bush:70,sick:25,heal:12,leaf:.0004,run:.85,nest:1,wild:150,slow:.18,flower:160,tree:240};
/* nest : sol qu'une pépinière réchauffe seule ; wild : secondes par état quand l'herbe avance d'elle-même ; edge : cases gagnées hors des bâtiments, plus une par tranche d'air ; flower, tree : secondes pour fleurir, puis pour les arbres */
const BREATH=50; // air (%) et planète vivante (%) pour enlever le casque
const DAY={len:180,dusk:112,night:122,dawn:170,sun:.5,flow:6}; // secondes ; sun : solaire la nuit ; flow : énergie/s d'une batterie, à la charge comme à la décharge
const SAND=12, DIGGERS=4; // réserve de sable d'une verrerie par niveau de rendement (1 sable = 1 verre), robots de sable au maximum
const MOOD={happy:.68,sad:.32,down:.022,up:.012,view:3,leaves:6,park:.2,house:.1,care:.1,bread:.12,shore:.1,feast:.3,best:1.1,worst:.8}; // moral de 0 à 1 ; bread : pain d'une boulangerie proche ; view, leaves : rayon et cases d'herbe pour être comblé ; best, worst : rendement ; park, house : bonus d'un parc proche, d'une maison
const EDU={boost:1.2,time:90}, KIDS=8; // école : rendement d'un colon formé, durée de formation (s) ; enfants au maximum
const ILL={odds:.01,max:2,rest:120,cure:[0,20,15,10]}; // maladie : risque par seconde, malades à la fois, guérison seul, guérison à la clinique (s)
const EVENTS={first:150,gap:[200,300],meteor:9,aurora:30,storm:52,party:46,loot:15,fix:80,wait:150}; // événements : attentes et durées (s), métal par météorite, métal pour réparer le vaisseau, attente avant qu'il reparte seul
const CROWD=40, PACE=1.15; // colons visibles au maximum, vitesse de marche (cases/s)
const DOCK={land:4,go:9,end:12}; // navette : atterrissage, départ, fin (secondes)
const TRIP={scout:1.2,sand:1.2,haul:1.8,site:1.8,dig:2.6,load:1.2,max:9}; // robots porteurs : vitesses (cases/s), durées (s), nombre maximal
const CRATE={every:5,min:4,pick:1.3,end:3.6}; // ventes : délai entre deux caisses, taille minimale, moment du chargement, fin du vol
const FAM=[['res','Matériaux'],['vie','Vie'],['ser','Services'],['pla','Planète']];
const WORD={energy:'énergie',wood:'bois',metal:'métal',glass:'verre',water:'eau',food:'nourriture',ice:'glace'};
const SOIL={eau:'L’eau : une route peut la franchir grâce à un pont en bois.',ore:'Gisement de métal : une mine peut s’installer ici.',ice:'Glace : une foreuse peut s’installer ici.',fault:'Faille chaude : un chauffage peut s’installer ici.',rock:'Rocher : impossible de construire ici.'};
const has=(t,n=1)=>()=>[S.b.filter(b=>b.t===t&&linked(b)).length,n];
const KEEP=[-1,50,100,200]; // réserve gardée par le comptoir, -1 : pas de vente
const houses=()=>S.b.filter(b=>b.l>3).length;
const best=()=>Math.max(1,...S.b.map(b=>b.l))-1;
const GOALS=[
 ['Construire un panneau solaire',has('solar'),{glass:5}],
 ['Installer une mine sur un gisement',has('mine'),{metal:5}],
 ['Construire une verrerie',has('kiln'),{metal:10}],
 ['Installer une foreuse sur la glace',has('drill'),{glass:5}],
 ['Construire une serre',has('green'),{metal:10}],
 ["Construire un module d'habitation",has('module'),{glass:5}],
 ['Faire venir la première navette',()=>[+S.landed,1],{money:30},'ship'],
 ['Ouvrir un comptoir commercial',has('shop'),{money:30}],
 ['Construire une batterie pour la nuit',has('battery'),{metal:30}],
 ['Accueillir 8 colons',()=>[S.pop,8],{metal:40,glass:20}],
 ['Améliorer un bâtiment au niveau 2',()=>[best(),1],{money:40}],
 ['Accueillir 16 colons',()=>[S.pop,16],{money:60}],
 ['Améliorer un bâtiment au niveau 3',()=>[best(),2],{money:75}],
 ['Accueillir 28 colons',()=>[S.pop,28],{money:150}],
 ['Poser un chauffage sur une faille chaude',has('heater'),{metal:40,glass:20}],
 ['Planter une pépinière près du chauffage',has('nursery'),{glass:40}],
 ["Construire un générateur d'oxygène",has('oxygen'),{money:80}],
 ["Faire pousser 15 cases d'herbe",()=>[LV.veg,15],{metal:60,glass:40}],
 ['Planète vivante à 15 %',()=>[Math.floor(LV.all),15],{money:150}],
 ['Planète vivante à 30 %',()=>[Math.floor(LV.all),30],{money:250}],
 ['Aménager un parc',has('park'),{metal:60,glass:40}],
 ['Transformer un module en maison',()=>[houses(),1],{money:200}],
 ['Planète vivante à 50 %',()=>[Math.floor(LV.all),50],{money:500}],
 ['Habiter 4 maisons',()=>[houses(),4],{money:500}],
 ['Voir naître le premier enfant',()=>[S.born?1:0,1],{money:300},'family'],
 ['Rendre 20 colons très heureux',()=>[S.folk.filter(f=>mood(f)>0).length,20],{metal:150,glass:150}],
 ['Ouvrir une école',has('school'),{money:300}],
 ['Ouvrir une clinique',has('clinic'),{money:300}],
 ['Former 10 colons',()=>[S.folk.filter(f=>f.ed>=1).length,10],{metal:150,money:500}],
 ['Construire la station météo',has('station'),{money:300}],
 ['Planète vivante à 80 %',()=>[Math.floor(LV.all),RAINY],{metal:150,glass:150}],
 ['Toucher la station pour appeler la pluie',()=>[S.chap?1:0,1],{money:1000}],
 ['Installer une scierie près de la forêt',has('saw'),{metal:60,glass:40}],
 ['Mettre 100 bois en réserve',()=>[Math.floor(S.wood),100],{money:400}],
 ['Planter un potager',has('garden'),{glass:40,money:200}],
 ['Poser le port volant hors de la ville',has('port'),{metal:80,wood:40},'port'],
 ['Remplacer la base par la place du village',()=>[square(),1],{wood:60,money:500},'centre'],
 ['Ouvrir une boulangerie',has('bakery'),{metal:80,money:300}],
 ['Franchir l’eau avec un pont',()=>[S.paths.some(wet)?1:0,1],{metal:80,glass:40}],
 ['Ajouter une fontaine à la place',()=>[square(),2],{wood:60,money:500},'centre'],
 ['Ouvrir le marché sur la place',()=>[square(),3],{metal:150,money:1000},'centre'],
 ['Fêter le village, un soir sur la place',()=>[S.fete?1:0,1],{money:1500},'centre'],
 ['Envoyer un vaisseau explorer la planète',()=>[S.vu||S.expo?1:0,1],{metal:60},'explore'],
 ['Choisir un lieu où s’installer',()=>[S.expo?1:0,1],{wood:60},'explore'],
 ['Poser la base d’exploration',()=>[S.expo?.st>2?1:0,1],{metal:150,glass:100},'explore']];
/* un chapitre : [titre, phrase, couleur de la petite planète] ; affiché en grand par chapitre() dans js/interface.js */
const CHAPITRES=[
 ['Une planète morte',()=>`Rendez ${S.name} vivante, jusqu’à sa première pluie.`,'#d9734a'],
 ['Le village',()=>`La pluie est tombée. ${S.name} vit par elle-même, et la forêt pousse.`,'#5faa4c'],
 ['L’exploration',()=>`Le village est prêt à voyager. Partez découvrir ${S.name}.`,'#4f9ec4']];
const EXPO={tour:{metal:400,glass:400,money:10000},cost:{metal:600,glass:600,wood:600,money:20000},time:14}; // expédition, un gros investissement (un village gagne environ 800 € par minute ; 600 demande un comptoir agrandi) : prix du premier vol, prix du vaisseau et de son matériel, installation de la base (s)
/* lieux à explorer : richesse, phrase, petite image */
const LIEUX={
 mer:{name:'Bord de mer',bien:'Poisson',vers:'le bord de mer',mot:'Une grande plage, des palmiers et une eau pleine de poissons.',img:'<path d="M0 20q6-4 12 0t12 0 12 0 12 0v12H0z" fill="#4fa3cc"/><path d="M0 20Q14 12 26 20H0z" fill="#ecd9a0"/><path d="M14 17q-1-7 2-11" stroke="#a9794d" stroke-width="2" fill="none"/><path d="M16 6q-7-4-10 2 6-2 10-2 6-3 10 3-5-3-10-3z" fill="#4c9150"/>'},
 mont:{name:'Montagne',bien:'Pierre',vers:'la montagne',mot:'De hauts sommets enneigés et de la belle pierre pour bâtir.',img:'<path d="M2 30 18 6l16 24z" fill="#8b868d"/><path d="M20 30 33 13l13 17z" fill="#a59d9a"/><path d="M18 6l6 9-4-1-3 3-4-4z" fill="#fff"/><path d="M33 13l4 5-4-1-3 1z" fill="#fff"/>'},
 plaine:{name:'Grande plaine',bien:'Blé',vers:'la grande plaine',mot:'Une terre plate et dorée, parfaite pour de grands champs de blé.',img:'<path d="M0 18q24-8 48 0v14H0z" fill="#e3b548"/><path d="M0 24q24-7 48 0M0 29q24-6 48 0" stroke="#c08f2e" stroke-width="2" fill="none"/><circle cx="37" cy="8" r="5" fill="#ffcf6b"/>'}};
const CHAP2=41; // nombre d'objectifs jusqu'au marché, avant la fête
const CHAP1=32; // nombre d'objectifs du chapitre 1
const square=()=>S.b.find(b=>b.t==='plaza')?.l||0;
const STEP1=14; // nombre d'objectifs de l'étape 1
const prize=g=>Object.entries(g).map(([k,v])=>`+${v} ${k==='money'?'€':WORD[k]}`).join(', ');
/* animaux, dans l'ordre d'arrivée : max visibles, per = cases de leur milieu par animal, when = ce qui les fait venir */
const FAUNE_GAP=240; // secondes au moins entre deux nouvelles espèces
const FAUNA={
 papillon:{name:'Papillon',max:12,per:4,hello:'Les premiers papillons butinent vos fleurs !',when:()=>HABITAT.papillon().length>=2},
 oiseau:{name:'Oiseau',max:9,per:4,hello:'Des oiseaux se posent dans les arbres !',when:()=>(S.trust>.3||S.born)&&HABITAT.oiseau().length>=6},
 canard:{name:'Canard',max:8,per:1,hello:'Des canards s’installent sur les mares !',when:()=>S.free&&LV.green>=45},
 lapin:{name:'Lapin',max:6,per:8,hello:'Des lapins gambadent dans l’herbe !',when:()=>S.free&&LV.green>=58},
 poisson:{name:'Poisson',max:7,per:2,hello:'Des poissons nagent dans le lac !',when:()=>S.wide},
 cerf:{name:'Chevreuil',max:4,per:5,hello:'Des chevreuils sortent de la forêt !',when:()=>S.wide&&S.fauna.poisson}};
/* naissances : first = jours de confiance après les casques avant la première, next = jours entre les suivantes ;
   baby, child, adult = âge (en jours) où l'on marche, où l'on va à l'école, où l'on travaille */
const BIRTHS={first:1,next:7,baby:1.5,child:4,adult:12};

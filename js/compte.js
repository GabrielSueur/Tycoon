// Compte Google et sauvegarde en ligne. Sans compte ou hors connexion, le jeu garde sa sauvegarde locale.
const ADRESSE='https://kdmohhajqzsxvrlysijj.supabase.co',CLE='sb_publishable_4FFW-OTpks0NUDMtFvZ9oA_X8dI9df4'; // clé publique : l'accès est protégé par les règles de la base
const LIEN='eclore-ligne'; // à quelle version en ligne correspond la partie de cet appareil
let NUAGE=null,GOOGLE=false,JOUEUR=null,CHOIX=null,envoi=false;

/* que faire au retour du joueur : rien, envoyer la partie locale, charger celle en ligne, ou demander */
const accord=(nom,lien,ligne,joueur)=>!ligne?(nom?'envoyer':'rien'):!nom?'charger':lien?.joueur===joueur&&lien.le===ligne.modifie_le?'envoyer':'demander';
const lien=()=>{try{return JSON.parse(localStorage.getItem(LIEN))}catch{return null}};
const relie=le=>localStorage.setItem(LIEN,JSON.stringify({joueur:JOUEUR,le}));
const lire=async()=>{const{data,error}=await NUAGE.from('parties').select('partie,modifie_le').maybeSingle();if(error)throw error;return data};
const demande=ligne=>{quit();speed=0;CHOIX=ligne;ui()};

async function envoyer(){ // n'écrase jamais une version en ligne que cet appareil n'a pas vue
  if(!JOUEUR||naming||CHOIX||envoi)return;envoi=true;
  try{const l=lien(),vu=l?.joueur===JOUEUR?l.le:null,q={partie:S,modifie_le:new Date().toISOString()},t=NUAGE.from('parties');
    const{data,error}=await(vu?t.update(q).eq('joueur',JOUEUR).eq('modifie_le',vu):t.insert(q)).select('modifie_le').maybeSingle();
    if(data)relie(data.modifie_le);
    else if(!error||error.code==='23505'){const ligne=await lire();if(ligne)demande(ligne);else localStorage.removeItem(LIEN)}
  }catch{}finally{envoi=false}} // hors connexion : nouvel essai au prochain passage
function charger(ligne){localStorage.setItem(KEY,JSON.stringify(ligne.partie));relie(ligne.modifie_le);naming=true;location.reload()} // naming : la partie quittée ne se réenregistre pas

async function retour(){const ligne=await lire(),q=accord(!naming&&S.name,lien(),ligne,JOUEUR);
  if(q==='charger')charger(ligne);else if(q==='demander')demande(ligne);else if(q==='envoyer')await envoyer()}
async function compte(){
  if(VITRINE)return;
  const r=await fetch(ADRESSE+'/auth/v1/settings',{headers:{apikey:CLE}});GOOGLE=(await r.json()).external?.google===true;if(!GOOGLE)return;
  await new Promise((ok,non)=>{const s=document.createElement('script');s.src='js/vendor/supabase-2.121.0.js';s.onload=ok;s.onerror=non;document.head.append(s)});
  NUAGE=supabase.createClient(ADRESSE,CLE,{auth:{flowType:'pkce'}});
  JOUEUR=(await NUAGE.auth.getSession()).data.session?.user.id||null;
  NUAGE.auth.onAuthStateChange((_,s)=>{JOUEUR=s?.user.id||null});
  if(/[?&#]error=/.test(location.href)){toast('La connexion Google a échoué. Votre partie reste sur cet appareil.');history.replaceState(null,'',location.pathname)}
  if(JOUEUR)await retour();ui();
  setInterval(()=>{if(speed)envoyer()},30000);document.addEventListener('visibilitychange',()=>{if(document.hidden)envoyer()});
}
Object.assign(ACT,{
  async google(){save();const{error}=await NUAGE.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});if(error)toast('Connexion impossible pour le moment.')},
  async sortir(){await envoyer();if(CHOIX)return;await NUAGE.auth.signOut({scope:'local'});JOUEUR=null;toast('Déconnecté. La partie reste sur cet appareil.');ui()},
  ici(){relie(CHOIX.modifie_le);CHOIX=null;envoyer()},
  ligne(){charger(CHOIX)}});
const boutonCompte=()=>!NUAGE?'':JOUEUR?'<div class="acts"><button data-a="sortir">Sauvegardé avec Google. Se déconnecter</button></div>':`<div class="acts"><button class="up" data-a="google">${naming?'Retrouver ma partie avec Google':'Sauvegarder avec Google'}</button></div>`;
const resume=s=>`${esc(s.name)} : ${s.pop} habitant${s.pop>1?'s':''}, ${s.b.length} bâtiment${s.b.length>1?'s':''}, jour ${(s.clock/DAY.len|0)+1}`;
const choixPartie=()=>`<h2>Deux parties trouvées</h2><p>Sur cet appareil. ${resume(S)}.<br>En ligne. ${resume(CHOIX.partie)}.</p><p>L'autre sera remplacée.</p><div class="acts"><button data-a="ici">Garder celle-ci</button><button class="go" data-a="ligne">Prendre celle en ligne</button></div>`;

// Page de connexion (e-mail ou Google) et sauvegarde en ligne. Sans compte ou hors connexion, le jeu garde sa sauvegarde locale.
const ADRESSE='https://kdmohhajqzsxvrlysijj.supabase.co',CLE='sb_publishable_4FFW-OTpks0NUDMtFvZ9oA_X8dI9df4'; // clé publique : l'accès est protégé par les règles de la base
const LIEN='eclore-ligne'; // à quelle version en ligne correspond la partie de cet appareil
let NUAGE=null,GOOGLE=false,JOUEUR=null,CHOIX=null,envoi=false,MAIL='',PAGE=false; // PAGE : la page de connexion est ouverte

/* que faire au retour du joueur : rien, envoyer la partie locale, charger celle en ligne, ou demander */
const accord=(nom,lien,ligne,joueur)=>!ligne?(nom?'envoyer':'rien'):!nom?'charger':lien?.joueur===joueur&&lien.le===ligne.modifie_le?'envoyer':'demander';
const lien=()=>{try{return JSON.parse(localStorage.getItem(LIEN))}catch{return null}};
const relie=le=>localStorage.setItem(LIEN,JSON.stringify({joueur:JOUEUR,le}));
const lire=async()=>{const{data,error}=await NUAGE.from('parties').select('partie,modifie_le').maybeSingle();if(error)throw error;return data};
const demande=ligne=>{quit();speed=0;CHOIX=ligne;ui()};

async function envoyer(){ // renvoie true une fois la partie enregistrée ; n'écrase jamais une version en ligne que cet appareil n'a pas vue
  if(!JOUEUR||naming||CHOIX||envoi)return;envoi=true;
  try{const l=lien(),vu=l?.joueur===JOUEUR?l.le:null,q={partie:S,modifie_le:new Date().toISOString()},t=NUAGE.from('parties');
    const{data,error}=await(vu?t.update(q).eq('joueur',JOUEUR).eq('modifie_le',vu):t.insert(q)).select('modifie_le').maybeSingle();
    if(data){relie(data.modifie_le);return true}
    if(!error||error.code==='23505'){const ligne=await lire();if(ligne)demande(ligne);else localStorage.removeItem(LIEN)}
  }catch{}finally{envoi=false}} // hors connexion : nouvel essai au prochain passage
function charger(ligne){localStorage.setItem(KEY,JSON.stringify(ligne.partie));relie(ligne.modifie_le);naming=true;location.reload()} // naming : la partie quittée ne se réenregistre pas

async function retour(){const ligne=await lire(),q=accord(!naming&&S.name,lien(),ligne,JOUEUR);
  if(q==='charger')charger(ligne);else if(q==='demander')demande(ligne);else if(q==='envoyer')await envoyer()}
async function compte(){
  if(VITRINE)return;
  const r=await fetch(ADRESSE+'/auth/v1/settings',{headers:{apikey:CLE}});GOOGLE=(await r.json()).external?.google===true;
  await new Promise((ok,non)=>{const s=document.createElement('script');s.src='js/vendor/supabase-2.121.0.js';s.onload=ok;s.onerror=non;document.head.append(s)});
  NUAGE=supabase.createClient(ADRESSE,CLE,{auth:{flowType:'pkce'}});
  connecte((await NUAGE.auth.getSession()).data.session?.user);
  NUAGE.auth.onAuthStateChange((_,s)=>connecte(s?.user));
  if(/[?&#]error=/.test(location.href)){toast('La connexion Google a échoué. Votre partie reste sur cet appareil.');history.replaceState(null,'',location.pathname)}
  if(JOUEUR)await retour();ui();
  setInterval(()=>{if(speed)envoyer()},30000);document.addEventListener('visibilitychange',()=>{if(document.hidden)envoyer()});
}
const connecte=u=>{JOUEUR=u?.id||null;MAIL=u?.email||''};
const REFUS={invalid_credentials:'E-mail ou mot de passe incorrect.',user_already_exists:'Un compte existe déjà avec cet e-mail.',email_exists:'Un compte existe déjà avec cet e-mail.',weak_password:'Mot de passe trop court ou trop simple.',email_address_invalid:"Cet e-mail n'est pas valide.",validation_failed:"Cet e-mail n'est pas valide.",email_not_confirmed:"Ouvrez d'abord l'e-mail de confirmation.",over_email_send_rate_limit:"Trop d'e-mails envoyés. Réessayez dans une heure.",over_request_rate_limit:"Trop d'essais. Réessayez dans quelques minutes."};
async function identifier(creer){
  const email=$('cmail').value.trim(),password=$('cpasse').value;
  if(!$('cmail').checkValidity()||!email)return toast("Cet e-mail n'est pas valide.");
  if(password.length<6)return toast('Le mot de passe doit avoir au moins 6 caractères.');
  if(envoi)return;save();toast('Connexion…');
  try{const{data,error}=await NUAGE.auth[creer?'signUp':'signInWithPassword']({email,password});
    if(error)return toast(REFUS[error.code]||'Connexion impossible pour le moment.');
    if(!data.session)return toast('Un e-mail de confirmation vient de vous être envoyé.');
    connecte(data.user);PAGE=false;toast(creer?'Compte créé.':'Connecté.');await retour();
  }catch{toast('Connexion impossible pour le moment.')}finally{ui()}}
Object.assign(ACT,{
  connexion(){quit();speed=0;PAGE=true},
  retourjeu(){PAGE=false},
  entrer(){identifier(false)},inscrire(){identifier(true)},
  async google(){save();const{error}=await NUAGE.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}});if(error)toast('Connexion impossible pour le moment.')},
  async sortir(){ // la partie appartient au compte : elle ne quitte l'appareil qu'une fois enregistrée en ligne
    speed=0;const sur=naming||await envoyer();if(CHOIX)return;
    if(!sur||(await NUAGE.auth.signOut({scope:'local'})).error)return toast('Partie pas encore enregistrée en ligne. Réessayez dans un instant.');
    connecte(null);localStorage.removeItem(KEY);localStorage.removeItem(LIEN);wipe=true;ACT.wipe();PAGE=true;toast('Déconnecté. Votre partie vous attend en ligne.');ui()},
  ici(){relie(CHOIX.modifie_le);CHOIX=null;envoyer()},
  ligne(){charger(CHOIX)}});
const boutonCompte=()=>!NUAGE?'':JOUEUR?`<p class="compte">Sauvegardé en ligne : ${esc(MAIL)}</p><div class="acts"><button data-a="sortir">Se déconnecter</button></div>`:`<div class="acts"><button class="up" data-a="connexion">${naming?"J'ai déjà une partie":'Sauvegarder en ligne'}</button></div>`;
const pageConnexion=()=>`<h2>Connexion <button data-a="retourjeu">Retour</button></h2><p>Retrouvez votre planète sur tous vos appareils.</p><form onsubmit="return false"><input id="cmail" type="email" autocomplete="username" placeholder="E-mail" aria-label="E-mail"><input id="cpasse" type="password" autocomplete="current-password" placeholder="Mot de passe" aria-label="Mot de passe"><div class="acts"><button class="go" data-a="entrer">Se connecter</button><button type="button" data-a="inscrire">Créer un compte</button></div></form>${GOOGLE?'<div class="acts"><button class="up" type="button" data-a="google">Continuer avec Google</button></div>':''}`;
const resume=s=>`${esc(s.name)} : ${s.pop} habitant${s.pop>1?'s':''}, ${s.b.length} bâtiment${s.b.length>1?'s':''}, jour ${(s.clock/DAY.len|0)+1}`;
const choixPartie=()=>`<h2>Deux parties trouvées</h2><p>Sur cet appareil. ${resume(S)}.<br>En ligne. ${resume(CHOIX.partie)}.</p><p>L'autre sera remplacée.</p><div class="acts"><button data-a="ici">Garder celle-ci</button><button class="go" data-a="ligne">Prendre celle en ligne</button></div>`;

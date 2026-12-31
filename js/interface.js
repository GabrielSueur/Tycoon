// Barres, fiches et boutons
/* ================= INTERFACE ================= */
const f0=v=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0}).format(Math.floor(v));
const f1=v=>(v>0?'+':v<0?'−':'')+new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(Math.abs(Math.round(v*10)/10));
const esc=s=>s.replace(/[&<>"']/g,m=>'&#'+m.charCodeAt(0)+';');
let tt;/* nom du peuple : « colon » n'est qu'un mot de code, remplacé à l'affichage */
const demonym=n=>{n=n.trim();if(/^mars$/i.test(n))return'Martien';if(!/\p{L}$/u.test(n))return'Habitant';let b=n.replace(/[aeiouyàâäéèêëîïôöùûü]$/i,'');if(b.length<2)b=n+'n';return b+(/i$/i.test(b)?'en':'ien')};
const vowel=w=>/^[aeiouyhàâäéèêëîïôöùûü]/i.test(w), gent=()=>S.gent||demonym(S.name||'Ocra'), gents=()=>gent()+(/[sx]$/i.test(gent())?'':'s'), ofPlanet=()=>(vowel(S.name)?'d’':'de ')+S.name;
const say=m=>m.replace(/\bde colons\b/g,()=>(vowel(gent())?'d’':'de ')+esc(gents())).replace(/\b[cC]olons\b/g,()=>esc(gents())).replace(/\b[cC]olon\b/g,()=>esc(gent()));
function toast(m){m=say(m).replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c));$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('toast').classList.remove('on'),3200)}
const mini=k=>ico(k).replace('class="i"','class="i" style="width:14px;height:14px;vertical-align:-2px"');
let hold=false,deal=null; // hold : doigt posé sur un bouton, on ne redessine rien ; deal : dernier achat, montré un instant
const last={};const html=(id,h)=>{h=say(h);if(!hold&&last[id]!==h){last[id]=h;$(id).innerHTML=h;return true}};
const price=q=>[q.metal?`${f0(q.metal)} métal`:'',q.glass?`${f0(q.glass)} verre`:'',q.money?`${f0(q.money)} €`:''].filter(Boolean).join(' + ');
/* fiche d'un bâtiment : une icône ou un mot, puis un chiffre ; l'amélioration se lit « 8 → 14 » */
const ROLE={kiln:'Transforme le sable en verre',battery:'Énergie pour la nuit',heater:'Réchauffe le sol',oxygen:'Rend l’air respirable',nursery:'Fait pousser l’herbe',shop:'Vend vos matériaux',park:'Rend heureux',school:'+20 % au travail',clinic:'Soigne les malades',station:`Appelle la pluie à ${RAINY} %`};
function stats(t,l,up,more=[]){const d=B[t],o=[],add=(n,f,u='')=>{const a=f(l),z=up?f(l+1):a;o.push([n,`${a}${z!==a?`<i>→</i>${String(z)[0]==='−'?z:`<em>${z}</em>`}`:''}${u}`])},m=v=>l=>f1(v*MULT[l]),area=d.heat||d.grow||d.joy||d.learn||d.care;
  for(const k in d.make||{})k==='air'?add('Air',l=>f1(d.make[k]*MULT[l]*60),' %/min'):add(ico(k),m(d.make[k]),k==='energy'?'':'/s');
  if(d.home)add(ico('pop'),l=>d.home[l]);if(d.cap)add('Réserve',l=>f0(d.cap*MULT[l]));if(area)add('Portée',l=>f1(area[l]).slice(1));if(d.sell)add('Vente',l=>f1(d.sell*MULT[l]).slice(1),'/s');
  if(d.use)add(ico('energy'),l=>'−'+f1(d.use*USE[l]).slice(1));if(d.drink)add(ico('water'),l=>'−'+f1(d.drink*MULT[l]).slice(1),'/s');
  return`${ROLE[t]?`<p>${ROLE[t]}</p>`:''}<div class="stats">${[...o,...more].map(([n,v])=>`<span>${n} <b>${v}</b></span>`).join('')}</div>`}
const crewText=b=>{const n=B[b.t].jobs;if(!n)return[];const w=b.w||0;return[['Équipe',`${w}/${n}`],['Rendement',`${Math.round((ROBOT*(1-w/n)+w/n*spirit(b))*100)} %`]]};
const tick1='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4"/></svg>',tick0='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
const NAME={metal:'Métal',glass:'Verre',water:'Eau',food:'Nourriture',money:'Argent'};
const needs=(c,title)=>{const k=Object.keys(NAME).filter(k=>c[k]>0);return k.length?`${title?`<h3>${title}</h3>`:''}<div class="needs">${k.map(k=>`<div class="need" data-k="${k}" data-n="${c[k]}"><span>${ico(k)} ${NAME[k]}</span><div><i></i></div><em></em></div>`).join('')}</div>`:''};
const put=(e,v)=>{if(e.textContent!==v)e.textContent=v};
function live(){
  const ch=$('charge');if(ch&&sel){const m=B.battery.cap*MULT[sel.l];put(ch,`${f0(sel.e||0)}/${f0(m)}`);$('chargei').style.transform=`scaleX(${(sel.e||0)/m})`}
  for(const e of document.querySelectorAll('.need[data-k]')){const n=+e.dataset.n,v=Math.floor(S[e.dataset.k]+1e-6),u=e.dataset.k==='money'?' €':'';
    e.classList.toggle('ok',v>=n);e.querySelector('i').style.transform=`scaleX(${Math.min(1,v/n)})`;put(e.querySelector('em'),`${f0(v)}/${f0(n)}${u}`)}
  for(const e of document.querySelectorAll('.card[data-build]')){const d=priceOf(e.dataset.build);if(shut(d))continue;e.classList.toggle('poor',!can(d));for(const b of e.querySelectorAll('[data-c]')){b.classList.toggle('ok',S[b.dataset.c]+1e-6>=d[b.dataset.c]);put(b.lastChild,` ${d[b.dataset.c]}`)}}
  const sq=$('sandq');if(sq&&sel)put(sq,`${Math.floor(sel.s??6)}/${full(sel)}`);
  const si=$('sitei');if(si&&sel?.site)si.style.transform=`scaleX(${Math.min(1,sel.site.t/sel.site.d)})`;
  const q=$('waiting');if(q&&sel)put(q,`${Math.floor(sel.q||0)}`)}
const shut=d=>d.uniq&&S.b.some(b=>B[b.t].uniq)?'Construite':d.late&&!S.landed?'Avec les colons':d.era&&S.era<d.era?'Au hameau':'';
const title=(t,l)=>B[t].uniq?B[t].name:l>3?'Maison':`${B[t].name}, niveau ${l}`;
const leaves=()=>{let n=0;for(let k=0;k<N*N;k++)if(!G[k].k&&G[k].v>=.12&&!at(k%N,k/N|0)&&(S.soil[k]>3.05&&G[k].w>.74||S.soil[k]>5.05&&G[k].w>.56))n++;return n};
const siteBar=()=>'<div class="needs"><div class="need ok"><span>Chantier</span><div><i id="sitei"></i></div><em></em></div></div>';
const TROUBLE={road:"Pas relié à la base",energy:"Manque d'énergie",water:"Plus d'eau",cold:"Aucun chauffage proche"};
const JOB={mine:'mine de métal',kiln:'verrerie, souffle le verre',drill:'foreuse à glace',green:'serre, cultive la nourriture',shop:'comptoir commercial',oxygen:"générateur d'oxygène",nursery:'pépinière, fait pousser l’herbe',school:'école, fait la classe',clinic:'clinique, soigne les malades',station:'station météo, observe le ciel'};
const cold=b=>!!B[b.t].grow&&!S.b.some(h=>B[h.t].heat&&linked(h)&&Math.hypot(h.x-b.x,h.y-b.y)<range(h)+range(b)-1);
const needsBar=()=>`<div class="needs"><div class="need ok"><span>${ico('energy')} Charge</span><div><i id="chargei"></i></div><em id="charge"></em></div></div>`;
const short=w=>w.startsWith('Pas encore');
function sheet(){
  if(film())return`<div class="acts">${speed?'':'<button class="go" data-v="1">Reprendre</button>'}<button data-a="skip">Passer</button></div>`;
  if(CHOIX)return choixPartie();if(PAGE)return pageConnexion();
  if(S.rained&&!S.chap)return`<h2>La première pluie</h2><p>Chapitre 1 terminé. ${esc(S.name)} vit par elle-même : l'herbe pousse partout et ne jaunit plus.</p><div class="more end">${[[gents(),S.pop],['Enfants',S.kids.length],['Bâtiments',S.b.length],['Arbres',leaves()],['Jours',(S.clock/DAY.len|0)+1],['Vivante',f0(LV.all)+' %']].map(([n,v])=>`<span><small>${esc(n)}</small><b>${v}</b></span>`).join('')}</div><div class="acts"><button class="go" data-a="on">Continuer à jouer</button></div>`;
  if(naming==='gent')return`<h2>Le nom du peuple</h2><p>Comment s'appelle un habitant ${esc(ofPlanet())} ? Le pluriel est ajouté tout seul.</p><input id="pgent" maxlength="16" value="${esc(gent())}" aria-label="Nom d'un habitant"><div class="acts"><button class="go" data-a="people">Valider</button></div>`;
  if(naming)return`<h2>Bienvenue sur votre planète</h2><p>Elle est morte et déserte. Vos robots vont la préparer pour les premiers colons. Comment s'appelle-t-elle ?</p><input id="pname" maxlength="16" value="Ocra" aria-label="Nom de la planète"><p>Et son peuple ?</p><input id="pgent" maxlength="16" value="${esc(demonym('Ocra'))}" aria-label="Nom d'un habitant"><div class="acts"><button class="go" data-a="name">Commencer</button></div>${boutonCompte()}`;
  if(space)return`<h2>${esc(S.name)} <button class="up" data-a="space">Retour au sol</button></h2><p>${S.b.length} construction${S.b.length>1?'s':''}, ${S.pop?(S.era?'hameau de ':'')+S.pop+' colons':'aucun habitant pour l’instant'}. Glissez pour faire tourner la planète.</p>`;
  if(mode==='place'){const d=priceOf(ghost.t),w=stop();return`<h2>${d.name}</h2>${stats(ghost.t,1,false,d.jobs?[['Équipe',d.jobs]]:[])}<p class="split"><span>Bâtiment <b>${d.metal||0}</b></span><span>Route <b>+${plot().n}</b></span><span>${ico('metal')} <b>${(d.metal||0)+plot().n}</b></span></p>${needs(bill())}${w&&!short(w)?`<p class="bad">${w}</p>`:''}<div class="acts"><button data-a="cancel">Annuler</button><button class="go" data-a="place" ${w?'disabled':''}>Construire ici</button></div>`}
  if(mode==='road'){const n=path?roadCost(path):0;return`<h2>Route</h2><p>${path?(n?'Tracé prêt.':'Cette route existe déjà.'):ra?"Touchez l'arrivée.":'Touchez le départ, puis l’arrivée. '+ROAD+' métal par case.'}</p>${n?needs({metal:n}):''}<div class="acts"><button data-a="cancel">Fermer</button>${path&&!n&&path.some(g=>!RIMS.has(g))?`<button class="bad" data-a="unlay">Retirer, +${path.filter(g=>R.has(g)).length*ROAD/2} métal</button>`:`<button class="go" data-a="lay" ${n&&n<=S.metal?'':'disabled'}>Construire la route</button>`}</div>`}
  const x='<button data-a="close" aria-label="Fermer">Fermer</button>';
  if(sel?.ship){const ok=canFly();return`<h2>${S.landed?'Nouvelle navette':'Prêt pour les colons ?'} ${x}</h2>${S.ship!==null?'<p>Une navette est en route.</p>':`<ul>${boarding().filter(c=>!c[2]).map(([k,n])=>`<li class="${k?'ok':''}">${k?tick1:tick0}${n}</li>`).join('')}</ul>${needs(Object.fromEntries(boarding().filter(c=>c[2]).map(c=>[c[2],c[3]])))}`}<div class="acts"><button class="go" data-a="fly" ${ok?'':'disabled'}>Appeler la navette, ${CREW} colons</button></div>`}
  if(sel?.wreck){if(S.ev?.k!=='wreck'||S.ev.go){sel=null;return sheet()}const ok=F.home>=S.pop+CREW;return`<h2>Vaisseau en détresse ${x}</h2><p>${CREW} voyageurs sont à bord. Vous pouvez les accueillir, ou réparer leur navette : ils vous enverront ${f0(thanks())} € plus tard.</p>${needs({metal:EVENTS.fix},'Pour réparer')}<div class="acts"><button class="go" data-a="host" ${ok?'':'disabled'}>${ok?`Accueillir ${CREW} colons`:`Places ${Math.max(0,F.home-S.pop)}/${CREW}`}</button><button class="up" data-a="mend" ${S.metal>=EVENTS.fix?'':'disabled'}>Réparer</button></div>`}
  if(sel?.folk!==undefined){const f=all().find(f=>f.id===sel.folk);if(f?.kid)return`<h2>${f.name} ${x}</h2><p>Enfant ${esc(ofPlanet())}.<br>En ce moment : ${doing(f)}.</p>`;if(f){const b=f.j&&at(...f.j),h=f.h&&at(...f.h);return`<h2>${f.name} ${x}</h2><p>Peuple des colons.<br>${f.ill?'Malade, un robot tient son poste':`Métier : ${b?JOB[b.t]:'cherche encore son poste'}`}.${f.ed>=1?'<br>Formation : terminée, travaille 20 % mieux.':f.ed?`<br>Formation : ${Math.floor(f.ed*100)} %.`:''}<br>Casque : ${headgear(f)}.<br>Moral : ${spirits(f)}.<br>En ce moment : ${doing(f)}.<br>Logement : ${h?h.l>3?'maison':B.module.name.toLowerCase()+' niveau '+h.l:'aucun pour l’instant'}.</p>`}sel=null}
  if(sel?.base)return`<h2>Base de départ ${x}</h2><div class="stats">${S.landed?`<span>${ico('pop')} <b>${S.pop}/${F.home}</b></span><span>Enfants <b>${S.kids.length}</b></span><span>Au travail <b>${F.busy}/${F.jobs}</b></span>`:'<span>Robots <b>3</b></span>'}</div><div class="acts"><button class="up" data-a="ship">Navette</button><button data-a="gent">Nom du peuple</button><button data-a="wipe" class="bad">${wipe?'Confirmer : tout effacer':'Nouvelle planète'}</button></div>${boutonCompte()}`;
  if(sel?.road)return`<h2>Route ${x}</h2><p>${LS.has(sel.s)?'Reliée à la base.':"Cette route n'est pas reliée à la base."}</p><div class="acts"><button class="bad" data-a="noroad">Retirer, +${ROAD/2} métal</button></div>`;
  if(sel){const k=trouble(sel),p=k==='road'?linkPath(sel):null,w=sel.site,u=!w&&sel.l<maxL(sel)&&k!=='road'?upCost(sel):null,busy=sites().length>=SITES;
    return`<h2>${title(sel.t,sel.l)} ${x}</h2>${stats(sel.t,sel.l,!!u,[...crewText(sel),...(sel.t==='module'&&S.landed?[[ico('money'),`+${f0(payers(sel)*WAGE*DAY.len)}/jour`]]:[])])}${sel.t==='station'?(S.rained?'':`<div class="needs"><div class="need ${LV.all>=RAINY?'ok':''}"><span>Vivante</span><div><i style="transform:scaleX(${Math.min(1,LV.all/RAINY).toFixed(2)})"></i></div><em>${f0(LV.all)}/${RAINY} %</em></div></div>`):''}${sel.t==='battery'?needsBar(sel):''}${w?siteBar():''}${k||cold(sel)?`<p class="${k?'bad':''}">${TROUBLE[k||'cold']}</p>`:''}${p?needs({metal:linkCost(sel,p)},'Route'):''}${u?needs(u,sel.l>2?'Maison':`Niveau ${sel.l+1}`):''}<div class="acts">${p?`<button class="go" data-a="link" ${linkCost(sel,p)>S.metal?'disabled':''}>Relier, ${linkCost(sel,p)} métal</button>`:''}${sel.t==='shop'?(p?'':['metal','glass'].map(m=>`<button data-keep="${m}">${NAME[m]} : ${S.keep[m]<0?'pas de vente':'garder '+S.keep[m]}</button>`).join(''))+['metal','glass'].map(m=>{const v=buyCost(m),on=deal?.k===m;return`<button data-buy="${m}" class="${on?(deal.ok?'go':'nope'):S.money<v?'poor':''}">${on?(deal.ok?`+20 ${WORD[m]}`:`${f0(S.money)}/${v} €`):`Acheter 20 ${WORD[m]}, ${v} €`}</button>`}).join(''):''}${u?`<button class="up" data-a="up" ${can(u)&&!busy?'':'disabled'}>${busy?`Chantiers ${SITES}/${SITES}`:sel.l>2?'Transformer en maison':'Améliorer'}</button>`:''}${w?'':`<button class="bad" data-a="raze">Démolir ${(q=>['metal','glass','money'].filter(k=>q[k]).map(k=>`<span class="nw">${ico(k)}+${f0(q[k])}</span>`).join(' '))(refund(sel))}</button>`}</div>`}
  return`<div class="cards${fam==='res'?' five':''}">${Object.entries(B).filter(([,d])=>d.fam===fam).map(([k])=>[k,priceOf(k)]).map(([k,d])=>`<button class="card" data-build="${k}" ${shut(d)?'disabled':''}><canvas data-t="${k}"></canvas>${d.short}${shut(d)?`<small>${shut(d)}</small>`:`<span class="cost">${['metal','glass','money'].filter(m=>d[m]).map(m=>`<b data-c="${m}">${mini(m)} ${d[m]}</b>`).join('')}</span>`}</button>`).join('')}</div><div class="tabs">${FAM.map(([k,n])=>`<button data-fam="${k}" aria-pressed="${k===fam}">${n}</button>`).join('')}<button data-a="road">Route</button></div>`}
let thin=false; // réserve basse : une pastille rouge apparaît sous 15 et ne part qu'au-dessus de 30, sinon elle clignote
const big=v=>W<480&&v>=1e4?(v<1e5?f1(Math.floor(v/100)/10).slice(1):f0(v/1e3))+' k':f0(v); // 21 837 devient 21,8 k sur téléphone
const brief=v=>Math.abs(v)>=9.95?(v<0?'−':'+')+f0(Math.round(Math.abs(v))):f1(v)||0;
function ui(){
  F=flow();const e=F.prod+F.bat-F.use,low=thin=!!S.pop&&['water','food'].some(k=>S[k]<15&&F[k]<0||thin&&S[k]<30);
  const cell=(k,n,v,d)=>`<span><small>${n}</small>${ico(k)} ${v} ${d===undefined?'':`<small class="rate ${d<-.04?'bad':''}">${brief(d)}/s</small>`}</span>`;
  const fresh_=html('res',`<div class="main"><span class="${deal?.ok&&deal.k==='metal'?'up1':''}">${ico('metal')} ${big(S.metal)}</span><span class="${deal?.ok&&deal.k==='glass'?'up1':''}">${ico('glass')} ${big(S.glass)}</span><span class="${e<0?'bad':''}">${ico('energy')} ${W<480?brief(e):f1(e)||0}</span>${S.landed?`<span class="${deal?'down1':''}">${ico('money')} ${big(S.money)}${W<480&&S.money>=1e4?'':' '}€</span><span>${ico('pop')} ${S.pop}/${F.home}</span>`:''}</div>${low&&!more?`<div class="low">${['water','food'].filter(k=>S[k]<30).map(k=>`<span>${ico(k)} ${f0(S[k])}</span>`).join('')}</div>`:''}${more?`<div class="more">${cell('metal','Métal','',F.metal)}${cell('glass','Verre','',F.glass)}${S.landed?cell('money','Ventes','',F.money):cell('pop','Colons','aucun')}${cell('water','Eau',f0(S.water),F.water)}${cell('food','Nourriture',f0(S.food),F.food)}${S.landed?`<span><small>Impôt</small>${ico('money')} <small class="rate">+${f0(F.tax*DAY.len)}/jour</small></span>`:''}</div>`:''}${more&&(S.goal>=STEP1||LV.all>0)?`<div id="life"><span>Planète vivante</span><div><i style="width:${LV.all.toFixed(1)}%"></i></div><b>${LV.all.toFixed(1).replace('.',',')} %</b></div>${more?`<div class="more four">${[['Air',LV.air],['Chaleur',LV.temp],['Eau au sol',LV.wet],['Végétation',LV.green]].map(([n,v])=>`<span><small>${n}</small>${f0(v)} %</span>`).join('')}</div>`:''}`:''}`);
  if(fresh_){const m=$('res').firstElementChild;for(let z=16;z>12&&m.scrollWidth>m.clientWidth;)m.style.fontSize=--z+'px'} // jamais de débordement
  $('res').setAttribute('aria-expanded',more);
  const g=GOALS[S.goal];document.body.classList.toggle('film',film());$('goal').hidden=naming||space||S.rained&&!S.chap;$('ship').classList.toggle('ok',canFly());$('space').setAttribute('aria-pressed',space);
  if(g){const[a,b]=g[1]();html('goal',`<span>${g[0]}${b>1?` (${Math.min(a,b)}/${b})`:''}</span><b>${prize(g[2])}</b>`)}else html('goal',`<span>Chapitre 1 terminé. ${esc(S.name)} est vivante !</span>`);
  if(html('sheet',sheet()))for(const el of document.querySelectorAll('canvas[data-t]'))thumb(el,el.dataset.t);
  live();
  for(const b of document.querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',+b.dataset.v===speed);
}
const save=()=>{if(naming)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const quit=()=>{space=false;mode=null;ghost=null;ra=null;path=null;sel=null;wipe=false};
function startPlace(t){quit();GP={};mode='place';const[x0,y0]=toWorld(W/2,midY);let best=[Math.max(0,Math.min(N-1,x0)),Math.max(0,Math.min(N-1,y0))],bd=1e9;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const w=why(t,x,y);if(w&&!w.startsWith('Pas encore'))continue;const d=Math.hypot(x-x0,y-y0);if(d<bd){bd=d;best=[x,y]}}
  ghost={t,x:best[0],y:best[1]};if(bd>4)look(...best)}
const look=(x,y)=>{[cam.x,cam.y]=P(x+.5,y+.5)};
const ACT={
 people(){S.gent=$('pgent').value.trim();naming=false;speed=1},
 gent(){quit();naming='gent';speed=0},
 name(){S.name=$('pname').value.trim()||'Ocra';const g=$('pgent').value.trim();S.gent=g===demonym(S.name)?'':g;naming=false;speed=1;toast(`${S.name} vous attend.`)},
 cancel:quit,close:quit,road(){quit();mode='road'},
 place(){if(stop())return;const lo=S.loot.find(l=>l.x===ghost.x&&l.y===ghost.y);if(lo)pick(lo);const b={t:ghost.t,x:ghost.x,y:ghost.y,l:1,on:true},q=plot().p,cost=plot().n,shop=b.t==='shop'&&S.keep.metal<0&&S.keep.glass<0;pay(bill());S.b.push(b);pave(q);staff();quit();POP={x:b.x,y:b.y};FX.push({m:`Route : −${cost} métal`,x:b.x,y:b.y,col:'#ffc2b3',t:0});if(shop)toast('Touchez le comptoir pour commencer à vendre.')},
 lay(){if(path&&layRoad(path)){ra=rb;path=null}},
 link(){const p=linkPath(sel);if(!p)return;const n=linkCost(sel,p);FX.length>9&&FX.shift();if(S.metal<n)return toast('Pas assez de métal pour le relier.');S.metal-=n;FX.push({m:`Route : −${n} métal`,x:sel.x,y:sel.y,col:'#ffc2b3',t:0});sel.on=true;pave(p);const shop=sel.t==='shop'&&S.keep.metal<0&&S.keep.glass<0;staff();quit();toast(shop?'Touchez le comptoir pour commencer à vendre.':'Relié !')},
 up(){const u=upCost(sel);if(sel.site||sel.l>=maxL(sel)||sites().length>=SITES||!can(u))return;pay(u);sel.site={t:0,d:WORKS_T[sel.l+1]};gang(sel)},
 raze(){const q=refund(sel);S.metal+=q.metal;S.glass+=q.glass;S.money+=q.money;if(cargo(sel))S[stock(cargo(sel))]+=Math.floor(sel.q||0);S.b=S.b.filter(b=>b!==sel);staff();quit()},
 unlay(){const k=S.paths.filter(g=>path.includes(g)).length;S.paths=S.paths.filter(g=>!path.includes(g));S.metal+=k*ROAD/2;relink();staff();ra=null;path=null},
 noroad(){S.paths=S.paths.filter(k=>k!==sel.s);S.metal+=ROAD/2;relink();staff();quit()},
 space(){const v=!space;quit();space=v;if(v)spin=-.25},
 ship(){quit();sel={ship:1}},
 host(){const e=S.ev;if(e?.k!=='wreck'||e.go||F.home<S.pop+CREW)return;const c=[];for(let k=0;k<CREW&&S.folk.length<CROWD;k++){const f=person();f.x=e.x+.5;f.y=e.y+.6;S.folk.push(f);c.push(f)}S.pop+=CREW;staff();c.forEach((f,i)=>goTo(f,e.x+.1+i*.28,e.y+1.15+(i%2)*.15,'wave'));e.go=.01;e.how='host';quit();toast(`Bienvenue à ${c.map(f=>f.name).join(', ')||'quatre colons'} !`)},
 mend(){const e=S.ev;if(e?.k!=='wreck'||e.go||S.metal<EVENTS.fix)return;S.metal-=EVENTS.fix;S.debt={t:120,n:thanks()};e.go=.01;e.how='mend';quit();toast('Navette réparée. Bon voyage !')},
 skip(){if(!film())return;S.rained=true;for(const f of all())if(f.act==='hush'){f.act='look';f.w=1}if(RAIN.skip&&RAIN.t<10)S.clock+=RAIN.skip*Math.min(1,(10-RAIN.t)/8);RAIN.t=RAINT.card-.05;if(!speed)speed=1},
 on(){S.chap=1;quit()},
 fly(){if(!canFly())return;if(S.landed){S.money-=fare();S.flights++}S.ship=0;quit();look(BX+2.5,BY-.5);if(!speed)speed=1;toast('Navette en approche !')},
 wipe(){if(!wipe){wipe=true;return}quit();S=fresh(Math.random()*1e9|0);FX=[];COINS=[];FLY=[];FOLLOW=null;SCENE=null;RAIN=null;SPROUT=[];gacc=0;relink();makeMap();speed=0;naming=true;look(9.5,9.5)}};
addEventListener('pointerdown',e=>{hold=!!e.target.closest?.('button')},true);for(const n of['pointerup','pointercancel'])addEventListener(n,()=>setTimeout(()=>hold=false,80),true);
document.addEventListener('touchstart',()=>{},{passive:true}); // active l'effet d'appui sur iPhone
document.addEventListener('click',e=>{hold=false;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='res')more=!more;else if(d.v)speed=naming?0:+d.v;else if(d.fam)fam=d.fam;else if(b.id==='goal'){if(S.goal===6)ACT.ship()}else if(d.buy){const v=buyCost(d.buy),ok=S.money>=v;if(ok){S.money-=v;S[d.buy]+=20;S.mk[d.buy]++}const now=deal={k:d.buy,ok};setTimeout(()=>{if(deal===now){deal=null;ui()}},700)}else if(d.keep)S.keep[d.keep]=KEEP[(KEEP.indexOf(S.keep[d.keep])+1)%4];else if(d.build)startPlace(d.build);else if(d.a)ACT[d.a]();else return;
  ui();save()});
const roadAt=(px,py)=>{const[u,v]=toSpot(px,py),x=Math.floor(u),y=Math.floor(v),i=u-x,j=v-y;return[[j,seg(node(x,y),node(x+1,y))],[1-j,seg(node(x,y+1),node(x+1,y+1))],[i,seg(node(x,y),node(x,y+1))],[1-i,seg(node(x+1,y),node(x+1,y+1))]].filter(q=>q[0]<.22&&R.has(q[1])).sort((a,b)=>a[0]-b[0])[0]?.[1]};
function tap(px,py){if(naming||PAGE||space||film())return;const[x,y]=toWorld(px,py);if(!inside(x,y)&&!isBase(x,y)){if(!mode)quit();return ui()}
  if(mode==='place'){ghost.x=x;ghost.y=y}
  else if(mode==='road'){const n=toSpot(px,py).map(v=>Math.max(0,Math.min(N,Math.round(v))));let k=node(...n);if(core(...n))k=node(n[0],py<(P(n[0],n[1])[1]-cam.y)*cam.z+midY?BY:BY+2);if(!onMap(nx_(k),ny_(k)))return ui();if(ra===null||path){ra=k;path=null}else if(k!==ra){rb=k;path=segs(way([[ra,0]],n=>n===k?0:undefined,paved)||[])}}
  else{quit();const near=(o,h)=>{const[a,b]=P(o.x+.5,o.y+.5,h);return Math.hypot((a-cam.x)*cam.z+W/2-px,(b-cam.y)*cam.z+midY-py)};
    const tw=tower();if(tw&&!S.rained&&LV.all>=RAINY&&near(tw,78)<26){callRain();return ui()}
    const l=S.loot.filter(l=>near(l,3)<Math.max(24,18*cam.z)).sort((a,b)=>near(a,3)-near(b,3))[0];if(l){pick(l);save();return ui()}
    if(S.ev?.k==='wreck'&&S.ev.t>=4&&!S.ev.go&&near(S.ev,22)<Math.max(30,28*cam.z)){sel={wreck:1,x:S.ev.x,y:S.ev.y};return ui()}
    const f=all().filter(f=>f.act!=='in'&&f.act!=='exit').map(f=>{const[a,b]=P(f.x,f.y);return[Math.hypot((a-cam.x)*cam.z+W/2-px,(b-12-cam.y)*cam.z+midY-py),f]}).sort((a,b)=>a[0]-b[0])[0];if(f&&f[0]<Math.max(15,13*cam.z)){sel={folk:f[1].id};return ui()}const b=at(x,y);if(b?.t==='station'&&linked(b)&&!S.rained&&LV.all>=RAINY){callRain();return ui()}if(b)sel=b;else if(isBase(x,y))sel={base:1};else if(roadAt(px,py)!==undefined)sel={road:1,x,y,s:roadAt(px,py)};else if(SOIL[G[key(x,y)].k])toast(SOIL[G[key(x,y)].k])}
  ui()}


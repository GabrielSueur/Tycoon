// À coller dans la console du jeu : vérifie qu'aucune partie n'est écrasée sans demander
{const l={partie:{},modifie_le:'t1'},t=(q,...a)=>{if(accord(...a)!==q)throw Error(q+' attendu, reçu '+accord(...a))};
t('rien','',null,null,'a');t('envoyer','Ocra',null,null,'a');t('charger','',null,l,'a');
t('envoyer','Ocra',{joueur:'a',le:'t1'},l,'a');t('demander','Ocra',{joueur:'a',le:'t0'},l,'a');
t('demander','Ocra',null,l,'a');t('demander','Ocra',{joueur:'b',le:'t1'},l,'a');console.log('compte : 7 cas corrects')}

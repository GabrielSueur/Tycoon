# Éclore

Jeu de construction isométrique, pensé pour téléphone à la verticale : rendre une planète morte vivante.
Tout est en français, y compris les réponses à l'utilisateur : simples, courtes, sans jargon.

## Règles de travail (demandées par l'utilisateur)

- **Discuter avant de créer.** Une nouvelle idée de jeu se discute ; on crée après son feu vert. Une demande directe (« je veut que… », « enlève… ») vaut feu vert.
- **Commit, push et merge à chaque changement.** Une branche par changement, une pull request, puis merge dans `main` une fois testé. Ne jamais laisser de travail non poussé.
- Fusionner en local (`git merge --no-ff` de la branche dans `main`, puis `git push`), jamais avec `gh pr merge` : GitHub y publierait l'e-mail personnel. La PR passe toute seule à « fusionnée ».
- **À chaque mise en ligne, augmenter le numéro `?v=` de tous les fichiers dans `index.html`** (le même partout) : sinon le navigateur mélange jusqu'à 10 minutes la nouvelle page et les anciens fichiers.
- **Claude gère tout dans GitHub et Supabase** (connecteur MCP Supabase pour la base, les règles d'accès et les migrations).
- **Si l'utilisateur doit faire quelque chose lui-même, le guider clic par clic** : une étape par ligne, le nom exact du bouton, le lien direct. Lui seul saisit ses mots de passe, clés et codes.
- **Ponytail est toujours actif** : le code le plus simple qui marche en entier. Plugin déclaré dans `.claude/settings.json`, règles dans `.claude/rules/ponytail.md`. Il guide la façon de coder ; les décisions de jeu ci-dessous restent prioritaires.
- **Langages et organisation libres** : plus de contrainte de fichier unique. Garder le projet clair.
- **Tout doit rester jouable sur GitHub Pages** : vérifier la page en ligne après chaque merge.
- Tester une partie complète, une partie laissée seule et une ancienne sauvegarde avant de merger un changement de règles.

## Le jeu : décisions à respecter

- Jamais de partie perdue ; temps réel sans pause (le jeu tourne tant qu'il est à l'écran) ; équilibré.
- Les habitants sont les personnages principaux ; les robots sont secondaires. Combinaisons pâles, visière fermée tant que l'air est mauvais.
- Ne jamais écrire « colon » ni « colonie » à l'écran : dire « habitants » ou le nom du peuple (Ocriens), « hameau », « ville ». `say()` le remplace automatiquement.
- Tout ce qui monte, baisse ou se vend doit se voir à l'écran. Pas d'argent invisible.
- Écran léger : barre du haut sur une ligne, détail au toucher. Fiches des bâtiments : quelques mots au plus, puis icône + chiffre, amélioration « 8 → 14 ». La fiche des habitants reste en phrases.
- Besoins en vert ou rouge (« 450/36 »), sans conseil ni durée estimée.
- Sol, dessous de la planète, globe et ciel gardent des couleurs accordées.
- La planète est une vraie sphère, sans bord ni coupure : presque plate de près, ronde de loin, zoom continu. La ville en occupe une petite partie ; d'autres villages et villes viendront ailleurs sur la même planète.
- Chapitres : 1 hameau → première pluie (fait) ; 2 village ; 3 ville ; 4 mégapole. Le terrain grandit à chaque chapitre : 20 cases de large, puis 28 après la première pluie (`S.wide`, rayons dans `RAYS`). La grille fait toujours 28 ; `recentre()` convertit les anciennes parties.
- Après la pluie : forêt (arbres coupés puis repoussés, `S.cut` ; construire dans la forêt retire l'arbre pour de bon, `S.clear`), rivière et lac (ponts en bois automatiques), bois non vendable, scierie, place du village en trois étapes (place, fontaine, marché). La place (4 × 2) remplace la base et sa piste au même endroit ; il faut d'abord un port volant (3 × 3, offert) hors de la ville, où se pose la navette (`dock()`). Quand la place ouvre, `S.era=2` : le hameau devient un village et les habitants quittent la combinaison (`f.civ`, `outfit(f)`). L'ancienne place 2 × 2 est remboursée au chargement (`oldPlaza`). La mairie est sur la place dès l'ouverture ; les robots partent de son garage (`GARAGE`), plus vite pour compenser le détour. Jamais de crue ni de forêt qui disparaît.
- Chaque chapitre commence par un grand message au milieu de l'écran (`annonce()`, textes dans `CHAPITRES`) : titre, une phrase, bouton Continuer. Le jeu tourne derrière. Un nouveau chapitre ajoute une ligne dans `CHAPITRES` et son cas dans `chapitre()`.
- Fin du chapitre 2 (`js/fete.js`) : le marché ouvert, tout le village fait la fête le soir même sur la place.
- Chapitre 3, l'exploration (`js/exploration.js`, lieux dans `LIEUX`) : le village, bien installé, envoie un premier vaisseau faire le tour de la planète (`S.tour`, trajet dans `TOUR`) ; il trouve trois beaux endroits. Personne d'autre ne vit sur la planète, jamais (refusé) : ce sont nos habitants qui la découvrent et s'y installent. Le joueur choisit ensuite bord de mer (poisson), montagne (pierre) ou grande plaine (blé), paie le vaisseau, puis pose la base où il veut. Fait : fête, choix, voyage, base. À venir, sur feu vert : les familles qui s'y installent, l'eau et l'énergie sur place, les échanges, les deux autres lieux. Un lieu est fait de cases ordinaires, hors de la grille de la ville ; `VUE` dit ce que la caméra regarde, `S.expo` garde l'état.
- Le voyage est un gros investissement (`EXPO`) : plusieurs minutes de gains du village. On peut fermer la fiche et revenir quand on a les moyens : bouton « Découvrir un nouveau lieu » au port volant et dans la fiche navette (`voyage()`), qui change de nom à chaque étape. Ne jamais laisser le joueur sans bouton pour continuer l'histoire.
- Première naissance (`js/naissance.js`) : au chapitre 1, environ deux jours de jeu après les casques (`S.trust`, réglages `BIRTHS`). La nuit, une fenêtre s'allume ; au matin, les parents sortent le landau, les voisins viennent et le joueur choisit le prénom. Les naissances suivantes sont rares, sans rien demander, et seulement s'il reste un logement. Un enfant grandit (`f.age` en jours) : bébé, enfant, élève, puis adulte avec un métier. Le premier né reste toujours visible dans la ville.
- Animaux (`js/animaux.js`, `FAUNA` dans les réglages) : rien à gérer, seulement à regarder et à toucher. Arrivée répartie dans l'histoire : papillons avant les casques, oiseaux juste après, canards puis lapins pendant que l'herbe gagne, poissons et chevreuils après la pluie. Jamais deux espèces en même temps ; la caméra montre chacune une fois.
- Pas de « souhaits » des habitants : trop de choses à gérer (refusé).
- Un vaisseau en détresse sans réponse repart seul : il ne doit jamais bloquer l'histoire.
- Sons (`js/son.js`) : fabriqués par le code, sans fichier audio, doux et accordés sur une même gamme. Plus un son revient souvent, plus il est faible ; les gains de fond (`FOND`) sont espacés. Toute nouvelle action a son son : une ligne dans `LISTE`, puis `son('nom', x, y)`. `sons.html` permet de tous les écouter. Chaque bâtiment a aussi son bruit de près (`PRES`) : muet en vue normale, de plus en plus fort en zoomant dessus, pendant que musique, ambiance et gains s'effacent ; un nouveau bâtiment ajoute sa ligne dans `PRES` et son volume dans `DOSE`. Réglages Bruitages et Musique dans la fiche de la base ou de la place.
- Deux boutons à droite : `alert` passe d'un problème au suivant (`alerts()`), `boost` montre les bâtiments prêts à améliorer (`ready`), un appui sur la flèche lance le chantier (`launch`).
- Quand la glace d'une foreuse a fondu (`worn`), elle tourne à moitié jusqu'à devenir une pompe (`b.pump`, réglages `PUMP`/`PUMPS`). Une pompe envoie l'eau droit dans la réserve : ni glace, ni stock, ni robot. Château d'eau et grenier agrandissent la réserve d'eau et de nourriture (`room(k)`).

## Organisation

- `index.html`, `css/style.css`
- `js/reglages.js` : tout l'équilibrage. Les autres fichiers de `js/` sont rangés par sujet ; `js/dessin/` contient l'affichage.
- `js/dessin/vie.js` : mairie, pompe, château d'eau, grenier, potager, boulangerie.
- `js/dessin/animaux.js` : animaux et landau.
- `js/dessin/exploration.js` : fête, feu d'artifice, décor des lieux, étiquettes du globe.
- `js/dessin/village.js` : place, port volant, vêtements ; les grands bâtiments sont découpés en petites images pour que les habitants passent devant ou derrière.
- `js/dessin/monde.js` : la planète (relief tiré de la graine, sol en WebGL, caméra `cam.lo`/`cam.la`/`cam.z`). `P(x,y,z)` place un point de la grille sur la sphère ; `toSpot` fait l'inverse.
- Les fichiers `js/` partagent les mêmes variables et se chargent dans l'ordre de `index.html` : ne pas donner deux fois le même nom.
- `index.html?vitrine` : ville au maximum du chapitre 1, juste avant la pluie, avec sa propre sauvegarde.
- `index.html?village` : ville moyenne juste après la première pluie, pour essayer le chapitre 2, avec sa propre sauvegarde.
- `index.html?max` : ville au maximum de tout le jeu actuel (`RING` dans `js/vitrine.js`), à compléter à chaque nouveau bâtiment.
- Ajouter `&neuf` (`?max&neuf`) recommence une ville d'essai depuis le début ; la vraie partie n'est jamais touchée.
- `tests/robot.html` : robot joueur. Dans la console : `go(5, 95)` joue 95 minutes, `seul(2, 24, 40)` teste une partie où l'on ne construit plus. `bad` doit être vide et `lost` à 0.
- Jeu en ligne : https://gabrielsueur.github.io/Tycoon/ (branche `main`, publiée toute seule après chaque merge).
- `gh` est installé dans `~/.local/bin`.
- `supabase/migrations/` : structure de la base.

Pas d'étape de construction : `python3 -m http.server` suffit pour jouer en local.

## Sauvegarde

- Locale : `localStorage`, clé `eclore-2`. Tout nouveau champ de `S` a une valeur par défaut dans `fresh()`, pour que les anciennes parties continuent.
- En ligne : Supabase (projet `eclore`, `kdmohhajqzsxvrlysijj`), connexion par e-mail et mot de passe ou Google, page et code dans `js/compte.js`. Se déconnecter enregistre la partie en ligne puis vide l'appareil, pour changer de compte sans mélanger les parties. Deux parties différentes : on demande au joueur, on n'écrase jamais sans son choix. `tests/compte.js` vérifie ces règles. Une ligne par joueur dans `parties`, lisible et modifiable par lui seul (RLS). Le jeu doit rester jouable sans compte et hors connexion.
- Seules l'adresse du projet et la clé publique Supabase peuvent être dans le code. Jamais la clé `service_role`, un mot de passe ou un secret Google.

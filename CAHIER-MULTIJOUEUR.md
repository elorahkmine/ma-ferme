# Cahier des charges multijoueur — référence permanente

Ce document est la référence du développement multijoueur. On ne retire aucune fonctionnalité parce qu'elle n'est pas encore faite. On améliore les systèmes existants, sans jamais les refaire de zéro.

Règles du projet :
- La stabilité passe avant tout à l'approche d'un test.
- Rien de payant (Firebase Blaze compris) sans explication précise et accord.
- Ne jamais sacrifier les sauvegardes. Points de restauration Git (à garder tous) : `avant-audit-3joueurs`, `sauvegarde-13t-stable`, `sauvegarde-avant-13u`, `sauvegarde-avant-13v`, `sauvegarde-13v-reference`.

## 0. Priorité permanente : sécurité et confidentialité des sauvegardes
À respecter à chaque version, avant toute facilité multijoueur :
- Chaque joueur a sa sauvegarde privée ; seul son compte peut la lire, la modifier ou la supprimer (vérifié par les règles Firestore, côté serveur).
- Aucun joueur, visiteur ou fonctionnalité ne doit accéder librement à la sauvegarde d'un autre. Les visiteurs ne voient que ce qui est nécessaire à la visite ; échanges et récoltes passent par des messages que le propriétaire valide.
- Aucun accès sans connexion ; l'identifiant du propriétaire doit correspondre au compte connecté ; tout le reste est refusé par défaut (règle finale « false »).
- Aucune règle de test ouverte en production.
- Jamais de données de joueurs, journaux, identifiants ou clés secrètes dans le dépôt (public) ni sur le site.
- Ne jamais remplacer une sauvegarde valide par une vide ou plus ancienne ; garder les copies de secours (j0 à j6) et les points de restauration.
- Pas de changement risqué déployé sans sauvegarde préalable et sans explication à l'utilisatrice / l'utilisateur.
- Suivi : voir « Audit sécurité » en section 2 (En cours).

## 1. Fermes et visites
- Chaque joueur a sa propre ferme, son propre compte et sa propre sauvegarde.
- Chacun peut visiter les fermes des autres. Les visites marchent dans les deux sens et à trois en même temps.
- Si le propriétaire part, les visiteurs déjà présents continuent à jouer.
- On rejoint une ferme par une invitation ou depuis la liste d'amis.

## 2. Permissions personnalisables
- Réglables par joueur et par catégorie :
  - machines, animaux, véhicules, récoltes ;
  - constructions, bâtiments, meubles, pièces de la maison ;
  - boutiques, interactions et mini-jeux.
- Par défaut, le visiteur **propose** et le propriétaire **confirme**. Avec le droit accordé, le visiteur agit directement.
- Le système doit être cohérent dans toute la ferme.

## 3. Répartition des ressources
- Récoltes faites par un visiteur : 25 % pour lui, 75 % pour le propriétaire.
- Productions des machines utilisées par un visiteur : 25 % / 75 %.
- Ressources consommées par les machines : 50/50 entre le propriétaire et le visiteur.
- Achats : chacun paie avec son argent et garde ses achats. Inventaires et sauvegardes restent séparés.
- Les fractions sont conservées, sans perte d'arrondi.
- Les opérations doivent être fiables, synchronisées et protégées contre les doubles actions.

## 4. Animaux
- Toutes les interactions sont partagées : nourrir, caresser, brosser, traire, ramasser les œufs, récupérer les productions, et toutes les autres.
- Les productions suivent la règle 25/75.

## 5. Véhicules
- Un seul conducteur par véhicule.
- Des passagers dans **tous** les véhicules (voitures, tracteurs, etc.).
- Places, animations, déplacements et collisions adaptés. Les passagers restent synchronisés avec le véhicule.

## 6. Mini-jeux
- On garde les mini-jeux existants (EloCraft, conduite, autres) et on les rend compatibles progressivement.
- On ne les recrée pas et on ne remplace pas leurs mécaniques par des simulations.

## 7. Synchronisation et sauvegardes
- Synchronisation en temps réel :
  - joueurs, personnages, déplacements, animations ;
  - animaux, véhicules, machines, objets ;
  - interactions, récoltes, modifications du monde.
- Chacun garde sa sauvegarde personnelle.
- En cas de coupure réseau :
  - reconnexion automatique ;
  - restauration du personnage et de l'état de la partie ;
  - si elle échoue, retour au menu et possibilité de rejoindre ses amis à nouveau.

## 8. Amis et interface
- Un vrai système d'amis :
  - demandes d'amitié, acceptation ou refus ;
  - statut en ligne et invitations ;
  - confidentialité personnalisable ;
  - bloquer ou retirer un ami.
- Un espace multijoueur centralisé, avec des raccourcis pendant la partie.
- On y trouve les amis, invitations, notifications, permissions et discussions.

## 9. Communication
- Chat écrit et chat vocal.
- Pour le vocal : couper ou activer son micro, régler le volume, couper un joueur.

## 10. Notifications
- Chaque joueur choisit celles qu'il reçoit :
  - connexions et déconnexions ;
  - invitations ;
  - demandes de permissions ;
  - récoltes et productions ;
  - actions importantes.

## 11. Performances
- Adaptation automatique au PC, au téléphone et à la tablette.
- Les profils Minimal, Optimal et Maximal sont conservés.
- Chaque joueur peut avoir ses propres réglages graphiques tout en voyant le même monde.

---

# Suivi (mis à jour à chaque version)

## Comment tester à trois sans personne (depuis la version 13d)
- Lancer l'émulateur local : `fb.cmd emulators:start --only firestore,auth --project demo-ferme`.
- Ouvrir trois onglets : `http://localhost:8766/?emu=A`, `?emu=B` et `?emu=C`.
- Chaque onglet a son propre compte de test, sa ferme, son argent et sa sauvegarde. Rien ne touche les vraies fermes.
- Tests des règles : `node tests/regles.test.js` (49 tests).

## 1. Fonctionnel et réellement testé
Ce qui suit a été testé sur l'émulateur avec trois joueurs simulés (version 13d), pas avec de vrais comptes Google.
- Ferme, compte et sauvegarde personnels :
  - trois sauvegardes séparées ;
  - un compte connecté retrouve sa ferme sur le vrai site (13c) ;
  - ferme et amis conservés après fermeture et rechargement de la page.
- Sécurité :
  - 49 tests de règles réussis : sauvegardes, visites, statut, chat, présence, invitations, récoltes, parts ;
  - tout accès sans connexion est refusé, sur la vraie base.
- Amis par code (dans les deux sens) et statut en ligne 🟢 avec l'endroit où se trouve l'ami.
- Invitation 📨, puis « J'y vais », puis arrivée chez l'ami.
- Visites dans les deux sens et trois joueurs ensemble, chacun voyant les deux autres.
- Les visiteurs continuent ensemble quand le propriétaire part.
- Chat écrit : en direct, et le message écrit pendant une coupure réseau part dès le retour du réseau.
- Récolte 25/75 :
  - exacte (8 blés : 6 et 2) ;
  - demandes répétées comptées une seule fois ;
  - un joueur sans droit est refusé par le serveur, et une fausse part est refusée ;
  - une demande faite pendant l'absence du propriétaire est traitée à son retour.
- Ferme privée :
  - visite refusée, et chat, ferme et position refusés au visiteur déjà présent ;
  - le visiteur est prévenu au prochain message ou mouvement.
- Écrans : téléphone en paysage, tablette et PC (formats émulés, pas de vrais appareils).
- Permissions, socle (13e) :
  - panneau 🔐 par ami, avec 10 catégories et 3 niveaux (🚫 interdit, ❓ demander par défaut, ✅ libre), plus des boutons « tout » ;
  - l'ancien droit 🌾 est converti en « Récoltes : libre » ;
  - récoltes branchées : en « demander », une fenêtre Accepter / Toujours / Refuser s'ouvre chez le propriétaire, et la demande survit au rechargement de sa page ;
  - en « libre », l'action est directe ; en « interdit », le jeu refuse et le serveur aussi.
- Animaux en visite (13f) :
  - ramasser œufs, lait, laine, angora et truffes selon le droit 🐔 (demander, libre ou interdit) ;
  - partage 75/25 en quarts, par ami et par produit (testé : 4 œufs, 3 pour le propriétaire et 1 pour le visiteur) ;
  - message 🐔 vérifié par les règles (57 tests).
- Machines en visite (13g) :
  - lancer une recette selon le droit ⚙️ (demander, libre ou interdit) ;
  - ingrédients 50/50, le propriétaire paie l'unité impaire, et la moitié du visiteur est retirée à son retour par un reçu ;
  - production 75/25 en quarts ; messages ⚙️ et reçu vérifiés par les règles (64 tests).
- Véhicules à plusieurs (13h) :
  - le véhicule conduit est visible par tous (position 1 fois par seconde, trajet deviné entre deux) ;
  - passagers : 1 place (moto, supercar, tracteur, citerne, moissonneuse) ou 2 (pick-up, charrette), descente auto si le conducteur descend, 🔒 places fermées ;
  - droit 🚗 en visite : conduire interdit / sur demande / libre, sans travail chez l'ami ;
  - deux joueurs sur le même volant : un seul garde ; 73 tests de règles.
  - reste à faire : radeau partagé, places à ajuster visuellement, caméra dans le garage → radeau et caméra faits en 13t ; places ajustées en 13w (assis sur le siège, taille réduite dans les cabines, tête sous le toit).
- Reconnexion automatique (13i) :
  - bandeau « Connexion perdue » après 4 s, message « Reconnecté ! » au retour ;
  - au retour : position, véhicule ou place de passager et statut renvoyés aussitôt, écoutes arrêtées relancées ;
  - pendant la coupure, les amis et les places de passager sont gardés (testé : 50 s de coupure, passager toujours assis) ;
  - en visite, après 1 min 30 : choix « Attendre » ou « Rentrer » (on revient ensuite depuis 👥 Amis) ;
  - non testé : vraie coupure Wi-Fi ou 4G sur téléphone.
- Demandes d'ami et blocage (13j) :
  - entrer un code envoie une demande (⏳ en attente, aucun droit) ; l'autre accepte, refuse ou bloque ; demandes croisées acceptées d'office ;
  - blocage vérifié par le serveur : ferme, visite, chat et messages refusés ; liste des bloqués privée (blocks/<uid>) ; débloquer possible ;
  - le joueur bloqué voit seulement « ferme privée » ; 89 tests de règles ;
  - limites : une demande reçue pendant une visite s'affiche au retour ; les anciennes amitiés à sens unique restent comme avant.
- Espace multijoueur 🌐 (13k) :
  - bouton 🌐 « Multi » avec pastille (demandes en attente et messages non lus) ;
  - onglets Accueil (qui est là, amis en ligne, ou en visite : mes droits et Rentrer), Amis, Demandes (tout traiter sur place), Chat, Confidentialité ;
  - testé : demande de véhicule acceptée depuis l'onglet, message envoyé depuis l'onglet Chat ;
  - reste à faire : retirer le nom et l'accès en double dans l'onglet Amis → fait en 13t.
- Mini-jeux à plusieurs, étape 1 (13l) :
  - chamboule-tout et pêche aux canards jouables en visite selon le droit 🎮 (interdit, demander ou libre), sans changer les jeux ;
  - pièces et XP gagnées en visite gardées sur l'appareil puis ajoutées à SA ferme au retour (jamais à celle de l'ami) ;
  - « 🎮 joue : … » visible dans l'Accueil 🌐, et « 🏆 a terminé … » dans le chat s'il y a du monde ;
  - EloCraft à deux testé : l'invité rejoint le monde de l'hôte, chacun voit « joue avec toi » ;
  - reste à faire (mini-jeux) : ateliers, mine, mécanique, cabane et train en visite (ils modifient la ferme, à adapter un par un) ; course de conduite seulement si demandée ; vérifier les blocs partagés d'EloCraft à deux ; gains gardés sur un seul appareil.
- Préférences de notifications (13m) :
  - onglet 🔔 de l'espace 🌐 : pour les demandes d'ami, les demandes chez toi, le chat, les arrivées et les parts reçues, choix entre 🔔 son + message (+ fenêtre), 💬 message seul ou 🔕 rien (la pastille compte toujours) ;
  - notifications du système quand le jeu est en arrière-plan (désactivées par défaut, permission du navigateur) ;
  - testé : chat en 🔕 silencieux, demande en 💬 sans fenêtre, pastille à 2 ; non testé : arrivée d'un joueur, notifications du système réelles.
- Droits 🚪 pièces, 🏠 bâtiments, 🏗️ constructions, 🛋️ meubles (13n) :
  - pièces et bâtiments libres par défaut (choix de la joueuse) ; « demander » = frapper (toc toc), le propriétaire ouvre ; « interdit » = porte fermée ;
  - constructions et meubles : le visiteur propose une nouvelle place (flèches, tourner) ; « demander » = le propriétaire accepte ; « libre » = fait directement ; le jeu du propriétaire revérifie la place ; maison, garage et enclos non déplaçables ;
  - testé : frapper/ouvrir/entrer, déplacement d'horloge et du réservoir acceptés ; corrigé : maison jamais ouverte par son propriétaire ;
  - limites : droits relus seulement à la visite suivante ; le propriétaire doit être en ligne ;
  - reste à faire : 🛒 boutiques = marché entre joueurs (le visiteur achète avec ses pièces ce que l'ami met en vente), conception à présenter avant de coder → fait en 13o (ci-dessous).
- Étal entre joueurs 🏪 (13o) :
  - « Mon étal » dans le Marché : 6 lots max, 20 objets max par lot, prix ≤ marché du village ; produits mis de côté, ↩️ Reprendre ;
  - en visite, 🏪 Marché = l'étal de l'ami ; droit 🛒 (demander par défaut) ; le vendeur revérifie, encaisse, envoie ; 10 achats par ami et par jour ;
  - l'acheteur paie et reçoit en rentrant (gardé sur son appareil) ; solde affiché = pièces au départ − achats ;
  - testé : vente de 10 🥚 pour 200 (A 80→280, B 300→100 + 10 🥚) ; non testé : Reprendre, refus, limite du jour.
- Chat vocal 🎙️ (13p) :
  - liaison directe entre appareils (WebRTC, STUN public gratuit, pas de relais payant) ; mise en relation par Firestore (rtc/<ferme>/s), seulement propriétaire et amis de la ferme, jamais vers qui vous a bloqué ;
  - bouton 🎙️ à gauche (rejoindre, puis appuyer pour parler ou touche V) ; onglet 🎙️ Vocal : mode micro ouvert, volume, 🔇 couper un joueur, désactiver ; 🔊 au-dessus de qui parle ;
  - testé (faux micro, 2 onglets) : connexion, parole reçue avec 🔊, silence au relâchement, joueur coupé ; non testé : vraie voix entre 2 appareils, vocal à 3 ;
  - limite : certains réseaux bloquent la liaison directe.
- Ferme active 🌙 (13q) :
  - récoltes, animaux, machines, déplacements et achats faits pendant l'absence du propriétaire attendent 48 h (50 par ami) et sont appliqués à son retour, revérifiés ; frapper, véhicules et jeux restent « en direct » (10 min) ;
  - bandeau « hors ligne » chez le visiteur ; fenêtre « Pendant ton absence » au retour (résumé + demandes en attente) ;
  - pas de serveur payant : seul le jeu du propriétaire modifie sa sauvegarde ;
  - testé : bandeau, récolte appliquée et résumée au retour, déplacement en attente ; non testé : limite de 50, expiration 48 h, achat hors ligne ;
  - limite : deux visiteurs ne voient pas les actions l'un de l'autre avant le retour du propriétaire.
- Mini-jeux en visite, version 1 (13r) :
  - bouton 🎮 dans les ateliers et la mine d'un ami (droit ⚙️ machines) : même mini-jeu, joué sur une copie ; le résultat part comme une machine lancée (message mac + q), prêt tout de suite, moitié des ingrédients chacun, 75 % / 25 % ; un peu d'XP gardée pour le visiteur ;
  - testé : jeu du moulin lancé chez A, demande acceptée, farine prête au nom de B ; simulé : la fin de partie (2 farines ajoutées) ;
  - remarque : le partage existant arrondit le quart des petites quantités à 0 (non modifié) ;
  - reste à faire (version 2) : forge (lingot, épée), broyeur de la grange, cabane, mécanique, train → fait en 13s (ci-dessous).
- Mini-jeux en visite, version 2 (13s) :
  - garage de l'ami (🚜) : réparer ses pannes, payé avec SES pièces seulement après accord ; grange (⚙️) : broyer, 75/25 ; forge (⚙️) : lingot et épée, ingrédients du propriétaire, 75/25 ; cabane (🏗️) : chantier, construite après accord, récompense 150 🪙 + 20 ⭐ au visiteur ; gare (🚜) : voyager dans ses domaines ouverts ;
  - messages fab (fait main) et fok (confirmation) ; le partage 75/25 garde les restes pour la fois suivante ;
  - testé : réparation (paiement après accord), broyeur, cabane, ouverture de la gare ; simulé : fins de partie ; non testé : forge, voyage en train, réparations en 🎮 ; un premier essai du broyeur refusé sans cause trouvée.
- Petits points (13t) :
  - onglet Amis : le nom et « qui peut venir » sont retirés ; un bouton renvoie à l'onglet 🔐 Confidentialité ;
  - caméra du garage : pour le conducteur et les passagers, de tous les véhicules, la caméra ne traverse plus les murs ni le toit ; elle se rapproche si c'est étroit, passe au-dessus du véhicule dedans, et reprend doucement sa place en sortant (sans toucher à la conduite) ;
  - radeau à deux : quand un ami navigue, on voit son radeau ; on peut monter dessus (1 place) avec 🛶, on suit son radeau, F ou 🚪 pour descendre ; s'il quitte l'eau, on nage ; nouvelle clé de présence rf (règles) ;
  - testé : caméra sur 300 positions autour du garage (0 dans un mur, 0 de l'autre côté d'un mur), radeau vu, monter, suivre, être déposé à l'eau ; règles 126/126 ; non testé : radeau sur téléphone, à 3 joueurs.
- Places passagers (13w) : les 7 véhicules revus en image (côté, arrière, dessus) ; chaque place a sa hauteur et sa taille ; le joueur reprend sa taille en descendant ;
  - testé (émulateur, 3 sessions) : B conduit le pick-up de A, C monte à côté ; vus de A à la place exacte, taille 0,65 ; C suit le véhicule déplacé et tourné ; C descend : taille normale, debout ; caméra du passager dans le garage sous le toit ; simulé : déplacement du pick-up par script (navigateur trop lent pour conduire) ; non testé : sur téléphone, conduite réelle.
- Bâtiments à personnage au chargement : bug corrigé en 13c.

- Menu ADMIN / TEST (13x) : bouton 🧪 en bas à gauche, seulement pour le compte de la propriétaire (identifiant Firebase) chez elle, jamais en visite ni dans l'artifact ; aussi sur l'émulateur local pour les essais ; pièces (donner, retirer, définir, 0), niveaux (ajouter, définir, niveau 1), XP, ressources d'essai, refaire quêtes / commandes / tutoriel ; confirmation avant chaque action qui enlève ; bandeau « 🧪 MODE TEST » ; ne touche que sa propre partie (testMode retiré de la copie publique) ;
  - testé (émulateur) : toutes les commandes, confirmation refusée = rien ne change, bouton absent et menu inaccessible en visite, données gardées après rechargement ; non testé : sur ton vrai compte et sur téléphone (à faire après publication).

- Protection contre les conflits entre appareils (13y) : chaque appareil note sur lui-même s'il a avancé depuis sa dernière synchro (gardé après coupure ou rechargement) ; si la version en ligne a changé ET que cet appareil a avancé : plus aucun chargement ni envoi automatique, les deux versions sont mises à l'abri (copies en ligne users/{uid}/backups/ca et cb, propriétaire seul, + copie sur l'appareil), puis message « Deux versions de ta sauvegarde ont été modifiées. Laquelle souhaites-tu conserver ? » avec date, heure, niveau, XP, pièces, temps de jeu ; choix confirmé ; l'autre version reste en copie ; tant qu'on n'a pas choisi, rien n'est écrasé (le message revient) ; pas de fusion automatique (une version entière gardée = pas de récompense en double) ; un appareil où personne n'a joué prend la version en ligne sans question ; chaque envoi est vérifié sur le serveur au moment d'écrire (transaction Firestore : jamais envoyé « plus tard » depuis une file hors ligne) ; la copie de secours du jour n'est plus remplacée par une version moins jouée ;
  - testé (émulateur, 2 appareils = 2 adresses, même compte) : nouvel appareil récupère la ferme sans alerte ; un seul appareil joue → l'autre suit sans alerte ; appareil 2 coupé d'Internet joue + appareil 1 joue → à la reconnexion : alerte, ca/cb créées, version en ligne intacte ; envoi forcé refusé pendant l'alerte ; choix « autre appareil » et choix « cet appareil » (l'autre appareil suit sans alerte) ; appareil fermé hors ligne puis rouvert → alerte au démarrage ; envoi en retard refusé par le serveur ; copie du jour protégée ; règles : 135/135 ;
  - échec trouvé puis corrigé : avec l'ancienne écriture, une sauvegarde faite hors ligne partait toute seule à la reconnexion et écrasait l'autre appareil sans prévenir ;
  - non testé : deux vrais appareils (téléphone + PC), vraie coupure réseau du téléphone, page Claude (artifact : alerte prévue mais copies seulement sur l'appareil).

- Préparation du test téléphone / PC (13z, préparée) : vérifié que la 13y en ligne est identique au code testé ; chaque version enregistre le type d'appareil (téléphone ou PC) DANS la sauvegarde (pas de changement des règles Firestore, retiré de la copie publique) ; fenêtre des deux versions : « Version du téléphone » / « Version du PC », niveau, pièces, objets en stock, temps de jeu, date et heure, valeur la plus haute en vert ▲, boutons « Garder la version du téléphone / du PC » + confirmation ; menu Compte : « Cet appareil : téléphone/PC · modifié depuis la dernière synchro / à jour » ; correctif : un toucher sans changement ne laisse plus l'appareil « modifié » (évite une alerte inutile) ;
  - testé (émulateur, onglet en mode téléphone tactile + onglet PC, même compte) : le scénario complet 1→6 (téléphone hors ligne joue, PC joue, retour d'Internet → alerte, copies ca/cb, version en ligne intacte) ; fenêtre lisible (capture) ; alerte qui revient après rechargement du téléphone ; choix « version du PC » depuis le téléphone (copie du téléphone gardée dans ca) ; le PC n'a eu aucune alerte ; ligne d'état du menu Compte ;
  - non testé : vrai téléphone + vrai PC, vrai mode avion.

- Vérification avant le test réel (09/12) : site = code 13z, artifact 13z, protections présentes, 9 points de restauration gardés ; 2 problèmes trouvés avec de vrais clics : la ligne d'état du menu Compte disait toujours « modifié » (le toucher pour ouvrir le menu comptait), et une fausse alerte « Deux versions » apparaissait si on touchait un appareil pendant que l'autre envoyait (aucune perte : tout était gardé) ;
- Correction (14a, préparée) : un appareil n'est « modifié » que si la ferme a VRAIMENT changé depuis la dernière synchro (empreinte gardée sur l'appareil, même hors ligne) ; ne sont ignorés que les minuteurs (heure d'enregistrement, temps de jeu, prochains renards / souris / légumes / forêt, minuteur du manège, du hamster, apparition des cadeaux) ; tout le reste compte, même un gain automatique (ex. cadeaux ramassés tout seuls) ; dans le doute (pas d'empreinte) : alerte ; ligne d'état : « à jour / changements pas encore envoyés / deux versions en attente » + heure de la dernière synchro ;
  - testé (émulateur) : simple toucher pendant un envoi de l'autre appareil → plus d'alerte, la version de l'autre est prise ; appareil hors ligne avec un vrai changement → alerte, ca/cb, en ligne intacte ; alerte revenue après réouverture ; menu Compte ouvert avec de vrais clics → « à jour » ;
  - limite connue : un appareil où personne ne touche rien suit l'autre sans question (comme avant) : ses gains automatiques non envoyés (cadeaux ramassés tout seuls) ne sont pas protégés ;
  - non testé : vrais appareils.

- Herbe trop claire vue de la maison (14b, préparée) : causes trouvées : (1) en vue du ciel de la maison, tout ce qui est dans un carré de 32 × 32 autour de la maison était caché (touffes d'herbe, fleurs, cailloux…) alors que l'étage est bien plus petit : il ne restait que le sol nu, plus clair et sans détail ; (2) la lumière d'intérieur (reflets chauds « parquet / plafonnier » + lumière d'appoint) s'appliquait à toute la scène, donc aussi dehors ; corrections : on ne cache plus que ce qui est sous le plancher de l'étage (ou qui dépasserait dessus) ; la lumière d'intérieur n'est allumée que dans une pièce fermée (pas en vue du ciel, ni sur le balcon / pièces ouvertes) ; aucune texture, couleur ni matériau modifié ;
  - testé (émulateur, PC) : captures avant / après en vue du ciel, aller-retour maison ↔ ferme ×2 (tout est remis en sortant, aucune erreur), vue « Visite » dans une pièce fermée (éclairage intérieur gardé) ;
  - non testé à l'écran : balcon / véranda (vérifié dans le code), téléphone et tablette.

- Maison 14c (préparée, point de restauration sauvegarde-avant-14c) : miroir, lampes, escalier en colimaçon, interface de la vue du ciel ; aucune sauvegarde, aucun prix, aucun meuble ni aucune pièce touchés ; multijoueur inchangé ;
  - miroir : vrai reflet calculé en direct (même méthode que le « Reflector » de three.js), sur le grand miroir, le miroir lumineux de la salle de bain et le miroir du lavabo ; ton personnage (même tenue que dehors) n'existe que pour le reflet, il marche, s'accroupit et saute comme toi ; un seul miroir calculé à la fois (le plus proche, devant toi et à l'écran) ; image 512 px sur PC, 384 px une image sur deux sur téléphone, 256 px une image sur trois en « Minimal », 1024 px en « Maximal » ;
  - lampes : la lumière de chaque pièce sort maintenant des deux plafonniers (de chaque côté de la poutre du milieu), avec une lueur visible autour de l'ampoule, plus deux appliques murales ; aussi dans l'Escalier ; rien sur le balcon (ouvert) ;
  - escalier : vrai colimaçon (14 marches en quartiers de disque autour d'un mât, rampe qui tourne avec elles), même cage qu'avant ; on entre en bas côté nord, on sort en haut vers l'ouest par une ouverture de la rambarde de l'étage ; le côté nord de la trémie a maintenant sa rambarde ;
  - vue du ciel : noms des pièces sur une ligne (sans l'emoji, puis sur deux lignes seulement si la pièce est trop étroite ; jamais coupés), flèches plus loin de la maison et écartées de tout nom, choix d'étage en haut en portrait ; barre du bas plus petite et plus transparente ;
  - testé (émulateur, PC) : reflet du personnage devant le miroir et pendant la marche, reflet qui disparaît en sortant de la maison ; montée complète du rez-de-chaussée à l'étage et descente complète, en pilotant le personnage ; blocages : pas de passage sous les hautes marches, rampe qui retient, trémie fermée à l'étage sauf l'ouverture ; plafonniers et appliques visibles et allumés (cuisine, escalier) ; vue du ciel en portrait et en paysage 844 × 390 ; journal sans erreur ;
  - non testé : iPhone et Android réels (le simulateur ne permet pas un écran tactile en paysage), fluidité du miroir sur téléphone, escalier au doigt avec le joystick.

- Version 14d (préparée, point de restauration sauvegarde-avant-14d) : téléphone, Eluplay, escalier, menus ; aucune sauvegarde, aucun prix ni salaire, aucune règle multijoueur touchés ;
  - miroir : ne devient plus gris en reculant (la coupure à distance est supprimée, le verre est caché pendant le reflet pour éviter le scintillement) ; même taille d'image qu'avant (PC 512, téléphone 384 un affichage sur deux) ;
  - escalier : en montant ou en descendant on voit la vraie pièce du dessus (murs, plafond, meubles) et, depuis le bas, le plafond de l'étage au lieu du ciel ; marche haute alignée sur le plancher de l'étage (plus de sol qui scintille) ;
  - vue du ciel : les flèches ne sont jamais poussées vers l'intérieur ; dans les 19 pièces, aucune flèche sur un nom, gauche et droite à la même distance (3 px d'écart au plus) ;
  - menu ☰ : rien ne dépasse (pastilles rentrées dans les boutons), défilement si l'écran est trop bas, 3 colonnes sur téléphone couché ;
  - ouvriers : le bouton « +1 · prix 🪙 » remplace le « )">+ » cassé ; « 5/5 max » à la limite ; un double toucher n'embauche qu'une fois ; − et pause inchangés ;
  - EloCraft au doigt : barre des tâches du PC rangée pendant la partie ; barre du haut fine (camion 🚚 et Bourse 📈 dans un menu « ⋯ ») ; actions en éventail en bas à droite (⬆️ grand, ⛏️ et 🧱 moyens, 🎒 🍖/✈️ 🧎 petits) ; marges des encoches respectées ;
  - Eluplay : tableau de bord façon console (allumage, grandes tuiles illustrées dessinées par le jeu : EloCraft, EloCraft à deux, Serpent RGB, MeuhTube, Benchmark RTX), onglets Jeux / Ambiance / Console (Éteindre) ; doigt, souris, clavier (flèches, Entrée, Échap) et manette (croix, A, B, LB/RB) ;
  - testé (émulateur) : miroir depuis la porte, montée et descente de l'escalier, menu ☰ en 844 × 390, embauche (double toucher → 1, puis jusqu'à 5/5), flèches du plan dans les 19 pièces, chaque tuile Eluplay lance le vrai jeu, ambiance appliquée puis retirée, allumage, clavier ; EloCraft tactile : positions mesurées sans chevauchement, menu ⋯ et camion ;
  - simulé : manette (fausse manette par programme : croix, A, B, RB) ; disposition tactile d'EloCraft (classe tactile forcée, le simulateur ne fait pas un écran tactile couché) ;
  - non testé : vrai iPhone, vrai Android, tablette, vraie manette ; reflet au téléphone ; vue de l'étage vers le bas par la trémie : la « tache verte » vérifiée le 09/12 (point sauvegarde-avant-14e) est la fenêtre du mur est de l'Escalier qui donne sur la ferme, vue en biais ; même paysage que depuis l'Escalier lui-même, ce n'est pas un trou, rien à corriger.

- Version 14e (publiée sur le site le 09/12/2026, commit c849591, point de restauration sauvegarde-avant-14e2) : bande d'extérieur visible à hauteur des yeux dans l'escalier ;
  - cause : depuis la 14d, l'étage est posé 0,16 plus haut que le haut des murs du rez-de-chaussée (épaisseur du plancher) ; les murs de l'étage affiché au-dessus de l'Escalier commençaient à 3,46 alors que ceux de l'Escalier s'arrêtent à 3,30 : une fente de 0,16 tout autour, que l'on voit en traversant cette hauteur dans l'escalier ;
  - correction : les murs de l'étage affiché au-dessus descendent jusqu'au haut des murs d'en dessous (même règle qu'en dessous, déjà en place) ; aucun mur, plafond ni plancher retiré ; caméra : distance d'affichage 0,05 dans la maison, vérifiée inchangée ;
  - erreur « Cannot read properties of null (reading 'matrixWorld') » dans Sprite.raycast : venait d'un script de test, pas du jeu (rayon créé sans caméra alors que la maison contient des halos de lampe, qui sont des sprites) ; les 9 lancers de rayons du jeu ont été relus : tous reçoivent la caméra (setFromCamera ou snowRay.camera) ;
  - testé (émulateur, PC et 844 × 390) : même vue que la capture, avant / après (bande visible sans la correction, mur continu avec) ; 21 hauteurs × 36 directions × 8 inclinaisons dans l'escalier, les seules sorties restantes passent par des fenêtres ; montée et descente complètes avec la vraie logique de déplacement ; les 19 pièces ; miroir actif près, au milieu et à la porte ; clics sur meubles et murs, vue normale et vue du ciel ; aucune erreur ;
  - non testé : vrai téléphone.

- Version 14f (publiée sur le site le 09/12/2026, commit 2ee73ea, point de restauration sauvegarde-avant-14f) : retours du test sur téléphone (maison, escalier, fenêtres, porte d'entrée, garage, inventaire) ;
  - porte vitrée du balcon — causes : porte fermée = la pièce voisine n'était plus affichée, donc on voyait la ferme à travers la vitre ; le mur commun de la pièce voisine était posé exactement sur le nôtre (mur qui change de couleur) ; les plafonniers et appliques de la pièce copiée restaient allumés en plein air sur le balcon (lumières dans le ciel) ;
    correction : la pièce derrière une porte vitrée reste affichée porte fermée ; le mur commun de la copie est retiré ; une pièce ouverte (balcon) n'a plus de lampes ;
  - escalier en colimaçon — causes : trémie (trou) de 4,3 m de long, jusqu'au mur ; les « traits gris » étaient les lignes du plancher de l'étage qui flottaient au-dessus du trou ; marches de 6 cm ;
    correction : trémie réduite au colimaçon (rambarde côté sud, poutre et plancher refermés) ; lignes du plancher coupées au bord du trou ; marches de 13 cm ; montée et descente gardées ;
  - fenêtres vues du dehors : chaque fenêtre de la grande maison (niveau 3) montre la vraie pièce qui est derrière (mêmes meubles, couleurs, lampes ; plan 3 × 3 par étage) ; copie de la pièce affichée seulement dans la vitre (« pochoir ») ; refaite en ressortant de la maison ; seulement près de la maison, pas en « Minimal », pas en visite ; si l'appareil n'a pas de pochoir : vitres sombres comme avant ; rien n'est enregistré ;
  - porte d'entrée — cause : porte posée à 0 dans le soubassement en pierre, faces confondues, traverse en bois qui la coupait ; correction : porte posée sur le soubassement, seuil et marche en pierre ;
  - garage — causes : la moto et la moissonneuse (3 m de large) traversaient les murs ; la collision en conduite était la même pour tous les véhicules (la barre de coupe passait dans le mur du fond) ;
    correction : garage de 13 m si la place le permet (sinon il reste à 10,6 m, places recalculées, message une fois) ; places d'après la vraie largeur de chaque véhicule ; murs solides à pied (on entre par l'avant) ; véhicules garés solides ; collision en conduite d'après la vraie taille de chaque véhicule ; taille des véhicules inchangée ;
  - inventaire au téléphone : bouton 🎒 à gauche de la barre d'outils (seulement sur téléphone) ; toucher ouvre, retoucher ou ✖ ferme ; vraies quantités ; toucher un objet le prend en main ; clavier du PC inchangé (I) ;
  - testé (émulateur, données de test seulement) : balcon porte fermée et ouverte, de près et de loin, depuis le balcon et en biais (plus de lumières, mur uniforme) ; trémie vue d'en haut et d'en bas ; 3 168 rayons dans l'escalier, aucune sortie hors fenêtres ; montée et descente complètes avec la vraie logique ; porte d'entrée de face et en biais ; fenêtres des 4 façades, en diagonale, de près (chambre : lit, fenêtres, porte visibles), 15 fenêtres et 15 copies ; 3 entrées / sorties de la maison ; 75 images/s près de la maison contre 82 loin (PC) ; garage étroit et large : 5 véhicules dedans sans chevauchement ; entrée en marche avant, marche arrière jusqu'au mur, sortie, virages : aucun mur traversé ; entrée à pied ; inventaire en 375 × 812 et 812 × 375 (ouvrir, fermer, ✖, prendre une pomme, aucun chevauchement), touche I sur PC ; salle de bain, salon, cuisine, véranda, porte ordinaire ouverte ; miroir (reflet du personnage) ; aucune erreur ;
  - simulé : toucher (évènements de doigt envoyés par programme, classe « téléphone » forcée) ; maison de niveau 3 et véhicules achetés dans la ferme de test ;
  - non testé : vrai téléphone (fenêtres et pochoir sur un vrai GPU mobile, fluidité), visite d'une ferme, qualité « Minimal ».

- Version 14g (publiée sur le site le 09/12/2026, commit 8c3c849, point de restauration sauvegarde-avant-14g) : sécurité du MODE TEST, escalier, toit du balcon, défauts graphiques ;
  - MODE TEST — causes : l'identifiant du compte admin était écrit en clair dans le code public ; sur localhost tout le monde était admin ; l'objet window.ferme (addXp, grantVehicle, buyVehicle, setDate, cleanSave…) était exposé à la console sur le site public ;
    correction : seule une empreinte SHA-256 salée de l'identifiant reste dans le code (vérifiée identique à l'ancien identifiant, qui n'est plus dans le fichier) ; admin local seulement avec l'émulateur (et ?noadm=1 pour simuler un joueur normal) ; window.ferme et window.fermeTest n'existent qu'avec l'émulateur ; bouton 🧪 et menu admin inchangés pour toi, limités à ta propre partie ;
    limite honnête : sans serveur payant (Blaze interdit), un joueur peut toujours modifier SA propre sauvegarde (règle : seul son propre uid) ; il ne peut ni lire ni écrire celle d'un autre ; l'ancien identifiant reste dans l'historique git public (pas de réécriture d'historique sans ton accord) ;
  - escalier en colimaçon : marches pleines (chaque marche descend jusqu'à la précédente, plus de jour entre elles), nez de marche foncé ; palier au niveau de l'étage dans le secteur sans marche et coins de la trémie fermés (plancher en bois) ; rambarde au bord du palier au-dessus de la 1re marche ; montée et descente inchangées ;
  - toit du balcon — causes : le toit faisait partie de la copie du balcon affichée depuis la Véranda (porte vitrée) : lambris sous le plafond de la Véranda, débords dans l'Atelier et le Grenier ; face du pignon dans le même plan que le bord du plafond (barre qui scintillait) ; bouts des murs de côté de la copie dans le plan du mur du balcon (bande au coin) ;
    correction : toit regroupé et retiré des copies ; pignon avancé de 1,5 cm ; murs de côté des copies arrêtés dans l'épaisseur du mur commun ; forme et style du toit inchangés ;
  - meuble télé (Eluplay) — cause : fond du meuble dans le même plan que la plinthe (ligne en pointillés dans la niche) ; correction : fond avancé de 2,5 cm ;
  - vitres : chaque fenêtre intérieure a une vraie vitre presque transparente avec deux légers reflets en biais ; ne bloque ni la vue ni les clics, sans ombre ;
  - testé (émulateur, données de test seulement) : montée complète avec les vraies touches (hauteur régulière jusqu'à 3,46 m), arrivée à l'étage, descente complète (aucune chute) ; trémie vue d'en haut et d'en bas ; plafond de la Véranda, portes Atelier et Grenier, aucun morceau du toit visible depuis la Véranda (comptage dans la scène : 0) ; barre et coins vus du balcon (2 images identiques, plus de scintillement) ; niche du meuble télé de près et de loin ; vitres de face et en biais ; compte admin (bouton présent) ; joueur normal ?noadm=1 (pas de bouton, faux bouton sans effet, aucune fonction dans la console, pièces inchangées) ; appels directs au serveur par un autre joueur : écrire pièces/niveau/mode test, lire, supprimer la sauvegarde d'autrui, écrire sans compte, écrire dans la ferme d'autrui → 5 refus ;
  - non testé : site public réel avec ton vrai compte (bouton 🧪 via l'empreinte) — à vérifier après publication ; vrai téléphone ; fenêtres vues de l'extérieur (vitres extérieures inchangées).

- Version 14h (publiée le 09/12/2026 : site ET règles Firestore, avec l'accord de l'utilisatrice ; commit 1adefdc ; point de restauration sauvegarde-avant-audit-14h) : grand audit en 5 catégories (sécurité, graphismes, objets, déplacements, fonctionnement) ;
  - IMPORTANT — faux messages d'un ami : un ami malveillant pouvait vider les pièces ou l'inventaire d'un joueur avec de faux reçus (« pay »), une fausse vente à prix énorme (« vnd ») ou une fausse réparation (« fok ») ;
    correction : chaque reçu doit correspondre à une demande réellement envoyée par cet appareil (liste des demandes en attente, effacée à l'usage) ; une vente doit correspondre à une réservation faite chez ce vendeur (même objet, prix et quantité plafonnés à la réservation) ;
    testé (émulateur, faux ami créé pour l'occasion) : faux messages → pièces et pommes inchangées ; vrai reçu appliqué une fois (7 → 5 pommes), le même reçu renvoyé est ignoré ;
    limite : un reçu qui arrive sur un autre appareil que celui de la demande est ignoré ;
  - IMPORTANT — EloCraft à deux : la partie partagée (« cube ») était lisible et modifiable par n'importe quel joueur connecté ; correction : seulement le propriétaire et les joueurs présents sur sa ferme, pas les bloqués (règles + filtre dans le jeu) ; 6 nouveaux tests de règles, 141/141 réussis ; règles déployées le 09/12 ;
  - IMPORTANT — récupération de partie : si la sauvegarde locale disparaissait (identifiant d'appareil conservé), la ferme démarrait vide et ignorait la partie en ligne (le cloud n'était pas écrasé grâce au garde-fou) ; correction : la partie en ligne plus avancée est reprise ; testé (niveau 99 et repère retrouvés) ;
  - IMPORTANT — véhicules bloqués : la supercar et la charrette, garées à une place fixe dehors, se retrouvaient DANS la grande maison posée ensuite et ne pouvaient plus démarrer (0 m parcouru) ;
    correction : au démarrage, un véhicule coincé peut avancer tant que ce n'est pas pire, jusqu'à être libre ; place dehors choisie libre près du garage (à droite, sinon à gauche, jusqu'à 9 m), sinon l'ancienne place ;
    testé : sans la correction 0 m, avec la correction 8,8 m (supercar) et 7,3 m (charrette) ; tracteur inchangé (20,5 m) ;
  - grande maison et grange : leur vraie taille à l'écran (balcon, perron, appentis : jusqu'à 2,7 m de plus) compte maintenant pour les NOUVEAUX placements (taille officielle et fermes existantes inchangées) ;
  - meubles : canapé et fauteuil flottaient à 5 cm (pieds ajoutés, bas à 0) ; un meuble qui dépasse un peu dans le mur (télé : 0,23 m) est recalé contre le mur (case enregistrée inchangée), testé ;
  - nuages : zoom arrière au maximum, la caméra entrait dans un nuage qui voilait tout l'écran → il s'efface (testé : opacité 0 dedans, 0,5 en s'éloignant) ;
  - vérifié sans problème : noms et chat échappés, nom de plus de 24 caractères refusé par le serveur, copie publique sans pièces ni MODE TEST ; 19 pièces sans erreur (124 à 161 images/s), pas de fuite mémoire ; visite, position, reconnexion, retour avec ferme intacte ; murs, portes, collisions, s'asseoir, vues ; animaux dans l'enclos ; joystick, sac 🎒, saut, écran paysage sans chevauchement ; zoom 10 à 60 ;
  - non corrigé (mineur) : jacuzzi et étagère de salle de bain 2 à 4 cm sous le sol (cachés) ; chaise du PC gamer qui dépasse de 0,69 m dans la pièce ; bouton ▾ des ressources petit (26 px) sur téléphone ; copie publique avec inventaire et identifiants d'amis (utile aux visites) ; deux comptes complices peuvent se donner des objets (impossible à empêcher sans Blaze) ;
  - simulé : toucher (évènements programmés), deux joueurs (2 onglets émulateur), faux ami ;
  - non testé : vrais téléphones, vrai compte et vrai Firestore, deux appareils physiques.

- Version 14i (publiée le 09/12/2026 : règles puis site, commit f37fe4f ; point de restauration sauvegarde-avant-synchro-14i) : parcelles synchronisées en direct entre le propriétaire et ses visiteurs (suite au vrai test PC + Samsung du 09/12) ;
- Version 14j (PAS ENCORE PUBLIÉE, 10/12/2026 ; point de restauration sauvegarde-avant-audit-14j) : audit sécurité et bugs. Sécurité : règles durcies (présence : plus aucun champ libre ; message : « i » toujours un nombre, quantité jamais négative ; chat : heure à un jour près du serveur), action chez soi acceptée seulement d'un ami de la liste, droits effacés quand on retire un ami, invitation seulement vers la ferme d'un ami, part de récolte 🎁 acceptée seulement après une vraie action chez cet ami, forge chez un ami limitée aux vrais produits de la forge, étal sans prix négatif, positions reçues bornées, blocs d'EloCraft à deux vérifiés, code ami reçu nettoyé, sauvegarde abîmée ou ferme publiée malveillante réparée au chargement. Multijoueur : un changement de droits 🔐 arrive en direct chez le visiteur présent (dans le document des parcelles) ; liste d'amis pleine (30) signalée au lieu de retirer le plus ancien ami. À publier : règles PUIS site (les anciennes versions du jeu restent compatibles avec les nouvelles règles). Limites connues : semis d'un visiteur payé seulement s'il reste jusqu'à la confirmation ; animaux, machines, objets et véhicules pas encore en direct ; la fiche publique d'une ferme ouverte contient la liste des identifiants d'amis et leurs droits (nécessaire aux règles).
  - causes : le visiteur chargeait la ferme une seule fois en arrivant ; le propriétaire ne republiait sa ferme que toutes les 2 minutes au plus ; une récolte demandée (« demander ») laissait le blé visible et touchable chez le propriétaire ; un visiteur ne pouvait pas semer ;
  - correction : le propriétaire (seul à modifier sa ferme) publie l'état de ses parcelles environ 1 s après chaque changement tant que quelqu'un est chez lui (rooms/{hôte}/w/plots, lisible comme la présence, écrit par l'hôte seul) ; les visiteurs s'y abonnent en direct ;
    récolte demandée : la parcelle passe en ⏳ chez tout le monde, le propriétaire ne peut plus la récolter ; refus : elle redevient normale ; accord : elle se vide chez tout le monde ;
    nouveau : semer chez un ami (catégorie 🌾 Récoltes : « demander » ou « autoriser ») ; le visiteur paie ses graines avec ses pièces, retirées en rentrant, seulement quand le semis apparaît ; la récolte reste au propriétaire ; message « pla » réservé aux amis du propriétaire ;
  - règles : 8 nouveaux tests, 149/149 réussis ; déployées avant le site le 09/12 ;
  - testé (émulateur, 2 comptes A et B, données de test) : A sème maïs et carotte et arrose → B les voit en moins de 1 s ; B sème du blé → A le voit, semé par B, B paie 2 🪙 une seule fois ; B récolte (autorisé) → le blé disparaît chez A et ne réapparaît pas chez B ; B demande (« demander ») → ⏳ chez A et B, récolte de A refusée, fenêtre de demande ; refus → redevient normal chez les deux, B peut redemander ; accord → vidée chez les deux, A +1 blé ; l'état des parcelles reste après rechargement ;
  - non testé : vrais appareils (PC + Samsung), propriétaire hors ligne pendant la visite (les demandes attendent son retour, les autres visiteurs ne voient pas la récolte d'un visiteur avant), trois joueurs ;
  - pas encore synchronisé en direct : animaux, machines, objets posés, véhicules garés (prochaine étape) ;
  - vue une fois dans la console, non reproduite : « Cannot access 'FG' before initialization » dans buildWalls (chargement plus ancien).

## 2. En cours (pas encore testé de bout en bout)
- Plusieurs appareils sur le même compte (incident du 09/12/2026) : un onglet de vérification resté ouvert a fait avancer la ferme comme un 2e appareil ; l'appareil de l'utilisatrice a enregistré à 9 h 05 et sa version a gagné (la plus récente gagne, même si elle a moins avancé) ; la copie de secours du jour est réécrite à chaque ouverture ; décision : garder la sauvegarde actuelle ; à faire (avec accord) : prévenir en cas de conflit entre appareils et ne plus écraser une copie de secours plus avancée.
- Audit sécurité (après 13t, 09/12/2026) — à corriger avec accord :
  - la copie publique de la ferme (farms) contenait la sauvegarde complète → corrigé en 13u : pièces, bourse, commandes, quêtes, succès, amis, bloqués, réglages et comptes de partage retirés ; l'inventaire reste (ateliers en visite) ; la copie de chaque joueur se réduit à sa prochaine ouverture du jeu ; 13v : une ancienne copie complète (sans pv == 2) n'est plus lisible que par son propriétaire (le joueur paraît « ferme privée » tant qu'il n'a pas rouvert le jeu) ;
  - messages (inbox) : un ami pouvait réécrire un message d'un autre ami → corrigé en 13u (règles, test 127/127) ;
  - testé en 13v (émulateur, 2 comptes) : achat accepté (+10 pièces, lot retiré, 2 œufs reçus), récolte 75/25, renvoi de la même récolte sans doublon ; règles 130/130 ; non testé : déconnexion en plein échange, vrais appareils, 3 joueurs ;
  - testé (émulateur) : déconnexion de l'acheteur pendant un achat : le vendeur accepte, l'acheteur reçoit ses 3 œufs et paie 15 pièces à sa reconnexion, une seule fois (rechargé 2 fois) ; 3 sessions : B et C récoltent la même parcelle en même temps, une seule récolte comptée ;
  - à surveiller : pendant les tests, le blé de la ferme de test A a baissé deux fois sans explication (10→8, 8→7) ; un piège posé ensuite n'a vu que des récoltes normales ; cause non trouvée (peut-être mes manipulations de test) ;
  - risque relevé : à la livraison d'un achat, si l'acheteur a dépensé ses pièces entre-temps, ses pièces passent à 0 au lieu d'être négatives (il peut recevoir l'objet sans payer tout) ;
  - GitHub : le dépôt public sert aussi une copie du jeu sur GitHub Pages (elorahkmine.github.io/ma-ferme) ; le rendre privé (action de l'utilisatrice / l'utilisateur) arrêtera cette copie sans toucher au jeu Firebase ;
  - le dépôt GitHub est public (code et règles visibles, aucune donnée de joueur dedans).
- Avec de vrais comptes Google sur de vrais appareils : jamais testé.
- Canapé à deux et EloCraft à deux : le côté visiteur n'a pas été testé.
- Limites connues :
  - un joueur qui a deux comptes peut s'envoyer de fausses parts (une vraie protection demanderait Blaze) ;
  - une demande de récolte peut être envoyée sans être sur la ferme (c'est le propriétaire qui valide) ;
  - le visiteur d'une ferme devenue privée n'est prévenu qu'au prochain message ou mouvement.

## 3. À développer
- **Permissions :** le socle existe (13e). Reste à brancher les actions de visite des catégories animaux, machines, véhicules, constructions, bâtiments, meubles, pièces, boutiques et mini-jeux. Elles passeront par le même circuit (le visiteur demande, le jeu du propriétaire vérifie le niveau, puis applique ou demande confirmation), avec de nouveaux types de messages qui demanderont une mise à jour des règles. Choisir aussi les notifications de demandes.
- **Productions :**
  - machines, reste à faire : plusieurs machines à la fois, et ce qui se passe si le visiteur a dépensé ses ingrédients avant de rentrer (il paie seulement ce qui reste) ;
  - animaux, reste à faire : remplir la mangeoire en visite avec l'aliment du visiteur, caresser le chien et le chat en visite, et brosser ou traire comme gestes séparés (ils n'existent pas encore dans le jeu, à valider avant de les créer).
- **Fermes :**
  - ferme qui reste active quand le propriétaire part ;
  - synchronisation du monde : animaux, véhicules, machines, objets, modifications.
- **Véhicules :** passagers dans tous les véhicules.
- **Mini-jeux :** conduite et autres en multijoueur.
- **Réseau :** reconnexion automatique avec restauration.
- **Amis :** demandes avec acceptation ou refus, blocage d'un joueur.
- **Interface :** espace multijoueur centralisé et raccourcis.
- **Communication et notifications :**
  - chat vocal (micro, volume, couper un joueur) ;
  - notifications au choix de chaque joueur.
- **Performances :** adaptation automatique selon l'appareil (vérifier l'existant).

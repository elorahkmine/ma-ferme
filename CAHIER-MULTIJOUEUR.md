# Cahier des charges multijoueur — référence permanente

Ce document est la référence du développement multijoueur. On ne retire aucune fonctionnalité parce qu'elle n'est pas encore faite. On améliore les systèmes existants, sans jamais les refaire de zéro.

Règles du projet :
- La stabilité passe avant tout à l'approche d'un test.
- Rien de payant (Firebase Blaze compris) sans explication précise et accord.
- Ne jamais sacrifier les sauvegardes. Le point de restauration Git est `avant-audit-3joueurs`.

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

## 1. Fonctionnel et réellement testé
- Ferme, compte et sauvegarde personnels : sauvegardes intactes, un compte connecté retrouve sa ferme (version 13c).
- Sécurité : tout accès sans connexion est refusé (testé sur la vraie base).
- Bâtiments à personnage au chargement : bug corrigé en 13c.
- *Le multijoueur à trois n'a pas encore été testé en réel.*

## 2. En cours (déployé en 13c, en attente du test à trois comptes)
- Visites dans les deux sens, à plusieurs, avec position, boules de neige et manèges (existait avant).
- Liste d'amis par code, statut en ligne, invitations.
- Confidentialité de la ferme : privée, amis ou ouverte.
- Chat écrit par ferme.
- Récolte des parcelles en visite à 25/75 :
  - fractions conservées en quarts ;
  - droit 🌾 accordé par ami ;
  - règles serveur contre les doubles demandes.
- Canapé à deux et EloCraft à deux.
- Limites connues :
  - la récolte en visite n'est validée que si le propriétaire est connecté ;
  - les parts restent falsifiables entre deux comptes d'un même joueur (une vraie protection demanderait Blaze).

## 3. À développer
- **Permissions :** système complet par catégorie et par joueur, avec propositions à confirmer par le propriétaire.
- **Productions :**
  - productions des machines à 25/75 et ressources consommées à 50/50 ;
  - animaux partagés (toutes les interactions) et leurs productions à 25/75.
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

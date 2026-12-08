# 🐞 Bugs notés (audit du 08/12/2026)

Test automatique : tous les menus, onglets, objets, applis du PC, Cubeterre (survie + créatif), balade et maison → **aucune erreur JavaScript**. Les bugs ci-dessous sont visuels ou de jeu.

## Ferme — balade 1re personne
1. **Bâtons beiges en bas de l'écran** : deux formes couleur peau restent visibles en bas de la vue, même sur la terre ferme (sans doute la main ou les bras de nage mal cachés).
2. **Le bouton ❔ chevauche les boutons de gauche** sur téléphone en paysage (il tombe sur « Cadeau ») et probablement aussi sur le joystick.
3. **Les messages (toasts) recouvrent la barre d'outils** du bas (Graines, Grange, Boutique…), surtout sur petit écran.
4. **Pontons posés à la chaîne** : en 1re personne, toucher pose le ponton suivant, donc impossible de clouer tant qu'on n'a pas fait Échap.
5. **Les véhicules ne passent pas sur les pontons ni sur l'eau.**

## Ferme — affichage
6. **Eau transparente** : elle n'écrit pas la profondeur, donc certains objets sous ou près de l'eau peuvent s'afficher dans le mauvais ordre (clignotements possibles).

## Cubeterre
7. **Les lanternes n'éclairent pas la nuit** (seule la torche en main éclaire).

## Pas encore testé en vrai (à vérifier)
8. Cubeterre en duo avec un vrai 2e joueur.
9. Paiement du bouton « 🛶 Radeau » (15 bois + 40 🪙).
10. Mini-jeu de la cabane sur pilotis jusqu'au bout.
11. Marcher sur un ponton cloué (ne pas tomber à l'eau).

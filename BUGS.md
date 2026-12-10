# 🐞 Bugs notés (audit du 08/12/2026, mis à jour le 09/12)

## ✅ Corrigés
1. Bâtons beiges en bas de l'écran en balade (bras de nage mal cachés).
2. Le bouton ❔ chevauchait les boutons de gauche sur téléphone.
3. Les messages (toasts) recouvraient la barre d'outils du bas.
4. Pontons posés à la chaîne en 1re personne.
5. Les véhicules entraient dans l'eau : ils s'arrêtent maintenant au bord (et passent sur les pontons cloués).
7. EloCraft : les lanternes éclairent la nuit.

## Encore ouvert
6. ~~Eau transparente~~ : corrigé (l’eau écrit sa profondeur).

## Pas encore testé en vrai (à vérifier)
8. EloCraft en duo avec un vrai 2e joueur.
9. Paiement du bouton « 🛶 Radeau » (15 bois + 40 🪙).
10. Mini-jeu de la cabane sur pilotis jusqu'au bout.
11. Marcher sur un ponton cloué (ne pas tomber à l'eau).

## ✅ Corrigés le 08/12 (audit mini-jeux et maison)
12. Portes de la maison : le battant ne collait pas au cadre (jour en haut, fentes sur les côtés).
13. Au-dessus des portes : rond « omelette » remplacé par une plaque en bois gravée (nom + logo de la pièce).
14. Message d'accueil de la maison périmé (« marche dans les portes ») : maintenant E / toucher la porte.
15. Pêche aux canards : l'eau était cachée dans le bassin (on ne voyait que du rose).
16. Mini-jeux : les outils flottaient sans main ; une vraie main les tient, dessinée par-dessus le décor.
17. Mine : pioche qui rentrait dans le wagonnet ; pioche en petits blocs comme dans EloCraft (et sur la ferme : pioche et hache).
18. Pain : le plan de travail traversait le four en briques.
19. Vidange : le guide s'appelait « changer une roue ».
20. Guide des mini-jeux : étapes à venir trop grisées, et texte illisible dans la fenêtre du début.
21. Mini-jeux : les messages cachaient la consigne du haut.
22. Animal d'un type inconnu dans une vieille sauvegarde : plantait au chargement.
23. Gâteau : la poche à douille flottait en l'air au-dessus du plan de travail.

## ✅ Corrigés le 09/12 (audit 14h)
24. Faux reçus, fausses ventes et fausses réparations envoyés par un ami : ignorés (il faut une vraie demande ou réservation).
25. EloCraft à deux lisible par tout joueur connecté : réservé à l'hôte et aux joueurs sur sa ferme (règles à déployer).
26. Sauvegarde locale perdue : la partie en ligne plus avancée est reprise au lieu d'une ferme vide.
27. Supercar et charrette garées dans la grande maison : elles peuvent sortir ; place dehors libre choisie près du garage.
28. Canapé et fauteuil flottaient (pieds ajoutés) ; meuble qui dépasse dans le mur recalé.
29. Grande maison et grange : leur vraie taille compte pour les nouveaux placements.
30. Zoom arrière maximal : un nuage voilait tout l'écran.

## Encore ouvert (mineur)
31. Jacuzzi et étagère de salle de bain 2 à 4 cm sous le sol (cachés).
32. Chaise du PC gamer : dépasse de 0,69 m de sa case.
33. Bouton ▾ des ressources petit sur téléphone (26 px).

## ✅ Corrigés le 09/12 (14i, test réel PC + Samsung)
34. Visite : les plantations, arrosages et récoltes de l'autre joueur n'apparaissaient pas (synchronisation en direct des parcelles).
35. Blé récolté par un visiteur resté visible et touchable chez le propriétaire (parcelle ⏳ réservée, puis vidée chez tout le monde).
36. Un visiteur ne pouvait pas semer chez un ami (nouveau : semis avec ses pièces).


## ✅ Corrigés le 10/12 (audit 14j, pas encore publié)
### Sécurité (12)
37. Règles : un visiteur pouvait glisser un gros texte dans sa position (champs w, vy, sp, lk, boule de neige) : tous les champs ont un genre.
38. Règles : champ « i » libre et quantité négative possibles dans un message : nombre obligatoire, jamais négatif.
39. Règles : un message de chat daté du futur restait affiché pour toujours : heure à un jour près du serveur.
40. Code ami reçu d'un autre joueur affiché tel quel (pouvait casser la fenêtre Amis) : 6 lettres ou chiffres seulement.
41. Une action chez moi (récolte, machine, achat…) n'est acceptée que d'un ami de ma liste ; les droits d'un ami retiré sont effacés.
42. Invitation piégée vers la ferme d'un inconnu : seulement vers la ferme d'un ami.
43. Fausses parts de récolte 🎁 en boucle : acceptées seulement après une vraie action chez cet ami.
44. Forge chez un ami : on pouvait « forger » n'importe quel objet : seulement lingots et épées, 4 au plus.
45. Étal : prix négatif ou lot mal formé refusés.
46. Positions reçues infinies ou datées du futur (joueur fantôme) : bornées.
47. EloCraft à deux : blocs et positions reçus vérifiés (nombres entiers, dans le monde).
48. Ferme publiée malveillante ou sauvegarde abîmée : ne fait plus planter le jeu du visiteur (voir 49 à 62).

### Bugs (23)
49 à 59. Sauvegarde abîmée : plantage si véhicules, machines, quêtes, parcelles, animaux, grange, commandes, graine en main, animaux de compagnie, stand ou maison n'avaient pas la bonne forme (11 cas) : réparés au chargement, une partie saine n'est pas modifiée.
60. Métiers, pannes de véhicule inconnues ou niveau de véhicule invalide : plantage de la grange ou du garage.
61. Stand, étal, demandes d'ami envoyées ou joueurs bloqués avec une entrée vide : plantage de la fenêtre.
62. Objet inconnu dans la grange (partie venue d'une version plus récente) : plantage de la fenêtre Grange.
63. Erreur « FG before initialization » : les murs étaient construits avant la création des matières partagées (cause trouvée dans le code, erreur non reproduite avant).
64. Téléphone en paysage : le bouton cadeau 🎁 recouvrait le bouton du chat 💬.
65. Bouton ▾ des ressources : zone tactile agrandie (ancien point 33).
66. Fermiers : boutons de compétences trop petits au doigt (23 px).
67. Liste d'amis pleine : le 31e ami faisait disparaître le plus ancien sans prévenir.
68. Droits 🔐 changés pendant une visite : le visiteur devait recharger ; maintenant en direct.
69. Liste d'amis en attente ou droits mal formés : plantage de la fenêtre Amis.

## Limites connues (non corrigées)
- Semis d'un visiteur : payé seulement s'il reste jusqu'à la confirmation.
- Points 31 et 32 (jacuzzi, chaise du PC gamer) toujours ouverts.

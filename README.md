# Calculateur de salaire : Lausanne ou Genève

Petit site qui calcule une fiche de salaire horaire au tarif de Lausanne (21,45 CHF/h) et de Genève (24,60 CHF/h), et compare les deux.

Pour un nombre d'heures donné, il affiche :
- le brut et le net aux deux tarifs, avec le détail complet de chaque fiche ;
- la différence nette du mois, les heures travaillées gratuitement par rapport à Genève et l'écart par heure ;
- la différence sur une année au même rythme.

Pensé d'abord pour le téléphone, en mode clair ou sombre selon l'appareil. Aucune donnée n'est envoyée : tout est calculé dans le navigateur.

## Méthode

Arrondi aux 5 centimes.

| Élément | Taux |
|---|---|
| Vacances | 8,33 % du salaire horaire |
| Jours fériés | 0,42 % du salaire horaire |
| Indemnité vêtements | 20 CHF (non soumise aux cotisations) |
| AVS | 5,3 % |
| AC | 1,1 % |
| LPCFam | 0,09 % |
| AANP | 0,425 % |
| IJM | 0,705 % |
| LPP (option) | salaire du mois × 12 − 26 460 CHF (minimum 3 780 CHF/an), taux estimé selon l'âge (−25 : 0,35 % · 25-34 : 3,37 % · 35-44 : 4,81 % · 45-54 : 7,21 % · 55+ : 8,65 %) |

Pour changer un taux, modifie `TAUX`, `PARAMS`, `LPP` ou `TAUX_LPP_AGE` dans `calcul.js`. Tests : `node test.js`.

## Mise en ligne (GitHub Pages)

**Settings → Pages**, source **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.

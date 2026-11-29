// Tests du calcul (exemples inventés). Lancer avec : node test.js
const { calculerFiche, tauxLppDepuisFiche, LPP } = require("./calcul.js");

const auto = { taux: LPP.tauxEmploye };
const cas = [
  // Sans LPP
  { heures: 100, taux: 21.45, lpp: false, brut: 2352.70, net: 2174.95 },
  { heures: 100, taux: 24.60, lpp: false, brut: 2695.25, net: 2491.40 },
  // LPP auto, salaire assuré minimal des deux côtés → même LPP
  { heures: 60, taux: 21.45, lpp: auto, brut: 1419.60, net: 1302.35 },
  { heures: 60, taux: 24.60, lpp: auto, brut: 1625.15, net: 1492.30 },
  // LPP auto, salaire assez haut → LPP plus élevée à Genève
  { heures: 130, taux: 21.45, lpp: auto, brut: 3052.50, net: 2793.55 },
  { heures: 130, taux: 24.60, lpp: auto, brut: 3497.85, net: 3189.95 },
  // Taux personnel retrouvé depuis une fiche (40 CHF de LPP pour 130 h à 21.45)
  { heures: 130, taux: 24.60, lpp: { taux: tauxLppDepuisFiche(40, 130) }, brut: 3497.85, net: 3171.25 },
  { heures: 130, taux: 21.45, lpp: { taux: tauxLppDepuisFiche(40, 130) }, brut: 3052.50, lppAttendu: 40 },
];

let ok = true;
for (const c of cas) {
  const r = calculerFiche(c.heures, c.taux, c.lpp);
  const lpp = r.deductions.find((d) => d.nom === "LPP")?.montant ?? 0;
  const bon = Math.abs(r.brut - c.brut) < 0.001 &&
    (c.net === undefined || Math.abs(r.net - c.net) < 0.001) &&
    (c.lppAttendu === undefined || Math.abs(lpp - c.lppAttendu) < 0.001);
  ok = ok && bon;
  console.log(`${bon ? "OK " : "ERR"} ${c.heures} h à ${c.taux} : brut ${r.brut.toFixed(2)}, LPP ${lpp.toFixed(2)}, net ${r.net.toFixed(2)}`);
}
process.exit(ok ? 0 : 1);

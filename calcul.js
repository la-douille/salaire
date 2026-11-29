// Calcul d'une fiche de salaire horaire.
// Tous les montants sont arrondis aux 5 centimes, comme sur les fiches.

const TAUX = {
  lausanne: 21.45,
  geneve: 24.60,
};

const PARAMS = {
  vacances: 0.0833,        // Indemnité de vacances 8,33 %
  joursFeries: 0.0042,     // Indemnité jours fériés 0,42 %
  nettoyage: 20.00,        // Indemnité nettoyage des vêtements (non soumise aux cotisations)
  cotisations: [
    { nom: "AVS", taux: 0.053 },
    { nom: "AC", taux: 0.011 },
    { nom: "LPCFam", taux: 0.0009 },
    { nom: "AANP", taux: 0.00425 },
    { nom: "IJM", taux: 0.00705 },
  ],
};

// LPP (2e pilier) — montants légaux 2026 (OFAS)
const LPP = {
  deductionCoordination: 26460,  // CHF / an
  coordonneMin: 3780,            // CHF / an
  coordonneMax: 64260,           // CHF / an
  // Part employé estimée, en % du salaire coordonné.
  // Si l'utilisateur entre le montant LPP de sa fiche, son taux personnel est recalculé à partir de là.
  tauxEmploye: 0.03365,
};

function arrondi5(x) {
  return Math.round(Math.round(x * 20) / 20 * 100) / 100;
}

function salaireDeBase(heures, tauxHoraire) {
  const salaireHoraire = arrondi5(heures * tauxHoraire);
  const vacances = arrondi5(salaireHoraire * PARAMS.vacances);
  const joursFeries = arrondi5(salaireHoraire * PARAMS.joursFeries);
  const brut = arrondi5(salaireHoraire + vacances + joursFeries + PARAMS.nettoyage);
  const baseCotisations = arrondi5(brut - PARAMS.nettoyage);
  return { salaireHoraire, vacances, joursFeries, brut, baseCotisations };
}

// Salaire coordonné annuel : salaire AVS du mois × 12, moins la déduction de coordination,
// borné entre le minimum et le maximum légaux.
function salaireCoordonne(baseMensuelle) {
  const annuel = baseMensuelle * 12;
  return Math.min(LPP.coordonneMax, Math.max(LPP.coordonneMin, annuel - LPP.deductionCoordination));
}

// lpp : false (pas de LPP) ou { taux } (part employé en % du salaire coordonné)
function calculerFiche(heures, tauxHoraire, lpp = false) {
  const b = salaireDeBase(heures, tauxHoraire);

  const deductions = PARAMS.cotisations.map((c) => ({
    nom: c.nom,
    taux: c.taux,
    montant: arrondi5(b.baseCotisations * c.taux),
  }));

  let coordonne = null;
  if (lpp) {
    coordonne = salaireCoordonne(b.baseCotisations);
    deductions.push({ nom: "LPP", taux: null, montant: arrondi5(coordonne * lpp.taux / 12) });
  }

  const totalDeductions = arrondi5(deductions.reduce((s, d) => s + d.montant, 0));
  const net = arrondi5(b.brut - totalDeductions);

  return {
    heures, tauxHoraire, ...b, nettoyage: PARAMS.nettoyage,
    coordonne, deductions, totalDeductions, net,
  };
}

// Retrouve le taux LPP personnel à partir du montant LPP lu sur une fiche à 21.45 CHF/h.
function tauxLppDepuisFiche(montantMensuel, heures) {
  const coordonne = salaireCoordonne(salaireDeBase(heures, TAUX.lausanne).baseCotisations);
  return montantMensuel * 12 / coordonne;
}

if (typeof module !== "undefined")
  module.exports = { TAUX, PARAMS, LPP, arrondi5, salaireCoordonne, calculerFiche, tauxLppDepuisFiche };

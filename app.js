const $ = (id) => document.getElementById(id);

const chf = (x) =>
  x.toLocaleString("fr-CH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " CHF";

const signe = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + chf(Math.abs(x));

// 707.6 minutes → "11 h 48"
const duree = (minutes) => {
  const m = Math.round(minutes);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
};

function lireNombre(texte) {
  const n = parseFloat(String(texte).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function remplirDetail(table, f) {
  const pct = (t) => (t * 100).toLocaleString("fr-CH", { maximumFractionDigits: 3 }) + " %";
  const lignes = [
    [`Salaire horaire (${f.heures.toLocaleString("fr-CH")} h × ${f.tauxHoraire.toFixed(2)})`, f.salaireHoraire],
    ["Vacances 8,33 %", f.vacances],
    ["Jours fériés 0,42 %", f.joursFeries],
    ["Indemnité vêtements", f.nettoyage],
    ["Salaire brut", f.brut, "total"],
    ...f.deductions.map((d) => [
      d.taux ? `${d.nom} ${pct(d.taux)}`
        : `LPP <small>(salaire assuré ${Math.round(f.coordonne).toLocaleString("fr-CH")}/an)</small>`,
      -d.montant,
    ]),
    ["Salaire net", f.net, "total"],
  ];
  table.innerHTML = lignes
    .map(([l, m, c]) => `<tr class="${c || ""}"><td>${l}</td><td>${chf(m)}</td></tr>`)
    .join("");
}

function mettreAJour() {
  const heures = lireNombre($("heures").value);
  const avecLpp = $("lpp").checked;
  $("bloc-lpp").hidden = !avecLpp;

  if (!heures) {
    $("resultat").hidden = true;
    return;
  }

  let lpp = false;
  if (avecLpp) {
    const montantFiche = lireNombre($("montant-lpp").value);
    lpp = { taux: montantFiche ? tauxLppDepuisFiche(montantFiche, heures) : LPP.tauxEmploye };
  }

  const lausanne = calculerFiche(heures, TAUX.lausanne, lpp);
  const geneve = calculerFiche(heures, TAUX.geneve, lpp);

  $("lausanne-brut").textContent = chf(lausanne.brut);
  $("lausanne-net").textContent = chf(lausanne.net);
  $("geneve-brut").textContent = chf(geneve.brut);
  $("geneve-net").textContent = chf(geneve.net);
  remplirDetail($("lausanne-detail"), lausanne);
  remplirDetail($("geneve-detail"), geneve);

  const diffNet = geneve.net - lausanne.net;
  $("diff-net").textContent = signe(diffNet);
  $("diff-brut").textContent = `${signe(geneve.brut - lausanne.brut)} brut`;
  $("diff-annee").textContent = signe(diffNet * 12);

  // Équivalent en heures : la part de chaque heure qu'un salaire genevois paierait en plus.
  const part = 1 - TAUX.lausanne / TAUX.geneve;
  $("heures-offertes").textContent = duree(heures * part * 60);
  $("par-heure").textContent = chf(TAUX.geneve - TAUX.lausanne);
  $("ecart-pct").textContent =
    ((TAUX.geneve / TAUX.lausanne - 1) * 100).toLocaleString("fr-CH", { maximumFractionDigits: 1 }) + " %";

  const heuresAnnee = heures * part * 12;
  $("heures-annee").textContent = `${Math.round(heuresAnnee)} h`;
  const jours = Math.round(heuresAnnee / 8);
  $("jours-annee").textContent = `${jours} jour${jours > 1 ? "s" : ""}`;
  $("resultat").hidden = false;
}

["heures", "montant-lpp"].forEach((id) => $(id).addEventListener("input", mettreAJour));
$("lpp").addEventListener("change", mettreAJour);
mettreAJour();

// Ouvrir le détail d'une ville ouvre aussi l'autre, pour comparer ligne par ligne.
const details = document.querySelectorAll(".comparaison details");
details.forEach((d) =>
  d.addEventListener("toggle", () =>
    details.forEach((autre) => { if (autre.open !== d.open) autre.open = d.open; })
  )
);

// Sur téléphone : le clavier se ferme tout seul quand on a fini de taper les heures.
const ecranTactile = window.matchMedia("(pointer: coarse)").matches;
let minuteurClavier;
function fermerClavier() {
  clearTimeout(minuteurClavier);
  if (document.activeElement === $("heures")) $("heures").blur();
}
$("heures").addEventListener("input", () => {
  clearTimeout(minuteurClavier);
  if (ecranTactile && lireNombre($("heures").value)) minuteurClavier = setTimeout(fermerClavier, 1200);
});
$("heures").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); fermerClavier(); }
});

// Partage : menu du téléphone, sinon copie du lien.
$("partager").addEventListener("click", async () => {
  const lien = location.href.split("#")[0].split("?")[0];
  if (navigator.share) {
    try { await navigator.share({ title: document.title, url: lien }); } catch (e) { /* annulé */ }
    return;
  }
  try { await navigator.clipboard.writeText(lien); } catch (e) { window.prompt("Copie ce lien :", lien); return; }
  $("copie").hidden = false;
  setTimeout(() => { $("copie").hidden = true; }, 3000);
});

// Client-editable offers.

// Departments covered for home / outdoor and gym coaching
const zone = [
  { code: "77", name: "Seine-et-Marne" },
  { code: "92", name: "Hauts-de-Seine" },
  { code: "94", name: "Val-de-Marne" },
];

// One row of the "formulas" table on the coaching section:
//   format / zone / price are the table columns ("price" absent shows "—");
//   zone is either a string or an array of { code, name } departments
//   (rendered as a vertical list);
//   formatNote is an optional small line under the format (e.g. duo option);
//   zoneLabel overrides the "Zone" column label (e.g. "Lieu" while unknown);
//   perk is an optional line under the price; upcoming + banner mark an
//   offer that is not available yet (banner is the badge text).
export const fiches = [
  {
    num: "01",
    kind: "Le coach vient à toi",
    title: "À domicile / en extérieur",
    text: "Entraînement directement chez toi ou en plein air à proximité de ton domicile. Je me charge du matériel et d’adapter chaque séance à ton environnement, ton niveau et tes objectifs.",
    format: "Individuel",
    formatNote: "Possibilité de duo",
    zone,
    price: "à partir de 40 €",
    perk: "50 % de crédit d’impôt à domicile",
  },
  {
    num: "02",
    kind: "Technique & charges",
    title: "En salle commerciale",
    text: "Apprends à t’entraîner efficacement et à progresser en toute confiance, quel que soit ton niveau.",
    format: "Individuel",
    zone,
    price: "à partir de 40 €",
  },
  {
    num: "03",
    kind: "Bientôt",
    title: "Home Gym privatisé",
    nickname: "« La Jungle »",
    text: "Une salle privatisée dédiée à TON évolution. Pas de regard extérieur, pas de foule, juste toi et ton coach !",
    format: "Individuel",
    zoneLabel: "Lieu",
    zone: "À venir",
    upcoming: true,
    banner: "Éclosion en cours",
  },
];

// "Au-delà de l'entraînement": tag is the price or "Sur mesure";
// note is an optional fine-print line under the text.
export const options = [
  {
    title: "Alimentation & autonomie",
    text: "Apprends à mieux comprendre et gérer ton alimentation. Découvre des idées de repas, des ressources pédagogiques et des outils numériques pour devenir autonome dans tes choix alimentaires.",
    note: "Les informations proposées ne remplacent pas un suivi diététique et sont transmises sans prescription alimentaire.",
    tag: "75 €/mois",
  },
  {
    title: "Organisation & équilibre de vie",
    text: "Trouve un équilibre entre ton activité physique, ton travail, ta vie personnelle et ta récupération. Construisons des habitudes durables adaptées à ton quotidien.",
    tag: "75 €/mois",
  },
  {
    title: "Séance en autonomie",
    text: "S’entraîner avec ton coach, c’est bien. Compléter ton accompagnement en autonomie, c’est mieux ! Bénéficie de séances personnalisées pour optimiser tes résultats et développer de bonnes habitudes.",
    // TODO: replace "Sur demande" with the price once the client provides it
    tag: "Sur demande",
  },
  {
    title: "Un besoin particulier ?",
    text: "Tu as une attente, une difficulté ou un besoin spécifique ? Échangeons ensemble pour trouver une solution et construire un accompagnement qui te ressemble.",
    tag: "Sur mesure",
  },
];

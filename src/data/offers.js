// Client-editable offers.

// Departments covered for home / outdoor and gym coaching
const zone = '77, 92, 94'

export const fiches = [
  {
    num: '01',
    kind: 'Le coach vient à toi',
    title: 'À domicile / en extérieur',
    text: 'Entraînement directement chez toi ou en plein air à proximité de ton domicile. Je me charge du matériel et d’adapter chaque séance à ton environnement, ton niveau et tes objectifs.',
    details: [
      ['Format', 'Solo ou duo'],
      ['Zone', zone],
      ['Tarif', 'dès 40 €'],
    ],
    perk: '50 % de crédit d’impôt',
  },
  {
    num: '02',
    kind: 'Technique & charges',
    title: 'En salle commerciale',
    text: 'Apprends à t’entraîner efficacement et à progresser en toute confiance, quel que soit ton niveau.',
    details: [
      ['Format', 'Individuel'],
      ['Zone', zone],
      ['Tarif', 'dès 40 €'],
    ],
    featured: true,
  },
  {
    num: '03',
    kind: 'Bientôt',
    title: 'Home Gym privatisé',
    nickname: '« La Jungle »',
    text: 'Une salle privatisée dédiée à TON évolution. Pas de regard extérieur, pas de foule, juste toi et ton coach !',
    details: [
      ['Format', 'Individuel ou duo'],
      ['Lieu', 'À venir'],
    ],
    upcoming: true,
    banner: 'Éclosion en cours',
  },
]

// "Au-delà de l'entraînement": tag is the price or "Sur mesure";
// note is an optional fine-print line under the text.
export const options = [
  {
    title: 'Alimentation & autonomie',
    text: 'Apprends à mieux comprendre et gérer ton alimentation. Découvre des idées de repas, des ressources pédagogiques et des outils numériques pour devenir autonome dans tes choix alimentaires.',
    note: 'Les informations proposées ne remplacent pas un suivi diététique et sont transmises sans prescription alimentaire.',
    tag: '75 €/mois',
  },
  {
    title: 'Organisation & équilibre de vie',
    text: 'Trouve un équilibre entre ton activité physique, ton travail, ta vie personnelle et ta récupération. Construisons des habitudes durables adaptées à ton quotidien.',
    tag: '75 €/mois',
  },
  {
    title: 'Un besoin particulier ?',
    text: 'Tu as une attente, une difficulté ou un besoin spécifique ? Échangeons ensemble pour trouver une solution et construire un accompagnement qui te ressemble.',
    tag: 'Sur mesure',
  },
]

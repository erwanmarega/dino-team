// FAQ entries, shown in order on the FAQ & Réseaux page.
// Shape: { theme, q, a }
//   theme: short label shown above the question (e.g. 'Coaching', 'Collab')
//   a: array of blocks — a string is a paragraph, a nested array of strings is a bullet list
// A 'Boutique' question will be added once the shop is live.
export const questions = [
  {
    theme: 'Coaching',
    q: "Je n'ai jamais fait de sport ou j'ai des limitations physiques, est-ce fait pour moi ?",
    a: [
      "Que tu sois débutant, intermédiaire ou que tu présentes certaines limitations physiques, l'accompagnement est construit autour de tes capacités et de tes besoins. L'objectif est de progresser à ton rythme, en toute confiance. Nous sommes tous différents, mais nous avons tous la possibilité d'évoluer !",
    ],
  },
  {
    theme: 'Coaching',
    q: 'Comment se déroulent le bilan et le suivi ?',
    a: [
      "Le bilan commence par un échange de 15 à 30 minutes pour faire connaissance, comprendre tes besoins, identifier tes problématiques, établir tes objectifs et te proposer un accompagnement qui te correspond réellement !",
      "L'accompagnement s'étend sur une durée minimale de 3 mois. Pourquoi 3 mois ? Pour nous laisser le temps de nous adapter et d'ajuster ton programme, d'installer de bonnes habitudes et de construire une évolution durable.",
      'Selon la formule choisie, tu bénéficies de :',
      [
        '1, 2 ou 3 séances par semaine avec ton coach.',
        'Un bilan mensuel pour faire le point sur ta progression, ton ressenti, ton poids et tes mensurations, et adapter ou non tes objectifs.',
        'Un suivi personnalisé et des ajustements réguliers de ton accompagnement.',
        "Des outils numériques mis à ta disposition pour mieux t'entraîner !",
      ],
      "Et bien d'autres petites attentions pour t'accompagner tout au long de ton aventure !",
    ],
  },
  {
    theme: 'Coaching',
    q: "Puis-je modifier ma formule en cours d'accompagnement ?",
    a: [
      "Bien sûr ! Tes besoins, tes objectifs et ton quotidien peuvent évoluer, alors pourquoi pas ton accompagnement ? Nous pouvons ajuster ensemble ta formule et ton suivi pour qu'ils restent adaptés à toi et à ton évolution !",
    ],
  },
  {
    theme: 'Coaching',
    q: 'Que se passe-t-il si je dois annuler une séance ?',
    a: [
      "Les imprévus font partie du quotidien ! Une séance peut être reportée ou déduite, dans le respect des conditions d'annulation. Néanmoins, notre accompagnement repose sur un engagement mutuel. En cas d'annulations répétées, les séances concernées seront facturées sans possibilité de report. La souplesse est importante, mais le respect des engagements doit être réciproque !",
    ],
  },
  {
    theme: 'Coaching',
    q: 'Puis-je venir accompagné à une séance ?',
    a: [
      'Bien sûr ! À deux, c\'est encore plus fun ! C\'est l\'occasion de partager un bon moment, de se motiver mutuellement et de se dépasser ensemble. Pense simplement à me prévenir au moins 72 heures à l\'avance pour que je puisse adapter la séance à vos deux profils !',
    ],
  },
  {
    theme: 'Coaching',
    q: 'Comment se déroule le paiement ?',
    a: [
      "Rien de plus simple ! Nous définissons ensemble une date de prélèvement mensuel qui te convient. Le paiement s'effectue ensuite automatiquement chaque mois, sans que tu aies à t'en préoccuper !",
    ],
  },
  {
    theme: 'Collab',
    q: 'Quelles sont les conditions pour rejoindre le réseau DinoTeam ?',
    a: [
      "Tous les métiers sont accueillis à bras ouverts ! Peu importe ton domaine d'activité, l'essentiel est que tu partages les valeurs du campement : le professionnalisme et la qualité, la passion, l'authenticité et l'exigence.",
      "Rejoindre le réseau est entièrement gratuit. Cependant, je prends personnellement le temps de rencontrer chaque professionnel, de découvrir son activité et de m'assurer que son travail et sa démarche reflètent nos valeurs communes.",
      "Tu exerces dans une autre région ? Aucun problème ! L'ambition de DinoTeam est de développer son réseau partout en France, afin que chacun puisse trouver des professionnels de confiance près de chez lui !",
    ],
  },
]

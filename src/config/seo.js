// SEO data shared by the router (browser) and server.js (Node): keep it plain JavaScript.
export const SITE_ORIGIN = 'https://dinoteam.fr'

export const OG_IMAGE = `${SITE_ORIGIN}/og-image.jpg`

// Path and meta of every route, keyed by route name. noindex routes are left out of the sitemap.
export function routeSeo(shopIsOpen) {
  return {
    coaching: {
      path: '/',
      title: 'Enzo Nuovo – Coach sportif en Seine-et-Marne (77) | DinoTeam',
      description:
        'Enzo Nuovo, coach sportif en Seine-et-Marne (77) : coaching personnalisé à domicile et en salle, aussi dans le 92 et le 94. Réserve ton bilan gratuit.',
    },
    // While the shop is closed the page is a "hatching" teaser, kept out of search engines
    boutique: shopIsOpen
      ? {
          path: '/boutique',
          title: 'Boutique vêtements et accessoires – DinoTeam',
          description:
            'Découvre la collection DinoTeam : sweats, joggings et accessoires sobres et solides aux couleurs de la team, disponibles sur la boutique en ligne.',
        }
      : {
          path: '/boutique',
          title: 'Boutique – éclosion en cours – DinoTeam',
          description:
            'La boutique DinoTeam est en train d’éclore : vêtements et accessoires arrivent très bientôt.',
          noindex: true,
        },
    collaborations: {
      path: '/collaborations',
      title: 'Collaborations et partenaires – DinoTeam',
      description:
        'Les partenaires et collaborations de DinoTeam : professionnels du sport, du bien-être et marques qui accompagnent la team au quotidien.',
    },
    faq: {
      path: '/faq',
      title: 'FAQ coaching sportif et réseaux – DinoTeam',
      description:
        'Réponses aux questions fréquentes avant ta première séance de coaching, et tous les moyens de contacter Enzo : Instagram, Facebook, e-mail, téléphone.',
    },
    'mentions-legales': {
      path: '/mentions-legales',
      title: 'Mentions légales – DinoTeam',
      description: 'Mentions légales du site DinoTeam : éditeur, hébergeur et propriété intellectuelle.',
      noindex: true,
    },
    cgv: {
      path: '/cgv',
      title: 'Conditions générales de vente – DinoTeam',
      description: 'Conditions générales de vente des prestations de coaching sportif DinoTeam.',
      noindex: true,
    },
    confidentialite: {
      path: '/confidentialite',
      title: 'Politique de confidentialité – DinoTeam',
      description: 'Politique de confidentialité du site DinoTeam : données collectées, droits et cookies.',
      noindex: true,
    },
  }
}

// Meta of unknown URLs (no path: they get no canonical).
export const notFoundSeo = {
  title: 'Page introuvable – DinoTeam',
  description: "Cette page n'existe pas ou a été déplacée.",
  noindex: true,
}

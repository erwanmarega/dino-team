import { createRouter, createWebHistory } from 'vue-router'
import { applyPageMeta } from '../composables/usePageMeta'
import { afterSwap, beforeSwap, waitForSwap } from '../composables/useRouteTransition'
import { shopIsOpen } from '../config/site'

const routes = [
  {
    path: '/',
    name: 'coaching',
    component: () => import('../views/CoachingView.vue'),
    meta: {
      title: 'Coach sportif à domicile et en salle – DinoTeam',
      description:
        'DinoTeam : coaching sportif personnalisé à domicile et en salle avec Enzo. Réserve ton bilan gratuit : chaque évolution est unique.',
      rubric: '00',
    },
  },
  {
    path: '/boutique',
    name: 'boutique',
    component: () => import('../views/BoutiqueView.vue'),
    // While the shop is closed the page is a "hatching" teaser, kept out of search engines
    meta: shopIsOpen
      ? {
          title: 'Boutique vêtements et accessoires – DinoTeam',
          description:
            'Découvre la collection DinoTeam : sweats, joggings et accessoires sobres et solides aux couleurs de la team, disponibles sur la boutique en ligne.',
          rubric: '01',
        }
      : {
          title: 'Boutique – éclosion en cours – DinoTeam',
          description:
            'La boutique DinoTeam est en train d’éclore : vêtements et accessoires arrivent très bientôt.',
          rubric: '01',
          noindex: true,
        },
  },
  {
    path: '/collaborations',
    name: 'collaborations',
    component: () => import('../views/CollaborationsView.vue'),
    meta: {
      title: 'Collaborations et partenaires – DinoTeam',
      description:
        'Les partenaires et collaborations de DinoTeam : professionnels du sport, du bien-être et marques qui accompagnent la team au quotidien.',
      rubric: '02',
    },
  },
  {
    path: '/faq',
    name: 'faq',
    component: () => import('../views/FaqView.vue'),
    meta: {
      title: 'FAQ coaching sportif et réseaux – DinoTeam',
      description:
        'Réponses aux questions fréquentes avant ta première séance de coaching, et tous les moyens de contacter Enzo : Instagram, Facebook, e-mail, téléphone.',
      rubric: '03',
    },
  },
  {
    path: '/mentions-legales',
    name: 'mentions-legales',
    component: () => import('../views/LegalView.vue'),
    meta: {
      title: 'Mentions légales – DinoTeam',
      description: 'Mentions légales du site DinoTeam : éditeur, hébergeur et propriété intellectuelle.',
      noindex: true,
    },
  },
  {
    path: '/cgv',
    name: 'cgv',
    component: () => import('../views/LegalView.vue'),
    meta: {
      title: 'Conditions générales de vente – DinoTeam',
      description: 'Conditions générales de vente des prestations de coaching sportif DinoTeam.',
      noindex: true,
    },
  },
  {
    path: '/confidentialite',
    name: 'confidentialite',
    component: () => import('../views/LegalView.vue'),
    meta: {
      title: 'Politique de confidentialité – DinoTeam',
      description: 'Politique de confidentialité du site DinoTeam : données collectées, droits et cookies.',
      noindex: true,
    },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
    meta: {
      title: 'Page introuvable – DinoTeam',
      description: "Cette page n'existe pas ou a été déplacée.",
      noindex: true,
    },
  },
]

function layoutTop(el) {
  let top = 0
  for (let node = el; node; node = node.offsetParent) top += node.offsetTop
  return top
}

const HEADER_OFFSET = 56

// Scroll position for a hash target: centered in the viewport when it fits,
// otherwise aligned just below the fixed header.
function hashTop(el) {
  const top = layoutTop(el)
  const free = window.innerHeight - HEADER_OFFSET - el.offsetHeight
  const offset = free > 0 ? HEADER_OFFSET + free / 2 : HEADER_OFFSET
  return Math.max(0, top - offset)
}

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Cross-page navigations scroll once the new view is mounted (the curtain is
  // still closed at that point) and instantly; same-page hash changes stay smooth.
  async scrollBehavior(to, from, savedPosition) {
    const crossPage = Boolean(from.name) && to.path !== from.path
    if (crossPage) await waitForSwap()
    if (savedPosition) return crossPage ? { ...savedPosition, behavior: 'instant' } : savedPosition
    if (to.hash && crossPage) {
      // The new view may still be mid scale-in: measure its layout position,
      // which ignores transforms, instead of its bounding box.
      const target = document.querySelector(to.hash)
      if (target) return { left: 0, top: hashTop(target), behavior: 'instant' }
    }
    if (to.hash) {
      const target = document.querySelector(to.hash)
      if (target) return { left: 0, top: hashTop(target), behavior: 'smooth' }
    }
    return { top: 0, behavior: 'instant' }
  },
})

router.beforeResolve(beforeSwap)

router.afterEach((to, from, failure) => {
  if (!failure) applyPageMeta(to)
  afterSwap(failure)
})

export default router

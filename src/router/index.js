import { createRouter, createWebHistory } from 'vue-router'
import { applyPageMeta } from '../composables/usePageMeta'
import { afterSwap, beforeSwap, waitForSwap } from '../composables/useRouteTransition'
import { notFoundSeo, routeSeo } from '../config/seo'
import { shopIsOpen } from '../config/site'

const seo = routeSeo(shopIsOpen)

// Builds a route from its SEO entry (see config/seo.js).
function page(name, component, meta = {}) {
  const { path, ...head } = seo[name]
  return { path, name, component, meta: { ...head, ...meta } }
}

const routes = [
  page('coaching', () => import('../views/CoachingView.vue'), { rubric: '00' }),
  page('boutique', () => import('../views/BoutiqueView.vue'), { rubric: '01' }),
  page('collaborations', () => import('../views/CollaborationsView.vue'), { rubric: '02' }),
  page('faq', () => import('../views/FaqView.vue'), { rubric: '03' }),
  page('mentions-legales', () => import('../views/LegalView.vue')),
  page('cgv', () => import('../views/LegalView.vue')),
  page('confidentialite', () => import('../views/LegalView.vue')),
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
    meta: notFoundSeo,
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

// Central, client-editable site configuration. Empty strings are placeholders.

// Boutique switch. false = the /boutique page shows "Éclosion en cours" and its menu entry
// is disabled; set it to true when the shop is ready. Always open with `npm run dev`
// so the page can still be worked on locally.
export const shopOpen = false
// import.meta.env only exists under Vite: this file is also read by server.js (Node),
// which relies on shopOpen.
export const shopIsOpen = shopOpen || Boolean(import.meta.env && import.meta.env.DEV)

export const site = {
  coachFirstName: 'Enzo',
  coachLastName: 'Nuovo', // shown on the specimen card when set
  city: 'Île-de-France (77, 92, 94)', // main service area
  bookingUrl: 'https://calendly.com/enzoloup1/dinoteam', // Calendly link: assessment call ("bilan")
  discoveryUrl: '', // Calendly link: discovery session ("séance découverte")
  shopUrl: '', // external shop
  // Google Business profile "Enzo Nuovo - Coach Sportif" (place ID ChIJb21GNLx4WAMRKEoskZUjkqk)
  googleReviewsUrl: 'https://share.google/DMEFihkyjLUfSxvpU',
  googleWriteReviewUrl:
    'https://search.google.com/local/writereview?placeid=ChIJb21GNLx4WAMRKEoskZUjkqk',
  googleRating: '5', // average rating shown on the profile (checked 2026-11-14)
  googleReviewCount: '5', // number of reviews on the profile (checked 2026-11-14)
  email: 'enzocoaching77@gmail.com',
  phone: '07 70 80 86 08',
  socials: {
    instagram: 'https://www.instagram.com/enzo.nuovo.77/', // Enzo's account
    instagramDinoteam: 'https://www.instagram.com/din0team/', // DinoTeam brand account
    facebook: 'https://www.facebook.com/enzonuovocoachingsportif/',
    tiktok: '',
    youtube: '',
  },
  rubrics: [
    { num: '00', label: 'Coaching', to: '/' },
    { num: '01', label: 'Boutique', to: '/boutique', locked: !shopIsOpen },
    { num: '02', label: 'Collaborations', to: '/collaborations' },
    { num: '03', label: 'FAQ & Réseaux', to: '/faq' },
  ],
}

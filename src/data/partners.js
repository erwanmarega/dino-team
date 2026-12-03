/*
 * Partner directory — the only file to edit to add a partner.
 *
 * To add a partner: copy an object in `partners`, give it the next `num` ('004', '005'…),
 * and set `category` to one of the ids in `categories`.
 * Optional fields (url, socials, email, phone, location…) can be '' or omitted: they are
 * simply not displayed.
 * Fields displayed on the card: name, job, specialty, category, location, photo, one social
 * (instagram preferred, else the first non-empty one), email, phone, and url (shown as "Site").
 * Set `pendingLinks: true` to show dimmed placeholder links while contacts are missing.
 * Set `gold: true` to frame a highlighted partner with a gold border.
 * To add a photo: drop the file in src/assets/partners/, then at the top of this file:
 *   import enzoPhoto from '../assets/partners/enzo.jpg'
 * and use `photo: enzoPhoto`. Keep `photo: null` to show the "[PHOTO]" placeholder.
 */

import enzoPhoto from '../assets/coach/enzo-portrait.webp'

export const categories = [
  {
    id: 'sport',
    label: 'Sport & activité physique',
    examples: 'Coach sportif, préparateur physique, éducateur sportif…',
  },
  {
    id: 'sante',
    label: 'Santé & soins',
    examples: 'Médecin, kinésithérapeute, infirmier, dentiste…',
  },
  {
    id: 'bien-etre',
    label: 'Bien-être & accompagnement',
    examples: 'Sophrologue, masseur bien-être, coach de vie…',
  },
  {
    id: 'beaute',
    label: 'Beauté & esthétique',
    examples: 'Coiffeur, barbier, esthéticien, prothésiste ongulaire…',
  },
  {
    id: 'batiment',
    label: 'Bâtiment & rénovation',
    examples: 'Plaquiste, maçon, plombier, électricien, peintre…',
  },
  {
    id: 'artisanat',
    label: 'Artisanat & création',
    examples: 'Ébéniste, bijoutier, couturier, céramiste…',
  },
  {
    id: 'automobile',
    label: 'Automobile & mobilité',
    examples: "Mécanicien, carrossier, chauffeur, moniteur d'auto-école…",
  },
  {
    id: 'informatique',
    label: 'Informatique & numérique',
    examples: 'Développeur, technicien informatique, spécialiste cybersécurité…',
  },
  {
    id: 'communication',
    label: 'Communication & marketing',
    examples: 'Community manager, publicitaire, consultant marketing…',
  },
  {
    id: 'image',
    label: 'Image & audiovisuel',
    examples: 'Photographe, vidéaste, monteur, graphiste…',
  },
  {
    id: 'art',
    label: 'Art & culture',
    examples: 'Musicien, peintre, écrivain, comédien…',
  },
  {
    id: 'mode',
    label: 'Mode & textile',
    examples: 'Styliste, créateur de vêtements, brodeur…',
  },
  {
    id: 'alimentation',
    label: 'Alimentation & restauration',
    examples: 'Cuisinier, boulanger, pâtissier, traiteur…',
  },
  {
    id: 'agriculture',
    label: 'Agriculture & environnement',
    examples: 'Agriculteur, paysagiste, horticulteur, apiculteur…',
  },
  {
    id: 'animaux',
    label: 'Animaux & services animaliers',
    examples: 'Éducateur canin, toiletteur, pet-sitter…',
  },
  {
    id: 'education',
    label: 'Éducation & formation',
    examples: 'Enseignant, formateur, professeur particulier…',
  },
  {
    id: 'finance',
    label: 'Finance & gestion',
    examples: 'Comptable, conseiller financier, contrôleur de gestion…',
  },
  {
    id: 'droit',
    label: 'Droit & administration',
    examples: 'Avocat, notaire, assistant administratif…',
  },
  {
    id: 'immobilier',
    label: 'Immobilier & habitat',
    examples: 'Agent immobilier, architecte, décorateur…',
  },
  {
    id: 'commerce',
    label: 'Commerce & distribution',
    examples: 'Commerçant, vendeur, e-commerçant…',
  },
  {
    id: 'industrie',
    label: 'Industrie & ingénierie',
    examples: 'Ingénieur, soudeur, technicien industriel…',
  },
  {
    id: 'transport',
    label: 'Transport & logistique',
    examples: 'Transporteur, livreur, logisticien…',
  },
  {
    id: 'securite',
    label: 'Sécurité & protection',
    examples: 'Agent de sécurité, consultant en prévention…',
  },
  {
    id: 'tourisme',
    label: 'Tourisme & loisirs',
    examples: 'Guide touristique, hôtelier, animateur…',
  },
  {
    id: 'evenementiel',
    label: 'Événementiel',
    examples: "DJ, organisateur d'événements, wedding planner…",
  },
  {
    id: 'entretien',
    label: 'Entretien & services à domicile',
    examples: "Agent d'entretien, aide à domicile, jardinier…",
  },
  {
    id: 'conseil',
    label: 'Conseil & entrepreneuriat',
    examples: "Consultant, conseiller en stratégie, accompagnateur d'entreprise…",
  },
  {
    id: 'sciences',
    label: 'Sciences & recherche',
    examples: 'Chercheur, biologiste, technicien de laboratoire…',
  },
  {
    id: 'social',
    label: 'Social & accompagnement humain',
    examples: 'Éducateur spécialisé, assistant social, médiateur…',
  },
]

export const partners = [
  {
    num: '001',
    name: 'Enzo Nuovo',
    job: 'Coach sportif',
    specialty: 'Perte de poids, prise de masse, remise en forme',
    category: 'sport',
    location: 'Île-de-France (77, 92, 94)',
    photo: enzoPhoto,
    url: '',
    socials: {
      instagram: 'https://www.instagram.com/enzo.nuovo.77/',
      facebook: 'https://www.facebook.com/enzonuovocoachingsportif/',
    },
    email: 'enzocoaching77@gmail.com',
    phone: '07 70 80 86 08',
    gold: true,
  },
  {
    num: '002',
    name: 'Kylian Nuovo',
    job: 'Monteur vidéo',
    specialty: 'Montage vidéo, motion design',
    category: 'image',
    location: 'Seine-et-Marne (77)',
    photo: null,
    url: '',
    socials: { instagram: '' },
    email: '',
    phone: '',
    gold: true,
    pendingLinks: true,
  },
  {
    num: '003',
    name: 'Erwan Marega',
    job: 'Développeur web',
    specialty: '',
    category: 'informatique',
    location: 'Paris',
    photo: null,
    url: '',
    socials: { instagram: '' },
    email: '',
    phone: '',
    gold: true,
    pendingLinks: true,
  },
]

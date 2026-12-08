// Legal pages, keyed by route name. Each page is a list of { heading, paragraphs[], links? }.
// Source: the coach's service contract and GDPR consent form (December 2026).
// Bracketed values are still missing: the page shows a "to complete" notice while any remain.

// Date shown under each legal page title
export const legalUpdated = '8 décembre 2026'

const editor = 'Enzo Nuovo, entrepreneur individuel, exerçant sous le nom commercial DinoTeam'
const address = '20 rue des Quatre Vents, 77540 Rozay-en-Brie, France'
const contact = 'enzocoaching77@gmail.com'

export const legal = {
  'mentions-legales': [
    {
      heading: 'Éditeur du site',
      paragraphs: [
        `Le site DinoTeam est édité par ${editor}, immatriculé sous le numéro SIRET 107 708 968 00014.`,
        `Adresse : ${address}. E-mail : ${contact}. Téléphone : 07 70 80 86 08.`,
      ],
    },
    {
      heading: 'Directeur de la publication',
      paragraphs: ['Le directeur de la publication est Enzo Nuovo.'],
    },
    {
      heading: "Carte professionnelle d'éducateur sportif",
      paragraphs: [
        "Carte professionnelle d'éducateur sportif n° 07725ED0357, délivrée par la préfecture de Seine-et-Marne, valable jusqu'au 4 août 2030.",
      ],
    },
    {
      heading: 'Hébergeur',
      paragraphs: [
        'Le site est hébergé par Railway Corporation, 548 Market St PMB 68956, San Francisco, CA 94104, États-Unis (railway.com).',
      ],
    },
    {
      heading: 'Propriété intellectuelle',
      paragraphs: [
        "L'ensemble des contenus du site (textes, images, logos, illustrations, vidéos) est la propriété d'Enzo Nuovo (DinoTeam) ou de ses partenaires, sauf mention contraire.",
        'Toute reproduction ou réutilisation, totale ou partielle, sans autorisation écrite préalable est interdite.',
      ],
    },
    {
      heading: 'Crédits',
      paragraphs: ['Conception et développement : Erwan Marega (ewmdev.com). Photographies : Enzo Nuovo.'],
      // Words of the paragraphs above that render as external links
      links: { 'ewmdev.com': 'https://ewmdev.com' },
    },
  ],
  cgv: [
    {
      heading: 'Objet',
      paragraphs: [
        `Les présentes conditions générales de vente (CGV) régissent les prestations de coaching sportif proposées par ${editor} (« le Coach ») à toute personne physique (« le Client »). Elles sont complétées par le contrat de prestations signé entre le Coach et le Client.`,
      ],
    },
    {
      heading: 'Prestations',
      paragraphs: [
        "Le Coach propose un accompagnement sportif personnalisé, en présentiel et/ou à distance : élaboration d'un programme d'entraînement, encadrement des séances, suivi hors séance lorsque la formule le prévoit et, en option, un accompagnement sur l'alimentation ou l'organisation de vie.",
        "Les conseils en hygiène de vie et en alimentation sont donnés à titre informatif. Ils ne constituent ni un acte médical ni une prescription diététique et ne remplacent pas un suivi par un professionnel de santé.",
        "Le Coach est tenu à une obligation de moyens et non de résultat : il met en œuvre ses compétences pour accompagner le Client, sans garantir l'atteinte d'un objectif précis.",
        'Zone d’intervention : Île-de-France (Seine-et-Marne, Hauts-de-Seine, Val-de-Marne). Le Client est responsable de la conformité et de la sécurité du lieu où se déroulent les séances à son domicile.',
        "Les programmes, documents et supports fournis restent la propriété intellectuelle du Coach. Toute reproduction ou transmission à des tiers sans autorisation écrite est interdite.",
      ],
    },
    {
      heading: 'Tarifs et crédit d’impôt',
      paragraphs: [
        'Les tarifs en vigueur sont ceux affichés sur le site (séances à partir de 40 € ; options d’accompagnement à 75 € par mois) et précisés dans le contrat signé avec le Client. TVA non applicable, art. 293 B du CGI.',
        "Les séances à domicile peuvent ouvrir droit à un crédit d'impôt au titre des services à la personne, géré avec la société partenaire Verified Trainer SAP (SIRET 943 371 484 00016), qui assure la gestion administrative et le dispositif d'avance immédiate du crédit d'impôt.",
        "Le bénéfice du crédit d'impôt dépend de l'éligibilité personnelle du Client et des règles fiscales en vigueur. Le Coach ne garantit pas son obtention et ne peut être tenu responsable d'un refus de l'administration fiscale. Dans tous les cas, le Client reste redevable du montant total des séances réalisées.",
      ],
    },
    {
      heading: 'Durée et engagement',
      paragraphs: [
        "Le contrat est conclu pour une durée indéterminée, avec une période d'engagement initiale minimale de 3 mois à compter de sa signature, durant laquelle le Client s'engage à effectuer au moins une séance par mois.",
        "À l'issue de ces 3 mois, le contrat se poursuit sans limitation de durée. Chaque partie peut alors y mettre fin à tout moment par écrit (e-mail, SMS ou tout autre moyen conservant une preuve de la demande).",
        "En cas de résiliation anticipée par le Client pendant la période d'engagement, les séances déjà réalisées ou planifiées restent dues, sauf cas de force majeure dûment justifié.",
      ],
    },
    {
      heading: 'Paiement',
      paragraphs: [
        'Les prestations sont déclarées chaque mois lors du bilan mensuel, puis réglées par prélèvement dans la foulée. Une autre date de prélèvement peut être convenue avec le Client.',
        "En cas de retard de paiement, le Coach se réserve le droit de suspendre les prestations jusqu'à régularisation.",
      ],
    },
    {
      heading: 'Annulation, absence et report',
      paragraphs: [
        'Toute séance annulée moins de 24 heures avant l’horaire prévu est due. Une absence ou un retard de plus de 15 minutes vaut séance effectuée.',
        'Une séance annulée par le Coach est reportée ou aménagée avec l’accord du Client.',
        "En cas de blessure ou de maladie soudaine survenant moins de 24 heures avant la séance, les mêmes conditions peuvent s'appliquer ; une solution amiable sera recherchée selon la situation. Si la blessure ou la maladie est connue plus de 24 heures avant, le Client prévient le Coach au plus tôt afin de reporter ou d'adapter les séances. Un justificatif peut être demandé en cas d'incapacité prolongée ou répétée.",
      ],
    },
    {
      heading: 'Droit de rétractation',
      paragraphs: [
        "Conformément aux articles L221-18 et suivants du Code de la consommation, le Client dispose d'un délai de 14 jours calendaires à compter de la signature du contrat pour se rétracter, sans motif ni pénalité, par écrit (e-mail ou courrier).",
        "Si le Client demande expressément que les prestations commencent avant la fin de ce délai, il reconnaît renoncer à son droit de rétractation pour les prestations déjà réalisées.",
      ],
    },
    {
      heading: 'Suspension ou arrêt de l’accompagnement',
      paragraphs: [
        "Le Coach peut suspendre ou mettre fin immédiatement à l'accompagnement en cas de non-paiement, de comportement irrespectueux, de harcèlement, de mise en danger, de non-respect répété des règles convenues ou de comportement portant atteinte à son intégrité physique ou morale.",
      ],
    },
    {
      heading: 'Aptitude physique et responsabilité',
      paragraphs: [
        "Le Client déclare être apte à la pratique d'une activité physique. Il s'engage à informer le Coach de toute contre-indication médicale et à communiquer de manière sincère toute information sur son état de santé, ses traitements et ses habitudes de vie pouvant avoir un impact sur la pratique. Il lui appartient de consulter un professionnel de santé avant toute reprise d'activité physique ; le coaching ne remplace pas un suivi médical.",
        "La pratique sportive comporte des risques inhérents à l'effort. Le Coach ne peut être tenu responsable qu'en cas de faute prouvée dans l'exécution de la prestation, et non des dommages résultant d'une mauvaise exécution des consignes, d'une négligence du Client ou survenus en dehors des séances.",
        'Le Coach est couvert par une assurance responsabilité civile professionnelle souscrite auprès de Cardif IARD (référence n° 197000029608M 30/31). Il est recommandé au Client de disposer d’une assurance individuelle couvrant la pratique sportive.',
      ],
    },
    {
      heading: 'Vente de produits',
      paragraphs: [
        'Les produits de la collection DinoTeam seront vendus sur une boutique en ligne externe. Leur vente sera régie par les conditions générales de vente de cette boutique.',
      ],
    },
    {
      heading: 'Médiation de la consommation',
      paragraphs: [
        'Conformément aux dispositions du Code de la consommation concernant le processus de médiation des litiges de la consommation, après avoir sollicité le Coach et à défaut de réponse satisfaisante, le Client a la possibilité de recourir gratuitement à une procédure de médiation de la consommation auprès de :',
        'CM2C, 49 rue de Ponthieu, 75008 Paris. Tél. : 01 89 47 00 14. Site internet : https://www.cm2c.net/declarer-un-litige.php. E-mail : litiges@cm2c.net.',
      ],
    },
    {
      heading: 'Droit applicable',
      paragraphs: [
        'Les présentes CGV sont soumises au droit français. À défaut de résolution amiable, le litige est porté devant la juridiction compétente selon les règles de droit commun.',
      ],
    },
  ],
  confidentialite: [
    {
      heading: 'Responsable du traitement',
      paragraphs: [
        `Le responsable du traitement des données personnelles est ${editor}, ${address}, ${contact}.`,
      ],
    },
    {
      heading: 'Données collectées',
      paragraphs: [
        'Prise de contact : les données que vous nous communiquez par le formulaire de contact du site, par e-mail, téléphone ou message sur les réseaux sociaux (identité, coordonnées, contenu du message).',
        'Protection contre les abus : lors de l’envoi du formulaire de contact, votre adresse IP est utilisée pour limiter le nombre d’envois sur une période de 15 minutes. Cette limitation la conserve uniquement en mémoire vive, sans l’enregistrer dans une base de données ; elle est effacée ensuite ou au redémarrage du serveur. L’hébergeur peut par ailleurs traiter l’adresse IP dans ses journaux techniques.',
        'Réservation : lorsque vous réservez via Calendly, les informations saisies (nom, e-mail, créneau, éventuelles réponses aux questions) sont collectées par ce service.',
        "Accompagnement : pour les clients suivis, l'identité, les coordonnées, le poids, la taille, les mensurations, les informations relatives à l'état de santé, les habitudes de vie, les échanges par messagerie, les documents de suivi et, avec l'accord du client, des photographies de progression.",
      ],
    },
    {
      heading: 'Finalités et bases légales',
      paragraphs: [
        "Répondre à vos demandes (intérêt légitime) ; gérer vos réservations, personnaliser l'accompagnement, suivre votre progression et organiser les séances (exécution du contrat) ; protéger le formulaire de contact contre les envois abusifs (intérêt légitime) ; respecter nos obligations légales et comptables (obligation légale).",
        "Les données de santé et les photographies ne sont traitées qu'avec le consentement écrit du client, recueilli au moyen d'un formulaire dédié qui précise aussi s'il autorise, de façon nominative ou anonymisée, ou refuse la diffusion de ses photos sur les réseaux sociaux et supports de communication de DinoTeam.",
      ],
    },
    {
      heading: 'Durées de conservation',
      paragraphs: [
        "Données de contact et d'accompagnement : pendant la durée de la relation et jusqu'à 3 ans après sa fin, sauf demande contraire. Pièces comptables et factures : 10 ans, conformément aux obligations légales.",
      ],
    },
    {
      heading: 'Stockage, destinataires et sous-traitants',
      paragraphs: [
        "Les données de suivi sont conservées de manière sécurisée sur des documents et tableurs, sur Google Drive et via la messagerie professionnelle du Coach. Elles ne sont ni vendues ni transmises à des tiers sans consentement, sauf obligation légale.",
        "Elles sont accessibles au Coach et, pour ce qui les concerne, à ses sous-traitants : Verified Trainer SAP pour la gestion des services à la personne et de l'avance immédiate du crédit d'impôt ; Google (Drive) ; Calendly pour la réservation ; Resend (Resend, Inc., États-Unis) pour l'envoi des messages du formulaire de contact ; Railway (Railway Corporation, États-Unis) pour l'hébergement du site.",
        'Certains de ces prestataires sont établis hors de l’Union européenne ; les transferts sont encadrés par les garanties prévues par le RGPD (clauses contractuelles types de la Commission européenne ou décision d’adéquation).',
      ],
    },
    {
      heading: 'Vos droits',
      paragraphs: [
        `Vous disposez des droits d’accès, de rectification, d’effacement, d’opposition, de limitation et de portabilité de vos données, et vous pouvez retirer votre consentement à tout moment, sans effet sur les traitements déjà effectués. Pour les exercer, écrivez à ${contact}.`,
        'Vous pouvez également introduire une réclamation auprès de la CNIL (cnil.fr).',
      ],
    },
    {
      heading: 'Cookies',
      paragraphs: [
        'Ce site ne dépose lui-même aucun cookie de suivi ou de mesure d’audience.',
        'Les services tiers vers lesquels vous êtes redirigé, comme l’outil de réservation ou la boutique, peuvent déposer leurs propres cookies à l’ouverture. Nous vous invitons à consulter leurs politiques respectives.',
      ],
    },
  ],
}

/** True while a page still holds a bracketed placeholder such as "[ASSUREUR]". */
export function hasPlaceholders(sections) {
  return sections.some((s) => s.paragraphs.some((p) => /\[[^\]]+\]/.test(p)))
}

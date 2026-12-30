import { RACES } from '../data/races'
import { randomFree, rnd } from './sky'

export const SIGNALS_PER_STAR = 5
export const GOAL = RACES.length * SIGNALS_PER_STAR

export const BILAN_2026 = { km: 4516, dons: 4930, participations: 187 }

// Accès au Signal. Parking, toilettes et chemin : OpenStreetMap ; altitudes : IGN ;
// 800 m par le GR 7 et équipements : Destination Monts du Lyonnais (décembre 2026).
export const ACCES = {
  parking: [45.63571, 4.59045],
  sommet: [45.63825, 4.59324],
  toilettes: [45.63793, 4.5941],
  chemin: [[45.63568, 4.59046], [45.63558, 4.59071], [45.63547, 4.59093], [45.63541, 4.59102], [45.6354, 4.59112], [45.63528, 4.5915], [45.63526, 4.59166], [45.63529, 4.59178], [45.63542, 4.59201], [45.63563, 4.59235], [45.63579, 4.59255], [45.63619, 4.59214], [45.63647, 4.59183], [45.63656, 4.59177], [45.63663, 4.59187], [45.63672, 4.59209], [45.63683, 4.59224], [45.63686, 4.5923], [45.63687, 4.59236], [45.63688, 4.59262], [45.63704, 4.59296], [45.63718, 4.59322], [45.63721, 4.59341], [45.63733, 4.59357], [45.63761, 4.59389], [45.63777, 4.59377], [45.63793, 4.5936], [45.63806, 4.5934], [45.63814, 4.59343], [45.63826, 4.59342], [45.63826, 4.59329]],
}

// Trois vraies sorties de Dom, lues dans training-data.json. Durées en marchant, estimées
export const ROUTES = [
  { date: '2016-06-10', depart: 'Saint-André-la-Côte', km: '9,7', montee: '300 m', duree: 'environ 3 h', jour: '10 juin 2016' },
  { date: '2018-11-06', depart: 'Chaussan', km: '15,1', montee: '500 m', duree: 'environ 5 h', jour: '6 novembre 2018' },
  { date: '2018-08-15', depart: 'Taluyers', km: '33,7', montee: 'plus de 700 m', duree: 'une longue journée', jour: '15 août 2018' },
]

// Messages inventés, seulement pour voir la mise en page
export const EXEMPLES = [
  { id: 'e1', prenom: 'Exemple A', type: 'or', lieu: 'Signal de Saint-André', km: 9.7, message: 'Montée au lever du soleil. La boîte est bien là !', photo: '/photos/trail_glieres.jpg', photoAlt: 'Des sapins et des sommets rocheux émergent des nuages' },
  { id: 'e2', prenom: 'Exemple B', type: 'bleu', lieu: 'Un phare en Bretagne', km: 4, message: '', photo: '/photos/beaufortain_3.jpg', photoAlt: 'Un lac de montagne turquoise entouré de sapins et de sommets' },
  // don : message laissé sur Alvarum. Les vrais viendront de refreshAlvarum(), dans services/contributions.js
  { id: 'don-1', prenom: 'Exemple H', don: true, message: 'Un petit mot laissé sur Alvarum, avec mon don.' },
  { id: 'e3', prenom: 'Exemple C', type: 'bleu', lieu: 'Une colline près de Lille', km: 6, message: 'Pour toi, qui ne peux pas monter cette année.', dedie: 'Prénom' },
  { id: 'e4', prenom: 'Exemple D', type: null, lieu: null, km: 12, message: 'Pas de sommet, mais des kilomètres.' },
  { id: 'e5', prenom: 'Exemple E', type: 'or', lieu: 'Signal de Saint-André', km: 15, message: 'Partis de Chaussan avec les enfants. Une belle journée.', photo: '/photos/nicolet_revard.png', photoAlt: 'Une croix au bord d’une falaise, au-dessus de la vallée' },
  { id: 'e6', prenom: 'Exemple F', type: 'bleu', lieu: 'Un col', km: 11, message: 'Une étoile de plus dans son ciel.' },
  { id: 'e7', prenom: 'Exemple G', type: 'or', lieu: 'Signal de Saint-André', km: 34, message: 'Le grand parcours, en pensant à lui.' },
]

// Étoiles dédiées inventées, placées au hasard
export const DEDICACES = []
let seed = 3000
for (let i = 0; i < 80; i++) {
  DEDICACES.push({
    id: `d${i}`,
    dedie: `Prénom ${i + 1}`,
    prenom: `Exemple ${i + 1}`,
    lieu: 'Un sommet, quelque part',
    km: 5 + Math.round(rnd(i) * 12),
    message: i % 3 === 1 ? "Texte d'exemple. Ici, la personne raconte sa montée, ou parle de celle à qui elle dédie son étoile.\nElle peut écrire plusieurs phrases." : i % 3 === 2 ? 'Un petit mot écrit par la personne qui est montée.' : '',
    photo: i % 3 === 1 ? '/photos/beaufortain_3.jpg' : null,
    photoAlt: i % 3 === 1 ? 'Un lac de montagne turquoise entouré de sapins et de sommets' : null,
    ...randomFree(DEDICACES, () => rnd(seed++)),
  })
}

// Soutiens affichés sur le premier écran. Ajouter seulement ceux qui ont dit oui :
// { nom: 'Mairie de …', logo: '/partenaires/….svg', url: 'https://…' }
// Tant qu'une liste est vide, l'aperçu montre des emplacements libres.
export const SOUTIENS = [
  { titre: 'Les communes', liste: [], libre: ['Votre commune'], places: 3 },
  { titre: 'Les partenaires', liste: [], libre: ['Votre entreprise', 'Votre association'], places: 3 },
]

// Objectif de la collecte 2027, en euros
export const OBJECTIF_DONS = 5000

// Annonce de l'association, 27 juin 2026 : 400 000 € pour 16 projets, dont PrimMed (Centre Léon Bérard, Lyon)
export const PROJETS_2026_URL = 'https://desetoilesdanslamer-vaincreleglioblastome.fr/evenement/2026-400-000eur-reverses-a-des-projets-innovants'

// Signaux inventés : cinq à la suite rallument une course
const LIEUX = ['Mont Verdun', 'Crêt de la Perdrix', 'Colline de Fourvière', 'Un phare en Bretagne', 'Mont Ventoux', 'La tour du village']
export const SIGNAUX = Array.from({ length: GOAL }, (_, i) => {
  const r = rnd(i + 900)
  if (r < 0.55) return { type: 'or' }
  if (r < 0.88) return { type: 'bleu', lieu: LIEUX[Math.floor(rnd(i + 1900) * LIEUX.length)] }
  return { type: 'mot' }
})

/** Phrase qui raconte comment une étoile de Dom a été rallumée. */
export function litBy(list) {
  const n = (type) => list.filter((s) => s.type === type).length
  const places = [...new Set(list.filter((s) => s.type === 'bleu').map((s) => s.lieu))]
  const climbs = (k) => `${k} ${k > 1 ? 'montées' : 'montée'}`
  const parts = [
    n('or') > 0 && `${climbs(n('or'))} au Signal de Saint-André`,
    n('bleu') > 0 && `${climbs(n('bleu'))} ailleurs (${places.join(', ')})`,
    n('mot') > 0 && `${n('mot')} ${n('mot') > 1 ? 'lumières allumées' : 'lumière allumée'} de chez soi`,
  ].filter(Boolean)
  return `Rallumée grâce à ${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} et ${parts.at(-1)}` : parts[0]}.`
}

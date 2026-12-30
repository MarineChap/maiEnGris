import { RACES } from '../data/races'
import { randomFree, rnd } from './sky'

export const SIGNALS_PER_STAR = 5
export const GOAL = RACES.length * SIGNALS_PER_STAR

export const BILAN_2026 = { km: 4516, dons: 4930, participations: 187 }

// Trois vraies sorties de Dom, lues dans training-data.json
export const ROUTES = [
  { date: '2016-06-10', niveau: 'Court', depart: 'Saint-André-la-Côte', km: '9,7', note: 'une petite balade cool avec Mathieu et le soleil', jour: '10 juin 2016' },
  { date: '2018-11-06', niveau: 'Moyen', depart: 'Chaussan', km: '15,1', note: 'avec mathieu en aisance respiratoire sous la pluie', jour: '6 novembre 2018' },
  { date: '2018-08-15', niveau: 'Long', depart: 'Taluyers', km: '33,7', note: null, jour: '15 août 2018' },
]

// Messages inventés, seulement pour voir la mise en page
export const EXEMPLES = [
  { id: 'e1', prenom: 'Exemple A', type: 'or', lieu: 'Signal de Saint-André', km: 9.7, message: 'Montée au lever du soleil. La boîte est bien là !' },
  { id: 'e2', prenom: 'Exemple B', type: 'bleu', lieu: 'Un phare en Bretagne', km: 4, message: '' },
  { id: 'e3', prenom: 'Exemple C', type: 'bleu', lieu: 'Une colline près de Lille', km: 6, message: 'Pour toi, qui ne peux pas monter cette année.', dedie: 'Prénom' },
  { id: 'e4', prenom: 'Exemple D', type: null, lieu: null, km: 12, message: 'Pas de sommet, mais des kilomètres.' },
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

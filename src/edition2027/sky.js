// Géométrie du ciel, partagée par la page et par le choix de la place d'une étoile
import { RACES } from '../data/races'
import RELIEF from './relief.json' // vraie ligne des monts, voir scripts/relief-du-signal.py
import CIEL from './ciel.json' // vrai ciel du 23 mai à 23 h 30, voir scripts/ciel-du-signal.py

export const W = 1200
export const H = 640
export const [SIGNAL_X, SIGNAL_Y] = RELIEF.signal
export const STAR = 'M0,-10 L2.6,-3.4 L9.5,-3.1 L4.1,1.2 L5.9,8.1 L0,4.2 L-5.9,8.1 L-4.1,1.2 L-9.5,-3.1 L-2.6,-3.4 Z'
export const SPARK = 'M0,-11 Q1.8,-1.8 11,0 Q1.8,1.8 0,11 Q-1.8,1.8 -11,0 Q-1.8,-1.8 0,-11 Z'

// Hasard toujours identique : le ciel ne change pas d'une visite à l'autre
export const rnd = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

// Les monts du Lyonnais vus de Taluyers, du plus loin au plus près
const mirror = (pts) => [...pts.map(([x, y]) => [-x, y]).reverse(), ...pts, ...pts.map(([x, y]) => [2 * W - x, y]).reverse()]
export const HILLS = RELIEF.couches.map((c) => `M${-W},900 ${mirror(c).map(([x, y]) => `L${x},${y}`).join(' ')} L${2 * W},900 Z`)
export const VILLAGES = RELIEF.villages

/** Hauteur de la ligne des monts à cet endroit. */
const step = W / (RELIEF.couches[0].length - 1)
const ridge = (x) => Math.min(...RELIEF.couches.map((c) => c[Math.min(c.length - 1, Math.max(0, Math.round(x / step)))][1]))

export const DUST = CIEL.fond.flatMap(([x, y, mag]) => [[x, y, mag], [-x, y, mag], [2 * W - x, y, mag]]).map(([x, y, mag]) => ({ x, y, r: Math.max(0.5, 2.1 - mag * 0.28), o: Math.max(0.3, 1 - mag * 0.13) }))
export const LINES = CIEL.lignes.map(([a, b, c, d]) => `M${a},${b}L${c},${d}`).join('')

// Chaque course a sa vraie étoile : les plus longues ont les plus brillantes, et la
// Diagonale des Fous a Capella, la plus brillante de ce ciel.
const byLength = [...RACES].sort((a, b) => b.isDream - a.isDream || b.distance_km - a.distance_km)
// Elles s'allument un peu partout, sans ordre ; la Diagonale est toujours la dernière
const turn = [...RACES]
  .sort((a, b) => a.isDream - b.isDream || rnd(Number(a.id.slice(5)) + 60) - rnd(Number(b.id.slice(5)) + 60))
export const DOM_STARS = byLength
  .map((race, i) => ({
    race,
    x: CIEL.grandes[i][0],
    y: CIEL.grandes[i][1],
    s: race.isDream ? 2 : 0.66 + Math.min(race.distance_km, 180) / 260,
    rank: turn.indexOf(race), // 0 = première rallumée
  }))
  .sort((a, b) => a.x - b.x) // au clavier, on va de gauche à droite
export const LIGHTING = turn

/** Jupiter et Mars, montrées seulement le 23 mai. */
export const PLANETS = CIEL.planetes.map(([x, y, nom]) => ({ x, y, nom }))

// Hasard regroupé autour d'un centre
const spread = (n) => rnd(n) + rnd(n + 0.37) + rnd(n + 0.71) - 1.5
const total = VILLAGES.reduce((t, v) => t + Math.sqrt(v.pop), 0)

/** Lumière du n-ième Signal : une sur trois près du sommet, les autres autour des villages. */
export function signalLight(n) {
  const gold = n % 3 === 0
  let place = { x: SIGNAL_X, y: SIGNAL_Y + 20 }
  if (!gold) {
    let left = rnd(n + 77) * total
    place = VILLAGES.find((v) => (left -= Math.sqrt(v.pop)) <= 0) ?? VILLAGES[0]
  }
  const x = Math.min(W - 6, Math.max(6, place.x + spread(n + 210) * (gold ? 62 : 44)))
  const y = place.y + spread(n + 520) * (gold ? 22 : 15)
  return { x, y: Math.min(H - 6, Math.max(ridge(x) + 6, y)), gold }
}

/** Petites lumières fixes des villages. */
export const HOMES = VILLAGES.flatMap((v, k) => Array.from({ length: Math.round(Math.sqrt(v.pop) / 5) + 3 }, (_, i) => ({
  x: v.x + spread(k * 40 + i + 7000) * 26, y: v.y + spread(k * 40 + i + 8000) * 7,
})))

const free = (x, y, taken) =>
  x > 16 && x < W - 16 && y > 18 && y < ridge(x) - 20
  && !(Math.abs(x - SIGNAL_X) < 115 && y > 420) // nom du Signal
  && DOM_STARS.every((s) => Math.hypot(s.x - x, s.y - y) > 15 + 13 * s.s)
  && PLANETS.every((p) => Math.hypot(p.x - x, p.y - y) > 34)
  && taken.every((s) => Math.hypot(s.x - x, s.y - y) > 24)

/** Place libre la plus proche du point demandé. */
export function nearestFree(x, y, taken) {
  for (let r = 0; r < 900; r += 5) {
    const n = Math.max(1, Math.round(r / 2))
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * Math.PI
      const p = { x: Math.round(x + r * Math.cos(a)), y: Math.round(y + r * Math.sin(a)) }
      if (free(p.x, p.y, taken)) return p
    }
  }
  return { x, y }
}

/** Place libre tirée au hasard dans tout le ciel. */
export function randomFree(taken, random = Math.random) {
  for (let k = 0; k < 400; k++) {
    const p = { x: Math.round(random() * W), y: Math.round(random() * 500) }
    if (free(p.x, p.y, taken)) return p
  }
  return nearestFree(W / 2, 200, taken)
}

export function describePlace({ x, y }) {
  const near = DOM_STARS.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b)).race
  const v = y < 190 ? 'en haut' : y < 360 ? 'au milieu' : 'en bas'
  const h = x < 400 ? 'à gauche' : x < 800 ? 'au centre' : 'à droite'
  return `${v}, ${h} du ciel, près de l'étoile ${near.name}`
}

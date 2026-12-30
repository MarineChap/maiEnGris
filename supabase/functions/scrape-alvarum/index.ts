// Total et messages de la collecte Alvarum. Appelée par le site à chaque visite : plus rien à lancer à la main.
// Alvarum n'est interrogé qu'une fois toutes les 20 secondes au plus, quel que soit le nombre de visiteurs.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Le nom à la fin de l'adresse de la collecte : https://www.alvarum.com/famillechaput
const COLLECTE = 'famillechaput'
const API = 'https://www.alvarum.com/n/api/public' // celle de la page Alvarum, sans garantie : elle peut changer
const FRESH_MS = 20_000
// Les donateurs d'avant n'ont pas été prévenus que leur message pouvait paraître sur le site
const MESSAGES_SINCE = '2027-01-01'
const PAGE = 100

type Don = { id: number; alias: string | null; comment: string | null; creationDate: string; stayAnonymous: number }
type Message = { id: string; prenom: string; message: string; date: string }

const HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: HEADERS })

async function getJson(path: string) {
  const res = await fetch(`${API}/${path}`, { signal: AbortSignal.timeout(8_000) })
  if (!res.ok) throw new Error(`Alvarum a répondu ${res.status}`)
  return res.json()
}

/** Le nom tel que la personne l'a écrit sur Alvarum, sauf don anonyme ou adresse e-mail. */
function donorName(d: Don) {
  const name = (d.alias ?? '').trim()
  return d.stayAnonymous || !name || name.includes('@') ? 'Anonyme' : name
}

/** Les messages laissés avec un don, du plus récent au plus ancien. Jamais le montant du don. */
function toMessages(dons: Don[]): Message[] {
  return dons
    .filter((d) => d.comment?.trim() && d.creationDate >= MESSAGES_SINCE)
    .map((d) => ({ id: `don-${d.id}`, prenom: donorName(d), message: d.comment!.trim(), date: d.creationDate }))
    .sort((a, b) => b.date.localeCompare(a.date))
}

async function readAlvarum() {
  const { id } = await getJson(`fundraising-pages/${COLLECTE}/layout`)
  const first = await getJson(`donations/${id}?size=${PAGE}&page=0`)
  const total = first.donationsAmount
  if (typeof total !== 'number' || !(total >= 0)) throw new Error('Montant absent de la réponse')
  const dons: Don[] = [...(first.rows ?? [])]
  for (let page = 1; page * PAGE < Math.min(first.count ?? 0, 2000); page++) {
    dons.push(...((await getJson(`donations/${id}?size=${PAGE}&page=${page}`)).rows ?? []))
  }
  return { amount: `${total} €`, messages: toMessages(dons) }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: HEADERS })

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: rows } = await supabase
    .from('settings').select('key, value, updated_at').in('key', ['alvarum_amount', 'alvarum_messages', 'alvarum_hidden'])
  const saved = Object.fromEntries((rows ?? []).map((r) => [r.key, r]))
  const known = saved.alvarum_amount
  const savedMessages: Message[] = JSON.parse(saved.alvarum_messages?.value ?? '[]')
  // Pour masquer un message : ajouter son numéro à la ligne alvarum_hidden de la table settings, par exemple « 123, 456 »
  const hidden = (saved.alvarum_hidden?.value ?? '').match(/\d+/g) ?? []
  const visible = (list: Message[]) => list.filter((m) => !hidden.includes(m.id.replace('don-', '')))

  if (known && Date.now() - Date.parse(known.updated_at) < FRESH_MS) {
    return reply({ amount: known.value, messages: visible(savedMessages) })
  }

  try {
    const { amount, messages } = await readAlvarum()
    // Déjà filtrés avant l'enregistrement : la table settings est lisible par tous
    const { error } = await supabase.from('settings').upsert([
      { key: 'alvarum_messages', value: JSON.stringify(visible(messages)) },
      { key: 'alvarum_amount', value: amount },
    ])
    if (error) console.error('Alvarum non enregistré :', error.message)
    return reply({ amount, messages: visible(messages) })
  } catch (err) {
    // Alvarum en panne ou modifié : le site garde ce qu'il connaît
    console.error('Alvarum non lu :', err)
    return known
      ? reply({ amount: known.value, messages: visible(savedMessages), stale: true })
      : reply({ error: 'Alvarum indisponible' }, 502)
  }
})

// Total de la collecte Alvarum. Appelée par le site à chaque visite : plus rien à lancer à la main.
// Alvarum n'est interrogé qu'une fois toutes les 20 secondes au plus, quel que soit le nombre de visiteurs.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// Le nom à la fin de l'adresse de la collecte : https://www.alvarum.com/famillechaput
const COLLECTE = 'famillechaput'
const API = 'https://www.alvarum.com/n/api/public' // celle de la page Alvarum, sans garantie : elle peut changer
const FRESH_MS = 20_000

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

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: HEADERS })

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const { data: saved } = await supabase
    .from('settings').select('value, updated_at').eq('key', 'alvarum_amount').maybeSingle()
  if (saved && Date.now() - Date.parse(saved.updated_at) < FRESH_MS) return reply({ amount: saved.value })

  try {
    const { id } = await getJson(`fundraising-pages/${COLLECTE}/layout`)
    const { donationsAmount } = await getJson(`donations/${id}?size=1&page=0`)
    if (typeof donationsAmount !== 'number' || !(donationsAmount >= 0)) throw new Error('Montant absent de la réponse')
    const amount = `${donationsAmount} €`
    const { error } = await supabase.rpc('set_alvarum_amount', { p_amount: amount })
    if (error) console.error('Montant non enregistré :', error.message)
    return reply({ amount })
  } catch (err) {
    // Alvarum en panne ou modifié : le site garde le dernier montant connu
    console.error('Montant non lu :', err)
    return saved ? reply({ amount: saved.value, stale: true }) : reply({ error: 'Montant indisponible' }, 502)
  }
})

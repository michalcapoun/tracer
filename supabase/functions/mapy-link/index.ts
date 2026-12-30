// Resolves a Mapy.com short link (/s/<code>) to the full map URL.
// The browser can't do this itself: Mapy.com sends no CORS headers, and short links can't be embedded.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

function parseMapyUrl(value: unknown): URL | null {
  try {
    const url = new URL(String(value).trim())
    return /^([a-z0-9-]+\.)*mapy\.(cz|com)$/.test(url.hostname) ? url : null
  } catch {
    return null
  }
}

const shortCode = (url: URL) => url.pathname.match(/^\/s\/([A-Za-z0-9]+)\/?$/)?.[1]

export async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const { link } = await req.json().catch(() => ({}))
  let url = parseMapyUrl(link)
  if (!url || !shortCode(url)) return json({ error: 'Not a Mapy.com short link' }, 400)

  // Only the code is taken from the input, so the function can't be used to fetch other addresses.
  for (let hop = 0; hop < 3; hop++) {
    const code = shortCode(url)
    if (!code) return json({ url: url.href })
    const response = await fetch(`https://mapy.com/s/${code}`, { redirect: 'manual' })
    await response.body?.cancel()
    const next = parseMapyUrl(response.headers.get('location'))
    if (!next) break
    url = next
  }
  return shortCode(url) ? json({ error: 'Short link could not be resolved' }, 502) : json({ url: url.href })
}

Deno.serve(handler)

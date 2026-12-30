import { supabase } from './supabase'

// Short links (/s/<code>) don't work in an iframe, so the edge function turns them into full ones.
async function resolveLink(link: string): Promise<URL> {
  const url = new URL(link)
  if (!url.pathname.startsWith('/s/')) return url
  const { data, error } = await supabase.functions.invoke<{ url: string }>('mapy-link', { body: { link } })
  if (error || !data) throw error ?? new Error('Empty response from mapy-link')
  return new URL(data.url)
}

// The host is fixed and frame=1 is what Mapy.com requires for embedding; the map then zooms to the whole route.
// The query is kept as text because it has a bare key (planovani-trasy) and repeated ones.
export async function getEmbedUrl(link: string): Promise<string> {
  const url = await resolveLink(link)
  const path = url.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '')
  return `https://mapy.com/cs${path}${url.search ? `${url.search}&` : '?'}frame=1`
}

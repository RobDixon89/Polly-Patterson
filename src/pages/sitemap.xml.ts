import type { APIRoute } from 'astro'
import { isExternalArticle, listPageStories, pagePath } from '../cms/utils/stories'

// Every published story's page, except articles that link to another site and pages set to noindex (SEO tab)
export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('Set SITE_URL (e.g. https://www.example.com) for the sitemap')
  const urls = (await listPageStories())
    .filter((story) => !isExternalArticle(story) && !String(story.content?.robots ?? '').startsWith('noindex'))
    .map((story) => `<url><loc>${new URL(pagePath(story), site)}</loc></url>`)
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  )
}

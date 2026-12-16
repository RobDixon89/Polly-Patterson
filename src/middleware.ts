import { isInEditor, storyblokPreviewMiddleware } from '@storyblok/astro'
import { defineMiddleware, sequence } from 'astro:middleware'
import { hasValidEditorToken } from './cms/utils/editor'
import { createTranslate } from './i18n'

// Per request: the content version (drafts only in the Visual Editor) and the strings
const context = defineMiddleware(async ({ locals, url, isPrerendered }, next) => {
  // The build writes `/about` to about.html and gives pages that URL; use the address Cloudflare Pages serves it at
  url.pathname = url.pathname.replace(/(\/index)?\.html$/, '')
  locals.inEditor = isInEditor(url) && (await hasValidEditorToken(url, import.meta.env.STORYBLOK_DELIVERY_API_TOKEN))
  locals.version = locals.inEditor ? 'draft' : 'published'
  locals.t = await createTranslate()
  const response = await next()
  // Pages rendered on request are the editor preview (or the dev server), a copy of the static site: never indexed
  if (!isPrerendered) response.headers.set('X-Robots-Tag', 'noindex')
  // Drafts are never cached
  if (locals.inEditor) response.headers.set('Cache-Control', 'no-store')
  return response
})

export const onRequest = sequence(storyblokPreviewMiddleware, context)

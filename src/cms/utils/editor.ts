// The Visual Editor signs the URLs it opens: `_storyblok_tk[token]` is the SHA-1 of `space_id:preview token:timestamp`.
// Checking it keeps drafts private on a public preview URL, where anyone could add the other editor parameters.

/** How long a signed editor URL stays valid, as Storyblok recommends. Reopening the story in the editor signs a new one. */
export const EDITOR_TOKEN_TTL_SECONDS = 60 * 60

/** Whether the URL carries a valid, unexpired Visual Editor signature for the space of `previewToken`. */
export const hasValidEditorToken = async (
  url: URL,
  previewToken: string | undefined,
  now = Date.now(),
): Promise<boolean> => {
  const params = url.searchParams
  const spaceId = params.get('_storyblok_tk[space_id]')
  const timestamp = params.get('_storyblok_tk[timestamp]')
  const token = params.get('_storyblok_tk[token]')
  if (
    !previewToken ||
    !spaceId ||
    !timestamp ||
    !token ||
    !(Number(timestamp) > now / 1000 - EDITOR_TOKEN_TTL_SECONDS)
  ) {
    return false
  }
  const digest = await crypto.subtle.digest(
    'SHA-1',
    new TextEncoder().encode(`${spaceId}:${previewToken}:${timestamp}`),
  )
  return token === Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

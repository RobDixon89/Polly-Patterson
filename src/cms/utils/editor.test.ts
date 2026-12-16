import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import { EDITOR_TOKEN_TTL_SECONDS, hasValidEditorToken } from './editor'

const PREVIEW_TOKEN = 'preview-token'
const NOW = 1_800_000_000_000
const editorUrl = (
  timestamp: number,
  token = createHash('sha1').update(`123:${PREVIEW_TOKEN}:${timestamp}`).digest('hex'),
) =>
  new URL(
    `https://preview.test/about?_storyblok=1&_storyblok_c=page&_storyblok_tk[space_id]=123&_storyblok_tk[timestamp]=${timestamp}&_storyblok_tk[token]=${token}`,
  )

test('hasValidEditorToken accepts a fresh signature made with the preview token', async () => {
  assert.equal(await hasValidEditorToken(editorUrl(NOW / 1000 - 60), PREVIEW_TOKEN, NOW), true)
})

test('hasValidEditorToken rejects forged, expired, missing and unconfigured signatures', async () => {
  assert.equal(await hasValidEditorToken(editorUrl(NOW / 1000, 'forged'), PREVIEW_TOKEN, NOW), false)
  assert.equal(
    await hasValidEditorToken(editorUrl(NOW / 1000 - EDITOR_TOKEN_TTL_SECONDS - 1), PREVIEW_TOKEN, NOW),
    false,
  )
  assert.equal(await hasValidEditorToken(new URL('https://preview.test/about?_storyblok=1'), PREVIEW_TOKEN, NOW), false)
  assert.equal(await hasValidEditorToken(editorUrl(NOW / 1000), undefined, NOW), false)
})

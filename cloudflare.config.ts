import { defineConfig } from 'cf/config'

// The Visual Editor's preview Worker (`EDITOR_PREVIEW=1 pnpm build`), which renders drafts on request. The site itself is the
// static build on Cloudflare Pages.
export default defineConfig({
  worker: { name: 'polly-patterson-preview', compatibilityDate: '2026-12-08' },
})

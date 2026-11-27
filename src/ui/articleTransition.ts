import type { TransitionBeforePreparationEvent } from 'astro:transitions/client'

// The article morph: going from an article card to its article, the card's image and title grow into the banner's,
// and shrink back into the card on the way back. A view transition name must be unique on a page (a card can share a
// page with its own article's banner), so names are set on just one card or banner, just before each navigation.
const PARTS = { 'article-image': 'img', 'article-title': ':is(h1, h2, h3)' }
const CARD = '[data-article-card]'
const BANNER = '[data-article-banner]'

let fromPath = ''

const name = (holder: Element | null | undefined) => {
  // No morph when the user asks for less motion: the page just changes
  const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches
  for (const [name, selector] of Object.entries(PARTS)) {
    // Only this morph's own names: paging names the cards' parts too
    for (const named of document.querySelectorAll<HTMLElement>(`:is(${CARD}, ${BANNER}) ${selector}`)) {
      if (named.style.viewTransitionName === name) named.style.viewTransitionName = ''
    }
    const part = holder?.querySelector<HTMLElement>(selector)
    if (part && motion) part.style.viewTransitionName = name
  }
}

// The page we're leaving: the clicked card, otherwise the banner (going back from an article)
document.addEventListener('astro:before-preparation', (event) => {
  const { from, sourceElement } = event as TransitionBeforePreparationEvent
  fromPath = from.pathname
  name(sourceElement?.closest(CARD) ?? document.querySelector(BANNER))
})

// The new page: its banner, otherwise the card for the article we came from
document.addEventListener('astro:after-swap', () => {
  const link = [...document.querySelectorAll<HTMLAnchorElement>(`${CARD} a`)].find((a) => a.pathname === fromPath)
  name(document.querySelector(BANNER) ?? link?.closest(CARD))
})

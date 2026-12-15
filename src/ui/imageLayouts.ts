// How a group of images is laid out and which sizes each one asks for, by how many there are. The crops make every
// arrangement fill its frame; the widths cover each tile at 2x density (the site is at most 1280px wide).

import { Device, from, until } from '../cms/utils/media'
import type { ImageSource } from './devices'

export type ImageTile = {
  /** The tile's crop, width / height */
  ratio: readonly [number, number]
  /** The tile's width on the page, for `sizes` */
  sizes: string
  minWidth: number
  maxWidth: number
  steps: number
  /** The tile spans the full width of its group */
  wide?: boolean
}

/** From this viewport width the content stops growing at 1280px (`--siteWidth` plus `--sitePadding` each side) */
const SITE_WIDE = '(min-width: 1360px)'

// Split Content: the images share a square frame beside the text (half the site width from tablet up, full width below)
const SPLIT_FULL = { sizes: `${SITE_WIDE} 640px, ${from(Device.Tablet)} 50vw, 100vw`, minWidth: 480, maxWidth: 1280, steps: 4 }
const SPLIT_HALF = { sizes: `${SITE_WIDE} 320px, ${from(Device.Tablet)} 25vw, 50vw`, minWidth: 320, maxWidth: 640, steps: 3 }

/** Home Hero's image: the same half-width square as a single Split Content image */
export const HOME_HERO_IMAGE: ImageTile = { ratio: [1, 1], ...SPLIT_FULL }
export const INNER_HERO_IMAGE: ImageTile = { ratio: [16, 9], ...SPLIT_FULL }

/**
 * Split Content's tiles: one image fills the square; two share it side by side (each 1:2); three are two squares above
 * one wide (2:1) image; four are a 2 × 2 grid of squares. Images past the fourth are left out.
 */
export const splitImageTiles = (count: number): ImageTile[] => {
  switch (Math.min(count, 4)) {
    case 1:
      return [{ ratio: [1, 1], ...SPLIT_FULL, wide: true }]
    case 2:
      return [0, 1].map(() => ({ ratio: [1, 2], ...SPLIT_HALF }))
    case 3:
      return [{ ratio: [1, 1], ...SPLIT_HALF }, { ratio: [1, 1], ...SPLIT_HALF }, { ratio: [2, 1], ...SPLIT_FULL, wide: true }]
    case 4:
      return [0, 1, 2, 3].map(() => ({ ratio: [1, 1], ...SPLIT_HALF }))
    default:
      return []
  }
}

/** An image row's shape, width / height: the same whatever the number of images, so the row's height never changes */
export const IMAGE_ROW_RATIO = [16, 9] as const

/**
 * An image row in rich text (at most 800px wide): always one 16:9 row, each image an equal share of its width at the
 * row's full height, so each image's crop is the row's ratio divided by the count (16:9, 8:9, 16:27). Images past the
 * third are left out.
 */
export const imageRowTiles = (count: number): ImageTile[] => {
  const n = Math.min(count, 3)
  const [width, height] = IMAGE_ROW_RATIO
  const tile: Record<number, ImageTile> = {
    1: { ratio: [width, height], sizes: '(min-width: 832px) 800px, 100vw', minWidth: 480, maxWidth: 1600, steps: 4 },
    2: { ratio: [width, height * 2], sizes: '(min-width: 832px) 400px, 50vw', minWidth: 320, maxWidth: 800, steps: 3 },
    3: { ratio: [width, height * 3], sizes: '(min-width: 832px) 267px, 33vw', minWidth: 240, maxWidth: 540, steps: 3 },
  }
  return n > 0 ? Array.from({ length: n }, () => tile[n]) : []
}

/**
 * An article card's image: its width on the page (`sizes`) and its crop per screen size (`sources`; the last is the
 * fallback). The card's parent lays the cards out, so the parent picks one of these, never the card.
 */
export type CardImage = { sizes: string; sources: readonly ImageSource[] }

// Cards are 5:4 until they sit in columns; in one column they're full width, up to 767px at 2x
const CARD_MOBILE: ImageSource = { ratio: [5, 4], minWidth: 400, maxWidth: 1536, steps: 4 }

/** The feature card: full width, 5:4 on mobile and 8:3 from tablet up (Latest Articles, the listing's first page) */
export const FEATURE_CARD_IMAGE: CardImage = {
  sizes: `${SITE_WIDE} 1280px, 100vw`,
  sources: [
    { ...CARD_MOBILE, media: until(Device.Tablet) },
    { ratio: [8, 3], minWidth: 768, maxWidth: 2560, steps: 5 },
  ],
}

/** Latest Articles' row: always 5:4, in three columns from tablet up */
export const ROW_CARD_IMAGE: CardImage = {
  sizes: `${SITE_WIDE} 410px, ${from(Device.Tablet)} 33vw, 100vw`,
  sources: [CARD_MOBILE],
}

/**
 * The article listing's grid: one column, then two (both 5:4), then three from large tablets up, where the bento rows
 * make cards between 5:4 and about 7:10. Cropped to 4:5 there, near the tallest, so tall cards stay sharp and short
 * ones lose a little top and bottom.
 */
export const LISTING_CARD_IMAGE: CardImage = {
  sizes: `${SITE_WIDE} 410px, ${from(Device.TabletLarge)} 33vw, ${from(Device.Tablet)} 50vw, 100vw`,
  sources: [
    { ...CARD_MOBILE, media: until(Device.TabletLarge) },
    { ratio: [4, 5], minWidth: 400, maxWidth: 820, steps: 3 },
  ],
}

import { defineComponentSchema } from '../../schema/define'
import { boolean, datetime, freeArea, FULL_SCREEN_IMAGE, link, option, seoFields, sizedImage, text, textarea, tab } from '../../schema/fields'
// An article. Its fields fill the listing card and the article's fixed inner hero; an article with an external URL
// links there from its card and shows no sections.
export default defineComponentSchema({
  name: 'article',
  display_name: 'Article',
  group: 'Content types',
  is_root: true,
  is_nestable: false,
  preview_field: 'title',
  schema: {
    title: text({ display_name: 'Title', required: true }),
    description: textarea({ display_name: 'Description', description: 'Shown on the card and under the title.', tooltip: true, required: true }),
    // The banner background and the card (5:4, 8:3 and 4:5 crops), so the larger full-screen size
    image: sizedImage(FULL_SCREEN_IMAGE, {
      display_name: 'Image',
      description: 'The banner background and the card image, cropped around the focal point.',
      required: true,
    }),
    published_date: datetime({ display_name: 'Published Date', required: true, disable_time: true }),
    // Editors add types in the Article Types datasource; the value is shown, capitalised, on the card and banner
    type: option([], {
      display_name: 'Type',
      source: 'internal',
      datasource_slug: 'article-types',
      default_value: 'article',
      use_uuid: false,
      description: 'Shown on the card and the banner. Add types in the Article Types datasource.',
      tooltip: true,
    }),
    exclude_from_latest: boolean({
      display_name: 'Exclude from Latest Articles',
      description: 'Hide this article from Latest Articles sections. It still shows in the article listing.',
      tooltip: true,
    }),
    external_url: link({
      display_name: 'External URL',
      description: 'Optional. When set, the card links to this address and the article shows no sections.',
      tooltip: true,
      allow_target_blank: false,
    }),
    content_tab: tab('Content', ['body']),
    body: freeArea({ description: 'Sections shown below the banner. Not shown when the article has an External URL.' }),
    ...seoFields(),
  },
})

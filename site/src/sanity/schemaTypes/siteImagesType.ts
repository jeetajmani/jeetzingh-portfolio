import { defineField, defineType } from 'sanity'

// One fixed document (id "siteImages") holding the photos used around the site, so they can be replaced from /admin.
const photo = (name: string, title: string, description: string) =>
  defineField({
    name,
    title,
    description,
    type: 'image',
    options: { hotspot: true },
    fields: [
      defineField({
        name: 'alt',
        title: 'Description (alt text)',
        description: 'What’s in the photo, for screen readers and search engines.',
        type: 'string',
        validation: (rule) => rule.required().warning('Add a short description of the photo.'),
      }),
    ],
  })

export const siteImagesType = defineType({
  name: 'siteImages',
  title: 'Site images',
  type: 'document',
  fields: [
    photo(
      'heroImage',
      'Homepage portrait',
      'Next to MIXING / RECORDING / PRODUCTION. Shown as a 4:5 portrait: use “Edit” to set the hotspot on your face so the crop keeps it in frame.'
    ),
    photo('aboutImage', 'About page photo', 'Beside your bio. Also shown as a 4:5 portrait; set the hotspot the same way.'),
    photo(
      'introImage',
      'Homepage intro photo',
      'Beside “I’m Jeet” on the homepage, 4:5 portrait. Leave empty to use the About page photo.'
    ),
  ],
  preview: { prepare: () => ({ title: 'Site images' }) },
})

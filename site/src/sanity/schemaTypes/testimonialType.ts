import { defineField, defineType } from 'sanity'

// What artists and collaborators say about working with Jeet. Shown on the homepage only; hidden when there are none.
export const testimonialType = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({
      name: 'quote',
      title: 'What they said',
      description: 'Their words, as they said them. Keep it to two or three sentences.',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.required().max(400),
    }),
    defineField({
      name: 'name',
      title: 'Name',
      description: 'Artist or collaborator name, e.g. “Olivia Hahn”.',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'detail',
      title: 'Context',
      description: 'Optional, e.g. “Artist · HEADRU$H” or “Producer”.',
      type: 'string',
    }),
    defineField({
      name: 'link',
      title: 'Link',
      description: 'Optional: their Instagram or website.',
      type: 'url',
    }),
    defineField({
      name: 'order',
      title: 'Order on the homepage',
      description: 'Lower numbers show first.',
      type: 'number',
    }),
  ],
  orderings: [{ title: 'Homepage order', name: 'pageOrder', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'quote' } },
})

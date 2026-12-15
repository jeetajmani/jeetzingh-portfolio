import { defineField, defineType } from 'sanity'

// What Jeet did on a song. Shown as tags on the Work page and used for its filters.
export const ROLES = [
  'Production',
  'Recording',
  'Mixing',
  'Mastering',
  'Vocal tuning',
  'Vocal editing',
  'Artwork',
] as const

export const trackType = defineType({
  name: 'track',
  title: 'Track',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'artist',
      title: 'Artist',
      description: 'As it should appear, e.g. “Palli P & Armono”.',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'audio',
      title: 'Audio',
      description: 'Upload an MP3 or AAC (256 kbps or higher), not the WAV master.',
      type: 'file',
      options: { accept: 'audio/*' },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'cover',
      title: 'Cover art',
      type: 'image',
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'roles',
      title: 'My contributions',
      type: 'array',
      of: [{ type: 'string' }],
      options: { list: ROLES.map((role) => ({ title: role, value: role })), layout: 'grid' },
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'genre',
      title: 'Genre',
      type: 'string',
    }),
    defineField({
      name: 'releaseDate',
      title: 'Release date',
      type: 'date',
    }),
    defineField({
      name: 'description',
      title: 'About the song',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'spotifyUrl',
      title: 'Spotify link',
      type: 'url',
    }),
    defineField({
      name: 'appleMusicUrl',
      title: 'Apple Music link',
      type: 'url',
    }),
    defineField({
      name: 'order',
      title: 'Order on the Work page',
      description: 'Lower numbers play first. Leave empty to sort by release date.',
      type: 'number',
    }),
  ],
  orderings: [
    { title: 'Work page order', name: 'pageOrder', by: [{ field: 'order', direction: 'asc' }, { field: 'releaseDate', direction: 'desc' }] },
    { title: 'Newest first', name: 'releaseDesc', by: [{ field: 'releaseDate', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'title', subtitle: 'artist', media: 'cover' },
  },
})

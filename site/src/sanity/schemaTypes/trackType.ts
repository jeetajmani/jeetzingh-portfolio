import { defineField, defineType } from 'sanity'
import { WaveformInput } from '../components/WaveformInput'
import { TrackAssistant } from '../components/TrackAssistant'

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
  // "Fill in from Apple Music, Spotify & YouTube" panel above the fields.
  components: { input: TrackAssistant },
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
      name: 'clipStart',
      title: 'Clip start',
      description: 'Where the preview starts, as minutes:seconds, e.g. 1:05. Pick the hook.',
      type: 'string',
      initialValue: '0:00',
      validation: (rule) =>
        rule.required().regex(/^\d{1,3}:[0-5]\d$/, { name: 'm:ss', invert: false }).error('Use minutes:seconds, e.g. 1:05'),
    }),
    defineField({
      name: 'clipLength',
      title: 'Clip length (seconds)',
      type: 'number',
      initialValue: 30,
      validation: (rule) => rule.required().min(10).max(90),
    }),
    defineField({
      name: 'waveform',
      title: 'Waveform',
      description: 'Created automatically from the audio. Use the preview to check the clip.',
      type: 'object',
      components: { input: WaveformInput },
      fields: [
        defineField({ name: 'peaks', type: 'array', of: [{ type: 'number' }] }),
        defineField({ name: 'duration', type: 'number' }),
        defineField({ name: 'dataStart', type: 'number' }),
        defineField({ name: 'source', type: 'string' }),
        defineField({ name: 'method', type: 'string' }),
      ],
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
      name: 'youtubeUrl',
      title: 'YouTube link',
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

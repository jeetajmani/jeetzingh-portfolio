// What Jeet does, used by the homepage ("What I do") and the full /whatido page.
// Worded creative-first: about the records and the artist, not about buying a service.

export const services = [
  {
    slug: 'mixing',
    name: 'Mixing',
    short: 'Balancing every element of a song, with an emphasis on the vocals.',
    text: 'Send me your stems and I’ll shape them into a record that holds up next to anything else on the playlist, without losing the choices that make it yours.',
    includes: ['Vocal-forward mixing', 'Mastering available', 'Changes until it sounds complete', 'Files shared on Dropbox'],
  },
  {
    slug: 'recording',
    name: 'Recording',
    short: 'In-studio recording sessions and comping with professional audio equipment.',
    text: 'Focused vocal sessions in Pro Tools where the performance comes first. You’ll leave with takes that already sound like a song.',
    includes: ['Vocal tracking & comping', 'Vocal editing & tuning with Melodyne', 'Professional effects', 'In-person sessions'],
  },
  {
    slug: 'production',
    name: 'Production',
    short: 'My favourite. Building a song from scratch (instruments, melodies, drums, composition).',
    text: 'It starts with a conversation about the song: what it’s about, and how it should feel. Then I build an instrumental around that.',
    includes: ['Original beats & arrangements', 'Co-production with artists', 'Built in FL Studio', 'Produce, record and mix in one place'],
  },
] as const

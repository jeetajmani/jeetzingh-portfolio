// What Jeet does, used by the homepage ("What I do") and the full /whatido page.
// Worded creative-first: about the records and the artist, not about buying a service.

export const services = [
  {
    slug: 'mixing',
    name: 'Mixing',
    short: 'Balancing every element of a song, with an emphasis on the vocals.',
    text: 'Send me your stems and I’ll shape them into a record that fits in perfectly with an industry-standard mix, while staying true to your sonic choices.',
    includes: ['Vocal-forward mixing', 'Vocal tuning & editing in Melodyne', 'Mastering available', 'Changes until it sounds complete', 'Files shared on Dropbox'],
  },
  {
    slug: 'recording',
    name: 'Recording',
    short: 'In-studio recording sessions and comping with professional audio equipment.',
    text: 'Focused vocal sessions in Pro Tools where the performance comes first. Leave with your first take sounding like an actual song.',
    includes: ['Vocal tracking & comping', 'Vocal editing & tuning', 'Professional effects', 'In-person sessions'],
  },
  {
    slug: 'production',
    name: 'Production',
    short: 'My favourite. Building a song from scratch (instruments, melodies, drums, composition).',
    text: 'I start every production by talking with you: your influences, and a bunch of songs we listen to together. Then I craft an instrumental that fits the vibe you’re going for.',
    includes: ['Original beats & arrangements', 'Co-production with artists', 'Built in FL Studio', 'Produce, record and mix in one place'],
  },
] as const

// What Jeet does, used by the homepage ("What I do") and the full /whatido page.
// Worded creative-first: about the records and the artist, not about buying a service.

export const services = [
  {
    slug: 'mixing',
    name: 'Mixing',
    short: 'Clarity, depth and character, with the vocal right where it belongs.',
    text: 'Send me your stems and I’ll shape them into a record that hits: balanced, punchy and true to the feeling you were going for.',
    includes: ['Vocal-forward mixing', 'Vocal tuning & editing in Melodyne', 'Mastering available', 'Fully remote, from anywhere'],
  },
  {
    slug: 'recording',
    name: 'Recording',
    short: 'Capturing the take that makes the song.',
    text: 'Focused vocal sessions in Pro Tools where the performance comes first. Clean takes, comped and edited so your voice comes through.',
    includes: ['Vocal tracking & comping', 'Vocal editing & tuning', 'Organized, labelled session files', 'In-person sessions'],
  },
  {
    slug: 'production',
    name: 'Production',
    short: 'From the first idea to the finished record.',
    text: 'Beats, arrangements and co-production built around your sound, across Pop, R&B, Hip-Hop, Afrobeats and Latin.',
    includes: ['Original beats & arrangements', 'Co-production with artists', 'Built in FL Studio', 'Produce, record and mix in one place'],
  },
] as const

export const steps = [
  { title: 'Reach out', text: 'Send a rough, a reference or just an idea.' },
  { title: 'Talk it through', text: 'We talk about the song and where you want it to go. I’ll send a plan and a quote.' },
  { title: 'Make the record', text: 'I produce, record or mix, and we shape it together until it feels right.' },
  { title: 'Release it', text: 'You get final files, ready for distribution.' },
] as const

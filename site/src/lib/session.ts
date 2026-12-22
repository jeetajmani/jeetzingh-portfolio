// The little studio session on the homepage: what it plays, and the Web Audio code that plays it.
// Everything is synthesised in the browser (no samples to download); it's a demo loop, not one of Jeet's records.

export const BPM = 92
export const STEPS = 32 // two bars of 16ths
const STEP_SECONDS = 60 / BPM / 4

export const STAGES = ['idea', 'production', 'recording', 'mixing'] as const
export type Stage = (typeof STAGES)[number]

export const CHANNELS = ['keys', 'bass', 'drums', 'vocal'] as const
export type Channel = (typeof CHANNELS)[number]
export type Levels = Record<Channel, number>

/** Fader positions, 0–1. Rough until the mix: drums too hot, vocal buried. */
export const ROUGH: Levels = { keys: 0.72, bass: 0.35, drums: 0.92, vocal: 0.3 }
export const MIXED: Levels = { keys: 0.5, bass: 0.62, drums: 0.66, vocal: 0.8 }

/**
 * The melody. `step`/`len` are its place on the grid; `at` is when it's first hummed (in steps, off the beat), and
 * `x`/`y`/`r` where it floats (percent, percent, degrees) before anything is lined up.
 */
export const NOTES = [
  { step: 0, len: 3, midi: 69, at: 0.6, x: 6, y: 62, r: -14 },
  { step: 3, len: 3, midi: 72, at: 4.4, x: 27, y: 14, r: 9 },
  { step: 6, len: 2, midi: 76, at: 6.9, x: 15, y: 32, r: 21 },
  { step: 8, len: 4, midi: 74, at: 10.7, x: 43, y: 74, r: -8 },
  { step: 12, len: 4, midi: 72, at: 13.2, x: 36, y: 44, r: 16 },
  { step: 16, len: 3, midi: 67, at: 18.5, x: 58, y: 20, r: -19 },
  { step: 19, len: 3, midi: 71, at: 21.1, x: 52, y: 55, r: 6 },
  { step: 22, len: 2, midi: 74, at: 23.7, x: 79, y: 36, r: -11 },
  { step: 24, len: 4, midi: 72, at: 26.2, x: 70, y: 80, r: 13 },
  { step: 28, len: 4, midi: 69, at: 29.8, x: 86, y: 63, r: -6 },
] as const

/** Lowest pitch and number of rows on the piano roll. */
export const ROLL = { low: 66, rows: 12 }

// Am, F, C, G: half a bar each.
const CHORDS = [
  { bass: 45, notes: [57, 60, 64] },
  { bass: 41, notes: [57, 60, 65] },
  { bass: 48, notes: [55, 60, 64] },
  { bass: 43, notes: [55, 59, 62] },
]

const VOCAL = [
  { step: 4, len: 4, midi: 64 },
  { step: 10, len: 5, midi: 69 },
  { step: 18, len: 5, midi: 67 },
  { step: 25, len: 6, midi: 64 },
]

export const DRUMS = ['Kick', 'Snare', 'Hat'] as const
export type Pattern = boolean[][]
const hits = (s: string) => [...s].map((c) => c === 'x')
export const defaultPattern = (): Pattern => [hits('x-----x---x-----'), hits('----x-------x---'), hits('x-x-x-x-x-x-x-xx')]

const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

export type SessionState = { stage: Stage; pattern: Pattern; levels: Levels }

/** Plays the loop. `read` is asked for the latest state at every step, so edits are heard straight away. */
export function createSession(read: () => SessionState, onLoop: () => void) {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  const glue = ctx.createDynamicsCompressor()
  glue.threshold.value = -16
  glue.ratio.value = 3
  master.gain.value = 0
  master.connect(glue).connect(ctx.destination)

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const noiseData = noise.getChannelData(0)
  for (let i = 0; i < noiseData.length; i++) noiseData[i] = Math.random() * 2 - 1

  // Room reverb, opened only for the mix.
  const tail = ctx.createBuffer(2, Math.round(ctx.sampleRate * 1.8), ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const data = tail.getChannelData(c)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3
  }
  const reverb = ctx.createConvolver()
  reverb.buffer = tail
  const send = ctx.createGain()
  send.gain.value = 0
  send.connect(reverb).connect(master)

  const buses = Object.fromEntries(
    CHANNELS.map((name) => {
      const bus = ctx.createGain()
      bus.connect(master)
      if (name === 'keys' || name === 'vocal') bus.connect(send)
      return [name, bus]
    })
  ) as Record<Channel, GainNode>

  const envelope = (at: number, peak: number, attack: number, length: number, out: AudioNode) => {
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(peak, at + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(attack + 0.02, length))
    g.connect(out)
    return g
  }
  const tone = (type: OscillatorType, midi: number, at: number, length: number, out: AudioNode) => {
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.value = freq(midi)
    osc.connect(out)
    osc.start(at)
    osc.stop(at + length + 0.05)
    return osc
  }
  const hiss = (at: number, length: number, type: BiquadFilterType, cutoff: number, peak: number) => {
    const src = ctx.createBufferSource()
    src.buffer = noise
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = cutoff
    src.connect(filter).connect(envelope(at, peak, 0.002, length, buses.drums))
    src.start(at, Math.random() * 0.5, length + 0.05)
  }

  const key = (midi: number, at: number, length: number, peak = 0.32) => {
    const out = envelope(at, peak, 0.01, length + 0.25, buses.keys)
    tone('triangle', midi, at, length + 0.25, out)
    tone('sine', midi + 12, at, length + 0.25, envelope(at, peak * 0.25, 0.005, 0.2, buses.keys))
  }
  const drum = (row: number, at: number) => {
    if (row === 0) {
      const osc = tone('sine', 36, at, 0.3, envelope(at, 0.9, 0.003, 0.3, buses.drums))
      osc.frequency.setValueAtTime(150, at)
      osc.frequency.exponentialRampToValueAtTime(46, at + 0.12)
    } else if (row === 1) {
      hiss(at, 0.18, 'bandpass', 1900, 0.6)
      tone('triangle', 55, at, 0.1, envelope(at, 0.3, 0.002, 0.1, buses.drums))
    } else hiss(at, 0.05, 'highpass', 8000, 0.22)
  }
  // An "ooh": a buzzy source through two vowel-shaped filters, with a little vibrato.
  const sing = (midi: number, at: number, length: number) => {
    const out = envelope(at, 0.9, 0.09, length, buses.vocal)
    for (const [cutoff, q] of [[420, 5], [1050, 8]]) {
      const formant = ctx.createBiquadFilter()
      formant.type = 'bandpass'
      formant.frequency.value = cutoff
      formant.Q.value = q
      formant.connect(out)
      const osc = tone('sawtooth', midi, at, length, formant)
      const vibrato = ctx.createOscillator()
      const depth = ctx.createGain()
      vibrato.frequency.value = 5.2
      depth.gain.value = freq(midi) * 0.008
      vibrato.connect(depth).connect(osc.frequency)
      vibrato.start(at + 0.15)
      vibrato.stop(at + length + 0.05)
    }
  }

  const playStep = (step: number, at: number) => {
    const { stage, pattern } = read()
    if (stage === 'idea') {
      for (const n of NOTES) if (Math.floor(n.at) === step) key(n.midi, at + (n.at % 1) * STEP_SECONDS, n.len * STEP_SECONDS)
      return
    }
    for (const n of NOTES) if (n.step === step) key(n.midi, at, n.len * STEP_SECONDS)
    const chord = CHORDS[Math.floor(step / 8)]
    if (step % 8 === 0) for (const midi of chord.notes) key(midi, at, 7 * STEP_SECONDS, 0.11)
    if (step % 8 === 0 || step % 8 === 6) {
      const length = (step % 8 ? 2 : 5) * STEP_SECONDS
      tone('triangle', chord.bass, at, length, envelope(at, 0.75, 0.01, length, buses.bass))
    }
    pattern.forEach((row, i) => row[step % 16] && drum(i, at))
    if (stage === 'recording' || stage === 'mixing')
      for (const v of VOCAL) if (v.step === step) sing(v.midi, at, v.len * STEP_SECONDS)
  }

  const applyMix = () => {
    const { stage, levels } = read()
    for (const name of CHANNELS) buses[name].gain.setTargetAtTime(levels[name] ** 1.6, ctx.currentTime, 0.04)
    send.gain.setTargetAtTime(stage === 'mixing' ? 0.28 : 0, ctx.currentTime, 0.1)
  }

  let timer: ReturnType<typeof setInterval> | undefined
  let origin = 0
  let next = 0
  // Schedule slightly ahead on the audio clock: timers alone are too loose to keep a groove.
  const pump = () => {
    // Background tabs slow timers right down: skip what was missed rather than playing it all at once.
    const now = Math.floor((ctx.currentTime - origin) / STEP_SECONDS)
    if (next < now) next = now + 1
    while (origin + next * STEP_SECONDS < ctx.currentTime + 0.12) {
      if (next > 0 && next % STEPS === 0) onLoop()
      playStep(next % STEPS, origin + next * STEP_SECONDS)
      next++
    }
    applyMix()
  }

  return {
    async start() {
      await ctx.resume()
      clearInterval(timer)
      origin = ctx.currentTime + 0.08
      next = 0
      master.gain.cancelScheduledValues(ctx.currentTime)
      master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.01)
      pump()
      timer = setInterval(pump, 25)
    },
    stop() {
      clearInterval(timer)
      master.gain.cancelScheduledValues(ctx.currentTime)
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
    },
    /** Where the playhead is, in steps. */
    position: () => Math.max(0, (ctx.currentTime - origin) / STEP_SECONDS) % STEPS,
    close: () => {
      clearInterval(timer)
      void ctx.close()
    },
  }
}

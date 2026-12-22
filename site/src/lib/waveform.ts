// Waveform helpers shared by the admin (which measures each song once) and the Work page player (which draws it).
// Same idea as ONE Player: 0–255 heights for the whole song, scaled to its loudest moment.

/** Columns stored per song. The player slices out the clip, so this needs headroom for a 30s window of a long song. */
export const WAVEFORM_BUCKETS = 1500

/** How the stored waveform was measured. Bump when the method changes so /admin re-measures older tracks. */
export const WAVEFORM_METHOD = 'loudness-v1'

/**
 * Average loudness (RMS) of each of `buckets` equal slices of the song, scaled so the loudest slice is 255.
 * Loudness rather than peaks: a heavily limited master hits full scale constantly, so its peaks draw as a solid
 * wall, while its loudness still rises and falls with the beat and the sections.
 */
export function computePeaks(buffer: AudioBuffer, buckets = WAVEFORM_BUCKETS): number[] {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i))
  const total = buffer.length
  const raw = new Float32Array(buckets)
  for (let b = 0; b < buckets; b++) {
    const start = Math.floor((b * total) / buckets)
    const end = Math.max(start + 1, Math.floor(((b + 1) * total) / buckets))
    let sum = 0
    let count = 0
    for (const data of channels) {
      for (let i = start; i < end && i < total; i++) {
        sum += data[i] * data[i]
        count++
      }
    }
    raw[b] = count ? Math.sqrt(sum / count) : 0
  }
  let loudest = 0
  for (const v of raw) if (v > loudest) loudest = v
  const scale = loudest > 0 ? 255 / loudest : 0
  return Array.from(raw, (v) => Math.round(v * scale))
}

/** The part of the song's peaks that covers [start, end] seconds. */
export function slicePeaks(peaks: number[], duration: number, start: number, end: number): number[] {
  if (!peaks.length || !duration) return []
  const n = peaks.length
  const from = Math.max(0, Math.floor((start / duration) * n))
  const to = Math.min(n, Math.max(from + 1, Math.ceil((end / duration) * n)))
  return peaks.slice(from, to)
}

/**
 * Loud masters sit near full scale almost everywhere, so their raw peaks draw as a solid wall.
 * Stretch the clip's own range (quietest 5% → short bars, loudest → full height) so its rhythm and
 * dynamics show. Visual only; the audio is untouched.
 */
export function stretchPeaks(peaks: number[]): number[] {
  if (peaks.length < 2) return peaks
  const sorted = [...peaks].sort((a, b) => a - b)
  const lo = sorted[Math.floor(sorted.length * 0.05)]
  const hi = sorted[sorted.length - 1]
  if (hi - lo < 8) return peaks
  return peaks.map((v) => Math.round(40 + 215 * Math.pow(Math.min(1, Math.max(0, (v - lo) / (hi - lo))), 1.6)))
}

/**
 * Bars drawn into an offscreen canvas and returned as an image for use as a CSS mask; only alpha matters.
 * Each bar is the loudest of the peaks it covers, so short hits stay visible when squeezed.
 * With no peaks, a baseline, so the box still reads as a waveform-to-be.
 */
export function drawWaveMask(peaks: number[], width: number, height: number, bar = 3, gap = 2): string {
  const dpr = window.devicePixelRatio || 1
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(width * dpr))
  c.height = Math.max(1, Math.round(height * dpr))
  const ctx = c.getContext('2d')
  if (!ctx) return ''
  ctx.fillStyle = '#000'
  const mid = c.height / 2
  const hair = Math.max(1, Math.round(dpr))

  if (!peaks.length) {
    ctx.fillRect(0, Math.round(mid - hair / 2), c.width, hair)
    return c.toDataURL()
  }

  const barPx = Math.max(1, Math.round(bar * dpr))
  const step = barPx + Math.round(gap * dpr)
  const count = Math.max(1, Math.floor((c.width + step - barPx) / step))
  const n = peaks.length
  for (let i = 0; i < count; i++) {
    const s = Math.floor((i * n) / count)
    const e = Math.max(s + 1, Math.floor(((i + 1) * n) / count))
    let m = 0
    for (let j = s; j < e && j < n; j++) if (peaks[j] > m) m = peaks[j]
    const half = Math.max(hair / 2, (m / 255) * mid)
    ctx.fillRect(i * step, Math.round(mid - half), barPx, Math.max(hair, Math.round(half * 2)))
  }
  return c.toDataURL()
}

/**
 * Up to `count` suggested clip starts, in whole seconds and in song order: the moments a new, loud section kicks in
 * (a drop, the hook after a breakdown), ranked by how strong the next `length` seconds are. Picking the best part is
 * taste, so /admin offers these as one-click options to preview rather than choosing for Jeet.
 */
export function suggestClipStarts(peaks: number[], duration: number, length: number, count = 3): number[] {
  const n = peaks.length
  if (n < 2 || !duration) return []
  const perSec = n / duration
  const secs = Math.floor(duration)
  // Loudness per second.
  const loud = Array.from({ length: secs }, (_, t) => {
    const a = Math.floor(t * perSec)
    const b = Math.max(a + 1, Math.floor((t + 1) * perSec))
    let sum = 0
    for (let i = a; i < b && i < n; i++) sum += peaks[i]
    return sum / (b - a)
  })
  const avg = (from: number, to: number) => {
    const a = Math.max(0, from)
    const b = Math.min(secs, Math.max(a + 1, to))
    let sum = 0
    for (let t = a; t < b; t++) sum += loud[t]
    return sum / (b - a)
  }
  const latest = Math.max(0, secs - length)
  const max = Math.max(...loud)

  // How much louder the next 4 seconds are than the previous 4.
  const rise = loud.map((_, t) => avg(t, t + 4) - avg(t - 4, t))
  const onsets: { t: number; score: number }[] = []
  for (let t = 0; t <= latest; t++) {
    const isPeak = rise[t] >= (rise[t - 1] ?? -Infinity) && rise[t] > (rise[t + 1] ?? -Infinity)
    if (t === 0 || (isPeak && rise[t] > max * 0.08)) {
      onsets.push({ t, score: avg(t, t + length) + rise[t] * 0.5 })
    }
  }

  const picked: number[] = []
  for (const o of onsets.sort((a, b) => b.score - a.score)) {
    if (picked.every((p) => Math.abs(p - o.t) >= 15)) picked.push(o.t)
    if (picked.length === count) break
  }
  return picked.sort((a, b) => a - b)
}

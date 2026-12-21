// Preview clips: each track plays only a window of the song, set in /admin as "m:ss" plus a length in seconds.

export const DEFAULT_CLIP_LENGTH = 30

/** "1:05" → 65. Plain seconds ("65") are accepted too. Anything unreadable → 0. */
export function parseClipTime(value: string | null | undefined): number {
  if (!value) return 0
  const trimmed = value.trim()
  const match = /^(\d{1,3}):([0-5]\d)$/.exec(trimmed)
  if (match) return Number(match[1]) * 60 + Number(match[2])
  const secs = Number(trimmed)
  return Number.isFinite(secs) && secs >= 0 ? secs : 0
}

/** 65 → "1:05". */
export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

/** The clip's window in the file, kept inside the song when its length is known. */
export function clipWindow(start: string | null | undefined, length: number | null | undefined, duration?: number | null) {
  let from = parseClipTime(start)
  const len = length && length > 0 ? length : DEFAULT_CLIP_LENGTH
  if (duration && duration > 0) {
    from = Math.min(from, Math.max(0, duration - len))
    return { start: from, end: Math.min(duration, from + len) }
  }
  return { start: from, end: from + len }
}

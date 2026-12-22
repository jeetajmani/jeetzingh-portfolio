'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { set, unset, useClient, useDocumentOperation, useFormValue, type ObjectInputProps } from 'sanity'
import { Button, Card, Flex, Stack, Text } from '@sanity/ui'
import { clipWindow, formatTime } from '@/lib/clip'
import { computePeaks, suggestClipStarts, WAVEFORM_METHOD } from '@/lib/waveform'

type WaveformValue = { peaks?: number[]; duration?: number; dataStart?: number; source?: string; method?: string }

/**
 * Where the audio frames begin: after an ID3v2 tag (title, artwork...) if the MP3 has one. The player uses it to
 * turn clip times into byte offsets, and a large embedded cover would otherwise shift the clip by seconds.
 */
function id3Length(bytes: Uint8Array): number {
  if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) return 0 // "ID3"
  const size = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f)
  const footer = bytes[5] & 0x10 ? 10 : 0
  return 10 + size + footer
}

/** "file-<id>-<ext>" → the file's CDN URL. */
function fileUrl(ref: string, projectId: string, dataset: string) {
  const [, id, ext] = ref.split('-')
  return `https://cdn.sanity.io/files/${projectId}/${dataset}/${id}.${ext}`
}

/**
 * Measures the uploaded song once (in the editor's browser) and stores its waveform on the track,
 * so visitors get the picture instantly instead of downloading the song to draw it.
 * Re-measures by itself whenever a different audio file is uploaded. Also previews the clip window.
 */
export function WaveformInput(props: ObjectInputProps) {
  const { onChange } = props
  const value = props.value as WaveformValue | undefined
  const audioRef = useFormValue(['audio', 'asset', '_ref']) as string | undefined
  const clipStart = useFormValue(['clipStart']) as string | undefined
  const clipLength = useFormValue(['clipLength']) as number | undefined
  const docId = ((useFormValue(['_id']) as string | undefined) ?? '').replace(/^drafts\./, '')
  // Clip start is a sibling field, so it's set through the document rather than this input's onChange.
  const { patch } = useDocumentOperation(docId, 'track')
  const client = useClient({ apiVersion: '2026-12-01' })
  const { projectId = '', dataset = '' } = client.config()

  const [status, setStatus] = useState<'idle' | 'working' | 'error'>('idle')
  const [error, setError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const audioElRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  // The audio file last sent off for measuring, so a slow save can't start a second run for the same file.
  const requestedRef = useRef<string | null>(null)

  const url = audioRef ? fileUrl(audioRef, projectId, dataset) : null
  const { start, end } = clipWindow(clipStart, clipLength, value?.duration)
  const suggestions = useMemo(
    () => (value?.peaks?.length && value.duration ? suggestClipStarts(value.peaks, value.duration, clipLength ?? 30) : []),
    [value?.peaks, value?.duration, clipLength]
  )

  const generate = useCallback(async () => {
    if (!audioRef || !url) return
    requestedRef.current = audioRef
    setStatus('working')
    setError('')
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Couldn’t download the audio (${res.status})`)
      const data = await res.arrayBuffer()
      // Read before decoding: decodeAudioData takes over the buffer.
      const dataStart = id3Length(new Uint8Array(data, 0, Math.min(10, data.byteLength)))
      const ctx = new AudioContext()
      const buffer = await ctx.decodeAudioData(data)
      await ctx.close()
      onChange(
        set({
          peaks: computePeaks(buffer),
          duration: Math.round(buffer.duration * 100) / 100,
          dataStart,
          source: audioRef,
          method: WAVEFORM_METHOD,
        })
      )
      setStatus('idle')
    } catch (e) {
      setStatus('error')
      setError(e instanceof Error ? e.message : 'Couldn’t read the audio file')
    }
  }, [audioRef, url, onChange])

  // New or replaced audio → measure it. Audio removed → clear the old waveform.
  useEffect(() => {
    if (!audioRef) {
      if (value?.peaks) onChange(unset())
      return
    }
    // Also re-measure tracks measured with an older method (e.g. peaks before loudness).
    const stale = value?.source !== audioRef || value?.method !== WAVEFORM_METHOD
    if (stale && status === 'idle' && requestedRef.current !== audioRef) void generate()
  }, [audioRef, value?.source, value?.method, value?.peaks, status, generate, onChange])

  // Whole song in grey, the clip window in the accent blue.
  useEffect(() => {
    const c = canvasRef.current
    const peaks = value?.peaks
    if (!c || !peaks?.length || !value?.duration) return
    const dpr = window.devicePixelRatio || 1
    const w = c.clientWidth
    const h = c.clientHeight
    c.width = w * dpr
    c.height = h * dpr
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.scale(dpr, dpr)
    ctx.clearRect(0, 0, w, h)
    const bars = Math.floor(w / 3)
    for (let i = 0; i < bars; i++) {
      const s = Math.floor((i * peaks.length) / bars)
      const e = Math.max(s + 1, Math.floor(((i + 1) * peaks.length) / bars))
      let m = 0
      for (let j = s; j < e; j++) if (peaks[j] > m) m = peaks[j]
      const t = (i / bars) * value.duration
      ctx.fillStyle = t >= start && t < end ? '#50B0E7' : 'rgba(128,128,128,0.55)'
      const bh = Math.max(1, (m / 255) * h)
      ctx.fillRect(i * 3, (h - bh) / 2, 2, bh)
    }
  }, [value?.peaks, value?.duration, start, end])

  // Clip preview: play from the clip start and stop at its end.
  const togglePreview = () => {
    const el = audioElRef.current
    if (!el || !url) return
    if (playing) {
      el.pause()
      return
    }
    el.currentTime = start
    void el.play()
  }
  // Use a suggested start: set it as the clip start and play from there.
  const applySuggestion = (seconds: number) => {
    patch.execute([{ set: { clipStart: formatTime(seconds) } }])
    const el = audioElRef.current
    if (!el) return
    el.currentTime = seconds
    void el.play()
  }
  const onTime = () => {
    const el = audioElRef.current
    if (el && el.currentTime >= end) el.pause()
  }

  if (!audioRef) {
    return (
      <Card padding={3} radius={2} tone="transparent" border>
        <Text size={1} muted>Upload the audio above and the waveform is created automatically.</Text>
      </Card>
    )
  }

  return (
    <Stack space={3}>
      <Card padding={3} radius={2} border>
        <Stack space={3}>
          {value?.peaks?.length ? (
            <canvas ref={canvasRef} style={{ width: '100%', height: 64, display: 'block' }} aria-label="Song waveform with the clip highlighted" />
          ) : null}
          <Flex align="center" gap={2} wrap="wrap">
            <Text size={1} muted style={{ flex: 1 }}>
              {status === 'working'
                ? 'Measuring the song…'
                : status === 'error'
                  ? error
                  : value?.duration
                    ? `Clip plays ${formatTime(start)}–${formatTime(end)} of ${formatTime(value.duration)}`
                    : 'Waiting for the audio…'}
            </Text>
            {value?.duration ? (
              <Button mode="ghost" text={playing ? 'Stop' : 'Preview clip'} onClick={togglePreview} />
            ) : null}
            <Button
              mode="ghost"
              text={status === 'working' ? 'Working…' : 'Re-measure'}
              disabled={status === 'working'}
              onClick={() => void generate()}
            />
          </Flex>
          {suggestions.length > 0 && status !== 'working' ? (
            <Flex align="center" gap={2} wrap="wrap">
              <Text size={1} muted>
                Suggested starts (where a strong section kicks in):
              </Text>
              {suggestions.map((sec) => (
                <Button
                  key={sec}
                  mode={formatTime(sec) === clipStart ? 'default' : 'ghost'}
                  tone="primary"
                  fontSize={1}
                  padding={2}
                  text={formatTime(sec)}
                  onClick={() => applySuggestion(sec)}
                />
              ))}
            </Flex>
          ) : null}
        </Stack>
      </Card>
      {url ? (
        <audio
          ref={audioElRef}
          src={url}
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={onTime}
        />
      ) : null}
    </Stack>
  )
}

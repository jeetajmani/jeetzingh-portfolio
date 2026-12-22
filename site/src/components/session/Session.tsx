'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Pause, Play } from 'lucide-react'
import SectionHeading from '@/components/sections/SectionHeading'
import { usePlayback } from '@/components/work/PlaybackProvider'
import { services } from '@/lib/services'
import {
  BPM, CHANNELS, DRUMS, MIXED, NOTES, ROLL, ROUGH, STAGES, STEPS,
  createSession, defaultPattern, type Channel, type Levels, type Stage,
} from '@/lib/session'

const short = (slug: string) => services.find((s) => s.slug === slug)?.short ?? ''

const STAGE_COPY: Record<Stage, { name: string; text: string }> = {
  idea: { name: 'Idea', text: 'A hum, a voice note, a few notes that don’t line up yet. That’s plenty to start with.' },
  production: { name: 'Production', text: short('production') },
  recording: { name: 'Recording', text: short('recording') },
  mixing: { name: 'Mixing', text: short('mixing') },
}

const CHANNEL_NAMES: Record<Channel, string> = { keys: 'Keys', bass: 'Bass', drums: 'Drums', vocal: 'Vocal' }

// Two takes' worth of made-up vocal waveform: phrases that swell and fall away.
const VOCAL_BARS = Array.from({ length: 96 }, (_, i) => {
  const phrase = Math.max(0, Math.sin((i / 96) * Math.PI * 4 - 0.5))
  return Math.round(8 + 88 * phrase * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.7))))
})

const laneLabel = 'text-xs font-semibold text-subtle md:w-20 md:shrink-0'

/**
 * Homepage "What I do", shown instead of told: a small, playable studio session. Loose notes snap to the grid
 * (production), a vocal goes down (recording) and the faders find their place (mixing). Pressing play walks
 * through the stages one loop at a time; picking a stage stays on it. The drum steps and faders really work.
 */
export default function Session() {
  const { playing: recordPlaying, pause: pauseRecord } = usePlayback()
  const [stage, setStage] = useState<Stage>('idea')
  const [pattern, setPattern] = useState(defaultPattern)
  const [levels, setLevels] = useState<Levels>(ROUGH)
  const [running, setRunning] = useState(false)

  const engine = useRef<ReturnType<typeof createSession> | null>(null)
  const latest = useRef({ stage, pattern, levels })
  const touring = useRef(true) // still walking through the stages by itself
  const windowRef = useRef<HTMLDivElement>(null)
  const clockRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    latest.current = { stage, pattern, levels }
  }, [stage, pattern, levels])

  const goTo = useCallback((next: Stage) => {
    const nextLevels = next === 'mixing' ? MIXED : ROUGH
    latest.current = { ...latest.current, stage: next, levels: nextLevels }
    setStage(next)
    setLevels(nextLevels)
  }, [])

  const stop = useCallback(() => {
    engine.current?.stop()
    setRunning(false)
  }, [])

  const start = () => {
    pauseRecord()
    engine.current ??= createSession(
      () => latest.current,
      () => {
        const next = STAGES[STAGES.indexOf(latest.current.stage) + 1]
        if (touring.current && next) goTo(next)
      }
    )
    void engine.current.start()
    setRunning(true)
  }

  const pick = (next: Stage) => {
    touring.current = false
    goTo(next)
  }

  // One thing at a time: putting a record on stops the session.
  useEffect(() => {
    if (recordPlaying) stop()
  }, [recordPlaying, stop])

  useEffect(
    () => () => {
      engine.current?.close()
      engine.current = null
    },
    []
  )

  // Move the playhead through CSS variables, so React doesn't re-render every frame.
  useEffect(() => {
    const el = windowRef.current
    if (!running || !el) return
    let frame = 0
    const tick = () => {
      const at = engine.current?.position() ?? 0
      el.style.setProperty('--playhead', `${(at / STEPS) * 100}%`)
      if (clockRef.current) clockRef.current.textContent = `${Math.floor(at / 16) + 1}.${(Math.floor(at / 4) % 4) + 1}`
      const step = Math.floor(at) % 16
      if (el.dataset.step !== String(step)) {
        el.dataset.step = String(step)
        el.querySelectorAll('[data-beat]').forEach((b) => b.toggleAttribute('data-now', b.getAttribute('data-beat') === String(step)))
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      delete el.dataset.step
      el.querySelectorAll('[data-now]').forEach((b) => b.removeAttribute('data-now'))
    }
  }, [running])

  const reached = (s: Stage) => STAGES.indexOf(stage) >= STAGES.indexOf(s)
  const toggleStep = (row: number, col: number) =>
    setPattern((p) => p.map((r, i) => (i === row ? r.map((on, j) => (j === col ? !on : on)) : r)))

  return (
    <section aria-labelledby="what-i-do" className="border-b border-line">
      <div id="what-i-do" className="container mx-auto scroll-mt-20 px-4 py-20 md:px-8 md:py-28">
        <SectionHeading
          title="Loose notes to a record"
          aside={<p className="max-w-sm text-lg leading-relaxed text-subtle">Press play to hear a song come together, or jump to any part of the process.</p>}
        />

        <ol className="grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-4">
          {STAGES.map((s) => {
            const active = s === stage
            return (
              <li key={s} className={`flex flex-col border-r border-b border-line transition-colors ${active ? 'bg-brand text-brand-ink' : ''}`}>
                <button type="button" aria-pressed={active} onClick={() => pick(s)} className="flex flex-1 cursor-pointer flex-col gap-2 p-5 text-left">
                  <span className="text-3xl font-black uppercase" style={{ fontStretch: '72%' }}>{STAGE_COPY[s].name}</span>
                  <span className={`leading-relaxed ${active ? '' : 'text-subtle'}`}>{STAGE_COPY[s].text}</span>
                </button>
                {s !== 'idea' && (
                  <Link
                    href={`/whatido#${s}`}
                    aria-label={`More on ${s}`}
                    className={`group inline-flex min-h-11 items-center gap-2 self-start px-5 pb-3 font-semibold ${active ? '' : 'text-brand-text'}`}
                  >
                    More
                    <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                  </Link>
                )}
              </li>
            )
          })}
        </ol>

        {/* The session window */}
        <div ref={windowRef} id="session" data-stage={stage} className={`session mt-6 border-2 border-fg bg-bg ${running ? 'session--on' : ''}`}>
          <div className="flex items-center gap-4 border-b-2 border-fg pr-4">
            <button
              type="button"
              onClick={running ? stop : start}
              className="inline-flex min-h-14 cursor-pointer items-center gap-3 bg-brand px-5 font-semibold text-brand-ink hover:opacity-85"
            >
              {running ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
              {running ? 'Stop' : 'Play'}
            </button>
            <span ref={clockRef} aria-hidden="true" className="w-10 text-2xl font-black tabular-nums">1.1</span>
            <span className="text-sm text-subtle">{BPM} BPM</span>
            <span className="ml-auto hidden text-sm text-subtle sm:block">Demo loop, made in your browser</span>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="flex min-w-0 flex-col gap-5 p-4 md:p-6">
              <div className="flex flex-col gap-2 md:flex-row md:gap-0">
                <span className={laneLabel}>Melody</span>
                <div aria-hidden="true" className="session-roll relative h-52 min-w-0 overflow-hidden md:h-60 md:flex-1">
                  {NOTES.map((n, i) => {
                    const loose = stage === 'idea'
                    return (
                      <span
                        key={n.step}
                        className="session-note"
                        style={{
                          left: `${loose ? n.x : (n.step / STEPS) * 100}%`,
                          top: `${loose ? n.y : ((ROLL.low + ROLL.rows - 1 - n.midi) / ROLL.rows) * 100}%`,
                          width: `${(n.len / STEPS) * 100}%`,
                          height: `${100 / ROLL.rows}%`,
                          transform: loose ? `rotate(${n.r}deg)` : 'none',
                          transitionDelay: `${i * 35}ms`,
                        }}
                      />
                    )
                  })}
                  <span className="session-playhead" />
                </div>
              </div>

              <div className={`flex flex-col gap-2 transition-opacity duration-500 ${reached('production') ? '' : 'opacity-35'}`}>
                {DRUMS.map((name, row) => (
                  <div key={name} role="group" aria-label={`${name} pattern`} className="flex flex-col gap-1 md:flex-row md:items-center md:gap-0">
                    <span className={laneLabel}>{name}</span>
                    <div className="session-steps min-w-0 md:flex-1">
                      {pattern[row].map((on, col) => (
                        <button
                          key={col}
                          type="button"
                          data-beat={col}
                          aria-pressed={on}
                          aria-label={`${name}, step ${col + 1}`}
                          onClick={() => {
                            // Programming the beat is production, so go there if we're still at the idea.
                            if (!reached('production')) pick('production')
                            toggleStep(row, col)
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-0">
                <span className={laneLabel}>Vocal</span>
                <div aria-hidden="true" className="relative h-20 min-w-0 overflow-hidden border md:flex-1 border-line">
                  <div className={`session-vocal ${reached('recording') ? 'session-vocal--in' : ''}`}>
                    {VOCAL_BARS.map((h, i) => (
                      <span key={i} style={{ height: `${h}%` }} />
                    ))}
                  </div>
                  <span className="session-playhead" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 border-t-2 border-fg bg-surface p-4 md:p-6 lg:border-t-0 lg:border-l-2">
              {CHANNELS.map((name) => (
                <label key={name} className="flex flex-col items-center gap-3">
                  <span className="session-fader">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(levels[name] * 100)}
                      aria-label={`${CHANNEL_NAMES[name]} level`}
                      onChange={(e) => setLevels((l) => ({ ...l, [name]: Number(e.target.value) / 100 }))}
                    />
                    <span aria-hidden="true" className="session-fader-cap" style={{ bottom: `calc(${levels[name]} * (100% - 26px))` }} />
                  </span>
                  <span className="text-xs font-semibold">{CHANNEL_NAMES[name]}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

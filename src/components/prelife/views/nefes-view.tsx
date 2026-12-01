'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { ViewHeader } from '@/components/prelife/view-shell'
import { usePreLife } from '@/lib/store'
import { BREATH_TECHNIQUES, type BreathTechnique } from '@/lib/data'
import { useToast } from '@/hooks/use-toast'

/** Hədəf: 4 tam dövr */
const CYCLE_TARGET = 4
/** Sayğac addımı — 100ms (vaxt 0.1s vahidlərilə, onluq saniyələrlə hesablanır) */
const TICK_MS = 100

/** Fazaya görə kürənin miqyası */
const SCALE_CLASS: Record<BreathTechnique['phases'][number]['scale'], string> = {
  up: 'scale-110',
  hold: 'scale-100',
  down: 'scale-90',
}

export default function NefesView() {
  const { toast } = useToast()
  const breathSessions = usePreLife((s) => s.breathSessions)
  const addBreathSession = usePreLife((s) => s.addBreathSession)

  const [techIdx, setTechIdx] = useState(0)
  const [running, setRunning] = useState(false)
  /** Keçən ümumi vaxt — 0.1s vahidlərində */
  const [total, setTotal] = useState(0)
  /** Ən son bildirilmiş tamamlanmış dövr sayı */
  const prevCycles = useRef(0)

  const tech = BREATH_TECHNIQUES[techIdx]
  const cycleTenths = tech.duration * 10
  const targetTenths = cycleTenths * CYCLE_TARGET
  const clamped = Math.min(total, targetTenths)
  const cyclesDone = Math.floor(clamped / cycleTenths)
  const finished = total >= targetTenths

  // Cari faza və fazanın içindəki mövqe (ümumi vaxtdan törənilir — desinxron yoxdur)
  const inCycle = clamped % cycleTenths
  let phase = tech.phases[tech.phases.length - 1]
  let phaseTenths = phase.sec * 10 - 1
  {
    let acc = 0
    for (const p of tech.phases) {
      const len = p.sec * 10
      if (inCycle < acc + len) {
        phase = p
        phaseTenths = inCycle - acc
        break
      }
      acc += len
    }
  }

  const remaining = Math.max(1, Math.ceil(phase.sec - phaseTenths / 10))
  const pct = Math.round((clamped / targetTenths) * 100)
  const subtitle = running
    ? phase.label
    : total === 0
      ? 'Hazır olduqda başla'
      : finished
        ? 'Məşq tamamlandı'
        : phase.label

  // Sayğac: hər 100ms bir tick (təmizlik — cleanup)
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      setTotal((t) => Math.min(t + 1, targetTenths))
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [running, targetTenths])

  // Hər tam dövr bitəndə: sessiya sayacı + bildiriş
  useEffect(() => {
    if (cyclesDone <= prevCycles.current) return
    prevCycles.current = cyclesDone
    addBreathSession()
    toast({
      title: 'Nəfəs sessiyası tamamlandı',
      description: `${tech.name} · ${tech.duration}s`,
    })
  }, [cyclesDone, addBreathSession, toast, tech.name, tech.duration])

  // 4 dövr hədəfə çatanda məşqi dayandır (effekt gövdəsində sinxron setState yoxdur)
  useEffect(() => {
    if (!running || total < targetTenths) return
    const id = window.setTimeout(() => setRunning(false), 0)
    return () => window.clearTimeout(id)
  }, [running, total, targetTenths])

  const resetPlayer = () => {
    setRunning(false)
    setTotal(0)
    prevCycles.current = 0
  }

  const selectTech = (i: number) => {
    if (i === techIdx) return
    setTechIdx(i)
    resetPlayer()
  }

  const toggleRun = () => {
    if (running) {
      setRunning(false)
      return
    }
    if (total >= targetTenths) {
      // Hədəfə çatıbsa — yenidən başla
      prevCycles.current = 0
      setTotal(0)
    }
    setRunning(true)
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Meditation · Canlı məşq"
        title="Nəfəs Məşqi"
        sub="Canlı müşayiətli tənəffüs praktikası"
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(300px,360px)_1fr]">
        {/* SOL — texnika siyahısı */}
        <aside className="pl-card h-fit p-4" aria-label="Tənəffüs texnikaları">
          <p className="pl-eyebrow">
            <i aria-hidden="true" />
            Seanlarla praktika et
          </p>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--muted)]">
            Nəfəs məşqləri, bədən skanları və axşam sakitləşmələri.
          </p>

          <div className="mt-4 flex flex-col gap-2.5">
            {BREATH_TECHNIQUES.map((t, i) => {
              const selected = i === techIdx
              return (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => selectTech(i)}
                  aria-pressed={selected}
                  className={`w-full rounded-[14px] border p-3.5 text-left transition-colors ${
                    selected
                      ? 'border-[var(--accent)] bg-[var(--accent)]/8'
                      : 'border-[var(--line)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold text-[var(--ink)]">
                        {t.name}
                      </span>
                      <span className="block text-[12px] text-[var(--muted)]">{t.forWhat}</span>
                    </span>
                    <span className="tag">{t.duration}s</span>
                  </span>
                </button>
              )
            })}
          </div>

          <p className="mt-4 border-t border-[var(--line)] pt-3.5 text-[12.5px] text-[var(--muted)]">
            Tamamlanan nəfəs sessiyaları:{' '}
            <span className="font-bold text-[var(--ink)]">{breathSessions}</span>
          </p>
        </aside>

        {/* SAĞ — məşq pleyeri */}
        <section
          className="pl-card flex flex-col items-center p-6 sm:p-8"
          aria-label="Nəfəs məşqi pleyeri"
        >
          <h2 className="text-lg font-semibold text-[var(--ink)]">{tech.name}</h2>
          <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            {subtitle}
          </p>

          {/* Nəfəs kürəsi — 3 konsentrik halqa, faza görə miqyas dəyişir */}
          <div className="my-8 flex h-40 w-40 items-center justify-center rounded-full border border-[var(--line)]">
            <div className="flex h-32 w-32 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--tint)]">
              <div
                className={`flex h-24 w-24 flex-col items-center justify-center rounded-full bg-[var(--accent)]/25 transition-transform duration-1000 ease-in-out ${SCALE_CLASS[phase.scale]}`}
              >
                <span className="text-[11.5px] font-semibold text-[var(--muted)]">{phase.label}</span>
                <span className="text-2xl font-bold text-[var(--ink)]">{remaining}</span>
              </div>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {running
              ? `Məşq gedir: ${phase.label}, ${remaining} saniyə qalıb`
              : 'Nəfəs məşqi dayandırılıb'}
          </p>

          {/* Dövr sayğacı + ümumi irəliləyiş */}
          <div className="w-full max-w-[320px]">
            <div className="flex items-center justify-between text-[12.5px] font-semibold">
              <span className="text-[var(--muted)]">
                Dövr {cyclesDone}/{CYCLE_TARGET}
              </span>
              <span className="text-[var(--accent-text)]">{pct}%</span>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--tint)]"
              role="progressbar"
              aria-label="Məşqin irəliləyişi"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-150 ease-linear"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* İdarə düymələri */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={toggleRun}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-6 py-2.5 text-sm font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
            >
              {running ? (
                <Pause className="size-4" aria-hidden="true" />
              ) : (
                <Play className="size-4" aria-hidden="true" />
              )}
              {running ? 'Dayandır' : 'Başla'}
            </button>
            <button
              type="button"
              onClick={resetPlayer}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Sıfırla
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

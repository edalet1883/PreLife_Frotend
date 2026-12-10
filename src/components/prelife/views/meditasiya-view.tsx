'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Moon, Pause, Play, RotateCcw, SkipBack, SkipForward, Sparkles } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { MEDITATIONS, type Meditation } from '@/lib/data'
import { usePreLife } from '@/lib/store'
import { cn } from '@/lib/utils'

/** Kateqoriya çipləri */
const CATS = ['Hamısı', 'Sakit', 'Diqqət', 'Özünəşəfq', 'Gərginlik', 'Yuxu'] as const

/** Kateqoriya ikonları — kartlarda göstərilir */
const CAT_ICON: Record<Meditation['cat'], React.ReactNode> = {
  Sakit: <Sparkles className="size-4" aria-hidden="true" />,
  Diqqət: <Play className="size-4" aria-hidden="true" />,
  'Özünəşəfq': <Check className="size-4" aria-hidden="true" />,
  Gərginlik: <RotateCcw className="size-4" aria-hidden="true" />,
  Yuxu: <Moon className="size-4" aria-hidden="true" />,
}

/**
 * İstiqamətlənmiş meditasiya pleyeri — addım-addım mətn + taymer.
 * Hər addım öz müddəti qədər göstərilir, sonra avtomatik növbəti addıma keçir.
 * Səsli istiqamət yoxdur: mətn oxunaraq daxilən təkrar olunur.
 */
function MeditationRunner({ med, onFinish }: { med: Meditation; onFinish: () => void }) {
  const total = useMemo(() => med.steps.reduce((a, s) => a + s.sec, 0), [med])
  const [elapsed, setElapsed] = useState(0) // keçən saniyə (ümumi)
  const [running, setRunning] = useState(true)
  const finishedRef = useRef(false)

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setElapsed((e) => Math.min(e + 1, total)), 1000)
    return () => window.clearInterval(id)
  }, [running, total])

  useEffect(() => {
    if (elapsed >= total && !finishedRef.current) {
      finishedRef.current = true
      onFinish()
    }
  }, [elapsed, total, onFinish])

  // Aktiv addım — keçən vaxtdan törənilir
  const stepIdx = useMemo(() => {
    let acc = 0
    for (let i = 0; i < med.steps.length; i++) {
      acc += med.steps[i].sec
      if (elapsed < acc) return i
    }
    return med.steps.length - 1
  }, [elapsed, med.steps])

  const stepStart = useMemo(
    () => med.steps.slice(0, stepIdx).reduce((a, s) => a + s.sec, 0),
    [stepIdx, med.steps]
  )
  const stepLeft = Math.max(1, stepStart + med.steps[stepIdx].sec - elapsed)
  const stepPct = ((elapsed - stepStart) / med.steps[stepIdx].sec) * 100
  const totalPct = (elapsed / total) * 100

  const jump = (dir: -1 | 1) => {
    const next = stepIdx + dir
    if (next < 0) return
    if (next >= med.steps.length) {
      setElapsed(total)
      return
    }
    setElapsed(med.steps.slice(0, next).reduce((a, s) => a + s.sec, 0))
  }

  const mm = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`

  return (
    <div>
      {/* Poster zolağı — yumşaq blur fon */}
      <div className="relative mb-4 h-28 overflow-hidden rounded-[14px]">
        <img
          src={med.poster}
          alt=""
          aria-hidden="true"
          className="h-full w-full scale-110 object-cover opacity-80 blur-[2px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface)] via-transparent to-transparent" />
        <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
          <span className="tag bg-[var(--surface)]/85 backdrop-blur">{med.cat}</span>
          <span className="tag bg-[var(--surface)]/85 backdrop-blur">{mm(total)} ümumi</span>
        </div>
      </div>

      {/* Taymer halqası + addım */}
      <div className="flex items-center justify-center">
        <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-2 border-[var(--line)]">
          <div
            className="absolute inset-0 rounded-full border-2 border-[var(--accent)] transition-[clip-path] duration-1000"
            style={{ clipPath: `inset(${100 - (stepLeft / med.steps[stepIdx].sec) * 100}% 0 0 0)` }}
            aria-hidden="true"
          />
          <div className="text-center">
            <p className="text-3xl font-bold text-[var(--ink)]">{stepLeft}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
              saniyə
            </p>
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-[11.5px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
        Addım {stepIdx + 1} / {med.steps.length}
      </p>
      <p className="mt-1.5 min-h-[3.2rem] px-1 text-center text-[15.5px] font-medium leading-relaxed text-[var(--ink)]">
        {med.steps[stepIdx].text}
      </p>

      {/* Ümumi irəliləyiş zolağı */}
      <div
        className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--tint)]"
        role="progressbar"
        aria-label="Meditasiya irəliləyişi"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(totalPct)}
      >
        <div
          className="h-full rounded-full bg-[var(--accent)] transition-[width] duration-1000"
          style={{ width: `${totalPct}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[12px] font-semibold text-[var(--muted)]">
        <span>{mm(elapsed)}</span>
        <span>{mm(total)}</span>
      </div>

      {/* İdarəetmə düymələri */}
      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          aria-label="Əvvəlki addım"
          disabled={stepIdx === 0}
          onClick={() => jump(-1)}
          className={cn(
            'rounded-full border border-[var(--line-strong)] p-2.5',
            stepIdx === 0 && 'pointer-events-none opacity-40'
          )}
        >
          <SkipBack className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-6 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
        >
          {running ? <Pause className="size-4" /> : <Play className="size-4" />}
          {running ? 'Pauza' : 'Davam et'}
        </button>
        <button
          type="button"
          aria-label="Növbəti addım"
          onClick={() => jump(1)}
          className="rounded-full border border-[var(--line-strong)] p-2.5"
        >
          <SkipForward className="size-4" />
        </button>
      </div>
    </div>
  )
}

export default function MeditasiyaView() {
  const exStats = usePreLife((s) => s.exStats)
  const incExercise = usePreLife((s) => s.incExercise)
  const [cat, setCat] = useState<(typeof CATS)[number]>('Hamısı')
  const [active, setActive] = useState<Meditation | null>(null)
  const [done, setDone] = useState<string | null>(null)

  const list = useMemo(
    () => (cat === 'Hamısı' ? MEDITATIONS : MEDITATIONS.filter((m) => m.cat === cat)),
    [cat]
  )

  const totalDone = useMemo(
    () => MEDITATIONS.reduce((a, m) => a + (exStats[m.id] || 0), 0),
    [exStats]
  )

  const openMed = (m: Meditation) => {
    setActive(m)
    setDone(null)
  }

  const finishMed = () => {
    if (!active) return
    incExercise(active.id)
    setDone(active.id)
  }

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Mind · Meditasiya"
        title="Meditasiya"
        sub="İstiqamətlənmiş sessiyalar — addım-addım mətnlə, yumşaq taymerlə, sənin temponla"
      />

      {/* Statistika */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{totalDone}</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
            Tamamlanan
          </p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">{MEDITATIONS.length}</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
            Sessiya
          </p>
        </div>
        <div className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
          <p className="text-2xl font-bold text-[var(--accent-text)]">
            {Math.round(
              MEDITATIONS.reduce(
                (a, m) => a + m.steps.reduce((x, s) => x + s.sec, 0),
                0
              ) / 60
            )}
          </p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
            Dəqiqə arzenal
          </p>
        </div>
      </div>

      {/* Kateqoriya filtri */}
      <div className="mt-6 flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button
            key={c}
            type="button"
            className="filter"
            data-active={cat === c}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Sessiya kartları */}
      <SectionHead
        eyebrow="Sessiyalar"
        title={cat === 'Hamısı' ? 'Bütün meditasiyalar' : `${cat} meditasiyaları`}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((m) => {
          const count = exStats[m.id] || 0
          return (
            <article key={m.id} className="pl-card group flex flex-col overflow-hidden">
              {/* Poster */}
              <div className="relative h-40 overflow-hidden">
                        <img
                  src={m.poster}
                  alt={`${m.title} — meditasiya sessiyası`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
                  <span className="tag border-white/25 bg-white/85 text-[#2a2418] backdrop-blur">
                    {m.cat}
                  </span>
                  <span className="tag border-white/25 bg-white/85 text-[#2a2418] backdrop-blur">
                    {m.dur}
                  </span>
                </div>
                {count > 0 && (
                  <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[var(--deep)] px-2.5 py-1 text-[11.5px] font-bold text-[var(--deep-ink)]">
                    <Check className="size-3" aria-hidden="true" />
                    {count}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-[16.5px] font-semibold text-[var(--ink)]">{m.title}</h3>
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-[var(--deep)] text-[var(--deep-ink)]"
                    aria-hidden="true"
                  >
                    {CAT_ICON[m.cat]}
                  </span>
                </div>
                <p className="mt-2 flex-1 text-[14px] leading-relaxed text-[var(--muted)]">
                  {m.desc}
                </p>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => openMed(m)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
                  >
                    <Play className="size-4" aria-hidden="true" />
                    Başla
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <TipNote>
        Səhər üçün "Diqqət ocağı", gündüz gərginlikdə "Gərginlikdən azadlıq", gecə isə
        "Uyquya keçid" ən effektli seçimdir. Eyni sessiyanı 7 gün ardıcıl etmək nəticəni
        görünür şəkildə dəyişir.
      </TipNote>

      {/* Sessiya dialoqu */}
      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="max-w-md" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{active?.title}</DialogTitle>
            <DialogDescription>{active?.desc}</DialogDescription>
          </DialogHeader>

          {active && done === null ? (
            <MeditationRunner med={active} onFinish={finishMed} />
          ) : (
            /* Tamamlandı ekranı */
            <div className="flex flex-col items-center py-6 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent-text)]">
                <Check className="size-8" aria-hidden="true" />
              </span>
              <p className="mt-4 text-[16px] font-semibold">Sessiya tamamlandı</p>
              <p className="mt-1 max-w-xs text-[14px] leading-relaxed text-[var(--muted)]">
                Bu sakitliyi bir neçə dəqiqə qoru — sonra yavaşca gündəlik axına qayıt.
              </p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setDone(null)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 py-2 text-[13.5px] font-semibold"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Təkrar et
                </button>
                <button
                  type="button"
                  onClick={() => setActive(null)}
                  className="rounded-full bg-[var(--deep)] px-5 py-2 text-[13.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90"
                >
                  Bağla
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

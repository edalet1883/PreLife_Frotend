'use client'

import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarCheck, Clock, Ruler, Search, Star, X } from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { SocialLinks } from '@/components/prelife/social-links'
import { useToast } from '@/hooks/use-toast'
import { DIETITIANS, type Dietitian } from '@/lib/data'
import { cn } from '@/lib/utils'

type Sex = 'kişi' | 'qadın'

/** Deurenberg bədən yağı formulu — BMI, yaş və cins əsaslı */
function calcFat(sex: Sex, bmi: number, age: number): number {
  const s = sex === 'kişi' ? 1 : 0
  return 1.2 * bmi + 0.23 * age - 10.8 * s - 5.4
}

function fatCategory(sex: Sex, fat: number): string {
  if (sex === 'kişi') {
    if (fat < 13) return 'İdmançı'
    if (fat < 18) return 'Fəal'
    if (fat < 25) return 'Orta'
    return 'Yüksək'
  }
  if (fat < 20) return 'İdmançı'
  if (fat < 25) return 'Fəal'
  if (fat < 32) return 'Orta'
  return 'Yüksək'
}

function bmiCategory(bmi: number): string {
  if (bmi < 18.5) return 'Çəki azlığı'
  if (bmi < 25) return 'Normal'
  if (bmi < 30) return 'Artıq çəki'
  return 'Piylənmə'
}

/** Bel / boy nisbəti — ürək-metabolik risk göstəricisi */
function whtrCategory(v: number): string {
  if (v < 0.4) return 'Çox aşağı'
  if (v < 0.53) return 'Sağlam'
  if (v < 0.58) return 'Artan risk'
  return 'Yüksək risk'
}

/** Bel / çanaq nisbəti (qadınlar) — < 0.80 sağlam diapazon */
function whrCategory(v: number): string {
  if (v < 0.8) return 'Sağlam'
  if (v < 0.85) return 'Orta'
  return 'Yüksək risk'
}

const FAT_TABLE_M: [string, string][] = [
  ['6–13%', 'İdmançı'],
  ['14–17%', 'Fəal'],
  ['18–24%', 'Orta'],
  ['25%+', 'Yüksək'],
]

const PROTEIN_TABLE: [string, string][] = [
  ['0.8 q/kq', 'Saxlama — hərəkətsiz həyat tərzi'],
  ['1.2–1.6 q/kq', 'Aktiv idman — həftədə 3–5 məşq'],
  ['1.8–2.2 q/kq', 'Bol proteinli — güc, kütlə, arıqlama'],
]

/** Ölçü təlimatı — məlumat kartları */
const MEASURE_GUIDE: { part: string; how: string; why: string }[] = [
  {
    part: 'Bel çevrəsi',
    how: 'Göbəyin bir az üstündə, bellin ən dar yerindən — nəfəs verib, lenti bədənə yumşaq toxunduraraq. Lent paralel olsun, öndə-arkada eyni hündürlükdə.',
    why: 'Qarın (viseral) yağının ən sadə göstəricisidir — ürək-metabolik riski birbaşa əks etdirir. Hər ay eyni vaxtda ölç.',
  },
  {
    part: 'Çanaq çevrəsi',
    how: 'Kalça sümüklərinin ən enli yerindən — ayaqlar birlikdə, bədən ağırlığı iki ayaqda, lenti sıxmadan (yalnız qadınlar).',
    why: 'Bel/çanaq nisbəti üçün lazımdır — 0.80-dən aşağı sağlam diapazon sayılır.',
  },
  {
    part: 'Çiyin çevrəsi',
    how: 'İki deltoid əzələsinin ən enli nöqtəsindən — qollar yanlarda sərbəst, döş büstü düz, lenti arxada bir köməkçi saxlayır.',
    why: 'V-forma nisbətinin (çiyin/bel) əsasıdır — ideal ~1.6. Kütlə dövründə irəliləyişi ən yaxşı əks etdirən ölçüdür.',
  },
]

function Field({
  label,
  value,
  onChange,
  note,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  note?: string
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[13.5px] font-semibold text-[var(--muted)]">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-[15px] outline-none transition-colors focus:border-[var(--accent)]"
      />
      {note && <span className="text-[12.5px] text-[var(--muted)]">{note}</span>}
    </label>
  )
}

/** Dietoloq kartı — portret şəkli, reyting, haqqında, metodlar */
const TOPICS = ['İlk görüş', 'Qida planı', 'Bədən təhlili', 'Arıqlama', 'Kütlə artırma']

function DietoloqCard({ d }: { d: Dietitian }) {
  const { toast } = useToast()
  const [booking, setBooking] = useState(false)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [topic, setTopic] = useState('İlk görüş')
  const [note, setNote] = useState('')
  // eslint-disable-next-line require-jsdoc
  const confirm = async () => {
    if (!date || !/^\d{2}:\d{2}$/.test(time) || !topic) return
    try {
      const r = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          specialistId: d.id,
          clientName: 'Demo müştəri',
          clientEmail: 'demo@prelife.az',
          date,
          time,
          topic,
          note: note || null,
        }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Bron alınmadı')
      setBooking(false)
      setDate('')
      setTime('')
      setNote('')
      toast({
        title: 'Bron göndərildi',
        description: `${d.name} · ${date} ${time} · ${topic} — cavab Öz İşim panelində görünəcək.`,
      })
    } catch (e) {
      toast({ title: 'Bron alınmadı', description: e instanceof Error ? e.message : 'Server xətası' })
    }
  }

  return (
    <article className="pl-card flex flex-col p-0">
      {/* Portret şəkli */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-[var(--r-lg)] bg-[var(--deep)]">
        <img
          src={d.photo}
          alt={`${d.name} — ${d.role}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
          <span className="rounded-full bg-black/55 px-2.5 py-1 text-[13px] font-bold text-white backdrop-blur-sm">
            {d.price} ₼
          </span>
          <span className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[13px] font-semibold text-white backdrop-blur-sm">
            <Star className="size-3 fill-[var(--accent)] text-[var(--accent)]" aria-hidden="true" />
            {d.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[16.5px] font-semibold text-[var(--ink)]">{d.name}</h3>
        <p className="mt-0.5 text-[13.5px] text-[var(--muted)]">{d.role}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {d.tags.map((t) => (
            <span key={t} className="tag">
              {t}
            </span>
          ))}
        </div>

        <p className="mt-3 text-[14px] leading-relaxed text-[var(--muted)]">{d.about}</p>
        <p className="mt-2.5 text-[13px] text-[var(--muted)]">
          <span className="font-semibold text-[var(--ink)]">{d.exp}</span> ·{' '}
          {d.methods.join(' · ')}
        </p>

        <SocialLinks social={d.social} />

        <button
          type="button"
          onClick={() => setBooking(true)}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--deep)] py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90 sm:w-auto sm:self-start sm:px-6"
        >
          <CalendarCheck className="size-4" aria-hidden="true" />
          Məsləhət ayır
        </button>
      </div>

      {/* Bron modalı — serverə göndərilir, dietoloqun Öz İşim panelində gözləyən istək kimi görünür */}
      {booking &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`${d.name} — məsləhət ayır`}
          >
            <div
              className="pl-modal-backdrop absolute inset-0 bg-black/55 backdrop-blur-[10px]"
              onClick={() => setBooking(false)}
              aria-hidden="true"
            />
            <div className="pl-modal-pop relative z-10 max-h-[88dvh] w-full max-w-[540px] overflow-y-auto overscroll-contain rounded-[20px] border border-[var(--line)] bg-[var(--bg)] shadow-2xl">
              <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-[var(--line)] bg-[var(--bg)]/95 px-5 py-4 backdrop-blur-sm">
                <img src={d.photo} alt="" aria-hidden="true" className="size-11 shrink-0 rounded-full object-cover object-top" />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[15.5px] font-semibold text-[var(--ink)]">{d.name}</h3>
                  <p className="truncate text-[13px] text-[var(--muted)]">{d.role} · {d.price} ₼ / seans</p>
                </div>
                <button
                  type="button"
                  onClick={() => setBooking(false)}
                  aria-label="Bronu bağla"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--raised)] text-[var(--muted)] transition-colors hover:text-[var(--ink)]"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-5">
                <p className="text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Tarix seç</p>
                <input
                  type="date"
                  value={date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setDate(e.target.value)}
                  aria-label="Seans tarixi"
                  className="mt-2.5 w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[15px] outline-none focus:border-[var(--accent)]"
                />

                <p className="mt-4 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
                  <Clock className="size-3.5" aria-hidden="true" /> Saat
                </p>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  placeholder="13:45"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  aria-label="Seans saatı"
                  className="mt-2.5 w-full rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-center text-[15px] font-semibold tracking-wider outline-none focus:border-[var(--accent)]"
                />

                <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Mövzu</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {TOPICS.map((tp) => (
                    <button key={tp} type="button" className="filter" data-active={topic === tp} onClick={() => setTopic(tp)}>
                      {tp}
                    </button>
                  ))}
                </div>

                <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Qeyd (istəyə görə)</p>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  maxLength={500}
                  placeholder="Nə danışmaq istədiyinizi yazın..."
                  aria-label="Seans öncəsi qeyd"
                  className="mt-2.5 w-full resize-none rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]"
                />

                <button
                  type="button"
                  onClick={confirm}
                  disabled={!date || !/^\d{2}:\d{2}$/.test(time) || !topic}
                  className={cn(
                    'mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-[14.5px] font-semibold transition-opacity',
                    date && /^\d{2}:\d{2}$/.test(time) && topic
                      ? 'bg-[var(--deep)] text-[var(--deep-ink)] hover:opacity-90'
                      : 'cursor-not-allowed bg-[var(--raised)] text-[var(--muted)]'
                  )}
                >
                  <CalendarCheck className="size-4" aria-hidden="true" />
                  {date && /^\d{2}:\d{2}$/.test(time) && topic ? `Təsdiqlə — ${d.price} ₼` : 'Tarix, saat və mövzu seç'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </article>
  )
}

export default function DietoloqlarView() {
  const [sex, setSex] = useState<Sex>('kişi')
  const [age, setAge] = useState('30')
  const [height, setHeight] = useState('175')
  const [weight, setWeight] = useState('76')
  const [waist, setWaist] = useState('85')
  const [hip, setHip] = useState('95')
  const [shoulder, setShoulder] = useState('')
  const [q, setQ] = useState('')

  const nAge = Number(age)
  const nHeight = Number(height)
  const nWeight = Number(weight)
  const nWaist = Number(waist)
  const nHip = Number(hip)
  const nShoulder = Number(shoulder)

  // Heç bir yuxarı hədd yoxdur — müsbət rəqəm kifayətdir
  const inputsValid = nAge > 0 && nHeight > 0 && nWeight > 0
  const waistValid = nWaist > 0
  const hipValid = nHip > 0

  const bmi = nWeight / Math.pow(nHeight / 100, 2)

  let fat = 0
  if (inputsValid) {
    const raw = calcFat(sex, bmi, nAge)
    if (Number.isFinite(raw)) fat = Math.max(raw, 0)
  }
  const resultValid = inputsValid && fat > 0

  const lean = nWeight * (1 - fat / 100)

  /** V-forma nisbəti — çiyin / bel (ideal ~1.6, "qızıl nisbət") */
  const vRatio = nShoulder > 0 && waistValid ? nShoulder / nWaist : null
  const vLabel =
    vRatio == null
      ? null
      : vRatio >= 1.55
        ? 'Ideal V-forma'
        : vRatio >= 1.4
          ? 'Yaxşı balans'
          : 'Genişlənməyə meyilli'

  /** Bel / boy nisbəti — qarın yağı riski */
  const whtr = waistValid && nHeight > 0 ? nWaist / nHeight : null

  /** Bel / çanaq nisbəti — yalnız qadınlar */
  const whr = sex === 'qadın' && waistValid && hipValid ? nWaist / nHip : null

  const stats: { value: string; label: string; sub?: string }[] = [
    { value: `${fat.toFixed(1)}%`, label: 'Bədən yağı', sub: fatCategory(sex, fat) },
    { value: `${((nWeight * fat) / 100).toFixed(1)} kq`, label: 'Yağ kütləsi', sub: 'təxmini' },
    { value: `${lean.toFixed(1)} kq`, label: 'Yağsız kütlə', sub: 'su, kas, sümük' },
    { value: `${(lean * 0.5).toFixed(1)} kq`, label: 'Kas kütləsi', sub: 'təxmini əzələ' },
    { value: bmi.toFixed(1), label: 'BMI', sub: bmiCategory(bmi) },
    { value: `~${Math.round(nWeight * 1.8)} q / gün`, label: 'Zülal hədəfin' },
  ]
  if (whtr != null) {
    stats.push({ value: whtr.toFixed(2), label: 'Bel / boy nisbəti', sub: whtrCategory(whtr) })
  }
  if (vRatio != null) {
    stats.push({ value: vRatio.toFixed(2), label: 'V-forma nisbəti', sub: vLabel ?? undefined })
  }
  if (whr != null) {
    stats.push({ value: whr.toFixed(2), label: 'Bel / çanaq nisbəti', sub: whrCategory(whr) })
  }

  const dietitians = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase('az')
    if (!needle) return DIETITIANS
    return DIETITIANS.filter(
      (d) =>
        d.name.toLocaleLowerCase('az').includes(needle) ||
        d.role.toLocaleLowerCase('az').includes(needle) ||
        d.tags.some((t) => t.toLocaleLowerCase('az').includes(needle))
    )
  }, [q])

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Diet · Dietoloqlar"
        title="Dietoloqlar"
        sub="Yağ/kas hesablamaları, cədvəllər və məsləhət seansları"
      />

      {/* Bölmə 1 — Bədən təhlili */}
      <SectionHead eyebrow="Bədən təhlili" title="Bədən təhlili — yağ və kas nisbəti" />

      <p className="max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
        Arıqlama ya da kütlə üçün: yağ oranı, kas kütləsi və zülal norması hesablanır (yaş, boy
        və çəki əsaslı Deurenberg sxemi). Heç bir sahədə hədd yoxdur — öz rəqəmlərini daxil et.
      </p>

      {/* Form kartı */}
      <div className="pl-card mt-4 p-5">
        <div className="flex flex-wrap gap-2">
          {(['kişi', 'qadın'] as Sex[]).map((s) => (
            <button
              key={s}
              type="button"
              className="filter"
              data-active={sex === s}
              onClick={() => setSex(s)}
            >
              {s === 'kişi' ? 'Kişi' : 'Qadın'}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Field label="Yaş (il)" value={age} onChange={setAge} />
          <Field label="Boy (sm)" value={height} onChange={setHeight} note="Ayaqqabısız, divara söykənərək" />
          <Field label="Çəki (kq)" value={weight} onChange={setWeight} />
          <Field label="Bel çevrəsi (sm)" value={waist} onChange={setWaist} note="Göbəyin üstü, ən dar yer" />
          <Field
            label="Çiyin çevrəsi (sm — V-forma)"
            value={shoulder}
            onChange={setShoulder}
            note="Deltoidlərin eni, istəyə görə"
          />
          {sex === 'qadın' && (
            <Field
              label="Çanaq çevrəsi (sm)"
              value={hip}
              onChange={setHip}
              note="Kalçanın ən enli yeri — yalnız qadınlar"
            />
          )}
        </div>
      </div>

      <TipNote>
        <Ruler className="mr-1 inline size-3.5" aria-hidden="true" />
        Bel və çiyin çevrəsini lentə ilə istirahət halında ölç — nəticə dərhal aşağıda yenilənir.
      </TipNote>

      {/* Nəticə stat kartları */}
      {resultValid ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-[16px] bg-[var(--tint)] p-4 text-center">
              <p className="text-2xl font-bold text-[var(--accent-text)]">{s.value}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-[var(--muted)]">
                {s.label}
              </p>
              {s.sub && <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">{s.sub}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-[16px] bg-[var(--tint)] p-5 text-center text-[14px] text-[var(--muted)]">
          Məlumatları daxil et — yaş, boy və çəki kifayətdir, nəticə dərhal hesablanacaq
        </div>
      )}

      <TipNote>İdman edənlər üçün 1.8 q/kq norması — Bol proteinli planlarına uyğundur.</TipNote>

      {/* Ölçü təlimatı */}
      <SectionHead eyebrow="Lentə ilə düzgün ölçü" title="Bədən hissələri — haradan ölçülür" />
      <div className="flex flex-col gap-4">
        {MEASURE_GUIDE.map((g) => (
          <article key={g.part} className="pl-card p-5 sm:p-6">
            <p className="text-[17px] font-semibold text-[var(--ink)]">{g.part}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--ink)]">{g.how}</p>
            <p className="mt-3 rounded-[12px] bg-[var(--tint)] p-3 text-[14px] leading-relaxed text-[var(--muted)]">
              <span className="font-semibold text-[var(--accent-text)]">Nə üçün: </span>
              {g.why}
            </p>
          </article>
        ))}
      </div>

      {/* Cədvəllər */}
      <SectionHead eyebrow="İstinad" title="Yağ və zülal cədvəlləri" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
            Yağ nisbəti cədvəli — kişilər
          </p>
          <div className="mt-2 flex flex-col gap-1.5">
            {FAT_TABLE_M.map(([range, cat]) => (
              <div
                key={range}
                className="flex justify-between rounded-[12px] bg-[var(--tint)] px-4 py-3 text-[15px]"
              >
                <span className="font-semibold">{range}</span>
                <span className="text-[var(--muted)]">{cat}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
            Zülal norması — məqsədə görə
          </p>
          <div className="mt-2 flex flex-col gap-1.5">
            {PROTEIN_TABLE.map(([range, desc]) => (
              <div
                key={range}
                className="flex flex-wrap justify-between gap-x-3 rounded-[12px] bg-[var(--tint)] px-4 py-3 text-[15px]"
              >
                <span className="font-semibold">{range}</span>
                <span className="text-[var(--muted)]">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <TipNote>
        Hesablamalar təxminidir — dəqiq təhlil və fərdi sxem üçün dietoloqla məsləhət ayır,
        rəqəmləri birlikdə şərh edin.
      </TipNote>

      {/* Bölmə 2 — Dietoloqlar: psixoloqlar kimi dolğun kartlar */}
      <SectionHead
        eyebrow="Birlikdə həll edək"
        title="Dietoloqlar — hesabını birlikdə şərh edən mütəxəssislər"
      />

      <p className="max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
        Arıqlama ya da kütlə planı hazırlamaq, yağ-kas nisbətini düzgün oxumaq çətin gəlirsə —
        dietoloqla məsləhət ayır: rəqəmləri, cədvəlləri və həftəlik menyunu birlikdə qurar.
      </p>

      {/* Axtarış */}
      <div className="pl-card mt-4 p-4 sm:p-5">
        <label className="flex items-center gap-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 transition-colors focus-within:border-[var(--accent)]">
          <Search className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ad, ixtisas və ya mövzu axtar..."
            aria-label="Dietoloq axtar"
            className="w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-[var(--muted)]"
          />
        </label>
      </div>

      {/* Dietoloq gridi */}
      {dietitians.length > 0 ? (
        <div className={cn('mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3')}>
          {dietitians.map((d) => (
            <DietoloqCard key={d.id} d={d} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-[16px] bg-[var(--tint)] p-5 text-center text-[14px] text-[var(--muted)]">
          Bu axtarışa uyğun dietoloq tapılmadı — axtarışı dəyiş.
        </div>
      )}
    </div>
  )
}

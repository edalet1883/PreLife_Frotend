'use client'

import { useState } from 'react'
import { Ruler } from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { useToast } from '@/hooks/use-toast'
import { DIETITIANS } from '@/lib/data'

type Sex = 'kişi' | 'qadın'

/** Deurenberg bədən yağı formulu — BMI, yaş və cins əsaslı (boyun ölçüsü tələb etmir) */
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

/** Ölçü təlimatı — bədən hissələrinin düzgün adları */
const MEASURE_GUIDE: { part: string; how: string }[] = [
  {
    part: 'Bel çevrəsi',
    how: 'Göbəyin bir az üstündə, bellin ən dar yerindən — nəfəs verib, lenti bədənə yumşaq toxunduraraq.',
  },
  {
    part: 'Çanaq çevrəsi',
    how: 'Kalça sümüklərinin ən enli yerindən — ayaqlar birlikdə, bədən ağırlığı iki ayaqda (yalnız qadınlar).',
  },
  {
    part: 'Çiyin çevrəsi',
    how: 'İki deltoid əzələsinin ən enli nöqtəsindən — qollar yanlarda sərbəst, döş büstü düz.',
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
      <span className="text-[13px] font-semibold text-[var(--muted)]">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm outline-none transition-colors focus:border-[var(--accent)]"
      />
      {note && <span className="text-[12px] text-[var(--muted)]">{note}</span>}
    </label>
  )
}

export default function DietoloqlarView() {
  const { toast } = useToast()

  const [sex, setSex] = useState<Sex>('kişi')
  const [age, setAge] = useState('30')
  const [height, setHeight] = useState('175')
  const [weight, setWeight] = useState('76')
  const [waist, setWaist] = useState('85')
  const [hip, setHip] = useState('95')
  const [shoulder, setShoulder] = useState('')

  const nAge = Number(age)
  const nHeight = Number(height)
  const nWeight = Number(weight)
  const nWaist = Number(waist)
  const nHip = Number(hip)
  const nShoulder = Number(shoulder)

  // Əsas validasiya — Deurenberg üçün yaş, boy, çəki kifayətdir
  const inputsValid =
    nAge > 10 && nAge < 100 && nHeight > 120 && nHeight < 230 && nWeight > 25 && nWeight < 300
  // Bel çevrəsində yuxarı hədd yoxdur — 100, 150, 200 sm hamısı ölçülür
  const waistValid = nWaist > 20 && nWaist < 300
  const hipValid = nHip > 20 && nHip < 300

  const bmi = nWeight / Math.pow(nHeight / 100, 2)

  let fat = 0
  if (inputsValid) {
    const raw = calcFat(sex, bmi, nAge)
    // Geniş diapazon — real hədlər daxilində nəticə göstərilir
    if (Number.isFinite(raw) && raw > 2 && raw < 70) fat = raw
  }
  const resultValid = inputsValid && fat > 0

  const lean = nWeight * (1 - fat / 100)

  /** V-forma nisbəti — çiyin / bel (ideal ~1.6, "qızıl nisbət") */
  const vRatio = nShoulder > 25 && waistValid ? nShoulder / nWaist : null
  const vLabel =
    vRatio == null
      ? null
      : vRatio >= 1.55
        ? 'Ideal V-forma'
        : vRatio >= 1.4
          ? 'Yaxşı balans'
          : 'Genişlənməyə meyilli'

  /** Bel / boy nisbəti — qarın yağı riski */
  const whtr = waistValid && nHeight > 120 ? nWaist / nHeight : null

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

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Diet · Dietoloqlar"
        title="Dietoloqlar"
        sub="Yağ/kas hesablamaları, cədvəllər və məsləhət seansları"
      />

      {/* Bölmə 1 — Bədən təhlili */}
      <SectionHead eyebrow="Bədən təhlili" title="Bədən təhlili — yağ və kas nisbəti" />

      <p className="max-w-2xl text-[14.5px] leading-relaxed text-[var(--muted)]">
        Arıqlama ya da kütlə üçün: yağ oranı, kas kütləsi və zülal norması hesablanır (yaş, boy
        və çəki əsaslı Deurenberg sxemi). Bel çevrəsində yuxarı hədd yoxdur — 100, 150, 200 sm hamısı
        ölçülür.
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
          <Field
            label="Boy (sm)"
            value={height}
            onChange={setHeight}
            note="Ayaqqabısız, divara söykənərək"
          />
          <Field label="Çəki (kq)" value={weight} onChange={setWeight} />
          <Field
            label="Bel çevrəsi (sm)"
            value={waist}
            onChange={setWaist}
            note="Göbəyin üstü, ən dar yer — hədd yoxdur"
          />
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
              {s.sub && <p className="mt-0.5 text-[12px] text-[var(--muted)]">{s.sub}</p>}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-[16px] bg-[var(--tint)] p-5 text-center text-[14px] text-[var(--muted)]">
          {inputsValid
            ? 'Bu rəqəmlərlə hesablama alınmır — yaş, boy və çəkini yoxla.'
            : 'Məlumatları daxil et — nəticə dərhal hesablanacaq'}
        </div>
      )}

      <TipNote>İdman edənlər üçün 1.8 q/kq norması — Bol proteinli planlarına uyğundur.</TipNote>

      {/* Ölçü təlimatı */}
      <SectionHead eyebrow="Lentə ilə düzgün ölçü" title="Bədən hissələri — haradan ölçülür" />
      <div className="grid gap-3 sm:grid-cols-2">
        {MEASURE_GUIDE.map((g) => (
          <div key={g.part} className="pl-card flex items-start gap-3.5 p-4">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--tint)] text-[var(--accent-text)]"
              aria-hidden="true"
            >
              <Ruler className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[14.5px] font-semibold">{g.part}</p>
              <p className="mt-0.5 text-[13.5px] leading-relaxed text-[var(--muted)]">{g.how}</p>
            </div>
          </div>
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
                className="flex justify-between rounded-[12px] bg-[var(--tint)] px-4 py-2.5 text-[14px]"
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
                className="flex flex-wrap justify-between gap-x-3 rounded-[12px] bg-[var(--tint)] px-4 py-2.5 text-[14px]"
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

      {/* Bölmə 2 — Dietoloqlar */}
      <SectionHead
        eyebrow="Birlikdə həll edək"
        title="Dietoloqlar — hesabını birlikdə şərh edən mütəxəssislər"
      />

      <p className="max-w-2xl text-[14.5px] leading-relaxed text-[var(--muted)]">
        Arıqlama ya da kütlə planı hazırlamaq, yağ-kas nisbətini düzgün oxumaq çətin gəlirsə —
        dietoloqla məsləhət ayır: rəqəmləri, cədvəlləri və həftəlik menyunu birlikdə qurar.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DIETITIANS.map((d) => (
          <div key={d.name} className="pl-card flex flex-col p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--deep)] font-bold text-white">
                {d.name.charAt(0)}
              </span>
              <div>
                <p className="text-[15.5px] font-semibold">{d.name}</p>
                <p className="text-[13.5px] text-[var(--muted)]">{d.role}</p>
              </div>
            </div>
            <span className="tag mt-3 self-start">{d.exp}</span>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[16px] font-bold text-[var(--accent-text)]">{d.price} ₼</p>
              <button
                type="button"
                onClick={() =>
                  toast({ title: d.name, description: 'Randevu sistemi tezliklə aktiv olacaq' })
                }
                className="rounded-full border border-[var(--line-strong)] px-4 py-2 text-[14px] font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
              >
                Məsləhət ayır
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

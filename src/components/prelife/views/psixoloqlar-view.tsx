'use client'

// Psixoloqlar — istifadəçi tərəfi (yeni sistem).
//   • Siyahı /api/psychologists-dən: YALNIZ admin onaylı (verified) profillər.
//   • Filtrlər: axtarış, ixtisas (alan), format (online/yüz üzə), dil, qiymət, yaş grubu, terapi növü.
//   • Profildə: haqqında, təhsil, sertifikatlar, metodlar, ünvan, dillər, sosial media.
//   • Bron: gün seç → boş saatlar /api/psychologists/[id]/slots-dan (yalnız free seçilir),
//     mövzu + qeyd → POST /api/bookings (giriş tələb edir).
//   • Qiymət və müddət profildən göstərilir; ilk seans üçün firstPrice.

import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { BadgeCheck, CalendarCheck, Clock, Filter, Globe, MapPin, Search, Video, X } from 'lucide-react'
import { ViewHeader, SectionHead, TipNote } from '@/components/prelife/view-shell'
import { InitialsAvatar } from '@/components/prelife/initials-avatar'
import { usePreLife } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

// ---------- API növləri ----------

interface PsyCard {
  id: string
  userId: string
  name: string
  photo: string
  title: string
  about: string
  education: string
  certificates: string
  tags: string[]
  methods: string[]
  ageGroups: string[]
  therapyFormat: string
  sessionFormat: string
  address: string
  languages: string[]
  price: number
  firstPrice: number
  durationMin: number
  instagram: string | null
  whatsapp: string | null
  linkedin: string | null
  youtube: string | null
  web: string | null
}

interface Slot { time: string; free: boolean }

const WD = ['B.e.', 'Ç.a.', 'Çər', 'C.a.', 'Cüm', 'Şən', 'Baz']
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avq', 'sen', 'okt', 'noy', 'dek']
const TOPICS = ['İlk görüş', 'Anksiyete', 'Stress', 'Yuxu', 'Münasibətlər', 'Motivasiya', 'Ailə', 'Travma']

function dateKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function nextDays(n: number): { key: string; wd: string; day: string }[] {
  const out: { key: string; wd: string; day: string }[] = []
  const now = new Date()
  for (let i = 1; i <= n; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)
    out.push({ key: dateKeyOf(d), wd: WD[(d.getDay() + 6) % 7], day: `${d.getDate()} ${MONTHS[d.getMonth()]}` })
  }
  return out
}

const AGE_LABEL: Record<string, string> = { 'uşaq': 'Uşaq', 'ergen': 'Ergen', 'yetkin': 'Yetkin' }
const TF_LABEL: Record<string, string> = { individual: 'Bireysel', couple: 'Çift terapisi', both: 'Bireysel + çift' }
const SF_LABEL: Record<string, string> = { online: 'Online', inperson: 'Yüz üzə', both: 'Online + yüz üzə' }

// ---------- Bron modalı ----------

function BookingModal({ p, onClose, onBooked }: { p: PsyCard; onClose: () => void; onBooked: () => void }) {
  const { toast } = useToast()
  const authToken = usePreLife((s) => s.authToken)
  const days = useMemo(() => nextDays(10), [])
  const [date, setDate] = useState<string | null>(null)
  const [slots, setSlots] = useState<Slot[] | null>(null)
  const [loadingSlots, setLoadingSlots] = useState(false)
  const [time, setTime] = useState('')
  const [topic, setTopic] = useState(TOPICS[0])
  const [format, setFormat] = useState<'online' | 'inperson'>(p.sessionFormat === 'inperson' ? 'inperson' : 'online')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Slotları yüklə (gün seçiləndə)
  useEffect(() => {
    if (!date) return
    let alive = true
    setLoadingSlots(true)
    setTime('')
    fetch(`/api/psychologists/${p.id}/slots?date=${date}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Saatlar yüklənmədi'))))
      .then((j) => { if (alive) setSlots(j.slots ?? []) })
      .catch(() => { if (alive) setSlots([]) })
      .finally(() => { if (alive) setLoadingSlots(false) })
    return () => { alive = false }
  }, [date, p.id])

  // Modal açıq olanda scroll kilidi + Escape
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const confirm = async () => {
    if (!date || !time) return
    if (!authToken) {
      setError('Bron üçün giriş edin — sağ yuxarıdakı "Giriş" düyməsi.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const r = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ profileId: p.id, date, time, topic, note: note || undefined, format, isFirst: topic === 'İlk görüş' }),
      })
      const j = await r.json()
      if (!r.ok) throw new Error(j.error || 'Bron alınmadı')
      toast({
        title: 'Tələb göndərildi ✓',
        description: `${p.name} · ${date} ${time} · ${topic}. Psixoloq qəbul etdikdə bildiriş gələcək.`,
      })
      onBooked()
      onClose()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Server xətası')
    } finally {
      setBusy(false)
    }
  }

  const price = topic === 'İlk görüş' ? p.firstPrice : p.price
  const freeSlots = slots?.filter((s) => s.free) ?? []

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6" role="dialog" aria-modal="true" aria-label={`${p.name} — seans ayır`}>
      <div className="pl-modal-backdrop absolute inset-0 bg-black/55 backdrop-blur-[10px]" onClick={onClose} aria-hidden="true" />

      <div className="pl-modal-pop relative z-10 max-h-[88dvh] w-full max-w-[560px] overflow-y-auto overscroll-contain rounded-[20px] border border-[var(--line)] bg-[var(--bg)] shadow-2xl">
        {/* Başlıq */}
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b border-[var(--line)] bg-[var(--bg)]/95 px-5 py-4 backdrop-blur-sm">
          {p.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.photo} alt="" aria-hidden="true" className="size-11 shrink-0 rounded-full object-cover object-top" />
          ) : (
            <InitialsAvatar name={p.name} size="sm" className="!h-11 !w-11" />
          )}
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15.5px] font-semibold text-[var(--ink)]">{p.name}</h3>
            <p className="truncate text-[13px] text-[var(--muted)]">
              {p.title} · {price} ₼ / {p.durationMin} dəq
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Bağla"
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--raised)] text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          {/* Tarix */}
          <p className="text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Tarix seç</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {days.map((d) => (
              <button key={d.key} type="button" className="filter" data-active={date === d.key}
                onClick={() => setDate(d.key)}>
                {d.wd} · {d.day}
              </button>
            ))}
          </div>

          {/* Saatlar — yalnız BOŞ olanlar seçilə bilir */}
          {date && (
            <>
              <p className="mt-4 flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">
                <Clock className="size-3.5" aria-hidden="true" /> Saat
              </p>
              {loadingSlots && <p className="mt-2.5 text-[13px] text-[var(--muted)]">Saatlar yüklənir...</p>}
              {!loadingSlots && freeSlots.length === 0 && (
                <p className="mt-2.5 rounded-[12px] bg-[var(--tint)] p-3 text-[13px] leading-relaxed text-[var(--muted)]">
                  Bu gün psixoloqun açıq saatı yoxdur — başqa gün seç və ya psixoloqun təqvimini yoxla.
                </p>
              )}
              {freeSlots.length > 0 && (
                <div className="mt-2.5 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {freeSlots.map((s) => (
                    <button key={s.time} type="button" className="filter" data-active={time === s.time} onClick={() => setTime(s.time)}>
                      {s.time}
                    </button>
                  ))}
                </div>
              )}
              {/* Dolu saatlar — görünür amma seçilməz */}
              {slots && slots.some((s) => !s.free) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {slots.filter((s) => !s.free).map((s) => (
                    <span key={s.time} className="tag border-[var(--line-strong)] text-[var(--muted)] line-through decoration-[var(--alert)]/60" title="Bu saat doludur">
                      {s.time}
                    </span>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Format */}
          {p.sessionFormat === 'both' && (
            <>
              <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Format</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button type="button" className="filter" data-active={format === 'online'} onClick={() => setFormat('online')}>
                  <Video className="mr-1 inline size-3.5" /> Online
                </button>
                <button type="button" className="filter" data-active={format === 'inperson'} onClick={() => setFormat('inperson')}>
                  <MapPin className="mr-1 inline size-3.5" /> Yüz üzə
                </button>
              </div>
            </>
          )}
          {format === 'inperson' && p.address && (
            <p className="mt-2 flex items-start gap-1.5 rounded-[12px] bg-[var(--tint)] p-3 text-[12.5px] leading-relaxed text-[var(--muted)]">
              <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" /> {p.address}
            </p>
          )}

          {/* Mövzu */}
          <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Mövzu</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {TOPICS.map((t) => (
              <button key={t} type="button" className="filter" data-active={topic === t} onClick={() => setTopic(t)}>
                {t}
              </button>
            ))}
          </div>

          {/* Qeyd */}
          <p className="mt-4 text-[13px] font-bold uppercase tracking-wide text-[var(--muted)]">Qeyd (istəyə görə)</p>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500}
            placeholder="Nə danışmaq istədiyinizi qısaca yazın — psixoloq görəcək..."
            aria-label="Seans öncəsi qeyd"
            className="mt-2.5 w-full resize-none rounded-[12px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-[14px] outline-none transition-colors focus:border-[var(--accent)]" />

          {error && <p className="mt-3 text-[13px] font-semibold text-[var(--alert)]">{error}</p>}

          <button type="button" onClick={confirm} disabled={!date || !time || busy}
            className={cn(
              'mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-[14.5px] font-semibold transition-opacity',
              date && time && !busy
                ? 'bg-[var(--deep)] text-[var(--deep-ink)] hover:opacity-90'
                : 'cursor-not-allowed bg-[var(--raised)] text-[var(--muted)]'
            )}>
            <CalendarCheck className="size-4" aria-hidden="true" />
            {date && time ? `Tələb göndər — ${price} ₼` : 'Tarix və saat seç'}
          </button>

          <p className="mt-2 text-center text-[11.5px] leading-relaxed text-[var(--muted)]">
            Psixoloq qəbul etdikdən sonra seans &quot;Seanslarım&quot; bölməsində görünür.
          </p>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ---------- Psixoloq kartı ----------

function PsyCardView({ p, onBook }: { p: PsyCard; onBook: (p: PsyCard) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <article className="pl-card flex flex-col p-0">
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-[var(--r-lg)] bg-[var(--deep)]">
        {p.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.photo} alt={`${p.name} — ${p.title}`} loading="lazy" decoding="async"
            className="h-full w-full object-cover object-top" />
        ) : (
          /* Şəkil seçilməyibsə — baş hərflər avatarı */
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--tint)] to-[var(--raised)]">
            <InitialsAvatar name={p.name} size="lg" className="!h-20 !w-20 !text-[26px]" />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" aria-hidden="true" />
        <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
          <span className="rounded-full bg-black/55 px-2.5 py-1 text-[13px] font-bold text-white backdrop-blur-sm">
            {p.price} ₼
          </span>
          {p.sessionFormat !== 'inperson' && (
            <span className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[12.5px] font-semibold text-white backdrop-blur-sm">
              <Video className="size-3" aria-hidden="true" /> Online
            </span>
          )}
          {p.sessionFormat !== 'online' && (
            <span className="flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[12.5px] font-semibold text-white backdrop-blur-sm">
              <MapPin className="size-3" aria-hidden="true" /> Yüz üzə
            </span>
          )}
        </div>
        <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[var(--good)] px-2.5 py-1 text-[11.5px] font-bold text-white">
          <BadgeCheck className="size-3.5" aria-hidden="true" /> Doğrulanıb
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[16.5px] font-semibold text-[var(--ink)]">{p.name}</h3>
        <p className="mt-0.5 text-[13.5px] text-[var(--muted)]">{p.title}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.tags.slice(0, 4).map((t) => (
            <span key={t} className="tag">{t}</span>
          ))}
        </div>

        <p className="mt-3 text-[14px] leading-relaxed text-[var(--muted)]">{p.about}</p>

        <p className="mt-2.5 text-[12.5px] text-[var(--muted)]">
          {TF_LABEL[p.therapyFormat]} · {p.ageGroups.map((a) => AGE_LABEL[a] ?? a).join(', ')}
        </p>
        <p className="mt-1 flex items-center gap-1 text-[12.5px] text-[var(--muted)]">
          <Globe className="size-3.5 shrink-0" aria-hidden="true" /> {p.languages.join(', ')}
        </p>

        {open && (
          <div className="mt-3 space-y-2 border-t border-[var(--line)] pt-3">
            {p.education && <p className="text-[12.5px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Təhsil:</b> {p.education}</p>}
            {p.certificates && <p className="text-[12.5px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Sertifikatlar:</b> {p.certificates}</p>}
            <p className="text-[12.5px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Metodlar:</b> {p.methods.join(' · ')}</p>
            <p className="text-[12.5px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Müddət:</b> ~{p.durationMin} dəq · <b className="text-[var(--ink)]">İlk seans:</b> {p.firstPrice} ₼</p>
            {p.address && p.sessionFormat !== 'online' && (
              <p className="text-[12.5px] leading-relaxed text-[var(--muted)]"><b className="text-[var(--ink)]">Ünvan:</b> {p.address}</p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {p.instagram && <a href={p.instagram} target="_blank" rel="noreferrer" className="tag hover:text-[var(--ink)]">Instagram</a>}
              {p.whatsapp && <a href={`https://wa.me/${p.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="tag hover:text-[var(--ink)]">WhatsApp</a>}
              {p.linkedin && <a href={p.linkedin} target="_blank" rel="noreferrer" className="tag hover:text-[var(--ink)]">LinkedIn</a>}
            </div>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => onBook(p)}
            className="rounded-full bg-[var(--deep)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--deep-ink)] transition-opacity hover:opacity-90">
            Seans ayır
          </button>
          <button type="button" onClick={() => setOpen((o) => !o)}
            className="rounded-full border border-[var(--line-strong)] px-4 py-2.5 text-[13px] font-semibold text-[var(--muted)] transition-colors hover:text-[var(--ink)]">
            {open ? 'Daha az' : 'Profilə bax'}
          </button>
        </div>
      </div>
    </article>
  )
}

// ---------- Əsas görünüş ----------

export default function PsixoloqlarView() {
  const [list, setList] = useState<PsyCard[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  // Filtrlər
  const [q, setQ] = useState('')
  const [qDebounced, setQDebounced] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [format, setFormat] = useState<'' | 'online' | 'inperson'>('')
  const [therapy, setTherapy] = useState<'' | 'individual' | 'couple'>('')
  const [age, setAge] = useState<'' | 'uşaq' | 'ergen' | 'yetkin'>('')
  const [lang, setLang] = useState<'' | 'az' | 'en' | 'ru'>('')
  const [maxPrice, setMaxPrice] = useState<'' | '50' | '100'>('')

  const [booking, setBooking] = useState<PsyCard | null>(null)
  const setView = usePreLife((s) => s.setView)

  const load = useCallback(() => {
    setLoading(true)
    setFailed(false)
    const params = new URLSearchParams()
    if (qDebounced) params.set('q', qDebounced)
    if (tag) params.set('tag', tag)
    if (format) params.set('format', format)
    if (therapy) params.set('therapy', therapy)
    if (age) params.set('age', age)
    if (lang === 'az') params.set('lang', 'azərbaycan')
    if (lang === 'en') params.set('lang', 'english')
    if (lang === 'ru') params.set('lang', 'rus')
    if (maxPrice) params.set('maxPrice', maxPrice)
    fetch(`/api/psychologists?${params}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => setList(j.psychologists ?? []))
      .catch(() => setFailed(true))
      .finally(() => setLoading(false))
  }, [qDebounced, tag, format, therapy, age, lang, maxPrice])

  useEffect(() => { load() }, [load, reloadKey])

  // Debounce axtarış — hər hərf üçün yox, 250ms sonra sorğu gedir
  useEffect(() => {
    const t = setTimeout(() => setQDebounced(q), 250)
    return () => clearTimeout(t)
  }, [q])

  const allTags = useMemo(() => {
    const set = new Set<string>()
    list.forEach((p) => p.tags.forEach((t) => set.add(t)))
    return Array.from(set)
  }, [list])

  return (
    <div>
      <ViewHeader
        eyebrow="PreLife Mind · Psixoloqlar"
        title="Psixoloqlar"
        sub="Doğrulanmış mütəxəssislər — alan, format, dil və qiymətə görə filtrlə, boş saatdan seans ayır"
      />

      {/* Filtrlər */}
      <div className="pl-card flex flex-col gap-4 p-4 sm:p-5">
        <label className="flex items-center gap-2.5 rounded-[14px] border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 transition-colors focus-within:border-[var(--accent)]">
          <Search className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Ad, unvan və ya ixtisas axtar..." aria-label="Psixoloq axtar"
            className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" />
        </label>

        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="size-3.5 text-[var(--muted)]" aria-hidden="true" />

          {/* Format */}
          <button type="button" className="filter" data-active={format === ''} onClick={() => setFormat('')}>Hər format</button>
          <button type="button" className="filter" data-active={format === 'online'} onClick={() => setFormat('online')}>Online</button>
          <button type="button" className="filter" data-active={format === 'inperson'} onClick={() => setFormat('inperson')}>Yüz üzə</button>

          <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden="true" />

          {/* Terapi növü */}
          <button type="button" className="filter" data-active={therapy === ''} onClick={() => setTherapy('')}>Hər növ</button>
          <button type="button" className="filter" data-active={therapy === 'individual'} onClick={() => setTherapy('individual')}>Bireysel</button>
          <button type="button" className="filter" data-active={therapy === 'couple'} onClick={() => setTherapy('couple')}>Çift</button>

          <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden="true" />

          {/* Yaş grubu */}
          <button type="button" className="filter" data-active={age === ''} onClick={() => setAge('')}>Hər yaş</button>
          {(['uşaq', 'ergen', 'yetkin'] as const).map((a) => (
            <button key={a} type="button" className="filter" data-active={age === a} onClick={() => setAge(a)}>{AGE_LABEL[a]}</button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Dil */}
          <button type="button" className="filter" data-active={lang === ''} onClick={() => setLang('')}>Hər dil</button>
          {([['az', 'Azərbaycan'], ['en', 'English'], ['ru', 'Русский']] as const).map(([k, l]) => (
            <button key={k} type="button" className="filter" data-active={lang === k} onClick={() => setLang(k)}>{l}</button>
          ))}

          <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden="true" />

          {/* Qiymət */}
          <button type="button" className="filter" data-active={maxPrice === ''} onClick={() => setMaxPrice('')}>Hər qiymət</button>
          <button type="button" className="filter" data-active={maxPrice === '50'} onClick={() => setMaxPrice('50')}>≤ 50 ₼</button>
          <button type="button" className="filter" data-active={maxPrice === '100'} onClick={() => setMaxPrice('100')}>≤ 100 ₼</button>
        </div>

        {/* İxtisaslar (data-dan) */}
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 border-t border-[var(--line)] pt-3">
            <button type="button" className="filter" data-active={tag === null} onClick={() => setTag(null)}>Hamısı</button>
            {allTags.map((t) => (
              <button key={t} type="button" className="filter" data-active={tag === t} onClick={() => setTag(t)}>{t}</button>
            ))}
          </div>
        )}
      </div>

      {/* Nəticələr */}
      <div className="mt-6">
        <SectionHead eyebrow="Birlikdə həll edək" title={loading ? 'Yüklənir...' : `${list.length} doğrulanmış psixoloq`} />

        {failed && (
          <div className="pl-card p-5 text-center">
            <p className="text-[14px] font-semibold text-[var(--alert)]">Siyahı yüklənmədi</p>
            <button type="button" onClick={() => setReloadKey((k) => k + 1)}
              className="mt-2.5 rounded-full bg-[var(--raised)] px-4 py-2 text-[13px] font-semibold text-[var(--muted)] hover:text-[var(--ink)]">
              Yenidən cəhd et
            </button>
          </div>
        )}

        {!failed && !loading && list.length === 0 && (
          <div className="rounded-[16px] bg-[var(--tint)] p-5 text-center text-[14px] text-[var(--muted)]">
            Bu filtrə uyğun psixoloq tapılmadı — filtrləri dəyiş.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => (
            <PsyCardView key={p.id} p={p} onBook={setBooking} />
          ))}
        </div>
      </div>

      <TipNote>
        Hər psixoloqun boş saatları təqvimdən gəlir — dolu saatlar görünür amma seçilə bilməz.
        Bron göndərəndən sonra psixoloq qəbul edənə qədər status &quot;gözləyir&quot;; cavab
        &quot;Seanslarım&quot; bölməsində görünür.
      </TipNote>

      {/* Bron modalı */}
      {booking && (
        <BookingModal
          p={booking}
          onClose={() => setBooking(null)}
          onBooked={() => setView('seanslarim')}
        />
      )}
    </div>
  )
}

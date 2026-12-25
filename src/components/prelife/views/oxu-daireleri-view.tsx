'use client'

// OXU DAİRƏLƏRİ / KULUBLAR — bölmə 7 (ictimai tərəf).
//   • "Kulub yarat": ad, mövzu, tür, kimlərə tövsiyə, kitab, tarix, saat,
//     yer VEYA online link, kontenjan, iştirak (hamı/qızlar/oğlanlar).
//   • Baş admin VEYA yarım admin onaylamadan kulub görünməz.
//   • Gender qaydası profil cinsiyyətinə görə yoxlanılır.
//   • Mövzu və türə görə filtre; kontenjan dolunca qeydiyyat bağlanır.
import { useCallback, useEffect, useState } from 'react'
import { BookOpen, Clock, Hourglass, Loader2, MapPin, Plus, Users, Video, X } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'
import { usePreLife } from '@/lib/store'
import { apiJson, authHeaders } from '@/lib/client-upload'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

interface Club {
  id: string; title: string; topic: string; genre: string; recommendedFor: string
  bookTitle: string; date: string; time: string; isOnline: boolean; onlineLink: string
  placeText: string; quota: number; genderPolicy: string; genderPolicyLabel: string
  founder: string; participants: number; full: boolean; myStatus: string | null
}

const inputCls = 'w-full rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-[14px] text-[var(--ink)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--accent)]'

const MY_STATUS_LABEL: Record<string, string> = {
  pending: 'Müraciətiniz gözləyir', approved: 'İştirak edirsiniz', rejected: 'Rədd edilib',
  left: 'Ayrılmısınız', removed: 'Çıxarılmısınız',
}

export default function OxDaireleriView() {
  const { toast } = useToast()
  const authUser = usePreLife((s) => s.authUser)
  const authToken = usePreLife((s) => s.authToken)
  const [clubs, setClubs] = useState<Club[] | null>(null)
  const [topic, setTopic] = useState('')
  const [genre, setGenre] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({
    title: '', topic: '', genre: '', recommendedFor: '', bookTitle: '',
    date: '', time: '18:00', isOnline: false, onlineLink: '', placeText: '',
    quota: '10', genderPolicy: 'herkes',
  })

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (topic) params.set('topic', topic)
      if (genre) params.set('genre', genre)
      const d = await apiJson<{ clubs: Club[] }>(`/api/clubs${params.toString() ? `?${params}` : ''}`, { headers: authHeaders(authToken ?? '', false) })
      setClubs(d.clubs)
    } catch { setClubs([]) }
  }, [topic, genre, authToken])
  useEffect(() => { load() }, [load])

  const topics = Array.from(new Set((clubs ?? []).map((c) => c.topic)))
  const genres = Array.from(new Set((clubs ?? []).map((c) => c.genre)))

  const create = async () => {
    if (!authToken) { toast({ title: 'Əvvəlcə giriş edin' }); return }
    if (!form.title.trim() || !form.topic.trim() || !form.genre.trim()) { toast({ title: 'Ad, mövzu və tür tələb olunur' }); return }
    setBusy(true)
    try {
      await apiJson('/api/clubs', { method: 'POST', headers: authHeaders(authToken), body: JSON.stringify(form) })
      toast({ title: 'Kulub yaradıldı ✓', description: 'Baş admin / yarım admin onayladıqdan sonra siyahıda görünəcək' })
      setShowForm(false)
      setForm({ title: '', topic: '', genre: '', recommendedFor: '', bookTitle: '', date: '', time: '18:00', isOnline: false, onlineLink: '', placeText: '', quota: '10', genderPolicy: 'herkes' })
      load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) } finally { setBusy(false) }
  }

  const join = async (c: Club) => {
    if (!authToken) { toast({ title: 'Əvvəlcə giriş edin' }); return }
    try {
      await apiJson('/api/clubs/request', { method: 'POST', headers: authHeaders(authToken), body: JSON.stringify({ clubId: c.id }) })
      toast({ title: 'Müraciət göndərildi', description: 'Təsisçi onayladıqdan sonra iştirakçı olacaqsınız' })
      load()
    } catch (e) { toast({ title: 'Müraciət alınmadı', description: (e as Error).message }) }
  }

  const leave = async (c: Club) => {
    if (!authToken) return
    try {
      await apiJson(`/api/clubs/request?clubId=${c.id}`, { method: 'DELETE', headers: authHeaders(authToken) })
      toast({ title: 'Kulubdan ayrıldınız' })
      load()
    } catch (e) { toast({ title: 'Xəta', description: (e as Error).message }) }
  }

  return (
    <div>
      <ViewHeader eyebrow="PreLife Library · Dairələr" title="Oxu Dairələri" sub="Birgə oxu kulubları — mövzu və tür üzrə filtre" />

      <div className="pl-card flex flex-wrap items-center gap-4 p-5">
        <div className="min-w-0 flex-1">
          <h2 className="text-[16.5px] font-semibold text-[var(--ink)]">Öz oxu kulubunu yarat</h2>
          <p className="mt-0.5 text-[13px] text-[var(--muted)]">Kulub onaylandıqdan sonra təsisçi kimi müraciətləri panelindən idarə edirsən.</p>
        </div>
        <button type="button" onClick={() => setShowForm(!showForm)} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--deep)] px-4 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] hover:opacity-90">
          {showForm ? <X className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} {showForm ? 'Bağla' : 'Oxu kulubu yarat'}
        </button>
      </div>

      {showForm && (
        <div className="pl-card mt-4 p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputCls} placeholder="Kulub adı" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input className={inputCls} placeholder="Mövzu (məs. Məhsuldarlıq)" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} />
            <input className={inputCls} placeholder="Janr/tür (məs. Şəxsi inkişaf)" value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
            <input className={inputCls} placeholder="Kimlərə tövsiyə olunur" value={form.recommendedFor} onChange={(e) => setForm({ ...form, recommendedFor: e.target.value })} />
            <input className={inputCls} placeholder="Oxunacaq kitab" value={form.bookTitle} onChange={(e) => setForm({ ...form, bookTitle: e.target.value })} />
            <label className="grid grid-cols-2 gap-3">
              <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} aria-label="Tarix" />
              <input type="time" className={inputCls} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} aria-label="Saat" />
            </label>
            <input className={inputCls} placeholder="Kontenjan" inputMode="numeric" value={form.quota} onChange={(e) => setForm({ ...form, quota: e.target.value })} aria-label="Kontenjan" />
            <label className="flex items-center gap-3 text-[14px] font-semibold text-[var(--ink)]">
              İştirak:
              <select className={inputCls} value={form.genderPolicy} onChange={(e) => setForm({ ...form, genderPolicy: e.target.value })} aria-label="İştirak qaydası">
                <option value="herkes">Hamı</option>
                <option value="qizlar">Yalnız qızlar</option>
                <option value="oglular">Yalnız oğlanlar</option>
              </select>
            </label>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <button type="button" data-active={!form.isOnline} onClick={() => setForm({ ...form, isOnline: false })} className="filter"><MapPin className="mr-1 inline size-3.5" aria-hidden="true" /> Yerli görüş</button>
            <button type="button" data-active={form.isOnline} onClick={() => setForm({ ...form, isOnline: true })} className="filter"><Video className="mr-1 inline size-3.5" aria-hidden="true" /> Online</button>
          </div>
          {form.isOnline ? (
            <input className={`${inputCls} mt-3`} placeholder="Online link (https://meet.google.com/...)" value={form.onlineLink} onChange={(e) => setForm({ ...form, onlineLink: e.target.value })} />
          ) : (
            <input className={`${inputCls} mt-3`} placeholder="Görüş yeri (məs. Bakı, Lerun kitab kafesi)" value={form.placeText} onChange={(e) => setForm({ ...form, placeText: e.target.value })} />
          )}
          <button type="button" disabled={busy} onClick={create} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--deep)] px-5 py-2.5 text-[14px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-50">
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />} Onaya göndər
          </button>
          <p className="mt-2 text-[12.5px] text-[var(--muted)]">
            Kulub baş admin və ya yarım admin onaylamadan siyahıda görünmür. Cinsiyyətə bağlı kulublarda
            (qızlar/oğlanlar) müraciət göndərmək üçün profildə cinsiyyət seçilməlidir (Ayarlar).
          </p>
        </div>
      )}

      {/* Filtrlər */}
      <div className="no-scrollbar -mx-1 mb-5 mt-6 flex gap-2 overflow-x-auto px-1 py-0.5">
        <button type="button" data-active={!topic && !genre} onClick={() => { setTopic(''); setGenre('') }} className="filter">Hamısı</button>
        {topics.map((t) => (
          <button key={t} type="button" data-active={topic === t} onClick={() => setTopic(topic === t ? '' : t)} className="filter">{t}</button>
        ))}
        {genres.filter((g) => !topics.includes(g)).map((g) => (
          <button key={g} type="button" data-active={genre === g} onClick={() => setGenre(genre === g ? '' : g)} className="filter">{g}</button>
        ))}
      </div>

      {/* Kulub siyahısı */}
      {clubs === null ? (
        <div className="pl-card flex items-center justify-center gap-2 p-10 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Yüklənir...</div>
      ) : clubs.length === 0 ? (
        <p className="pl-card p-8 text-center text-[14px] text-[var(--muted)]">Onaylanmış kulub yoxdur — ilk kulubu siz yaradın!</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {clubs.map((c) => {
            const pct = Math.min(100, Math.round((c.participants / c.quota) * 100))
            const canJoin = !c.myStatus || ['rejected', 'left', 'removed'].includes(c.myStatus)
            // GENDER QAYDASI (UI-da da gizlədilir; server yenidən yoxlayır):
            // uyğun olmayan istifadəçi müraciət düyməsini belə görə bilməz
            const genderBlocked = c.genderPolicy === 'qizlar' ? authUser?.gender !== 'qadin'
              : c.genderPolicy === 'oglular' ? authUser?.gender !== 'kisi' : false
            return (
              <article key={c.id} className="pl-card flex flex-col p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-[16px] font-semibold text-[var(--ink)]">{c.title}</h3>
                  <span className="tag inline-flex items-center gap-1.5" style={{ borderColor: 'color-mix(in srgb, var(--accent) 50%, transparent)', color: 'var(--accent-text)' }}>
                    <BookOpen className="size-3.5 shrink-0" aria-hidden="true" />
                    {c.genre}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] text-[var(--muted)]">Mövzu: {c.topic}{c.recommendedFor ? ` · ${c.recommendedFor} üçün` : ''}</p>
                {c.bookTitle && <p className="mt-1 text-[13px] text-[var(--muted)]">Kitab: <b className="text-[var(--ink)]">{c.bookTitle}</b></p>}

                <div className="mt-3 flex flex-col gap-1.5 text-[13px] text-[var(--ink)]">
                  <p className="flex items-center gap-2"><Clock className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />{c.date} · {c.time}</p>
                  <p className="flex items-center gap-2">
                    {c.isOnline ? <Video className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" /> : <MapPin className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />}
                    {c.isOnline ? <a href={c.onlineLink} target="_blank" rel="noreferrer" className="text-[var(--accent-text)] underline">Online görüş linki</a> : c.placeText}
                  </p>
                  <p className="flex items-center gap-2"><Users className="size-4 shrink-0 text-[var(--muted)]" aria-hidden="true" />Təsisçi: {c.founder} · {c.genderPolicyLabel}</p>
                </div>

                {/* Kontenjan barı */}
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[13px] font-semibold text-[var(--muted)]">{c.participants} / {c.quota} iştirakçı</p>
                    <p className={cn('text-[13px] font-semibold', c.full ? 'text-[var(--alert)]' : 'text-[var(--accent-text)]')}>
                      {c.full ? 'Kontenjan dolub' : `${c.quota - c.participants} yer qalıb`}
                    </p>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--tint)]" role="progressbar" aria-label={`${c.title} tutumu`} aria-valuemin={0} aria-valuemax={c.quota} aria-valuenow={c.participants}>
                    <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  {c.myStatus === 'approved' ? (
                    <>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--good)]/40 bg-[var(--good)]/10 px-3 py-1.5 text-[12.5px] font-semibold text-[var(--good)]">
                        <Users className="size-3.5" aria-hidden="true" /> {MY_STATUS_LABEL[c.myStatus]}
                      </span>
                      <button type="button" onClick={() => leave(c)} className="rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-[var(--muted)] hover:text-[var(--alert)]">Ayrıl</button>
                    </>
                  ) : c.myStatus === 'pending' ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line-strong)] px-3 py-1.5 text-[12.5px] font-semibold text-[var(--muted)]">
                      <Hourglass className="size-3.5" aria-hidden="true" /> {MY_STATUS_LABEL[c.myStatus]}
                    </span>
                  ) : genderBlocked ? (
                    <span className="text-[12.5px] font-semibold text-[var(--muted)]">
                      {authUser?.gender ? `Bu kulub ${c.genderPolicyLabel.toLowerCase()} üçündür` : `${c.genderPolicyLabel} üçündür — əvvəlcə profildə cinsiyyət seçin (Ayarlar)`}
                    </span>
                  ) : canJoin ? (
                    <button type="button" disabled={c.full} onClick={() => join(c)} className="inline-flex items-center gap-1 rounded-full bg-[var(--deep)] px-5 py-2 text-[13.5px] font-semibold text-[var(--deep-ink)] hover:opacity-90 disabled:opacity-40">
                      {c.full ? 'Qeydiyyat bağlanıb' : 'Müraciət göndər'}
                    </button>
                  ) : (
                    <span className="text-[12.5px] font-semibold text-[var(--muted)]">{MY_STATUS_LABEL[c.myStatus ?? '']}</span>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}

      <TipNote>
        Kulublar baş admin / yarım admin onayından sonra yayınlanır. Təsisçi öz kulubu üçün "Öz İşim" panelində
        müraciətləri qəbul/rədd edir, iştirakçıları görür və çıxara bilir.
      </TipNote>
    </div>
  )
}

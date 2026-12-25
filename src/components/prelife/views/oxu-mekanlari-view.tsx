'use client'

// OXU MƏKANLARI — bölmə 8 (ictimai tərəf).
// Yalnız baş admin onaylı məkanlar. Şəhər/rayon filtri. Hər məkanda orada
// keçirilən onaylı kulub görüşləri göstərilir. Rezervasyon yoxdur.
import { useEffect, useState } from 'react'
import { BookOpen, Clock, Coffee, Loader2, MapPin, Phone, Wifi } from 'lucide-react'
import { ViewHeader, TipNote } from '@/components/prelife/view-shell'

interface PlaceClub { id: string; title: string; date: string; time: string; topic: string }
interface Place {
  id: string; name: string; address: string; city: string; district: string
  workingHours: string; photos: string[]; mapUrl: string; amenities: string[]
  entryType: string; entryPrice: number; phone: string; social: string
  owner: string; clubs: PlaceClub[]
}

export default function OxMekanlariView() {
  const [places, setPlaces] = useState<Place[] | null>(null)
  const [city, setCity] = useState('')
  const [district, setDistrict] = useState('')

  useEffect(() => {
    const params = new URLSearchParams()
    if (city) params.set('city', city)
    if (district) params.set('district', district)
    fetch(`/api/places${params.toString() ? `?${params}` : ''}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => setPlaces(d.places ?? []))
      .catch(() => setPlaces([]))
  }, [city, district])

  const cities = Array.from(new Set((places ?? []).map((p) => p.city)))
  const districts = Array.from(new Set((places ?? []).filter((p) => !city || p.city === city).map((p) => p.district)))

  return (
    <div>
      <ViewHeader eyebrow="PreLife Library · Məkanlar" title="Oxu Məkanları" sub="Sakit oxu üçün məkanlar — şəhər və rayon üzrə" />

      {/* Şəhər / rayon filtri */}
      <div className="no-scrollbar -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 py-0.5">
        <button type="button" data-active={!city && !district} onClick={() => { setCity(''); setDistrict('') }} className="filter">Hamısı</button>
        {cities.map((c) => (
          <button key={c} type="button" data-active={city === c && !district} onClick={() => { setCity(city === c ? '' : c); setDistrict('') }} className="filter">{c}</button>
        ))}
        {districts.filter((d) => city).map((d) => (
          <button key={d} type="button" data-active={district === d} onClick={() => setDistrict(district === d ? '' : d)} className="filter">{city} · {d}</button>
        ))}
      </div>

      {places === null ? (
        <div className="pl-card flex items-center justify-center gap-2 p-10 text-[14px] text-[var(--muted)]"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Yüklənir...</div>
      ) : places.length === 0 ? (
        <div className="pl-card p-8 text-center">
          <MapPin className="mx-auto size-8 text-[var(--muted)]" aria-hidden="true" />
          <p className="mt-3 text-[15px] font-semibold text-[var(--ink)]">Bu filtre üzrə məkan tapılmadı</p>
          <p className="mt-1 text-[13.5px] text-[var(--muted)]">Məkan sahibləri "Öz İşim → Məkanlarım" bölməsindən məkan əlavə edir; baş admin onaylayandan sonra burada görünür.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {places.map((p) => (
            <article key={p.id} className="pl-card flex flex-col overflow-hidden">
              <div className="relative aspect-[16/10] bg-[var(--tint)]">
                {p.photos[0] ? (
                  <img src={p.photos[0]} alt={p.name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center text-[var(--muted)]"><BookOpen className="size-9" aria-hidden="true" /></span>
                )}
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[var(--surface)]/90 px-3 py-1 text-[12.5px] font-bold text-[var(--accent-text)] backdrop-blur">
                  {p.entryType === 'pulsuz' ? 'Ödənişsiz giriş' : `Giriş ${p.entryPrice} ₼`}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-[16.5px] font-semibold text-[var(--ink)]">{p.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[var(--muted)]">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  {p.city}, {p.district} — {p.address}
                </p>
                {p.workingHours && (
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[var(--muted)]">
                    <Clock className="size-3.5 shrink-0" aria-hidden="true" /> {p.workingHours}
                  </p>
                )}
                {p.phone && (
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[var(--muted)]">
                    <Phone className="size-3.5 shrink-0" aria-hidden="true" /> {p.phone}
                  </p>
                )}

                {/* İmkânlar */}
                {p.amenities.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {p.amenities.map((a) => (
                      <span key={a} className="tag inline-flex items-center gap-1">
                        {a === 'Wi-Fi' ? <Wifi className="size-3" aria-hidden="true" /> : a === 'Çay-kahve' ? <Coffee className="size-3" aria-hidden="true" /> : null}
                        {a}
                      </span>
                    ))}
                  </div>
                )}

                {/* Bu məkandakı kulub görüşləri */}
                {p.clubs.length > 0 && (
                  <div className="mt-3 rounded-[12px] border border-[var(--line)] bg-[var(--tint)] p-3">
                    <p className="text-[11.5px] font-bold uppercase tracking-wide text-[var(--muted)]">Bu məkandakı kulub görüşləri</p>
                    <ul className="mt-1.5 space-y-1">
                      {p.clubs.map((c) => (
                        <li key={c.id} className="flex items-center justify-between gap-2 text-[13px]">
                          <span className="min-w-0 truncate font-semibold text-[var(--ink)]">{c.title}</span>
                          <span className="shrink-0 text-[12px] text-[var(--muted)]">{c.date} {c.time}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-auto flex items-center gap-2 pt-4">
                  {p.mapUrl && (
                    <a href={p.mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-[var(--line-strong)] px-3.5 py-1.5 text-[12.5px] font-semibold text-[var(--ink)] hover:border-[var(--accent)]">
                      <MapPin className="size-3.5" aria-hidden="true" /> Xəritədə gör
                    </a>
                  )}
                  {p.social && (
                    <a href={p.social} target="_blank" rel="noreferrer" className="text-[12.5px] font-semibold text-[var(--accent-text)] hover:underline">sosial media</a>
                  )}
                  <span className="ml-auto text-[12px] text-[var(--muted)]">Sahib: {p.owner}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <TipNote>
        Məkan rezervasyonu yoxdur — yalnız məlumat və kulub görüşləri göstərilir. Yer sahibi olmaq üçün baş adminə
        müraciət edin; onaylandıqdan sonra məkanlarınız burada görünür.
      </TipNote>
    </div>
  )
}

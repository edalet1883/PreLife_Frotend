'use client'

import { usePreLife } from '@/lib/store'
import { NAV_GROUPS, groupOfView } from './sidebar'
import { GROUP_IMAGE } from './group-images'

/**
 * Hər bölmənin özünə məxsus qısa tagline-i — hero bandının alt yazısı.
 */
const TAGLINE: Record<string, string> = {
  idman: 'Bədəni qur, intizamı saxla.',
  qidalanma: 'Boşqabda tarazlıq, həyatda enerji.',
  psixologiya: 'Zehin də əzələkdir.',
  kitablar: 'Hər kitab bir addımdır.',
  abunelik: 'Bir abunəlik — üç sahə.',
}

/**
 * Bölmə hero bandı — məzmunun ən üstündə görünür.
 * Hər bölmənin ÖZ şəkli fon kimi göstərilir (istifadəçinin yüklədiyi
 * fotolar), üzərinə bölmə adı, tagline və hazırki səhifə çipi düşür.
 * Fon rənginə doğru yumşaq keçid mətnin hər mövzuda oxunaqlı
 * qalmasına şərait yaradır. Ayarlar səhifəsində gizlədilir.
 */
export function SectionHero() {
  const view = usePreLife((s) => s.view)
  const dark = usePreLife((s) => s.dark)

  // Ayarlar — fərdi səhifədir, bölmə hero-su yoxdur
  if (view === 'ayarlar') return null

  const g = NAV_GROUPS.find((x) => x.id === groupOfView(view))
  if (!g) return null
  const img = (GROUP_IMAGE[g.id] ?? GROUP_IMAGE.idman)[dark ? 'dark' : 'light']
  const page = g.items.find((i) => i.id === view)

  return (
    <section
      aria-label={`${g.label} bölməsi`}
      className="relative mb-6 h-[164px] shrink-0 overflow-hidden rounded-[var(--r-xl)] border border-[var(--line)] shadow-[var(--shadow-1)] sm:h-[196px] lg:h-[216px]"
    >
      {/* Bölmə şəkli — yumşaq zoom ilə görünür (bölmə dəyişəndə təzədən oynayır) */}
      <img
        key={img}
        src={img}
        alt=""
        aria-hidden="true"
        decoding="async"
        draggable={false}
        className="pl-hero-img absolute inset-0 h-full w-full select-none object-cover"
      />

      {/* Fon rənginə qarışma — soldan mətn sahəsi, sağda şəkil açılır */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, var(--bg) 0%, var(--bg) 24%, color-mix(in srgb, var(--bg) 82%, transparent) 44%, color-mix(in srgb, var(--bg) 34%, transparent) 64%, transparent 80%)',
        }}
      />
      {/* Aşağıdakı yumşaq örtük — kiçik ekranda mətn həmişə oxunaqlı */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, color-mix(in srgb, var(--bg) 58%, transparent) 0%, transparent 52%)',
        }}
      />

      {/* Mətn — bölmə adı və tagline */}
      <div className="relative z-10 flex h-full max-w-[75%] flex-col justify-end p-5 sm:max-w-[60%] sm:p-6 lg:p-7">
        <p className="pl-eyebrow">
          <i aria-hidden="true" />
          {g.hint}
        </p>
        <h2 className="mt-1.5 text-[26px] font-semibold leading-tight tracking-tight text-[var(--ink)] sm:text-3xl">
          {g.label}
        </h2>
        <p className="mt-1 text-[14px] font-medium text-[var(--muted)]">{TAGLINE[g.id] ?? ''}</p>
      </div>

      {/* Hazırki səhifə çipi — sağ yuxarı küncdə */}
      {page && (
        <span className="absolute right-4 top-4 z-10 max-w-[55%] truncate rounded-full border border-[var(--line-strong)] bg-[var(--surface)]/75 px-3 py-1 text-[12px] font-semibold text-[var(--ink)] shadow-[var(--shadow-1)] backdrop-blur-sm sm:right-5 sm:top-5">
          {page.label}
        </span>
      )}
    </section>
  )
}

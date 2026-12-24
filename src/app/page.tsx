'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import { usePreLife, hydrateStore } from '@/lib/store'
import { applySectionTheme } from '@/lib/section-theme'
import { Sidebar, MobileTopBar, SidebarExpandRow, groupOfView } from '@/components/prelife/sidebar'
import { SideAmbience } from '@/components/prelife/side-ambience'
import { AiWidget } from '@/components/prelife/ai-widget'
import { MainFooter } from '@/components/prelife/view-shell'
import { cn } from '@/lib/utils'

/**
 * Bütün görünümlər lazy yüklənir — ilk açılış yüngül və ani olur.
 * Hər görünüşün kodu (recharts, lodash daxil) yalnız o menyu açılanda
 * yüklənir → sürətli ilk render, rəvan keçidlər.
 */
const ViewSkeleton = (
  <div className="flex min-h-[50vh] items-center justify-center" aria-busy="true" aria-live="polite">
    <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
      <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
      <span>Yüklənir...</span>
    </div>
  </div>
)

const PlanView = dynamic(() => import('@/components/prelife/views/plan-view'), { loading: () => ViewSkeleton, ssr: false })
const InkisafView = dynamic(() => import('@/components/prelife/views/inkisaf-view'), { loading: () => ViewSkeleton, ssr: false })
const ShopView = dynamic(() => import('@/components/prelife/views/shop-view'), { loading: () => ViewSkeleton, ssr: false })
const ZallarView = dynamic(() => import('@/components/prelife/views/zallar-view'), { loading: () => ViewSkeleton, ssr: false })
const BugunkiMenuView = dynamic(() => import('@/components/prelife/views/bugunki-menu-view'), { loading: () => ViewSkeleton, ssr: false })
const QidaPlanlariView = dynamic(() => import('@/components/prelife/views/qida-planlari-view'), { loading: () => ViewSkeleton, ssr: false })
const ReseptlerView = dynamic(() => import('@/components/prelife/views/reseptler-view'), { loading: () => ViewSkeleton, ssr: false })
const MehsulZallariView = dynamic(() => import('@/components/prelife/views/mehsul-zallari-view'), { loading: () => ViewSkeleton, ssr: false })
const DietoloqlarView = dynamic(() => import('@/components/prelife/views/dietoloqlar-view'), { loading: () => ViewSkeleton, ssr: false })
const PsixoloqlarView = dynamic(() => import('@/components/prelife/views/psixoloqlar-view'), { loading: () => ViewSkeleton, ssr: false })
const SeanslarimView = dynamic(() => import('@/components/prelife/views/seanslarim-view'), { loading: () => ViewSkeleton, ssr: false })
const EhvalimView = dynamic(() => import('@/components/prelife/views/ehvalim-view'), { loading: () => ViewSkeleton, ssr: false })
const GundelikView = dynamic(() => import('@/components/prelife/views/gundelik-view'), { loading: () => ViewSkeleton, ssr: false })
const MesqlerView = dynamic(() => import('@/components/prelife/views/mesqler-view'), { loading: () => ViewSkeleton, ssr: false })
const MeditasiyaView = dynamic(() => import('@/components/prelife/views/meditasiya-view'), { loading: () => ViewSkeleton, ssr: false })
const TdbVideolariView = dynamic(() => import('@/components/prelife/views/tdb-videolari-view'), { loading: () => ViewSkeleton, ssr: false })
const ProqramlarView = dynamic(() => import('@/components/prelife/views/proqramlar-view'), { loading: () => ViewSkeleton, ssr: false })
const SecilmisKitablarView = dynamic(() => import('@/components/prelife/views/secilmis-kitablar-view'), { loading: () => ViewSkeleton, ssr: false })
const KolleksiyalarView = dynamic(() => import('@/components/prelife/views/kolleksiyalar-view'), { loading: () => ViewSkeleton, ssr: false })
const OxDaireleriView = dynamic(() => import('@/components/prelife/views/oxu-daireleri-view'), { loading: () => ViewSkeleton, ssr: false })
const OxMekanlariView = dynamic(() => import('@/components/prelife/views/oxu-mekanlari-view'), { loading: () => ViewSkeleton, ssr: false })
const AbunelikView = dynamic(() => import('@/components/prelife/views/abunelik-view'), { loading: () => ViewSkeleton, ssr: false })
const AyarlarView = dynamic(() => import('@/components/prelife/views/ayarlar-view'), { loading: () => ViewSkeleton, ssr: false })
const KabinetView = dynamic(() => import('@/components/prelife/views/kabinet-view'), { loading: () => ViewSkeleton, ssr: false })
const OzIsimView = dynamic(() => import('@/components/prelife/views/oz-isim-view'), { loading: () => ViewSkeleton, ssr: false })

/**
 * Giriş sistemi yoxdur — sayt birbaşa açılır.
 * Bütün məzmun statik placeholder datadır, bir dəstə yüklənir →
 * menyu keçidləri ani olur.
 */
export default function Page() {
  const { view, sidebarOpen } = usePreLife()

  useEffect(() => {
    hydrateStore()
  }, [])

  // Aktiv görünüşə uyğun bölmə mövzusu (vurğu rəngləri)
  useEffect(() => {
    applySectionTheme(view, groupOfView(view))
  }, [view])

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      {/* Kənar ambiyent — menyu yığılıykən SAĞ tərəfdə görünür */}
      <SideAmbience />
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        <main
          className={cn(
            'flex w-full flex-1 flex-col px-4 py-6 sm:px-6 lg:py-8',
            // Menyu AÇIQ → məzmun sidebar-dan sonra bütün eni tutur.
            // Menyu YIĞILI → məzmun SOLA sürüşür, ölçüsü DƏYİŞMİR
            // (en = menyu açıq vaxtıki eyni en), sağda qalan zolaqda şəkil.
            // Açarkən max-width dəyişməsi 300ms gecikir — sidebar
            // açılan kimi məzmun reflow etmir, yalnız sağa sürüşür.
            sidebarOpen
              ? 'mx-auto max-w-[2400px] transition-[max-width] delay-300 duration-[1ms] ease-[var(--ease)]'
              : 'max-w-full lg:max-w-[min(2400px,calc(100vw-300px))]'
          )}
        >
          {!sidebarOpen && <SidebarExpandRow />}
          {view === 'plan' && <PlanView />}
          {view === 'inkisaf' && <InkisafView />}
          {view === 'qida-elaveleri' && <ShopView config="supplements" />}
          {view === 'aksesuarlar' && <ShopView config="accessories" />}
          {view === 'alerler' && <ShopView config="equipment" />}
          {view === 'zallar' && <ZallarView />}
          {view === 'bugunki-menu' && <BugunkiMenuView />}
          {view === 'qida-planlari' && <QidaPlanlariView />}
          {view === 'reseptler' && <ReseptlerView />}
          {view === 'mehsul-zallari' && <MehsulZallariView />}
          {view === 'dietoloqlar' && <DietoloqlarView />}
          {view === 'psixoloqlar' && <PsixoloqlarView />}
          {view === 'seanslarim' && <SeanslarimView />}
          {view === 'ehvalim' && <EhvalimView />}
          {view === 'gundelik' && <GundelikView />}
          {view === 'mesqler' && <MesqlerView />}
          {view === 'meditasiya' && <MeditasiyaView />}
          {view === 'tdb-videolari' && <TdbVideolariView />}
          {view === 'proqramlar' && <ProqramlarView />}
          {view === 'secilmis-kitablar' && <SecilmisKitablarView />}
          {view === 'kolleksiyalar' && <KolleksiyalarView />}
          {view === 'oxu-daireleri' && <OxDaireleriView />}
          {view === 'oxu-mekanlari' && <OxMekanlariView />}
          {view === 'abunelik' && <AbunelikView />}
          {view === 'ayarlar' && <AyarlarView />}
          {view === 'kabinet' && <KabinetView />}
          {view === 'oz-isim' && <OzIsimView />}
          <MainFooter />
        </main>
      </div>
      <AiWidget />
    </div>
  )
}

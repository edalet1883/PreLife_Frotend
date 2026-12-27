# PreLife

İdman, qidalanma, psixologiya və kitablar üzrə şəxsi inkişaf platforması — Next.js 16 (App Router) ilə hazırlanmış tam funksional veb tətbiqi.

## Imkanlar

- **Giriş sistemi (OTP)** — bütün sayt bölümləri yalnız doğrulamadan sonra görünür: parol → e-poçta 6 rəqəmli kod → sayt açılır (SMTP qoşulmayınca demo rejimi: kod ekranda göstərilir)
- **Öz İşim (yetkililer üçün)** — yalnız yetkili rollar və baş admin görür. Psixoloq: seanslar, təqvim, müştərilər, gəlir, profil, doğrulama, bildirişlər, vəzifələr. Dietoloq: eyni tam panel + özəl tablar — danışan anketləri və gün-öyün bazında yemək planları. İdman mütəxəssisi / kitablar kuratoru: bildirişlər + adminin təyin etdiyi vəzifələr
- **Psixoloq kataloqu** — yalnız baş admin onaylı profillər; alan, format, dil, qiymət, yaş grubu və terapiya növünə görə filtrlər; boş saatdan bron, Google Takvimə əlavə
- **Dietoloq kataloqu** — psixoloq axını ilə eyni; uzmanlıq filtrləri (kilo vermə, kilo alma, sporcu beslenmesi, çocuk beslenmesi), format və qiymətə görə axtarış; ilk görüş firstPrice qiyməti ilə
- **Danışan anketi + yemək planı** — müştəri öz hesabında anketini doldurur (boy, kilo, yaş, hədəf, alerjilər, xəstəliklər); dietoloq gün və öyün bazında plan yazır (kaloriya ilə) — plan danışanın hesabında görünür. GİZLİLİK: anket və planı YALNIZ danışanın özü və ÖZ dietoloqu görür — başqa dietoloqlar və hətta baş admin belə BAXA BİLMƏZ (server tərəfində qorunur)
- **Baş admin paneli** — istifadəçi axtarışı, yetkili rollarını ver / geri al (psixoloq, dietoloq, salon sahibi, satıcı, yarım admin, məkan sahibi), diplom doğrulamaları, SALON / MƏKAN / KULUB ONAYLARI (işletme sənədlərini və antrenor sertifikatlarını da görür), vəzifə idarəsi (YALNIZ toplam seans sayı — gizlilik qaydası)
- **Idman — 4. SPOR SALONU SAHİBİ** — salon yarat/redaktə (işletme sənədi yüklə; baş admin onaylamadan görünməz), günlük/aylıq/illik qiymətlər, ekipmanlar (ad + sayı: əlavə/redaktə/sil), antrenorlar (ayrı girişi YOXDUR; sertifikatı yüklə, yoxla, ONAYLA — onaysız görünməz; sertifikatı yalnız sahib və baş admin görür)
- **Market — 5. ÜRÜN SATIŞI** — məhsullar (ad, şəkil, qiymət, stok); alıcı: adet + ünvan + telefon yazır və KARTLA ödəyir (indilik DEMO provayder — test kartı: 4242 4242 4242 4242, kart məlumatı saxlanmır); statuslar: yeni → qəbul → göndərildi → teslim, ləğv (iade + stok geri). Ödənilməmiş sifariş satıcıya GETMİR; stok 0 olanda sifariş alınmır; satıcı satışlarını, 5% komissiyanı və alacağını görür. Salom sahibi də məhsul sata bilir
- **Kitablar — 6. KİTABXANA** — baş admin + YARIM ADMİN (yalnız kitabxana + kulub onayları görür); kitab: ad, müəllif, üz qabığı, açıqlama, xülasə, PDF; “Paylaşım izni var” onayı olmadan yayımlanmır; istifadəçi oxuyur və ya endirir (satış/ödünç yoxdur)
- **Kitablar — 7. OXU KULUBLARI** — hər istifadəçi kulub yarada bilər (ad, mövzu, tür, kimlərə tövsiyə, kitab, tarix, saat, yer VEYA online link, kontenjan, iştirak: hamı/qızlar/oğlanlar); baş admin VEYA yarım admin onaylamadan görünməz; gender qaydası profil cinsiyyətinə görə yoxlanılır (Ayarlar); onaydan sonra təsisçiyə yalnız O kulub üçün panel açılır: müraciətləri qəbul/rədd, iştirakçıları gör, çıxar; kontenjan dolunca qeydiyyat bağlanır; mövzu və tür üzrə filtre
- **Kitablar — 8. OXU MƏKANLARI** — məkan sahibi öz məkanını əlavə/redaktə/sil (baş admin onaylamadan görünməz); şəhər/rayon filtri, imkânlar (sessiz alan, Wi-Fi, priz, çay-kahve), ödənişsiz/ödənişli giriş, xəritə, sosial media; məkandakı onaylı kulub görüşləri göstərilir; rezervasyon yoxdur
- **Idman** — proqramlar, məşqlər (video ilə), zallar, seanslar, gündəlik plan
- **Qidalanma** — qida planları, reseptlər, bugünkü menyu, dietoloqlar
- **Psixologiya** — psixoloqlar, seanslar, nefes məşqləri, əhval portalı (TDB videoları)
- **Kitablar** — seçilmiş kitablar, oxu dairələri, oxu məkanları
- **Abunəlik & Market** — abunəlik planları, market, kolleksiyalar
- **Ayarlar** — açıq / tünd tema, animasiyalı atmosfer şəkilləri, AI köməkçi

### Demo hesablar (seed) — hər bölmə üçün ayrıca

| Bölmə / rol | E-poçt | Parol |
|-----|--------|-------|
| 👑 Baş admin (idarəetmə + onaylar) | `admin@prelife.az` | `Admin123!` |
| 🧠 Psixologiya — demo psixoloq (TAM panel) | `demo.psixoloq@prelife.az` | `Psixolog123!` |
| 🥗 Qidalanma — demo dietoloq (TAM panel) | `demo.dietoloq@prelife.az` | `Dietolog123!` |
| 🏋️ İdman — demo SALON SAHİBİ (salon + ekipman + antrenor + market) | `demo.idman@prelife.az` | `Idman123!` |
| 🛒 Market — demo SATICI (məhsullar + sifarişlər + hesabat) | `demo.satici@prelife.az` | `Satici123!` |
| 📚 Kitablar — demo YARIM ADMİN (kitabxana + kulub onayları) | `demo.kitab@prelife.az` | `Kitab123!` |
| 📖 Kitablar — demo MƏKAN SAHİBİ | `demo.mekan@prelife.az` | `Mekan123!` |
| 🥗 Dietoloq (6 nəfər, kataloq üçün) | `nurlan.diet@gmail.com` … `revan.diet@gmail.com` | `Dietolog123!` |
| 🧠 Psixoloq (8 nəfər, kataloq üçün) | `aysu.psix@gmail.com` … `kamran.psix@gmail.com` | `Psixolog123!` |
| 👤 Adi müştəri (alıcı + “Səbir və Hikmət” kulubunun TƏSİSÇİSİ) | `demo@prelife.az` | `Demo123!` |
| 📗 Oxucular (kulub təsisçisi/iştirakçı demo) | `ayla.oxucu@gmail.com` / `elvin.oxucu@gmail.com` | `Oxucu123!` |

> Yetkili rolları (psixoloq, dietoloq, salon sahibi, satıcı, yarım admin, məkan sahibi) yalnız baş admin verir və geri alır: **Öz İşim → İstifadəçilər**. Kulub təsisçisi rol isə adi istifadəçiyə də açılır — onaylı kulubu olduqda “Öz İşim → Kulublarım” paneli görünür.
>
> Tam axın testləri: `bash scripts-test/flow-test.sh` (psixoloq axını, 50 test), `bash scripts-test/diet-flow-test.sh` (dietoloq axını, 45 test) və `bash scripts-test/sections45678-test.sh` (salon + market + kitabxana + kulub + məkan, 73 test) və `bash scripts-test/verify-accounts.sh` (bütün demo hesabların parol+OTP+rol yoxlaması). Server adresi: `BASE=http://localhost:3000`. Qeyd: axın testləri bazaya test məlumatı yazır — sonradan təmiz baza üçün `rm db/custom.db && bun run db:push && node prisma/seed.mjs`.
>
> **Ödənişlər — Stripe seçilib (bölmə 5).** Render panelində `STRIPE_SECRET_KEY` (sk_test_... / sk_live_...) doldurulandan sonra Market real Stripe Checkout ilə işləyir: kart Stripe-in təhlükəsiz səhifəsində daxil edilir, sayta kart məlumatı HEÇ GƏLMİR; ödənişdən sonra istifadəçi avtomatik sayta qayıdır və sifariş təsdiqlənir; göndərilməmiş sifarişi ləğv edəndə pul Stripe-dən GERİ QAYIDIR (`/api/shop/stripe-webhook` uc-u da var). Açar DOLDURULMAYANDA avtomatik DEMO kart rejimi işləyir (test kartı: 4242 4242 4242 4242). Əlavə: `STRIPE_CURRENCY` (default azn), `STRIPE_WEBHOOK_SECRET` (imza yoxlaması, istəyə bağlı).

## Texnologiyalar

| Sahə | Alət |
|------|------|
| Framework | Next.js 16 (App Router) + TypeScript 5 |
| UI | Tailwind CSS 4, shadcn/ui (New York), Lucide ikonları, Framer Motion |
| Verilənlər bazası | Prisma ORM (SQLite) — `db/custom.db` |
| State | Zustand (client), TanStack Query (server) |
| AI | `z-ai-web-dev-sdk` — `/api/ai/chat` marşrutu |

## Qurulum

```bash
# 1. Asılılıqları quraşdır
bun install

# 2. Mühit dəyişənlərini hazırla
cp .env.example .env

# 3. Prisma klientini generasiya et
bunx prisma generate

# 4. Layihəni başlat
bun run dev
```

Sayt `http://localhost:3000` ünvanında açılacaq.

> **Qeyd:** `db/custom.db` bazası repozitoriyaya daxildir — demo məlumatlarla birlikdə hazır gəlir. Sxemi yeniləmək lazım olsa: `bun run db:push` (diqqət: `--accept-data-loss` bayrağı ilə işləyir).
>
> AI köməkçi (`/api/ai/chat`) `z-ai-web-dev-sdk` tələb edir — bu SDK üçün öz api açarınızı təqdim etməlisiniz.

## Deploy (Render.com)

Repoda `render.yaml` hazırdır — Render-da **New → Web Service** → GitHub repo-nu seçin, qalan parametrlər avtomatik tətbiq olunacaq:

- **Runtime:** Node (24)
- **Build:** `npm ci && npx prisma db push --skip-generate && npm run build`
- **Start:** `npm start` (standalone server: `node .next/standalone/server.js`)

Əl ilə yaradılmış service üçün Render dashboard-da eyni Build/Start əmrlərini təyin edin və `NODE_VERSION=24` əlavə edin.

> **SQLite qeydi:** Render-ın diskini (persistent disk) əlavə etməyincə bazaya yazılan məlumatlar hər yenidən deployda sıfırlanır (repo-dakı demo data bərpa olunur). Saytın əsas məzmunu statik olduğundan bu deployment-i pozmur.

## Qovluq strukturu

```
prisma/            # Prisma sxemi (SQLite)
db/                # Verilənlər bazası faylı (custom.db)
public/
  images/          # Şəkillər (atmosfer, kitablar, market, avadanlıq...)
  videos/          # Məşq videoları və TDB (əhval) videoları
src/
  app/             # App Router: səhifələr + API marşrutları
  components/
    prelife/       # PreLife-özəl komponentlər və görünüşlər (views)
    ui/            # shadcn/ui komponentləri
  hooks/           # Custom hooklar
  lib/             # db, store (Zustand), data, utils
```

## Lisenziya

Şəxsi layihə — PreLife © 2026

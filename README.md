# PreLife

İdman, qidalanma, psixologiya və kitablar üzrə şəxsi inkişaf platforması — Next.js 16 (App Router) ilə hazırlanmış tam funksional veb tətbiqi.

## Imkanlar

- **Giriş sistemi (OTP)** — bütün sayt bölümləri yalnız doğrulamadan sonra görünür: parol → e-poçta 6 rəqəmli kod → sayt açılır (SMTP qoşulmayınca demo rejimi: kod ekranda göstərilir)
- **Öz İşim (yetkililer üçün)** — yalnız yetkili rollar və baş admin görür. Psixoloq: seanslar, təqvim, müştərilər, gəlir, profil, doğrulama, bildirişlər, vəzifələr. Dietoloq: eyni tam panel + özəl tablar — danışan anketləri və gün-öyün bazında yemək planları. İdman mütəxəssisi / kitablar kuratoru: bildirişlər + adminin təyin etdiyi vəzifələr
- **Psixoloq kataloqu** — yalnız baş admin onaylı profillər; alan, format, dil, qiymət, yaş grubu və terapiya növünə görə filtrlər; boş saatdan bron, Google Takvimə əlavə
- **Dietoloq kataloqu** — psixoloq axını ilə eyni; uzmanlıq filtrləri (kilo vermə, kilo alma, sporcu beslenmesi, çocuk beslenmesi), format və qiymətə görə axtarış; ilk görüş firstPrice qiyməti ilə
- **Danışan anketi + yemək planı** — müştəri öz hesabında anketini doldurur (boy, kilo, yaş, hədəf, alerjilər, xəstəliklər); dietoloq gün və öyün bazında plan yazır (kaloriya ilə) — plan danışanın hesabında görünür. GİZLİLİK: anket və planı YALNIZ danışanın özü və ÖZ dietoloqu görür — başqa dietoloqlar və hətta baş admin belə BAXA BİLMƏZ (server tərəfində qorunur)
- **Baş admin paneli** — istifadəçi axtarışı, yetkili rollarını ver / geri al (psixoloq, dietoloq, idman mütəxəssisi, kitablar kuratoru), diplom doğrulamaları, vəzifə idarəsi (YALNIZ toplam seans sayı — gizlilik qaydası)
- **Idman** — proqramlar, məşqlər (video ilə), zallar, seanslar, gündəlik plan
- **Qidalanma** — qida planları, reseptlər, bugünkü menyu, dietoloqlar
- **Psixologiya** — psixoloqlar, seanslar, nefes məşqləri, əhval portalı (TDB videoları)
- **Kitablar** — seçilmiş kitablar, oxu dairələri, oxu məkanları
- **Abunəlik & Market** — abunəlik planları, market, kolleksiyalar
- **Ayarlar** — açıq / tünd tema, animasiyalı atmosfer şəkilləri, AI köməkçi

### Demo hesablar (seed) — hər bölmə üçün ayrıca

| Bölmə / rol | E-poçt | Parol |
|-----|--------|-------|
| 👑 Baş admin (idarəetmə) | `admin@prelife.az` | `Admin123!` |
| 🧠 Psixologiya — demo psixoloq (TAM panel) | `demo.psixoloq@prelife.az` | `Psixolog123!` |
| 🥗 Qidalanma — demo dietoloq (TAM panel) | `demo.dietoloq@prelife.az` | `Dietolog123!` |
| 🥗 Dietoloq (6 nəfər, kataloq üçün) | `nurlan.diet@gmail.com` … `revan.diet@gmail.com` | `Dietolog123!` |
| 🏋️ İdman — demo idman mütəxəssisi | `demo.idman@prelife.az` | `Idman123!` |
| 📚 Kitablar — demo kitab kuratoru | `demo.kitab@prelife.az` | `Kitab123!` |
| 🧠 Psixoloq (8 nəfər, kataloq üçün) | `aysu.psix@gmail.com` … `kamran.psix@gmail.com` | `Psixolog123!` |
| 👤 Adi müştəri (bütün bölümlər) | `demo@prelife.az` | `Demo123!` |

> Yetkili rolları (psixoloq, dietoloq, idman mütəxəssisi, kitablar kuratoru) yalnız baş admin verir və geri alır: **Öz İşim → İstifadəçilər**. Psixoloqun / dietoloqun doğrulaması (diplom/sertifikat) onaylanana qədər profil kataloqda görünmür və görüş qəbul edilmir. Rol verilən kimi “Öz İşim” bölməsi avtomatik açılır.
>
> Tam axın testləri: `bash scripts-test/flow-test.sh` (psixoloq axını, 50 test) və `bash scripts-test/diet-flow-test.sh` (dietoloq axını: kataloq → bron → anket → yemək planı → gizlilik → gəlir → 24 saat qaydası, 45 test). Server adresi: `BASE=http://localhost:3000`.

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
- **Build:** `npm ci && npm run build`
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

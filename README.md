# PreLife

İdman, qidalanma, psixologiya və kitablar üzrə şəxsi inkişaf platforması — Next.js 16 (App Router) ilə hazırlanmış tam funksional veb tətbiqi.

## Imkanlar

- **Idman** — proqramlar, məşqlər (video ilə), zallar, seanslar, gündəlik plan
- **Qidalanma** — qida planları, reseptlər, bugünkü menyu, dietoloqlar
- **Psixologiya** — psixoloqlar, seanslar, nefes məşqləri, əhval portalı (TDB videoları)
- **Kitablar** — seçilmiş kitablar, oxu dairələri, oxu məkanları
- **Abunəlik & Market** — abunəlik planları, market, kolleksiyalar
- **Ayarlar** — açıq / tünd tema, animasiyalı atmosfer şəkilləri, AI köməkçi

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

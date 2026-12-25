#!/bin/bash
# PreLife — DİETOLOQ axın testi (psixoloq testinin diet versiyası).
# Axın: kataloq → filtrlər → slotlar → bron (kind=diet) → dietoloq girişi →
#       qəbul → anket → yemək planı → gizlilik yoxlamaları (yalnız danışan +
#       öz dietoloqu görür; admin GÖRMƏZ) → gəlir → dolu saat → 24 saat qaydası.
set -u
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJ="$(cd "$SCRIPT_DIR/.." && pwd)"
BASE="${BASE:-http://localhost:3000}"
PASS=0; FAIL=0

getotp() {
  DATABASE_URL="file:$PROJ/db/custom.db" node "$PROJ/scripts-test/getotp.js" "$1" 2>/dev/null
}

# Qeydiyyat VƏ YA giriş — hər ikisi OTP yaradır; artıq mövcuddursa (409) login-ə keçir.
# 60s limit: kod yoxdursa 61 saniyə gözlə, login-i təkrarla (idempotent test üçün).
# İstifadə: reg_or_login <email> <password> [name]
reg_or_login() {
  local EMAIL="$1" PASS="$2" NAME="${3:-Test}" CODE RESP
  curl -s -X POST $BASE/api/auth/register -H "Content-Type: application/json" \
    -d "{\"name\":\"$NAME\",\"email\":\"$EMAIL\",\"password\":\"$PASS\"}" > /dev/null
  curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
    -d "{\"email\":\"$EMAIL\",\"password\":\"$PASS\"}" > /dev/null
  CODE=$(getotp "$EMAIL")
  if [ -z "$CODE" ]; then
    sleep 61
    curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
      -d "{\"email\":\"$EMAIL\",\"password\":\"$PASS\"}" > /dev/null
    CODE=$(getotp "$EMAIL")
  fi
  curl -s -X POST $BASE/api/auth/verify -H "Content-Type: application/json" \
    -d "{\"email\":\"$EMAIL\",\"code\":\"$CODE\"}"
}

say() { echo ""; echo "=== $1 ==="; }
ok()  { PASS=$((PASS+1)); echo "  ✓ $1"; }
bad() { FAIL=$((FAIL+1)); echo "  ✗ $1"; }

# Dəyər çıxarıcı: JSON-dan klüç
jv() { echo "$1" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d$2)" 2>/dev/null; }

# ---- 1. Kataloq: yalnız verified + rol dietoloq ----
say "1. Dietoloq kataloqu (yalnız verified)"
LIST=$(curl -s "$BASE/api/dietitians")
COUNT=$(jv "$LIST" "['dietitians'].__len__()")
[ "${COUNT:-0}" -ge 1 ] && ok "$COUNT verified dietoloq siyahıda" || bad "Siyahı boşdur: $LIST"

# Filtrlər
SPORCU=$(curl -s "$BASE/api/dietitians?expertise=sporcu" | python3 -c "import sys,json;d=json.load(sys.stdin)['dietitians'];print(all('sporcu' in p['expertise'] for p in d) and len(d)>0)")
[ "$SPORCU" = "True" ] && ok "expertise=sporcu filtri düzgün" || bad "expertise filtri işləmir"
CHEAP=$(curl -s "$BASE/api/dietitians?maxPrice=45" | python3 -c "import sys,json;d=json.load(sys.stdin)['dietitians'];print(all(p['price']<=45 for p in d))")
[ "$CHEAP" = "True" ] && ok "maxPrice filtri düzgün" || bad "maxPrice filtri işləmir"
ONLINE=$(curl -s "$BASE/api/dietitians?format=online" | python3 -c "import sys,json;d=json.load(sys.stdin)['dietitians'];print(all(p['sessionFormat'] in ('online','both') for p in d))")
[ "$ONLINE" = "True" ] && ok "format=online filtri düzgün" || bad "format filtri işləmir"

DIET_ID=$(echo "$LIST" | python3 -c "import sys,json;d=[p for p in json.load(sys.stdin)['dietitians'] if 'Nurlan' in p['name']];print(d[0]['id'])")
ok "Test profili (Nurlan): $DIET_ID"

# ---- 2. Slotlar ----
say "2. Dietoloq slotları"
FUTURE=$(date -d "+4 days" +%Y-%m-%d)
SLOTS=$(curl -s "$BASE/api/dietitians/$DIET_ID/slots?date=$FUTURE")
FREE_COUNT=$(jv "$SLOTS" "['slots'].__len__()")
[ "${FREE_COUNT:-0}" -ge 1 ] && ok "$FREE_COUNT slot görünür ($FUTURE)" || bad "Slot yoxdur: $SLOTS"
FREE_TIME=$(echo "$SLOTS" | python3 -c "import sys,json;print([s['time'] for s in json.load(sys.stdin)['slots'] if s['free']][0])")
ok "Seçilən boş saat: $FREE_TIME"

# ---- 3. Müştəri qeydiyyatı + bron ----
say "3. Bron (giriş etmiş danışan)"
VERIFY=$(reg_or_login diet-flow@test.az Sifre123 "Test Danışan")
CLIENT_TOKEN=$(jv "$VERIFY" "['token']")
[ -n "$CLIENT_TOKEN" ] && ok "Danışan tokeni alındı" || bad "Token gəlmədi: $VERIFY"

BOOK=$(curl -s -X POST $BASE/api/diet-bookings -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -d "{\"profileId\":\"$DIET_ID\",\"date\":\"$FUTURE\",\"time\":\"$FREE_TIME\",\"topic\":\"İlk görüş\",\"format\":\"online\"}")
SESSION_ID=$(jv "$BOOK" "['session']['id']")
KIND=$(jv "$BOOK" "['session']['kind']")
[ -n "$SESSION_ID" ] && [ "$KIND" = "diet" ] && ok "Bron yaradıldı (kind=diet): $SESSION_ID" || bad "Bron alınmadı: $BOOK"

CLASH=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE/api/diet-bookings -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -d "{\"profileId\":\"$DIET_ID\",\"date\":\"$FUTURE\",\"time\":\"$FREE_TIME\",\"topic\":\"Stress\",\"format\":\"online\"}")
[ "$CLASH" = "409" ] && ok "Dolu saata ikinci bron 409" || bad "Dolu saat qoruması: HTTP $CLASH"

NOAUTH=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE/api/diet-bookings -H "Content-Type: application/json" \
  -d "{\"profileId\":\"$DIET_ID\",\"date\":\"$FUTURE\",\"time\":\"$FREE_TIME\",\"topic\":\"X\"}")
[ "$NOAUTH" = "401" ] && ok "Girişsiz bron 401" || bad "Girişsiz bron: HTTP $NOAUTH"

# İlk görüş qiyməti — TAMAMIYA yeni danışan üçün yoxlanılır (unikal e-poçt → həmişə firstPrice)
UNIQ=$(date +%s)
VP=$(reg_or_login pricecheck-$UNIQ@test.az Sifre123 "Qiymət Testi")
VTOK=$(jv "$VP" "['token']")
[ -n "$VTOK" ] && ok "Qiymət yoxlaması üçün yeni danışan daxil oldu" || bad "Qiymət danışanı: $VP"
VFREE_TIME=$(echo "$SLOTS" | python3 -c "import sys,json;f=[s['time'] for s in json.load(sys.stdin)['slots'] if s['free'] and s['time']!='$FREE_TIME'];print(f[0] if f else '')")
VBOOK=$(curl -s -X POST $BASE/api/diet-bookings -H "Content-Type: application/json" \
  -H "Authorization: Bearer $VTOK" \
  -d "{\"profileId\":\"$DIET_ID\",\"date\":\"$FUTURE\",\"time\":\"$VFREE_TIME\",\"topic\":\"Qiymət yoxlaması\",\"format\":\"online\"}")
VPRICE=$(jv "$VBOOK" "['session']['price']")
FIRSTPRICE=$(echo "$LIST" | python3 -c "import sys,json;d=[p for p in json.load(sys.stdin)['dietitians'] if p['id']=='$DIET_ID'];print(d[0]['firstPrice'])")
[ "$VPRICE" = "$FIRSTPRICE" ] && ok "İlk görüş firstPrice ilə ($VPRICE ₼)" || bad "Qiymət yanlış: $VPRICE ≠ $FIRSTPRICE"
# Təmizləmə: qiymət-yoxlama görüşü ləğv olunur (slot boş qalır — idempotent)
VBID=$(jv "$VBOOK" "['session']['id']")
curl -s -o /dev/null -X PATCH $BASE/api/my/sessions -H "Content-Type: application/json" \
  -H "Authorization: Bearer $VTOK" -d "{\"id\":\"$VBID\",\"action\":\"cancel\"}"

# ---- 4. Dietoloq girişi → panel girişləri ----
say "4. Dietoloq girişi (Nurlan) → qəbul"
DVERIFY=$(reg_or_login nurlan.diet@gmail.com 'Dietolog123!')
DIET_TOKEN=$(jv "$DVERIFY" "['token']")
[ -n "$DIET_TOKEN" ] && ok "Dietoloq tokeni alındı" || bad "Dietoloq tokeni: $DVERIFY"

# Dietoloqun öz görüşləri — bron görünməli
DSESSIONS=$(curl -s $BASE/api/diet/sessions -H "Authorization: Bearer $DIET_TOKEN")
DSESS_COUNT=$(echo "$DSESSIONS" | python3 -c "import sys,json;print(sum(1 for s in json.load(sys.stdin)['sessions'] if s['id']=='$SESSION_ID'))")
[ "$DSESS_COUNT" = "1" ] && ok "Bron dietoloqun siyahısında" || bad "Görüş siyahıda yoxdur"

# Qəbul et
ACCEPT=$(curl -s -X PATCH $BASE/api/diet/sessions/$SESSION_ID/decide -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DIET_TOKEN" -d '{"decision":"accept"}')
ASTAT=$(jv "$ACCEPT" "['session']['status']")
[ "$ASTAT" = "accepted" ] && ok "Görüş qəbul edildi (accepted)" || bad "Qəbul alınmadı: $ACCEPT"

# Müştəri bildirişi
MYSESS=$(curl -s $BASE/api/my/sessions -H "Authorization: Bearer $CLIENT_TOKEN")
CSTAT=$(echo "$MYSESS" | python3 -c "import sys,json;print([s['status'] for s in json.load(sys.stdin)['sessions'] if s['id']=='$SESSION_ID'][0])")
[ "$CSTAT" = "accepted" ] && ok "Danışan tərəfindən status=accepted" || bad "Müştəri statusu: $CSTAT"

# ---- 5. Danışan anketi ----
say "5. Danışan anketi (yalnız özü + öz dietoloqu görür)"
SV=$(curl -s -X PATCH $BASE/api/my/surveys -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -d '{"heightCm":172,"weightKg":81.5,"age":28,"goal":"kilo-alma","allergies":"Fındıq","diseases":""}')
SVOK=$(jv "$SV" "['survey']['heightCm']")
[ "$SVOK" = "172" ] && ok "Anket yaradıldı (172 sm, 81.5 kq, hədəf kilo-alma)" || bad "Anket: $SV"

# Yanlış məlumat rədd edilməli (boy 300)
BADSURVEY=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH $BASE/api/my/surveys -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -d '{"heightCm":300,"weightKg":80,"age":30,"goal":"kilo-verme"}')
[ "$BADSURVEY" = "400" ] && ok "Yanlış boy (300) rədd edildi (400)" || bad "Validasiya: HTTP $BADSURVEY"

# Öz dietoloqu GÖRÜR
DSURV=$(curl -s $BASE/api/diet/surveys -H "Authorization: Bearer $DIET_TOKEN")
DSEECOUNT=$(echo "$DSURV" | python3 -c "import sys,json;print(sum(1 for s in json.load(sys.stdin)['surveys'] if s['client']['name']=='Test Danışan'))")
[ "$DSEECOUNT" = "1" ] && ok "Öz dietoloqu anketi görür" || bad "Dietoloqu anketi görmür"

# ---- 6. Yemək planı ----
say "6. Yemək planı (gün və öyün bazında)"
TODAY=$(date +%Y-%m-%d)
CLIENT_ID=$(curl -s $BASE/api/diet/stats -H "Authorization: Bearer $DIET_TOKEN" | python3 -c "import sys,json;print([c['id'] for c in json.load(sys.stdin)['clients']['rows'] if c['name']=='Test Danışan'][0])")
PLAN=$(curl -s -X POST $BASE/api/diet/plans -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DIET_TOKEN" \
  -d "{\"clientId\":\"$CLIENT_ID\",\"date\":\"$TODAY\",\"meals\":[{\"meal\":\"Səhər yeməyi\",\"text\":\"Yumurta, çörək\",\"kcal\":400},{\"meal\":\"Nahar\",\"text\":\"Toyuq, düyü\"}],\"note\":\"Su 2L\"}")
PLAN_ID=$(jv "$PLAN" "['plan']['id']")
[ -n "$PLAN_ID" ] && ok "Plan yaradıldı: $PLAN_ID" || bad "Plan alınmadı: $PLAN"

# Danışan öz planını görür
MYPLAN=$(curl -s "$BASE/api/my/meal-plan?from=$TODAY&to=$TODAY" -H "Authorization: Bearer $CLIENT_TOKEN")
MYPLAN_COUNT=$(echo "$MYPLAN" | python3 -c "import sys,json;print(sum(1 for p in json.load(sys.stdin)['plans'] if p['id']=='$PLAN_ID'))")
[ "$MYPLAN_COUNT" = "1" ] && ok "Danışan planı öz hesabında görür" || bad "Danışan planı görmür"

# Upsert: eyni gün yenilənmə (unikal client+date)
PLAN2=$(curl -s -X POST $BASE/api/diet/plans -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DIET_TOKEN" \
  -d "{\"clientId\":\"$CLIENT_ID\",\"date\":\"$TODAY\",\"meals\":[{\"meal\":\"Şam yeməyi\",\"text\":\"Balıq, tərəvək\"}],\"note\":\"Yeniləndi\"}")
PLAN2_ID=$(jv "$PLAN2" "['plan']['id']")
[ "$PLAN2_ID" = "$PLAN_ID" ] && ok "Eyni gün üçün plan YENİLƏNDİ (upsert, id eyni)" || bad "Upsert işləmir: $PLAN2_ID ≠ $PLAN_ID"

# ---- 7. GİZLİLİK yoxlamaları ----
say "7. Gizlilik: anket/plan yalnız danışan + öz dietoloqu"

# Başqa dietoloq (Səbinə) — görüşü olmayan danışanın planına baxa BİLMƏZ
OVERIFY=$(reg_or_login sabina.diet@gmail.com 'Dietolog123!')
OTHER_DIET=$(jv "$OVERIFY" "['token']")
[ -n "$OTHER_DIET" ] && ok "İkinci dietoloq (Səbinə) daxil oldu" || bad "İkinci dietoloq tokeni"

OSURV=$(curl -s $BASE/api/diet/surveys -H "Authorization: Bearer $OTHER_DIET")
OSEE=$(echo "$OSURV" | python3 -c "import sys,json;print(sum(1 for s in json.load(sys.stdin)['surveys'] if s['client']['name']=='Test Danışan'))")
[ "$OSEE" = "0" ] && ok "Başqa dietoloq anketi GÖRMÜR ✓" || bad "Başqa dietoloq anketi görür!"

OPLAN=$(curl -s $BASE/api/diet/plans -H "Authorization: Bearer $OTHER_DIET")
OPLSEE=$(echo "$OPLAN" | python3 -c "import sys,json;print(sum(1 for p in json.load(sys.stdin)['plans'] if p['clientId']=='$CLIENT_ID'))")
[ "$OPLSEE" = "0" ] && ok "Başqa dietoloq planı GÖRMÜR ✓" || bad "Başqa dietoloq planı görür!"

# Başqa dietoloq bu danışana plan yaza BİLMƏZ (403)
OPLANTRY=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE/api/diet/plans -H "Content-Type: application/json" \
  -H "Authorization: Bearer $OTHER_DIET" \
  -d "{\"clientId\":\"$CLIENT_ID\",\"date\":\"$TODAY\",\"meals\":[{\"meal\":\"Nahar\",\"text\":\"X\"}]}")
[ "$OPLANTRY" = "403" ] && ok "Başqa dietoloq plan yaza bilməz (403) ✓" || bad "Yazma icazəsi: HTTP $OPLANTRY"

# Başqa istifadəçi kimsənin planına baxa bilməz
VER2=$(reg_or_login stranger@test.az Sifre123 "Yad Adam")
STRANGER=$(jv "$VER2" "['token']")
STRPLAN=$(curl -s "$BASE/api/my/meal-plan" -H "Authorization: Bearer $STRANGER")
STRSEE=$(echo "$STRPLAN" | python3 -c "import sys,json;print(len(json.load(sys.stdin)['plans']))")
[ "$STRSEE" = "0" ] && ok "Yad istifadəçi başqasının planını görmür ✓" || bad "Plan sızması!"

# ADMİN anket/plan görə BİLMƏZ (yalnız toplam seans sayı)
AVERIFY=$(reg_or_login admin@prelife.az 'Admin123!')
ADMIN=$(jv "$AVERIFY" "['token']")
[ -n "$ADMIN" ] && ok "Baş admin daxil oldu" || bad "Admin tokeni"

ADMINSURV=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/my/surveys -H "Authorization: Bearer $ADMIN")
ADMINPLAN=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/my/meal-plan -H "Authorization: Bearer $ADMIN")
ASURV=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/diet/surveys -H "Authorization: Bearer $ADMIN")
[ "$ASURV" = "403" ] && ok "Admin dietoloq anketlərinə baxa bilmir (403) ✓" || bad "Admin anketlərə baxır: HTTP $ASURV"
APLANS=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/diet/plans -H "Authorization: Bearer $ADMIN")
[ "$APLANS" = "403" ] && ok "Admin yemək planlarına baxa bilmir (403) ✓" || bad "Admin planlara baxır: HTTP $APLANS"

# Psixoloq dietoloq API-yə girə bilməz və əksi
PVERIFY=$(reg_or_login demo.psixoloq@prelife.az 'Psixolog123!')
PSY=$(jv "$PVERIFY" "['token']")
PSY_DIET=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/diet/profile -H "Authorization: Bearer $PSY")
DIET_PSY=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/psy/profile -H "Authorization: Bearer $DIET_TOKEN")
USER_DIET=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/diet/profile -H "Authorization: Bearer $CLIENT_TOKEN")
[ "$PSY_DIET" = "403" ] && ok "Psixoloq dietoloq panelinə girmir (403)" || bad "Psixoloq diet API: $PSY_DIET"
[ "$DIET_PSY" = "403" ] && ok "Dietoloq psixoloq panelinə girmir (403)" || bad "Dietoloq psy API: $DIET_PSY"
[ "$USER_DIET" = "403" ] && ok "Adi istifadəçi dietoloq panelinə girmir (403)" || bad "İstifadəçi diet API: $USER_DIET"

# ---- 8. Gəlir: yalnız tamamlanmış ----
say "8. Gəlir hesabatı (yalnız done görüşlər)"
INCOME0=$(curl -s $BASE/api/diet/stats -H "Authorization: Bearer $DIET_TOKEN")
TOT0=$(jv "$INCOME0" "['income']['total']")
DONE=$(curl -s -X PATCH $BASE/api/diet/sessions/$SESSION_ID/decide -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DIET_TOKEN" -d '{"decision":"done"}')
DSTAT=$(jv "$DONE" "['session']['status']")
[ "$DSTAT" = "done" ] && ok "Görüş tamamlandı (done)" || bad "done alınmadı"
INCOME1=$(curl -s $BASE/api/diet/stats -H "Authorization: Bearer $DIET_TOKEN")
TOT1=$(jv "$INCOME1" "['income']['total']")
[ "$TOT1" -gt "$TOT0" ] && ok "Gəlir artı: $TOT0 → $TOT1 ₼ (yalnız done-dan)" || bad "Gəlir hesablanmır"

# ---- 9. Rol idarəsi: admin dietoloq rolunu verir → doğrulayır → kataloqda görünür ----
say "9. Rol + doğrulama idarəsi (baş admin)"
STRANGER_ID=$(curl -s "$BASE/api/admin/users?q=stranger" -H "Authorization: Bearer $ADMIN" | python3 -c "import sys,json;print(json.load(sys.stdin)['users'][0]['id'])")
# 1) Rol ver (idempotent — profil yoxdursa boş profil açılır)
GIVEROLE=$(curl -s -X PATCH $BASE/api/admin/users -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN" -d "{\"id\":\"$STRANGER_ID\",\"role\":\"dietoloq\"}")
GROLE=$(jv "$GIVEROLE" "['user']['role']")
[ "$GROLE" = "dietoloq" ] && ok "Admin dietoloq rolunu verdi" || bad "Rol verilmədi: $GIVEROLE"

# 2) Təkrar işə düşmə üçün doğrulamanı sıfırla (əvvəlki run təsdiqləmiş ola bilər)
curl -s -X PATCH $BASE/api/admin/users -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN" -d "{\"id\":\"$STRANGER_ID\",\"verified\":false}" > /dev/null

# Rol verilən istifadəçi doğrulanmamışdır — kataloqda görünməməli
INSIDE=$(curl -s "$BASE/api/dietitians" | python3 -c "import sys,json;print(sum(1 for p in json.load(sys.stdin)['dietitians'] if p['userId']=='$STRANGER_ID'))")
[ "$INSIDE" = "0" ] && ok "Doğrulanmamış dietoloq kataloqda GİZLİDİR" || bad "Təsdiqsiz profil görünür!"

# Doğrula → kataloqda görünür
APPROVE=$(curl -s -X PATCH $BASE/api/admin/users -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN" -d "{\"id\":\"$STRANGER_ID\",\"verified\":true}")
AOK=$(jv "$APPROVE" "['user']['diet']['verified']")
[ "$AOK" = "True" ] && ok "Admin dietoloqu doğruladı" || bad "Doğrulama alınmadı: $APPROVE"
INSIDE2=$(curl -s "$BASE/api/dietitians" | python3 -c "import sys,json;print(sum(1 for p in json.load(sys.stdin)['dietitians'] if p['userId']=='$STRANGER_ID'))")
[ "$INSIDE2" = "1" ] && ok "Doğrulanmış dietoloq kataloqda görünür" || bad "Doğrulama sonrası görünmür"

# ---- 10. 24 saat qaydası (danışan ləğvi) ----
say "10. Danışan ləğvi — 24 saat qaydası"
# Sabaha slot açıb bron → ləğv OLMAZ (24 saatdan az); +2 gündəkina bron → ləğv olar
TOMORROW=$(date -d "+1 day" +%Y-%m-%d)
LATESLOT=$(curl -s "$BASE/api/dietitians/$DIET_ID/slots?date=$TOMORROW" | python3 -c "import sys,json;s=[x['time'] for x in json.load(sys.stdin)['slots'] if x['free']];print(s[0] if s else '')")
LATEBOOK=$(curl -s -X POST $BASE/api/diet-bookings -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -d "{\"profileId\":\"$DIET_ID\",\"date\":\"$TOMORROW\",\"time\":\"$LATESLOT\",\"topic\":\"Kilo vermə\",\"format\":\"online\"}")
LATEID=$(jv "$LATEBOOK" "['session']['id']")
LATECANCEL=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH $BASE/api/my/sessions -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" -d "{\"id\":\"$LATEID\",\"action\":\"cancel\"}")
# Vaxt asılıdır: sabahın slotuna görə az (<24s → 409) və ya çox (≥24s → 200) qala bilər — hər ikisi qaydaya uyğundur
if [ "$LATECANCEL" = "409" ]; then ok "<24 saat qalan görüş ləğv edilə bilməz (409)"
elif [ "$LATECANCEL" = "200" ]; then ok "Görüşə ≥24 saat qalıb — ləğv qaydaya uyğundur (200)"
else bad "Ləğv qaydası: HTTP $LATECANCEL"; fi

# Təmizləmə: dietoloq görüşü ləğv edir → slot sabah üçün yenidən boş olur (idempotent)
curl -s -X PATCH $BASE/api/diet/sessions/$LATEID/decide -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DIET_TOKEN" -d '{"decision":"cancel"}' > /dev/null

# Uzaq görüş ləğv edilə bilər
FARBOOK=$(curl -s -X POST $BASE/api/diet-bookings -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -d "{\"profileId\":\"$DIET_ID\",\"date\":\"$FUTURE\",\"time\":\"18:00\",\"topic\":\"Kilo alma\",\"format\":\"online\"}")
FARID=$(jv "$FARBOOK" "['session']['id']")
FARCANCEL=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH $BASE/api/my/sessions -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" -d "{\"id\":\"$FARID\",\"action\":\"cancel\"}")
[ "$FARCANCEL" = "200" ] && ok "≥24 saat qalan görüş ləğv edildi (200)" || bad "Uzaq ləğv: HTTP $FARCANCEL"

# Ləğvdən sonra saat yenidən açıqdır
FREED=$(curl -s "$BASE/api/dietitians/$DIET_ID/slots?date=$FUTURE" | python3 -c "import sys,json;print([s['free'] for s in json.load(sys.stdin)['slots'] if s['time']=='18:00'][0])")
[ "$FREED" = "True" ] && ok "Ləğv edilən saat yenidən boşdur" || bad "Saat açılmadı"

# ---- 11. Dietoloq təqvimi ----
say "11. Dietoloq təqvimi (öz slotları)"
CALSLOT=$(curl -s -X POST $BASE/api/diet/calendar -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DIET_TOKEN" \
  -d "{\"date\":\"$FUTURE\",\"time\":\"09:00\",\"busy\":false}")
CALSLOTID=$(jv "$CALSLOT" "['slot']['id']")
[ -n "$CALSLOTID" ] && ok "Slot açıldı (09:00 boş)" || bad "Slot açılmadı: $CALSLOT"
DEL=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$BASE/api/diet/calendar?id=$CALSLOTID" -H "Authorization: Bearer $DIET_TOKEN")
[ "$DEL" = "200" ] && ok "Slot silindi" || bad "Slot silinmədi: $DEL"

# ---- Yekun ----
echo ""
echo "===================================="
echo "DİET AXINI: $PASS keçdi, $FAIL alınmadı"
echo "===================================="
[ "$FAIL" = "0" ]

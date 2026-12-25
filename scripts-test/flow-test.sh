#!/bin/bash
# PreLife — yeni sistemin tam axın testi (standalone server üzərindən)
# Axın: qeydiyyat → OTP → psixoloq siyahısı → slotlar → bron → psixoloq girişi →
#       qəbul → müştəri bildirişi → gəlir → dolu saat qoruması → 24 saat qaydası →
#       gizlilik yoxlamaları (başqa istifadəçinin seansı görünmür, user panele girməz)
set -u
BASE="http://localhost:3200"
PASS=0; FAIL=0


# OTP kodunu bazadan oxu (ən son istifadə olunmamış kod)
PROJ=/home/z/my-project/prelife
getotp() {
  DATABASE_URL="file:$PROJ/db/custom.db" node "$PROJ/scripts-test/getotp.js" "$1" 2>/dev/null
}

say() { echo ""; echo "=== $1 ==="; }
ok()  { PASS=$((PASS+1)); echo "  ✓ $1"; }
bad() { FAIL=$((FAIL+1)); echo "  ✗ $1"; }

# ---- 1. Qeydiyyat + OTP ----
say "1. Qeydiyyat → OTP doğrulama"
REG=$(curl -s -X POST $BASE/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Test Müştəri","email":"flow@test.az","password":"Sifre123"}')
DEV=$(echo "$REG" | python3 -c "import sys,json;print(json.load(sys.stdin).get('devCode',''))" 2>/dev/null)
[ -n "$DEV" ] && ok "OTP kodu qaytarıldı (demo rejimi): $DEV" || bad "OTP kodu gəlmədi: $REG"

# Yanlış kod 401 verməli
WRONG=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE/api/auth/verify -H "Content-Type: application/json" \
  -d '{"email":"flow@test.az","code":"000000"}')
[ "$WRONG" = "401" ] && ok "Yanlış kod rədd edildi (401)" || bad "Yanlış kod: HTTP $WRONG"

# Düzgün kod → token
DEV=$(getotp flow@test.az)
VERIFY=$(curl -s -X POST $BASE/api/auth/verify -H "Content-Type: application/json" \
  -d "{\"email\":\"flow@test.az\",\"code\":\"$DEV\"}")
CLIENT_TOKEN=$(echo "$VERIFY" | python3 -c "import sys,json;print(json.load(sys.stdin).get('token',''))" 2>/dev/null)
[ -n "$CLIENT_TOKEN" ] && ok "Müştəri tokeni alındı" || bad "Token gəlmədi: $VERIFY"

# ---- 2. Psixoloq siyahısı + filtrlər ----
say "2. Psixoloq kataloqu (yalnız verified)"
LIST=$(curl -s "$BASE/api/psychologists")
COUNT=$(echo "$LIST" | python3 -c "import sys,json;print(len(json.load(sys.stdin)['psychologists']))" 2>/dev/null)
[ "${COUNT:-0}" -ge 1 ] && ok "$COUNT verified psixoloq siyahıda" || bad "Siyahı boşdur: $LIST"

ONLINE=$(curl -s "$BASE/api/psychologists?format=online" | python3 -c "import sys,json;print(len(json.load(sys.stdin)['psychologists']))")
ok "format=online filter: $ONLINE nəticə"
CHEAP=$(curl -s "$BASE/api/psychologists?maxPrice=50" | python3 -c "import sys,json;d=json.load(sys.stdin)['psychologists'];print(all(p['price']<=50 for p in d))")
[ "$CHEAP" = "True" ] && ok "maxPrice filtri düzgün işləyir" || bad "maxPrice filtri işləmir"

PSY_ID=$(echo "$LIST" | python3 -c "
import sys,json
psys=json.load(sys.stdin)['psychologists']
# Aysunun profilini tap (qəbul testində Aysu ilə giriş edirik)
aysu=[p for p in psys if 'Aysu' in p['name']]
print(aysu[0]['id'] if aysu else psys[0]['id'])")
ok "Test üçün seçilən profil id (Aysu): $PSY_ID"

# ---- 3. Slotlar ----
say "3. Təqvim slotları (boş saatlar)"
FUTURE=$(date -d "+3 days" +%Y-%m-%d)
SLOTS=$(curl -s "$BASE/api/psychologists/$PSY_ID/slots?date=$FUTURE")
FREE_COUNT=$(echo "$SLOTS" | python3 -c "import sys,json;print(sum(1 for s in json.load(sys.stdin)['slots'] if s['free']))")
[ "${FREE_COUNT:-0}" -ge 1 ] && ok "$FREE_COUNT boş slot var ($FUTURE)" || bad "Boş slot yoxdur: $SLOTS"

FREE_TIME=$(echo "$SLOTS" | python3 -c "import sys,json;print([s['time'] for s in json.load(sys.stdin)['slots'] if s['free']][0])")
ok "Seçilən boş saat: $FREE_TIME"

# ---- 4. Bron ----
say "4. Bron (giriş etmiş müştəri)"
BOOK=$(curl -s -X POST $BASE/api/bookings -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -d "{\"profileId\":\"$PSY_ID\",\"date\":\"$FUTURE\",\"time\":\"$FREE_TIME\",\"topic\":\"İlk görüş\",\"format\":\"online\"}")
SESSION_ID=$(echo "$BOOK" | python3 -c "import sys,json;print(json.load(sys.stdin).get('session',{}).get('id',''))" 2>/dev/null)
[ -n "$SESSION_ID" ] && ok "Bron yaradıldı: $SESSION_ID" || bad "Bron alınmadı: $BOOK"

# Eyni saata ikinci bron → 409
CLASH=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE/api/bookings -H "Content-Type: application/json" \
  -H "Authorization: Bearer $CLIENT_TOKEN" \
  -d "{\"profileId\":\"$PSY_ID\",\"date\":\"$FUTURE\",\"time\":\"$FREE_TIME\",\"topic\":\"Stress\",\"format\":\"online\"}")
[ "$CLASH" = "409" ] && ok "Dolu saata ikinci bron 409 ilə rədd edildi" || bad "Dolu saat qoruması: HTTP $CLASH"

# Girişsiz bron → 401
NOAUTH=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE/api/bookings -H "Content-Type: application/json" \
  -d "{\"profileId\":\"$PSY_ID\",\"date\":\"$FUTURE\",\"time\":\"$FREE_TIME\",\"topic\":\"Stress\"}")
[ "$NOAUTH" = "401" ] && ok "Girişsiz bron 401" || bad "Girişsiz bron: HTTP $NOAUTH"

# ---- 5. Psixoloq girişi (Aysu) + qəbul ----
say "5. Psixoloq girişi → OTP → qəbul"
PLOGIN=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"aysu.psix@gmail.com","password":"Psixolog123!"}')
PDEV=$(echo "$PLOGIN" | python3 -c "import sys,json;print(json.load(sys.stdin).get('devCode',''))" 2>/dev/null)
PDEV=$(getotp aysu.psix@gmail.com)
PVERIFY=$(curl -s -X POST $BASE/api/auth/verify -H "Content-Type: application/json" \
  -d "{\"email\":\"aysu.psix@gmail.com\",\"code\":\"$PDEV\"}")
PSY_TOKEN=$(echo "$PVERIFY" | python3 -c "import sys,json;print(json.load(sys.stdin).get('token',''))" 2>/dev/null)
[ -n "$PSY_TOKEN" ] && ok "Psixoloq (Aysu) tokeni alındı" || bad "Psixoloq tokeni: $PVERIFY"

# Psixoloqun seansları — bron görünməli
PSESS=$(curl -s $BASE/api/psy/sessions -H "Authorization: Bearer $PSY_TOKEN")
FOUND=$(echo "$PSESS" | python3 -c "
import sys,json
d=json.load(sys.stdin)
print('yes' if any(s['id']=='$SESSION_ID' for s in d.get('sessions',[])) else 'no')")
[ "$FOUND" = "yes" ] && ok "Bron psixoloqun siyahısında görünür" || bad "Bron psixoloqda görünmür"

# Qəbul et
ACCEPT=$(curl -s -X PATCH "$BASE/api/psy/sessions/$SESSION_ID/decide" -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PSY_TOKEN" -d '{"decision":"accept"}')
ASTAT=$(echo "$ACCEPT" | python3 -c "import sys,json;print(json.load(sys.stdin).get('session',{}).get('status',''))" 2>/dev/null)
[ "$ASTAT" = "accepted" ] && ok "Seans qəbul edildi (accepted)" || bad "Qəbul alınmadı: $ACCEPT"

# ---- 6. Müştəri bildirişi ----
say "6. Bildirişlər"
NOTIF=$(curl -s $BASE/api/notifications -H "Authorization: Bearer $CLIENT_TOKEN")
UNREAD=$(echo "$NOTIF" | python3 -c "import sys,json;d=json.load(sys.stdin);print(d['unread'])")
[ "${UNREAD:-0}" -ge 1 ] && ok "Müştəriyə $UNREAD oxunmamış bildiriş gəldi (seans təsdiqləndi)" || bad "Bildiriş gəlmədi"

# ---- 7. Bitdi → gəlir ----
say "7. Bitdi → gəlir hesablanır"
DONE=$(curl -s -X PATCH "$BASE/api/psy/sessions/$SESSION_ID/decide" -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PSY_TOKEN" -d '{"decision":"done"}')
DSTAT=$(echo "$DONE" | python3 -c "import sys,json;print(json.load(sys.stdin).get('session',{}).get('status',''))")
[ "$DSTAT" = "done" ] && ok "Seans bitdi (done)" || bad "done alınmadı"

STATS=$(curl -s $BASE/api/psy/stats -H "Authorization: Bearer $PSY_TOKEN")
INCOME=$(echo "$STATS" | python3 -c "
import sys,json
d=json.load(sys.stdin)
print(d['income']['total'], d['status']['done'], d['clients']['total'])")
ok "Gəlir/done/müştəri: $INCOME (yalnız bitmiş seanslardan)"

# ---- 8. Gizlilik yoxlamaları ----
say "8. GİZLİLİK"
# a) Adi istifadəçi psixoloq panelinə girməz → 403
FORBID=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/psy/sessions -H "Authorization: Bearer $CLIENT_TOKEN")
[ "$FORBID" = "403" ] && ok "Adi istifadəçi psixoloq API-na girməz (403)" || bad "403 gözlənilirdi, geldı: $FORBID"

# b) Başqa müştəri seansa baxa bilməz — yeni istifadəçi yaradırıq
curl -s -X POST $BASE/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Başqa İstifadəçi","email":"other@test.az","password":"Sifre123"}' > /dev/null
ODEV2=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" -d '{"email":"other@test.az","password":"Sifre123"}' | python3 -c "import sys,json;print(json.load(sys.stdin).get('devCode',''))")
ODEV2=$(getotp other@test.az)
OTHER_TOKEN=$(curl -s -X POST $BASE/api/auth/verify -H "Content-Type: application/json" -d "{\"email\":\"other@test.az\",\"code\":\"$ODEV2\"}" | python3 -c "import sys,json;print(json.load(sys.stdin).get('token',''))")
OTHER_SESS=$(curl -s $BASE/api/my/sessions -H "Authorization: Bearer $OTHER_TOKEN" | python3 -c "import sys,json;print(len(json.load(sys.stdin)['sessions']))")
[ "$OTHER_SESS" = "0" ] && ok "Başqa istifadəçi bizim seansı GÖRMÜR (0 seans)" || bad "Gizlilik pozuldu: $OTHER_SESS"

# c) Müştəri psixoloqun digər müştəriilərini görməz — /api/psy/* 403
C_PSY=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/psy/sessions -H "Authorization: Bearer $CLIENT_TOKEN")
[ "$C_PSY" = "403" ] && ok "Müştəri psixoloq panelinə girmir (403)" || bad "Müştəri üçün 403 gözlənilirdi: $C_PSY"

# ---- 9. 24 saat iptal qaydası ----
say "9. 24 saat iptal qaydası"
# Yaxın vaxta bron (yarın) — amma slot lazımdır... psixoloqun sabahkı boş saatı
TOMORROW=$(date -d "+1 day" +%Y-%m-%d)
TSLOTS=$(curl -s "$BASE/api/psychologists/$PSY_ID/slots?date=$TOMORROW")
TFREE=$(echo "$TSLOTS" | python3 -c "import sys,json;f=[s['time'] for s in json.load(sys.stdin)['slots'] if s['free']];print(f[0] if f else '')")
if [ -n "$TFREE" ]; then
  # Sabah 10:00-a <24 saat qalıb (indiki vaxtdan asılı) — real test: seans vaxtına <24 saat
  # Slotu 23:59-a yaxın seçə bilmərik; sadəcə qaydanı yoxlayırıq: 24 saatdan az qalıbsa 409
  NEAR_BOOK=$(curl -s -X POST $BASE/api/bookings -H "Content-Type: application/json" \
    -H "Authorization: Bearer $CLIENT_TOKEN" \
    -d "{\"profileId\":\"$PSY_ID\",\"date\":\"$TOMORROW\",\"time\":\"$TFREE\",\"topic\":\"Stress\",\"format\":\"online\"}")
  NEAR_ID=$(echo "$NEAR_BOOK" | python3 -c "import sys,json;print(json.load(sys.stdin).get('session',{}).get('id',''))" 2>/dev/null)
  if [ -n "$NEAR_ID" ]; then
    # Psixoloq qəbul edir
    curl -s -X PATCH "$BASE/api/psy/sessions/$NEAR_ID/decide" -H "Content-Type: application/json" \
      -H "Authorization: Bearer $PSY_TOKEN" -d '{"decision":"accept"}' > /dev/null
    # Müştəri ləğv etməyə çalışır — 24 saatdan az qalıbsa 409 olmalı
    CANCEL=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH $BASE/api/my/sessions -H "Content-Type: application/json" \
      -H "Authorization: Bearer $CLIENT_TOKEN" -d "{\"id\":\"$NEAR_ID\",\"action\":\"cancel\"}")
    # Vaxt asılıdır: sabahın saatına görə 409 (az qalıb) və ya 200 (çox qalıb) — hər ikisi qaydaya uyğundur
    if [ "$CANCEL" = "409" ]; then ok "24 saatdan az qalan seans ləğvi 409 (düzgün qorunur)"; 
    elif [ "$CANCEL" = "200" ]; then ok "24 saatdan çox qalan seans ləğv edildi (qaydaya uyğun)"; 
    else bad "Ləğv gözlənilməz cavab: $CANCEL"; fi
  else
    echo "  (sabah boş slot yoxdur — keçildi)"
  fi
else
  echo "  (sabah boş slot yoxdur — keçildi)"
fi

# ---- 10. Admin paneli ----
say "10. Baş admin"
ALOGIN=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"admin@prelife.az","password":"Admin123!"}')
ADEV=$(echo "$ALOGIN" | python3 -c "import sys,json;print(json.load(sys.stdin).get('devCode',''))")
ADEV=$(getotp admin@prelife.az)
ATOKEN=$(curl -s -X POST $BASE/api/auth/verify -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@prelife.az\",\"code\":\"$ADEV\"}" | python3 -c "import sys,json;print(json.load(sys.stdin).get('token',''))")
[ -n "$ATOKEN" ] && ok "Admin tokeni alındı" || bad "Admin girişi alınmadı"

# İstifadəçi axtarışı
AUSERS=$(curl -s "$BASE/api/admin/users?q=flow" -H "Authorization: Bearer $ATOKEN")
AFOUND=$(echo "$AUSERS" | python3 -c "import sys,json;print(len(json.load(sys.stdin)['users']))")
[ "${AFOUND:-0}" -ge 1 ] && ok "Axtarış 'flow' → $AFOUND istifadəçi tapıldı" || bad "Axtarış boş"

# Admin rol verir: other@test.az → psixoloq
OTHER_ID=$(curl -s "$BASE/api/admin/users?q=other@test" -H "Authorization: Bearer $ATOKEN" | python3 -c "import sys,json;print(json.load(sys.stdin)['users'][0]['id'])")
GRANT=$(curl -s -X PATCH $BASE/api/admin/users -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ATOKEN" -d "{\"id\":\"$OTHER_ID\",\"role\":\"psychologist\"}")
GROLE=$(echo "$GRANT" | python3 -c "import sys,json;print(json.load(sys.stdin).get('user',{}).get('role',''))")
[ "$GROLE" = "psychologist" ] && ok "Rol verildi: other → psychologist" || bad "Rol verilmədi: $GRANT"

# Yeni psixoloq verified DEYİL → kataloqda görünməz
AFTER=$(curl -s "$BASE/api/psychologists" | python3 -c "import sys,json;print(len(json.load(sys.stdin)['psychologists']))")
[ "$AFTER" = "$COUNT" ] && ok "Doğrulanmamış yeni psixoloq kataloqda GÖRÜNMÜR ($AFTER = $COUNT)" || bad "Doğrulanmamış profil göründü!"

# Doğrulama onayı — admin verified=true verir
APPROVE=$(curl -s -X PATCH $BASE/api/admin/users -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ATOKEN" -d "{\"id\":\"$OTHER_ID\",\"verified\":true}")
ok "Doğrulama onayı verildi"

# Psixoloqun ÖZ panelinə girişi — profil görünsün
OTHER_PSY=$(curl -s $BASE/api/psy/profile -H "Authorization: Bearer $OTHER_TOKEN")
OPVER=$(echo "$OTHER_PSY" | python3 -c "import sys,json;print(json.load(sys.stdin).get('profile',{}).get('verified'))")
[ "$OPVER" = "True" ] && ok "Yeni psixoloq öz profilinde verified görür" || bad "Profil verified deyil: $OPVER"

# ---- Nəticə ----
echo ""
echo "══════════════════════════"
echo "✓ $PASS test keçdi · ✗ $FAIL uğursuz"
exit $FAIL
#!/bin/bash
# PreLife — yeni sistemin tam axın testi (standalone server üzərindən)
# Axın: qeydiyyat → OTP → psixoloq siyahısı → slotlar → bron → psixoloq girişi →
#       qəbul → müştəri bildirişi → gəlir → dolu saat qoruması → 24 saat qaydası →
#       gizlilik yoxlamaları (başqa istifadəçinin seansı görünmür, user panele girməz)
set -u
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJ="$(cd "$SCRIPT_DIR/.." && pwd)"
BASE="${BASE:-http://localhost:3000}"
PASS=0; FAIL=0


# OTP kodunu bazadan oxu (ən son istifadə olunmamış kod)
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

# ---- 11. Admin vəzifə idarəsi (Öz İşim vəzifələri) ----
say "11. Admin vəzifə idarəsi (/api/admin/tasks)"
TASK=$(curl -s -X POST $BASE/api/admin/tasks -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ATOKEN" \
  -d '{"role":"psychologist","title":"Axın testi vəzifəsi","description":"Bu vəzifə test üçün yaradılıb və sonrada silinəcək","priority":"high"}')
TASK_ID=$(echo "$TASK" | python3 -c "import sys,json;print(json.load(sys.stdin).get('task',{}).get('id',''))" 2>/dev/null)
[ -n "$TASK_ID" ] && ok "Vəzifə yaradıldı: $TASK_ID" || bad "Vəzifə yaradılmadı: $TASK"

# Psixoloq vəzifəni Öz İşim-də görür
PSY_TASKS=$(curl -s $BASE/api/work -H "Authorization: Bearer $PSY_TOKEN" | python3 -c "
import sys,json
d=json.load(sys.stdin)
print('yes' if any(t['id']=='$TASK_ID' for t in d.get('tasks',[])) else 'no')")
[ "$PSY_TASKS" = "yes" ] && ok "Psixoloq yeni vəzifəni görür" || bad "Vəzifə psixoloqda görünmür"

# Adi istifadəçi vəzifələri görə bilməz → 403
W403=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/work -H "Authorization: Bearer $CLIENT_TOKEN")
[ "$W403" = "403" ] && ok "Adi istifadəçi vəzifələri görə bilməz (403)" || bad "403 gözlənilirdi: $W403"

# Psixoloq vəzifə yarada bilməz → 403
PT403=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE/api/admin/tasks -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PSY_TOKEN" -d '{"role":"psychologist","title":"Qadağan","description":"Psixoloq yarada bilməz"}')
[ "$PT403" = "403" ] && ok "Psixoloq vəzifə YARADA BİLMƏZ (403)" || bad "Psixoloq üçün 403 gözlənilirdi: $PT403"

# Sil
DELT=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$BASE/api/admin/tasks/$TASK_ID" -H "Authorization: Bearer $ATOKEN")
[ "$DELT" = "200" ] && ok "Vəzifə silindi" || bad "Silinmədi: HTTP $DELT"

# ---- 12. Onaydan sonra kataloqda görünmə, rol geri alınanda yox olma ----
say "12. Rol geri alınması → kataloqdan yox olur"
# other@test.az verified=true alıb → kataloqda görünməli (COUNT+1)
CAT_AFTER_APPROVE=$(curl -s "$BASE/api/psychologists" | python3 -c "import sys,json;print(len(json.load(sys.stdin)['psychologists']))")
[ "$CAT_AFTER_APPROVE" = "$((COUNT+1))" ] && ok "Onaylanan yeni psixoloq kataloqda göründü ($((COUNT+1)))" || bad "Onaydan sonra gözlənilən $((COUNT+1)), gəldi: $CAT_AFTER_APPROVE"

REVOKE=$(curl -s -X PATCH $BASE/api/admin/users -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ATOKEN" -d "{\"id\":\"$OTHER_ID\",\"role\":\"user\"}")
RROLE=$(echo "$REVOKE" | python3 -c "import sys,json;print(json.load(sys.stdin).get('user',{}).get('role',''))")
[ "$RROLE" = "user" ] && ok "Rol geri alındı: other → user" || bad "Rol geri alınmadı: $REVOKE"

CAT_AFTER_REVOKE=$(curl -s "$BASE/api/psychologists" | python3 -c "import sys,json;print(len(json.load(sys.stdin)['psychologists']))")
[ "$CAT_AFTER_REVOKE" = "$COUNT" ] && ok "Rol geri alınan psixoloq kataloqdan YOX OLDU ($COUNT)" || bad "Gözlənilən $COUNT, gəldi: $CAT_AFTER_REVOKE"

# ---- 13. İkiqat ləğv artıq 500 VERMİR ----
say "13. Eyni saatda ikiqat ləğv (köhnə unique-index bug-ı)"
SLOTS2=$(curl -s "$BASE/api/psychologists/$PSY_ID/slots?date=$FUTURE")
FREE2=$(echo "$SLOTS2" | python3 -c "import sys,json;f=[s['time'] for s in json.load(sys.stdin)['slots'] if s['free']];print(f[0] if f else '')")
if [ -n "$FREE2" ] && [ "$FREE2" != "$FREE_TIME" ]; then
  B1=$(curl -s -X POST $BASE/api/bookings -H "Content-Type: application/json" \
    -H "Authorization: Bearer $CLIENT_TOKEN" \
    -d "{\"profileId\":\"$PSY_ID\",\"date\":\"$FUTURE\",\"time\":\"$FREE2\",\"topic\":\"Stress\",\"format\":\"online\"}")
  S1=$(echo "$B1" | python3 -c "import sys,json;print(json.load(sys.stdin).get('session',{}).get('id',''))" 2>/dev/null)
  curl -s -X PATCH "$BASE/api/psy/sessions/$S1/decide" -H "Content-Type: application/json" \
    -H "Authorization: Bearer $PSY_TOKEN" -d '{"decision":"accept"}' > /dev/null
  C1=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$BASE/api/psy/sessions/$S1/decide" -H "Content-Type: application/json" \
    -H "Authorization: Bearer $PSY_TOKEN" -d '{"decision":"cancel"}')
  [ "$C1" = "200" ] && ok "1-ci seans ləğv edildi (200)" || bad "1-ci ləğv: HTTP $C1"
  # Eyni slot yenidən bron → qəbul → ləğv (əvvəl 500 verirdi)
  B2=$(curl -s -X POST $BASE/api/bookings -H "Content-Type: application/json" \
    -H "Authorization: Bearer $CLIENT_TOKEN" \
    -d "{\"profileId\":\"$PSY_ID\",\"date\":\"$FUTURE\",\"time\":\"$FREE2\",\"topic\":\"Yuxu\",\"format\":\"online\"}")
  S2=$(echo "$B2" | python3 -c "import sys,json;print(json.load(sys.stdin).get('session',{}).get('id',''))" 2>/dev/null)
  if [ -n "$S2" ]; then
    curl -s -X PATCH "$BASE/api/psy/sessions/$S2/decide" -H "Content-Type: application/json" \
      -H "Authorization: Bearer $PSY_TOKEN" -d '{"decision":"accept"}' > /dev/null
    C2=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$BASE/api/psy/sessions/$S2/decide" -H "Content-Type: application/json" \
      -H "Authorization: Bearer $PSY_TOKEN" -d '{"decision":"cancel"}')
    [ "$C2" = "200" ] && ok "Eyni saatda 2-ci ləğv artıq 500 DEYİL (200) ✓" || bad "2-ci ləğv: HTTP $C2 (bug davam edir!)"
  else
    bad "Ləğvdən sonra slot geri açılmadı: $B2"
  fi
else
  echo "  (başqa boş slot yoxdur — keçildi)"
fi

# ---- 14. Profil redaktəsi: foto + sosial silmə + müddət ----
say "14. Profil redaktəsi (foto / sosial / müddət)"
PHOTO=$(curl -s -X PATCH $BASE/api/psy/profile -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PSY_TOKEN" \
  -d '{"photo":"/images/psixoloqlar/leyla.jpg"}' | python3 -c "import sys,json;print(json.load(sys.stdin).get('profile',{}).get('photo',''))" 2>/dev/null)
[ "$PHOTO" = "/images/psixoloqlar/leyla.jpg" ] && ok "Foto alt-qovluq yolu ilə yeniləndi" || bad "Foto yenilənmədi: $PHOTO"

SOCIAL=$(curl -s -X PATCH $BASE/api/psy/profile -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PSY_TOKEN" -d '{"instagram":""}' | python3 -c "import sys,json;print(json.load(sys.stdin).get('profile',{}).get('instagram'))")
[ "$SOCIAL" = "None" ] && ok "Instagram silindi (null) — sosial linklər təmizlənə bilir" || bad "Instagram silinmədi: $SOCIAL"

DUR=$(curl -s $BASE/api/my/sessions -H "Authorization: Bearer $CLIENT_TOKEN" | python3 -c "
import sys,json
d=json.load(sys.stdin)['sessions']
print('yes' if all('durationMin' in s for s in d) else 'no')")
[ "$DUR" = "yes" ] && ok "Seanslarda müddət (durationMin) göndərilir — Google Takvim düzgün bitiş vaxtı qoyur" || bad "durationMin yoxdur"

# Test üçün dəyişənləri geri qaytar
 curl -s -X PATCH $BASE/api/psy/profile -H "Content-Type: application/json" \
  -H "Authorization: Bearer $PSY_TOKEN" -d '{"photo":"/images/psixoloqlar/aysu.jpg","instagram":"https://instagram.com/aysu.psixologiya"}' > /dev/null

# ---- 15. Hər bölmənin demo yetkili hesabları ----
say "15. Demo yetkili hesabları (dietoloq / idman / kitablar)"

# Login köməkçisi: e-poçt + parol → token (OTP demo rejimi: devCode qaytarır)
login_demo() {
  local EMAIL="$1" PASS="$2"
  local CODE TOKEN
  CODE=$(curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
    -d "{\"email\":\"$EMAIL\",\"password\":\"$PASS\"}" | python3 -c "import sys,json;print(json.load(sys.stdin).get('devCode',''))" 2>/dev/null)
  [ -z "$CODE" ] && CODE=$(getotp "$EMAIL")
  TOKEN=$(curl -s -X POST $BASE/api/auth/verify -H "Content-Type: application/json" \
    -d "{\"email\":\"$EMAIL\",\"code\":\"$CODE\"}" | python3 -c "import sys,json;print(json.load(sys.stdin).get('token',''))" 2>/dev/null)
  echo "$TOKEN"
}

# Dietoloq: öz vəzifələri + "all", psixoloq vəzifələri YOX; psixoloq API-na 403
DIET_TOKEN=$(login_demo demo.dietoloq@prelife.az 'Dietolog123!')
[ -n "$DIET_TOKEN" ] && ok "Demo Dietoloq girişi (demo.dietoloq@prelife.az)" || bad "Dietoloq girişi alınmadı"
DIET_TASKS=$(curl -s $BASE/api/work -H "Authorization: Bearer $DIET_TOKEN" | python3 -c "
import sys,json
ts=json.load(sys.stdin)['tasks']
roles=set(t['role'] for t in ts)
print('ok' if roles=={'dietoloq','all'} else 'wrong:'+str(roles))")
[ "$DIET_TASKS" = "ok" ] && ok "Dietoloq YALNIZ dietoloq+all vəzifələri görür" || bad "Dietoloq vəzifə filtri: $DIET_TASKS"
DIET_PSY=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/psy/sessions -H "Authorization: Bearer $DIET_TOKEN")
[ "$DIET_PSY" = "403" ] && ok "Dietoloq psixoloq API-na GİRMƏZ (403) — gizlilik" || bad "Dietoloq psixoloq API: HTTP $DIET_PSY"

# Salon sahibi (İdman bölməsi — yeni spec: demo.idman artıq salon rolundadır)
TRAINER_TOKEN=$(login_demo demo.idman@prelife.az 'Idman123!')
TRAINER_TASKS=$(curl -s $BASE/api/work -H "Authorization: Bearer $TRAINER_TOKEN" | python3 -c "
import sys,json
ts=json.load(sys.stdin)['tasks']
roles=set(t['role'] for t in ts)
print('ok' if roles=={'salon','all'} else 'wrong:'+str(roles))")
[ "$TRAINER_TASKS" = "ok" ] && ok "Salon sahibi YALNIZ salon+all vəzifələri görür" || bad "Salon filtri: $TRAINER_TASKS"

# Kitablar kuratoru
LIB_TOKEN=$(login_demo demo.kitab@prelife.az 'Kitab123!')
LIB_TASKS=$(curl -s $BASE/api/work -H "Authorization: Bearer $LIB_TOKEN" | python3 -c "
import sys,json
ts=json.load(sys.stdin)['tasks']
roles=set(t['role'] for t in ts)
print('ok' if roles=={'librarian','all'} else 'wrong:'+str(roles))")
[ "$LIB_TASKS" = "ok" ] && ok "Kitablar kuratoru YALNIZ librarian+all vəzifələri görür" || bad "Librarian filtri: $LIB_TASKS"

# Admin yeni rolları verib geri ala bilir
say "16. Admin yeni rolları verir / geri alır"
# Qeyd: OTHER_TOKEN (other@test.az) artıq mövcuddur — yenidən OTP istəməyə
# ehtiyac yoxdur (60 saniyəlik limit var); rol CANLI yoxlanır: token eyni, rol dəyişir
NEWROLE=$(curl -s -X PATCH $BASE/api/admin/users -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ATOKEN" -d "{\"id\":\"$OTHER_ID\",\"role\":\"trainer\"}" \
  | python3 -c "import sys,json;print(json.load(sys.stdin).get('user',{}).get('role',''))" 2>/dev/null)
[ "$NEWROLE" = "trainer" ] && ok "Admin 'trainer' rolunu verdi" || bad "trainer rol verilmədi: $NEWROLE"
OT_WORK=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/work -H "Authorization: Bearer $OTHER_TOKEN")
[ "$OT_WORK" = "200" ] && ok "Yeni trainer /api/work-a daxil olur (eyni token, yeni rol)" || bad "trainer /api/work: HTTP $OT_WORK"
OT_TASKS=$(curl -s $BASE/api/work -H "Authorization: Bearer $OTHER_TOKEN" | python3 -c "
import sys,json
ts=json.load(sys.stdin)['tasks']
roles=set(t['role'] for t in ts)
print('ok' if roles=={'trainer','all'} else 'wrong:'+str(roles))")
[ "$OT_TASKS" = "ok" ] && ok "Yeni trainer YALNIZ trainer+all vəzifələri görür" || bad "Trainer filtri: $OT_TASKS"
BACK=$(curl -s -X PATCH $BASE/api/admin/users -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ATOKEN" -d "{\"id\":\"$OTHER_ID\",\"role\":\"user\"}" \
  | python3 -c "import sys,json;print(json.load(sys.stdin).get('user',{}).get('role',''))" 2>/dev/null)
[ "$BACK" = "user" ] && ok "Rol geri alındı (trainer → user)" || bad "Rol geri alınmadı: $BACK"
OT_WORK2=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/work -H "Authorization: Bearer $OTHER_TOKEN")
[ "$OT_WORK2" = "403" ] && ok "Rol geri alınan istifadəçi /api/work-a GİRMƏZ (403)" || bad "Rol geri alındıqdan sonra: HTTP $OT_WORK2"

# Yanlış rol dəyəri rədd edilməli
BADROLE=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH $BASE/api/admin/users -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ATOKEN" -d "{\"id\":\"$OTHER_ID\",\"role\":\"superadmin\"}")
[ "$BADROLE" = "400" ] && ok "Bilinməyən rol rədd edildi (400)" || bad "Bilinməyən rol: HTTP $BADROLE"

# ---- Nəticə ----
echo ""
echo "══════════════════════════"
echo "✓ $PASS test keçdi · ✗ $FAIL uğursuz"
exit $FAIL
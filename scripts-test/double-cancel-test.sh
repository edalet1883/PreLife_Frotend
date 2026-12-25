#!/bin/bash
# Manual test: eyni saatda ikiqat ləğv — köhnə @@unique(..., status) bug-ının düzəldildiyini yoxla
set -u
cd "$(dirname "$0")/.."
BASE="${BASE:-http://localhost:3000}"
getotp() { DATABASE_URL="file:$(pwd)/db/custom.db" node scripts-test/getotp.js "$1" 2>/dev/null; }

login() {
  local email="$1" pass="$2"
  curl -s -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
    -d "{\"email\":\"$email\",\"password\":\"$pass\"}" > /dev/null
  local code=$(getotp "$email")
  curl -s -X POST $BASE/api/auth/verify -H "Content-Type: application/json" \
    -d "{\"email\":\"$email\",\"code\":\"$code\"}" | python3 -c "import sys,json;print(json.load(sys.stdin).get('token',''))"
}

PSY_TOKEN=$(login aysu.psix@gmail.com 'Psixolog123!')
CLIENT_TOKEN=$(login flow@test.az 'Sifre123')
[ -n "$PSY_TOKEN" ] && [ -n "$CLIENT_TOKEN" ] && echo "✓ tokenlər alındı" || { echo "✗ token xətası"; exit 1; }

DATE=$(date -d "+3 days" +%Y-%m-%d)
PSY_ID=$(curl -s "$BASE/api/psychologists" | python3 -c "
import sys,json
psys=json.load(sys.stdin)['psychologists']
aysu=[p for p in psys if 'Aysu' in p['name']]
print(aysu[0]['id'] if aysu else psys[0]['id'])")
TIME=$(curl -s "$BASE/api/psychologists/$PSY_ID/slots?date=$DATE" | python3 -c "
import sys,json
s=[x['time'] for x in json.load(sys.stdin)['slots'] if x['free']]
print(s[3] if len(s)>3 else s[0])")
echo "Test slot: $DATE $TIME"

book() {
  curl -s -X POST $BASE/api/bookings -H "Content-Type: application/json" \
    -H "Authorization: Bearer $CLIENT_TOKEN" \
    -d "{\"profileId\":\"$PSY_ID\",\"date\":\"$DATE\",\"time\":\"$TIME\",\"topic\":\"$1\",\"format\":\"online\"}" \
    | python3 -c "import sys,json;print(json.load(sys.stdin).get('session',{}).get('id',''))"
}
decide() {
  curl -s -o /dev/null -w "%{http_code}" -X PATCH "$BASE/api/psy/sessions/$1/decide" \
    -H "Content-Type: application/json" -H "Authorization: Bearer $PSY_TOKEN" \
    -d "{\"decision\":\"$2\"}"
}

# 1-ci dövr: bron → qəbul → ləğv
S1=$(book "Stress")
[ -n "$S1" ] && echo "✓ 1-ci bron: $S1" || { echo "✗ bron alınmadı"; exit 1; }
A1=$(decide "$S1" accept); C1=$(decide "$S1" cancel)
echo "  1-ci qəbul: HTTP $A1, 1-ci ləğv: HTTP $C1"

# 2-ci dövr: EYNİ saat → bron → qəbul → ləğv (əvvəl 500 verirdi!)
S2=$(book "Yuxu")
[ -n "$S2" ] && echo "✓ ləğvdən sonra slot geri açıldı, 2-ci bron: $S2" || { echo "✗ slot geri açılmadı"; exit 1; }
A2=$(decide "$S2" accept); C2=$(decide "$S2" cancel)
echo "  2-ci qəbul: HTTP $A2, 2-ci ləğv: HTTP $C2"

if [ "$C1" = "200" ] && [ "$C2" = "200" ]; then
  echo "✓✓ UĞUR: eyni saatda ikiqat ləğv artıq 500 VERMİR — bug düzəldildi"
else
  echo "✗ XƏTA: gözlənilən 200/200, alınan $C1/$C2"
  exit 1
fi

# 3-cü dövr: hələ bir dəfə — tam əminlik (3 ləğv eyni saatda)
S3=$(book "Motivasiya")
if [ -n "$S3" ]; then
  decide "$S3" accept > /dev/null
  C3=$(decide "$S3" cancel)
  [ "$C3" = "200" ] && echo "✓✓ 3-cü ləğv də 200 — tam stabil" || echo "✗ 3-cü ləğv: HTTP $C3"
fi

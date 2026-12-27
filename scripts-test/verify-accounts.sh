#!/bin/bash
# PreLife — BÜTÜN demo hesabların tam giriş yoxlaması (parol → OTP → token → rol).
# Hər hesab üçün: /api/auth/login (parol) → devCode (demo OTP) → /api/auth/verify
# → token → /api/auth/me (rol düzgünlüyü). Sonda ÇALIŞMAZ parol testi (401 gözlənilir).
BASE="http://127.0.0.1:3000"
PASS=0; FAIL=0

verify() {
  local email="$1" pass="$2" role="$3"
  # 1) parol ilə login → OTP (demo rejimi: kod ekranda qayıdır)
  local login; login=$(curl -s -X POST "$BASE/api/auth/login" -H 'Content-Type: application/json' \
    -d "{\"email\":\"$email\",\"password\":\"$pass\"}")
  local devcode; devcode=$(echo "$login" | python3 -c 'import sys,json; d=json.load(sys.stdin); print(d.get("devCode") or "")' 2>/dev/null)
  if [ -z "$devcode" ]; then
    echo "✗ $email — LOGIN ALINMADI: $login"; FAIL=$((FAIL+1)); return
  fi
  # 2) OTP təsdiqi → token
  local ver; ver=$(curl -s -X POST "$BASE/api/auth/verify" -H 'Content-Type: application/json' \
    -d "{\"email\":\"$email\",\"code\":\"$devcode\"}")
  local token; token=$(echo "$ver" | python3 -c 'import sys,json; d=json.load(sys.stdin); print((d.get("token") or d.get("user",{}).get("token") or ""))' 2>/dev/null)
  if [ -z "$token" ]; then
    echo "✗ $email — VERIFY ALINMADI: $ver"; FAIL=$((FAIL+1)); return
  fi
  # 3) /me ilə rol yoxlaması
  local me; me=$(curl -s "$BASE/api/auth/me" -H "Authorization: Bearer $token")
  local got_role got_email
  got_role=$(echo "$me" | python3 -c 'import sys,json; d=json.load(sys.stdin); u=d.get("me",{}); print(u.get("role",""))' 2>/dev/null)
  got_email=$(echo "$me" | python3 -c 'import sys,json; d=json.load(sys.stdin); u=d.get("me",{}); print(u.get("email",""))' 2>/dev/null)
  if [ "$got_role" = "$role" ] && [ "$got_email" = "$email" ]; then
    echo "✓ $email — parol OK, giriş OK, rol=$got_role"
    PASS=$((PASS+1))
  else
    echo "✗ $email — ROL UYĞUNSUZLUĞU: gözlənilən=$role alınan=$got_role ($me)"
    FAIL=$((FAIL+1))
  fi
}

echo "== Demo hesabların tam giriş yoxlaması =="
verify "admin@prelife.az"        "Admin123!"   "admin"
verify "demo@prelife.az"         "Demo123!"    "user"
verify "demo.psixoloq@prelife.az" "Psixolog123!" "psychologist"
verify "demo.dietoloq@prelife.az" "Dietolog123!" "dietoloq"
verify "demo.idman@prelife.az"   "Idman123!"    "salon"
verify "demo.satici@prelife.az"  "Satici123!"   "satici"
verify "demo.kitab@prelife.az"   "Kitab123!"    "librarian"
verify "demo.mekan@prelife.az"   "Mekan123!"    "mekan"
verify "ayla.oxucu@gmail.com"    "Oxucu123!"    "user"

echo ""
echo "== ÇALIŞMAZ parol testi (401 gözlənilir) =="
wrong=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/auth/login" -H 'Content-Type: application/json' \
  -d '{"email":"admin@prelife.az","password":"SEHV-parol-123"}')
if [ "$wrong" = "401" ]; then echo "✓ yanlış parol düzgün rədd edildi (401)"; PASS=$((PASS+1))
else echo "✗ yanlış parol: gözlənilən 401, alınan $wrong"; FAIL=$((FAIL+1)); fi

echo ""
echo "NƏTİCƏ: $PASS uğurlu, $FAIL uğursuz"
[ "$FAIL" -eq 0 ]

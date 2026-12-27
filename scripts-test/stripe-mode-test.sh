#!/bin/bash
# STRIPE rejimi testi (yalançı açarla): pay → aydın xəta (crash YOX), webhook → received, payMode=stripe
BASE="http://127.0.0.1:3000"
set -u
login() {
  local R=$(curl -s -X POST "$BASE/api/auth/login" -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"password\":\"$2\"}")
  local C=$(echo "$R" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("devCode",""))')
  [ -z "$C" ] && { echo "login xətası: $R"; exit 1; }
  curl -s -X POST "$BASE/api/auth/verify" -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"code\":\"$C\"}" | python3 -c 'import sys,json;print(json.load(sys.stdin).get("token",""))'
}

TOKEN=$(login demo@prelife.az 'Demo123!')
echo "1) payMode göstergəsi:"
curl -s "$BASE/api/shop/orders" -H "Authorization: Bearer $TOKEN" | python3 -c 'import sys,json;d=json.load(sys.stdin);print("   payMode =",d.get("payMode"))'

echo "2) məhsul tapıb sifariş yarat:"
PID=$(curl -s "$BASE/api/shop/products" | python3 -c 'import sys,json;ps=json.load(sys.stdin)["products"];print(ps[0]["id"])')
ORDER=$(curl -s -X POST "$BASE/api/shop/orders" -H 'Content-Type: application/json' -H "Authorization: Bearer $TOKEN" \
  -d "{\"productId\":\"$PID\",\"qty\":1,\"address\":\"Bakı, Test küç. 1\",\"phone\":\"+994501112233\"}")
OID=$(echo "$ORDER" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["order"]["id"]);import sys as s;print("   payMode =",d.get("payMode"),file=s.stderr)')
echo "   sifariş: $OID"

echo "3) pay → yalançı açarla (aydın xəta gözlənilir, 500 crash YOX):"
HTTP=$(curl -s -o /tmp/pay-resp.json -w "%{http_code}" -X PATCH "$BASE/api/shop/orders" -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" -d "{\"id\":\"$OID\",\"action\":\"pay\"}")
echo "   HTTP $HTTP → $(cat /tmp/pay-resp.json)"

echo "4) confirm (yalançı sessiya) → xəta gözlənilir:"
HTTP=$(curl -s -o /tmp/conf-resp.json -w "%{http_code}" -X PATCH "$BASE/api/shop/orders" -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" -d "{\"id\":\"$OID\",\"action\":\"confirm\",\"sessionId\":\"cs_test_fake123\"}")
echo "   HTTP $HTTP → $(cat /tmp/conf-resp.json)"

echo "5) webhook (imzasız, secret yoxdur) → received gözlənilir:"
WH=$(curl -s -o /tmp/wh-resp.json -w "%{http_code}" -X POST "$BASE/api/shop/stripe-webhook" -H 'Content-Type: application/json' \
  -d '{"type":"checkout.session.completed","data":{"object":{"metadata":{"orderId":"x"},"payment_status":"paid"}}}')
echo "   HTTP $WH → $(cat /tmp/wh-resp.json)"

echo "6) sifarişi təmizlə (ləğv):"
HTTP=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$BASE/api/shop/orders" -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" -d "{\"id\":\"$OID\",\"action\":\"cancel\"}")
echo "   HTTP $HTTP"

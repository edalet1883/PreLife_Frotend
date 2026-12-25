#!/usr/bin/env bash
# PreLife — bölmə 4–8 API axın testi (salon, market, kitabxana, kulub, məkan)
# İşə salma: bash scripts-test/sections45678-test.sh
set -u
B="http://localhost:3000/api"
PASS=0; FAIL=0; FAILED_TESTS=()

ck() { # ck "ad" "gözlənilən" "real"
  if [ "$2" = "$3" ]; then PASS=$((PASS+1)); echo "  ✓ $1"
  else FAIL=$((FAIL+1)); FAILED_TESTS+=("$1: gözlənilən [$2], alınan [$3]"); echo "  ✗ $1: gözlənilən [$2], alınan [$3]"; fi
}

jget() { node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{try{const j=JSON.parse(d);const e=process.argv[1];const v=eval(e[0]==='.'?'j'+e:e);console.log(typeof v==='object'?JSON.stringify(v):String(v??''))}catch(e2){console.log('PARSE_ERR')}})" "$1"; }

# ---- 0) Giriş: OTP (demo rejimi — devCode ekranda) ----
login() { # $1=email $2=password → stdout: token
  local R=$(curl -s -X POST "$B/auth/login" -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"password\":\"$2\"}")
  local CODE=$(echo "$R" | jget ".devCode")
  if [ -z "$CODE" ] || [ "$CODE" = "undefined" ]; then echo "$R" >&2; echo ""; return 1; fi
  local V=$(curl -s -X POST "$B/auth/verify" -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"code\":\"$CODE\"}")
  echo "$V" | jget ".token"
}

echo "— Girişlər —"
ADMIN=$(login admin@prelife.az 'Admin123!'); ck "admin girişi" "ok" "$([ -n "$ADMIN" ] && [ "$ADMIN" != "" ] && echo ok || echo no)"
CLIENT=$(login demo@prelife.az 'Demo123!'); ck "müştəri girişi" "ok" "$([ -n "$CLIENT" ] && [ "$CLIENT" != "" ] && echo ok || echo no)"
SALON=$(login demo.idman@prelife.az 'Idman123!'); ck "salon sahibi girişi" "ok" "$([ -n "$SALON" ] && [ "$SALON" != "" ] && echo ok || echo no)"
SATICI=$(login demo.satici@prelife.az 'Satici123!'); ck "satıcı girişi" "ok" "$([ -n "$SATICI" ] && [ "$SATICI" != "" ] && echo ok || echo no)"
YARIM=$(login demo.kitab@prelife.az 'Kitab123!'); ck "yarım admin girişi" "ok" "$([ -n "$YARIM" ] && [ "$YARIM" != "" ] && echo ok || echo no)"
MEKAN=$(login demo.mekan@prelife.az 'Mekan123!'); ck "məkan sahibi girişi" "ok" "$([ -n "$MEKAN" ] && [ "$MEKAN" != "" ] && echo ok || echo no)"

AH() { echo "Authorization: Bearer $1"; }

echo "— 4. SALON —"
# İctimai siyahıda yalnız APPROVED salon
PUB_GYMS=$(curl -s "$B/gym")
ck "ictimai: 1 onaylı salon" "1" "$(echo "$PUB_GYMS" | jget ".salons.length")"
ck "ictimai: ad" "Titan Gym Bakı" "$(echo "$PUB_GYMS" | jget ".salons[0].name")"
ck "ictimai: onaylı antrenor sayı" "1" "$(echo "$PUB_GYMS" | jget ".salons[0].trainers.length")"
ck "ictimai: ekipman sayı" "5" "$(echo "$PUB_GYMS" | jget ".salons[0].equipment.length")"
ck "ictimai: sertifikat SIZ (məxfilik)" "false" "$(echo "$PUB_GYMS" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const j=JSON.parse(d);console.log(JSON.stringify(j.salons[0]).includes('certificateUrl'))})")"
# Sahib öz salonlarını görür (2 salon: approved + pending)
OWN_GYMS=$(curl -s "$B/gym/owner" -H "$(AH "$SALON")")
ck "sahib: 2 salon görür" "2" "$(echo "$OWN_GYMS" | jget ".salons.length")"
ck "sahib: sertifikatları görür" "true" "$(echo "$OWN_GYMS" | jget ".salons.find(s=>s.name==='Titan Gym Bakı').trainers[0].certificateUrl.length > 0")"
ck "müştəri: sahib paneli 403" "403" "$(curl -s -o /dev/null -w "%{http_code}" "$B/gym/owner" -H "$(AH "$CLIENT")")"
# Yeni salon → pending
NEW_SALON=$(curl -s -X POST "$B/gym/owner" -H "$(AH "$SALON")" -H 'Content-Type: application/json' -d '{"name":"Test Salon","address":"Test ünvan","city":"Bakı","priceDaily":10,"priceMonthly":50}')
NEW_SALON_ID=$(echo "$NEW_SALON" | jget ".salon.id")
ck "sahib: yeni salon pending" "pending" "$(echo "$NEW_SALON" | jget ".salon.status")"
# Admin onaylayır → ictimai siyahıda görünür
APPR=$(curl -s -X PATCH "$B/admin/gyms" -H "$(AH "$ADMIN")" -H 'Content-Type: application/json' -d "{\"id\":\"$NEW_SALON_ID\",\"status\":\"approved\"}")
ck "admin: salonu onayladı" "approved" "$(echo "$APPR" | jget ".salon.status")"
ck "ictimai: indi 2 salon" "2" "$(curl -s "$B/gym" | jget ".salons.length")"
# Ekipman əlavə/redaktə/sil
EQ1=$(curl -s -X POST "$B/gym/owner/equipment" -H "$(AH "$SALON")" -H 'Content-Type: application/json' -d "{\"salonId\":\"$NEW_SALON_ID\",\"name\":\"Test alet\",\"qty\":3}")
EQ1_ID=$(echo "$EQ1" | jget ".equipment.id")
ck "sahib: ekipman əlavə" "Test alet" "$(echo "$EQ1" | jget ".equipment.name")"
EQ_UPD=$(curl -s -X PATCH "$B/gym/owner/equipment" -H "$(AH "$SALON")" -H 'Content-Type: application/json' -d "{\"id\":\"$EQ1_ID\",\"qty\":7}")
ck "sahib: ekipman redaktə" "7" "$(echo "$EQ_UPD" | jget ".equipment.qty")"
ck "sahib: ekipman sil" "true" "$(curl -s -X DELETE "$B/gym/owner/equipment?id=$EQ1_ID" -H "$(AH "$SALON")" | jget ".ok")"
# Antrenor: onaysız yarat → onayla
TR1=$(curl -s -X POST "$B/gym/owner/trainers" -H "$(AH "$SALON")" -H 'Content-Type: application/json' -d "{\"salonId\":\"$NEW_SALON_ID\",\"name\":\"Test Antrenor\",\"specialty\":\"Krossfit\"}")
TR1_ID=$(echo "$TR1" | jget ".trainer.id")
ck "sahib: antrenor onaysız yaranır" "false" "$(echo "$TR1" | jget ".trainer.approved")"
TR_UPD=$(curl -s -X PATCH "$B/gym/owner/trainers" -H "$(AH "$SALON")" -H 'Content-Type: application/json' -d "{\"id\":\"$TR1_ID\",\"approved\":true}")
ck "sahib: antrenor onaylandı" "true" "$(echo "$TR_UPD" | jget ".trainer.approved")"
# Admin onay siyahısında sənədlər görünür
ADMIN_GYMS=$(curl -s "$B/admin/gyms" -H "$(AH "$ADMIN")")
ck "admin: salon siyahısında sənəd var" "true" "$(echo "$ADMIN_GYMS" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const j=JSON.parse(d);console.log(j.salons.some(s=>s.documentUrl.length>0))})")"
ck "müştəri: admin salon paneli 403" "403" "$(curl -s -o /dev/null -w "%{http_code}" "$B/admin/gyms" -H "$(AH "$CLIENT")")"

echo "— 5. MARKET —"
# İctimai məhsullar
PUB_PROD=$(curl -s "$B/shop/products")
ck "ictimai: 6 məhsul" "6" "$(echo "$PUB_PROD" | jget ".products.length")"
# Whey məhsulunu adı ilə tap (sıralama qeyri-stabil olduğundan)
WHEY_ID=$(echo "$PUB_PROD" | jget ".products.find(p=>p.name==='Whey Zülaf 1 kq').id")
ck "whey tapıldı" "true" "$([ -n "$WHEY_ID" ] && [ "$WHEY_ID" != "undefined" ] && echo true || echo false)"
WHEY_STOCK=$(echo "$PUB_PROD" | jget ".products.find(p=>p.name==='Whey Zülaf 1 kq').stock")
# Ödənilməmiş sifariş satıcıya GEDİRMİR (seed-də 4 ödənilmiş var: catdirildi+gonderildi+qebul+yeni)
SALES0=$(curl -s "$B/shop/sales" -H "$(AH "$SATICI")")
ck "satıcı: 4 ödənilmiş sifariş görür" "4" "$(echo "$SALES0" | jget ".orders.length")"
# Yeni sifariş → ödənilməmiş (Whey 45₼ × 2 = 90₼)
ORD=$(curl -s -X POST "$B/shop/orders" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"productId\":\"$WHEY_ID\",\"qty\":2,\"address\":\"Test ünvan\",\"phone\":\"+994501112233\"}")
ORD_ID=$(echo "$ORD" | jget ".order.id")
ck "alıcı: sifariş yaradıldı (90₼)" "90" "$(echo "$ORD" | jget ".order.total")"
# Hələ satıcı görmür
ck "satıcı: yeni ödənilməmiş görmür (4 qalır)" "4" "$(curl -s "$B/shop/sales" -H "$(AH "$SATICI")" | jget ".orders.length")"
# Ödəniş: yanlış kart → rədd
ck "ödəniş: yanlış kart rədd" "400" "$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$B/shop/orders" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"id\":\"$ORD_ID\",\"action\":\"pay\",\"card\":\"1234\"}")"
# Ödəniş: test kartı → OK
PAY=$(curl -s -X PATCH "$B/shop/orders" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"id\":\"$ORD_ID\",\"action\":\"pay\",\"card\":\"4242424242424242\",\"exp\":\"12/28\"}")
ck "ödəniş: test kartı uğurlu" "true" "$(echo "$PAY" | jget ".paid")"
# Stok düşdü: 12 → 10
ck "ödəniş: stok düşdü" "10" "$(curl -s "$B/shop/products" | jget ".products.find(p=>p.name==='Whey Zülaf 1 kq').stock")"
# İndi satıcı görür
SALES1=$(curl -s "$B/shop/sales" -H "$(AH "$SATICI")")
ck "satıcı: ödənilmiş sifariş gəldi" "5" "$(echo "$SALES1" | jget ".orders.length")"
ck "satıcı: komissiya 5% (11.05₼)" "11.05" "$(echo "$SALES1" | jget ".stats.commission")"
# Qəbul → göndər
curl -s -X PATCH "$B/shop/sales" -H "$(AH "$SATICI")" -H 'Content-Type: application/json' -d "{\"id\":\"$ORD_ID\",\"action\":\"accept\"}" > /dev/null
ck "satıcı: qəbul etdi" "qebul" "$(curl -s "$B/shop/orders" -H "$(AH "$CLIENT")" | jget ".orders[0].status")"
curl -s -X PATCH "$B/shop/sales" -H "$(AH "$SATICI")" -H 'Content-Type: application/json' -d "{\"id\":\"$ORD_ID\",\"action\":\"ship\"}" > /dev/null
ck "satıcı: göndərdi" "gonderildi" "$(curl -s "$B/shop/orders" -H "$(AH "$CLIENT")" | jget ".orders[0].status")"
# Göndərildikdən sonra alıcı ləğv edə BİLMƏZ
ck "alıcı: göndərilib → ləğv rədd" "400" "$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$B/shop/orders" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"id\":\"$ORD_ID\",\"action\":\"cancel\"}")"
# Teslim təsdiqi
curl -s -X PATCH "$B/shop/orders" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"id\":\"$ORD_ID\",\"action\":\"delivered\"}" > /dev/null
ck "alıcı: teslim aldı" "catdirildi" "$(curl -s "$B/shop/orders" -H "$(AH "$CLIENT")" | jget ".orders[0].status")"
# Ləğv + iade + stok geri: yeni sifariş
ORD2=$(curl -s -X POST "$B/shop/orders" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"productId\":\"$WHEY_ID\",\"qty\":3,\"address\":\"Test\",\"phone\":\"+994501112233\"}")
ORD2_ID=$(echo "$ORD2" | jget ".order.id")
curl -s -X PATCH "$B/shop/orders" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"id\":\"$ORD2_ID\",\"action\":\"pay\",\"card\":\"4242424242424242\"}" > /dev/null
ck "iade: ödəmədən sonra stok 7" "7" "$(curl -s "$B/shop/products" | jget ".products.find(p=>p.name==='Whey Zülaf 1 kq').stock")"
CAN=$(curl -s -X PATCH "$B/shop/orders" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"id\":\"$ORD2_ID\",\"action\":\"cancel\"}")
ck "iade: ləğv + geri ödəniş" "true" "$(echo "$CAN" | jget ".refunded")"
ck "iade: stok geri 10" "10" "$(curl -s "$B/shop/products" | jget ".products.find(p=>p.name==='Whey Zülaf 1 kq').stock")"
# Müştəri sifariş yarada bilməz (yalnız satıcı/salon)
ck "adi istifadəçi məhsul əlavə edə bilməz" "403" "$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/shop/products" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d '{"name":"X","price":5}')"

echo "— 6. KİTABXANA —"
PUB_BOOKS=$(curl -s "$B/library/books")
ck "ictimai: 5 onaylı kitab" "5" "$(echo "$PUB_BOOKS" | jget ".books.length")"
ck "ictimai: pdfData siyahıda YOX" "false" "$(echo "$PUB_BOOKS" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const j=JSON.parse(d);console.log(JSON.stringify(j.books).includes('pdfData'))})")"
BOOK_ID=$(echo "$PUB_BOOKS" | jget ".books[0].id")
FILE_OK=$(curl -s "$B/library/books/$BOOK_ID/file" -H "$(AH "$CLIENT")" | jget ".pdf.length > 100")
ck "alıcı: onaylı kitabın PDF-i açılır" "true" "$FILE_OK"
# Yarım admin: idarə panelində 6 kitab (onaysız da dahil)
MANAGE=$(curl -s "$B/library/manage" -H "$(AH "$YARIM")")
ck "yarım admin: 6 kitab idarədə" "6" "$(echo "$MANAGE" | jget ".books.length")"
# Onaysız kitabın PDF-i ictimaiyyətə qapalı
UNBOOK_ID=$(echo "$MANAGE" | jget ".books.find(b=>!b.sharePermission).id")
ck "onaysız kitab: ictimai PDF 403" "403" "$(curl -s -o /dev/null -w "%{http_code}" "$B/library/books/$UNBOOK_ID/file" -H "$(AH "$CLIENT")")"
ck "onaysız kitab: yarım admin PDF açır" "200" "$(curl -s -o /dev/null -w "%{http_code}" "$B/library/books/$UNBOOK_ID/file" -H "$(AH "$YARIM")")"
# Yarım admin paylaşım izni verir → ictimaidə 6 kitab
curl -s -X PATCH "$B/library/manage" -H "$(AH "$YARIM")" -H 'Content-Type: application/json' -d "{\"id\":\"$UNBOOK_ID\",\"sharePermission\":true}" > /dev/null
ck "yarım admin: icazə verdi → ictimaidə 6" "6" "$(curl -s "$B/library/books" | jget ".books.length")"
ck "müştəti: kitab idarə 403" "403" "$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/library/manage" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d '{"title":"X","author":"Y"}')"
# Yeni kitab (yarım admin)
NEWBOOK=$(curl -s -X POST "$B/library/manage" -H "$(AH "$YARIM")" -H 'Content-Type: application/json' -d '{"title":"Test Kitabı","author":"Test Müəllif","summary":"x"}')
NEWBOOK_ID=$(echo "$NEWBOOK" | jget ".book.id")
ck "yarım admin: kitab əlavə — onaysız" "false" "$(echo "$NEWBOOK" | jget ".book.sharePermission")"
ck "ictimai: hələ 6 (yenicə əlavə gizlidir)" "6" "$(curl -s "$B/library/books" | jget ".books.length")"

echo "— 7. OXU KULUBLARI —"
PUB_CLUBS=$(curl -s "$B/clubs" -H "$(AH "$CLIENT")")
ck "ictimai: 2 onaylı kulub" "2" "$(echo "$PUB_CLUBS" | jget ".clubs.length")"
C1_ID=$(echo "$PUB_CLUBS" | jget ".clubs.find(c=>c.title==='Səbir və Hikmət').id")
C2_ID=$(echo "$PUB_CLUBS" | jget ".clubs.find(c=>c.title==='Qadın Qüvvəsi').id")
ck "ictimai: məkanla əlaqə" "true" "$(echo "$PUB_CLUBS" | jget "j.clubs.some(c=>c.placeId)")"
# Gender qaydası: demo müştəri (kisi) qızlar klubuna girməz
ck "gender: kişi qızlar klubuna girməz" "403" "$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/clubs/request" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"clubId\":\"$C2_ID\"}")"
# Demo müştəri təsisçi paneli (öz kulubu) — pending müraciət var
FOUND=$(curl -s "$B/clubs/founder?clubId=$C1_ID" -H "$(AH "$CLIENT")")
ck "təsisçi: 1 gözləyən müraciət" "1" "$(echo "$FOUND" | jget ".pending.length")"
ck "təsisçi: 2 iştirakçı" "2" "$(echo "$FOUND" | jget ".participants.length")"
PENDING_ID=$(echo "$FOUND" | jget ".pending[0].id")
# Qəbul et → iştirakçı 3
curl -s -X PATCH "$B/clubs/founder" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d "{\"clubId\":\"$C1_ID\",\"requestId\":\"$PENDING_ID\",\"action\":\"approve\"}" > /dev/null
ck "təsisçi: müraciəti qəbul etdi" "3" "$(curl -s "$B/clubs/founder?clubId=$C1_ID" -H "$(AH "$CLIENT")" | jget ".participants.length")"
# Başqa istifadəçi təsisçi panelinə girməz
ck "yad: təsisçi paneli 404" "404" "$(curl -s -o /dev/null -w "%{http_code}" "$B/clubs/founder?clubId=$C1_ID" -H "$(AH "$SATICI")")"
# Yeni kulub yarat → pending
NEWCLUB=$(curl -s -X POST "$B/clubs" -H "$(AH "$SATICI")" -H 'Content-Type: application/json' -d "{\"title\":\"Test Kulub\",\"topic\":\"Sınaq\",\"genre\":\"Test\",\"date\":\"2027-01-15\",\"time\":\"18:00\",\"isOnline\":false,\"placeText\":\"Bakı\",\"quota\":5,\"genderPolicy\":\"herkes\"}")
NEWCLUB_ID=$(echo "$NEWCLUB" | jget ".club.id")
ck "kulub: yeni pending" "pending" "$(echo "$NEWCLUB" | jget ".club.status")"
# Yarım admin onaylayır (bölmə 7: baş admin VEYA yarım admin)
AC=$(curl -s -X PATCH "$B/admin/clubs" -H "$(AH "$YARIM")" -H 'Content-Type: application/json' -d "{\"id\":\"$NEWCLUB_ID\",\"status\":\"approved\"}")
ck "yarım admin: kulub onayladı" "true" "$(echo "$AC" | jget ".ok")"
ck "ictimai: indi 3 kulub" "3" "$(curl -s "$B/clubs" | jget ".clubs.length")"
# Kontenjan: dolu kulub → müraciət qapalı (saticinin kulubuna 5 dəfə... sadəcə 2 yerlik yaradıb dolduraq)
FULLCLUB=$(curl -s -X POST "$B/clubs" -H "$(AH "$SATICI")" -H 'Content-Type: application/json' -d "{\"title\":\"Dolu Kulub\",\"topic\":\"X\",\"genre\":\"Y\",\"date\":\"2027-01-20\",\"time\":\"19:00\",\"isOnline\":true,\"onlineLink\":\"https://meet.google.com/test-full\",\"quota\":2,\"genderPolicy\":\"herkes\"}")
FULLCLUB_ID=$(echo "$FULLCLUB" | jget ".club.id")
curl -s -X PATCH "$B/admin/clubs" -H "$(AH "$YARIM")" -H 'Content-Type: application/json' -d "{\"id\":\"$FULLCLUB_ID\",\"status\":\"approved\"}" > /dev/null
# satici = təsisçi avtomatik iştirakçı; ayla qoşulur → dolur (2/2)
AYLA=$(login ayla.oxucu@gmail.com 'Oxucu123!')
curl -s -X POST "$B/clubs/request" -H "$(AH "$AYLA")" -H 'Content-Type: application/json' -d "{\"clubId\":\"$FULLCLUB_ID\"}" > /dev/null
FULLREQ=$(curl -s "$B/clubs/founder?clubId=$FULLCLUB_ID" -H "$(AH "$SATICI")")
FPEND_ID=$(echo "$FULLREQ" | jget ".pending[0].id")
curl -s -X PATCH "$B/clubs/founder" -H "$(AH "$SATICI")" -H 'Content-Type: application/json' -d "{\"clubId\":\"$FULLCLUB_ID\",\"requestId\":\"$FPEND_ID\",\"action\":\"approve\"}" > /dev/null
# Elvin (kisi) qoşulmaq istəyir → kontenjan dolu
ck "kontenjan: dolu → rədd" "400" "$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/clubs/request" -H "$(AH "$ADMIN")" -H 'Content-Type: application/json' -d "{\"clubId\":\"$FULLCLUB_ID\"}")"
# Ayrılma
ck "iştirakçı: ayrıldı" "true" "$(curl -s -X DELETE "$B/clubs/request?clubId=$FULLCLUB_ID" -H "$(AH "$AYLA")" | jget ".ok")"

echo "— 8. OXU MƏKANLARI —"
PUB_PLACES=$(curl -s "$B/places")
ck "ictimai: 1 onaylı məkan" "1" "$(echo "$PUB_PLACES" | jget ".places.length")"
ck "ictimai: məkanda kulub görüşü var" "1" "$(echo "$PUB_PLACES" | jget ".places[0].clubs.length")"
# Şəhər/rayon filtri (URL-encoded UTF-8)
ck "filtr: Yasamal boş (onaylı yoxdur)" "0" "$(curl -s "$B/places?district=Yasamal" | jget ".places.length")"
ck "filtr: Nəsimi" "1" "$(curl -s "$B/places?district=N%C9%99simi" | jget ".places.length")"
# Sahib: 2 məkan görür
ck "sahib: 2 məkan" "2" "$(curl -s "$B/places/owner" -H "$(AH "$MEKAN")" | jget ".places.length")"
# Admin onaylayır → ictimaidə 2
PEND_PLACE=$(curl -s "$B/admin/places" -H "$(AH "$ADMIN")" | jget ".places.find(p=>p.status==='pending').id")
curl -s -X PATCH "$B/admin/places" -H "$(AH "$ADMIN")" -H 'Content-Type: application/json' -d "{\"id\":\"$PEND_PLACE\",\"status\":\"approved\"}" > /dev/null
ck "admin: məkan onayladı → ictimaidə 2" "2" "$(curl -s "$B/places" | jget ".places.length")"
# Adi istifadəçi məkan yaratmaz
ck "adi istifadəçi: məkan 403" "403" "$(curl -s -o /dev/null -w "%{http_code}" -X POST "$B/places/owner" -H "$(AH "$CLIENT")" -H 'Content-Type: application/json' -d '{"name":"X","address":"Y","city":"B","district":"D"}')"

echo "— PROFİL (gender) —"
ck "profil: gender dəyişildi" "qadin" "$(curl -s -X PATCH "$B/my/profile" -H "$(AH "$SATICI")" -H 'Content-Type: application/json' -d '{"gender":"qadin"}' | jget ".me.gender")"
ck "profil: yanlış gender rədd" "400" "$(curl -s -o /dev/null -w "%{http_code}" -X PATCH "$B/my/profile" -H "$(AH "$SATICI")" -H 'Content-Type: application/json' -d '{"gender":"x"}')"

echo ""
echo "================================"
echo "✓ Keçdi: $PASS   ✗ Uğursuz: $FAIL"
if [ ${#FAILED_TESTS[@]} -gt 0 ]; then
  echo "Uğursuz testlər:"
  for t in "${FAILED_TESTS[@]}"; do echo "  - $t"; done
  exit 1
fi

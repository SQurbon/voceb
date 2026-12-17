# So‘zla

Inglizcha so‘zlarni o‘zbekcha va ruscha tarjimalari bilan yodlash uchun o‘zbek tilidagi veb-ilova. Frontend va backend alohida npm loyihalari bo‘lib, Docker Compose faqat MySQL’ni ishga tushiradi.

## Talablar

- Ubuntu 22.04 yoki yangiroq
- Node.js 20.19+ va npm
- Docker Engine va Docker Compose plugin

## Lokal ishga tushirish

1. Repozitoriyani oling va MySQL’ni ishga tushiring:

   ```bash
   docker compose up -d --wait mysql
   docker compose ps
   ```

2. Backend muhit faylini yarating va servisni ishga tushiring:

   ```bash
   cp backend/.env.example backend/.env
   cd backend
   npm install
   npm run migrate
   npm run seed
   npm run dev
   ```

   API `http://localhost:3000` manzilida ishlaydi. Holatini `http://localhost:3000/api/health` orqali tekshiring.

3. Yangi terminalda frontend muhit faylini yarating va Vite’ni ishga tushiring:

   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

   Sayt Vite ko‘rsatgan manzilda, odatda `http://localhost:5173`, ochiladi. Yuqori o‘ng burchakdagi holat belgisi backend ulanishini ko‘rsatadi.

## Ubuntu MySQL va Workbench

Ubuntu’da o‘rnatilgan MySQL serveridan ham foydalanish mumkin. Workbench’da shu serverga administrator sifatida ulaning va loyiha uchun `sozla` bazasi hamda alohida MySQL foydalanuvchisini yarating. Compose o‘rniga shu server ishlatilganda backend sozlamasiga quyidagilarni kiriting:

```dotenv
DB_SOCKET_PATH=/run/mysqld/mysqld.sock
DB_USER=sozla
DB_NAME=sozla
```

`DB_PASSWORD` ga shu foydalanuvchining parolini yozing. Workbench’da soket manzilini `SELECT @@socket` orqali ko‘rish mumkin. Keyin backend papkasida `npm run migrate && npm run seed` ni bajaring. Workbench’dagi **Schemas** ro‘yxatini yangilang va `sozla` bazasini oching.

## Darajalar va to‘plamlar

Bosh sahifadan Beginner (A1), Elementary (A2), Intermediate (B1–B2), Advanced (C1–C2) yoki IELTS lug‘atini tanlang. Elementary bo‘limida avval 10 ta unitdan birini tanlang. 1-unitda 64 ta, 2-unitda 74 ta so‘z bor. 2-unitdagi so‘zlar 10 tadan to‘plamlarga bo‘lingan. Har bir to‘plam uchun 1 dan 100 tagacha so‘z belgilang va to‘plam kartasini oching. Oxirgi to‘plamda qolgan so‘zlar ko‘rsatiladi. Har bir kartada inglizcha so‘z, o‘zbekcha va ruscha tarjimalari, shuningdek inglizcha va o‘zbekcha misollar bor.

Bo‘limlardagi sonlar MySQL’dagi joriy yozuvlardan hisoblanadi. IELTS belgisi CEFR darajasidan mustaqil: IELTS so‘zi o‘z CEFR bo‘limida ham ko‘rinadi. Namuna seed’i barcha darajalar va IELTS uchun boshlang‘ich material beradi. Mavjud lokal bazada `npm run migrate` va `npm run seed` buyruqlarini qayta ishlating. Seed avvalgi namunaviy so‘zlarning yetishmayotgan ruscha tarjimalarini to‘ldiradi.

## So‘zlar API

- `GET /api/words?q=book&level=A1&topic=education&page=1&limit=20` — inglizcha, o‘zbekcha yoki ruscha matn bo‘yicha qidirish, daraja/mavzu filtrlari va sahifalash. `page` 1 dan, `limit` 1–100 oralig‘ida; standartlari 1 va 20.
- `GET /api/collections` — CEFR bo‘limlari va IELTS bo‘yicha joriy so‘zlar soni.
- `GET /api/collections/elementary/units` — Elementary unitlari va ulardagi joriy so‘zlar soni.
- `GET /api/words?collection=elementary&unit=1&page=1&limit=10` — 1-unitdagi to‘plam.
- `GET /api/words?collection=intermediate&page=1&limit=10` — tanlangan bo‘limdagi to‘plamni olish.
- `GET /api/words/:id` — bitta so‘zni olish.
- `GET /api/topics` — lug‘atda mavjud mavzularni olish.

Noto‘g‘ri parametrlar `400`, mavjud bo‘lmagan ID `404` qaytaradi. Migratsiyalar `backend/migrations` ichida versiyalanadi; `npm run migrate` bajarilgan migratsiyalarni qayta qo‘llamaydi. `npm run seed`-ni takror ishga tushirish mavjud inglizcha–o‘zbekcha juftliklarni dublikat qilmaydi.

## Build

Frontend:

```bash
cd frontend
npm run build
```

Backend:

```bash
cd backend
npm run build
npm start
```

Haqiqiy `.env` fayllari Git’ga qo‘shilmaydi. Sozlamalar uchun `frontend/.env.example` va `backend/.env.example` fayllaridan foydalaning.

## Hisob va mashqlar

Lug‘at va oddiy mashq mehmonlar uchun ham ochiq. Natijalarni saqlash uchun ro‘yxatdan o‘ting yoki tizimga kiring. Yangilashdan keyin natijalar MySQL’dan qayta olinadi. Natijalarda mashq qilingan noyob so‘zlar soni, bugun takrorlanadigan so‘zlar soni va oxirgi 20 ta javob ko‘rsatiladi.

Mavjud lokal bazaga yangi jadvallarni qo‘shish uchun backend papkasida `npm run migrate` ni qayta ishga tushiring. Sessiya muddati 7 kun. Production’da `NODE_ENV=production` va HTTPS ishlating. Frontend va API bir sayt doirasida bo‘lsin. Lokal muhitda ikkalasida ham `localhost` ishlating va `FRONTEND_URL` ga brauzerdagi frontend originini yozing.

### Takrorlash intervallari

| Javob | Keyingi takrorlash |
| --- | --- |
| Takrorlash kerak | 10 daqiqadan keyin. «Bildim» ketma-ketligi noldan boshlanadi. |
| Ketma-ket 1-, 2-, 3- yoki 4-marta «Bildim» | Mos ravishda 1, 3, 7 yoki 14 kundan keyin. |
| Ketma-ket 5-marta va undan keyin «Bildim» | 30 kundan keyin. |

Interval javob saqlangan vaqtdan hisoblanadi. «Bugun» hisobiga UTC bo‘yicha bugun va undan oldin muddati yetadigan so‘zlar kiradi. Takrorlash mashqiga shu paytgacha muddati yetgan so‘zlardan eng ertagi 10 tagacha qo‘shiladi.

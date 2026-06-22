# 💊 Doridarmon

**Ko'zi ojizlar va kam ko'ruvchi insonlar uchun sun'iy intellekt asosidagi ovozli dori ma'lumot tizimi**

> PDP EcoSystem — AI Startap loyihalari tanlovi uchun taqdim etilgan loyiha

---

## 📋 Muammo

O'zbekistonda yuz minglab ko'zi ojiz va kam ko'ruvchi insonlar dorixonadan dori sotib olganda, uni mustaqil aniqlay olmaydi — qaysi dori ekanini, qanday qabul qilishni, qaysi yoshga mos kelishini bilmaydi. Bu ularni doimo boshqalarga bog'liq qilib qo'yadi va **noto'g'ri dori ichish xavfini** oshiradi.

## 💡 Yechim

**Doridarmon** — foydalanuvchi dori nomini yozadi yoki qutisini kamera bilan skanerlaydi, tizim esa sun'iy intellekt yordamida dori haqidagi to'liq ma'lumotni **ovozda o'qib beradi**: tarkibi, dozasi, yon ta'sirlari, yosh cheklovlari va boshqa muhim ma'lumotlar.

---

## ✨ Asosiy imkoniyatlar

- 🔍 **Dori qidirish** — nom bo'yicha tezkor qidiruv
- 🔊 **AI ovozli tushuntirish** — dori haqida to'liq ma'lumotni tabiiy ovozda eshitish (play/pause/stop)
- 📷 **Rasm orqali skanerlash** — dori qutisi yoki tabletkani kamera bilan suratga olib avtomatik aniqlash
- ⏰ **Eslatmalar** — dori ichish vaqtini belgilash, ovozli va vizual signal bilan
- 🏪 **Dorixonalar tarmog'i** — qaysi dorixonada qaysi dori mavjudligi va narxi
- 🤖 **AI bilan avtomatik to'ldirish** — admin/dorixona uchun dori ma'lumotlarini AI yordamida to'ldirish
- 🌐 **Ko'p tillilik** — o'zbek va rus tillari

---

## 🏗️ Tizim arxitekturasi

Loyiha 4 mustaqil qismdan iborat:

```
doridarmon-project/
├── backend/      → Spring Boot REST API (asosiy server)
├── admin/        → Admin boshqaruv paneli (Next.js)
├── user/         → Foydalanuvchi mobil ilovasi (Next.js, PWA)
└── pharmacy/     → Dorixona boshqaruv paneli (Next.js)
```

| Qism | Texnologiya | Port | Tavsif |
|------|-------------|------|--------|
| **Backend** | Spring Boot 3.4.1, Java 21, PostgreSQL | 8080 | Asosiy API, autentifikatsiya, AI integratsiya |
| **Admin** | Next.js 14, Tailwind CSS | 3000 | Dorilar, foydalanuvchilar, kategoriyalarni boshqarish |
| **User** | Next.js 14, Web Speech API | 3001 | Bemorlar uchun mobil-first interfeys |
| **Pharmacy** | Next.js 14 | 3002 | Dorixonalar uchun inventar boshqaruvi |

---

## ⚙️ Texnologiya stack

**Backend:**
- Spring Boot 3.4.1 (Java 21)
- Spring Security + JWT autentifikatsiya
- PostgreSQL + Spring Data JPA
- Groq AI API (matn va vision modellari)
- Swagger / OpenAPI

**Frontend:**
- Next.js 14 (React)
- Tailwind CSS
- Axios
- Web Speech API (TTS)
- React Hot Toast

**Sun'iy intellekt:**
- `llama-3.3-70b-versatile` — matnli dori ma'lumotlarini generatsiya qilish
- `llama-4-scout-17b` (vision) — dori qutisi va tabletkalarni rasmdan aniqlash

---

## 🚀 O'rnatish va ishga tushirish

### Talablar
- Java 21+
- Node.js 18+
- PostgreSQL 14+
- Groq API key ([console.groq.com](https://console.groq.com))

### 1. Backend

```bash
cd backend
# application.yml da database va Groq API key sozlang
mvn clean install
mvn spring-boot:run
```

Backend `http://localhost:8080` da ishga tushadi. Swagger: `http://localhost:8080/swagger-ui.html`

### 2. Admin panel

```bash
cd admin
npm install --legacy-peer-deps
npm run dev
```

`http://localhost:3000`

### 3. User panel

```bash
cd user
npm install --legacy-peer-deps
npm run dev
```

`http://localhost:3001`

### 4. Pharmacy panel

```bash
cd pharmacy
npm install --legacy-peer-deps
npm run dev
```

`http://localhost:3002`

---

## 🔑 Test akkauntlar

| Rol | Telefon | Parol |
|-----|---------|-------|
| Admin | +998900000001 | admin123 |
| Farmatsevt | +998900000002 | pharm123 |

---

## 📱 Asosiy foydalanuvchi oqimi

1. Foydalanuvchi ro'yxatdan o'tadi yoki kiradi
2. Dori nomini qidiradi **yoki** qutisini kamera bilan skanerlaydi
3. AI dori haqida to'liq ma'lumotni topadi va ko'rsatadi
4. 🔊 tugmasi bosilganda — ma'lumot **ovozda** o'qiladi
5. Foydalanuvchi qaysi dorixonada bu dori borligini va narxini ko'radi
6. Dori ichish vaqtini eslatma sifatida belgilaydi

---

## 🎯 Kelajak rejalari

- [ ] Flutter asosida native mobil ilova (push-bildirishnomalar bilan)
- [ ] Claude API ga o'tish (vision sifatini oshirish uchun)
- [ ] Brail shrift qo'llab-quvvatlash
- [ ] Telegram bot integratsiyasi
- [ ] Dorixonalar uchun statistika va hisobotlar

---

## 👥 Jamoa

PDP EcoSystem — AI Startap loyihalari tanlovi, 2026

---

## 📄 Litsenziya

Bu loyiha ta'lim va tanlov maqsadlarida yaratilgan.

---

<div align="center">

**Doridarmon** — *Har bir inson uchun mustaqillik va xavfsizlik*

</div>

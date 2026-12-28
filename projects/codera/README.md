# Codera ✳

**Qiziqishdan bilimga. Bilimdan imkoniyatga.**

Dasturlashni amalda o‘rganish uchun o‘zbek tilidagi interaktiv veb ilova. Brilliant’ning faol o‘rganish g‘oyasidan ilhomlangan, o‘ziga xos dizayn va original darslar bilan yaratilgan.

![Codera bosh sahifasi](artifacts/codera-desktop.png)

## Nimalar ishlaydi?

- **5 yo‘nalish, 32 dars:** JavaScript, Python, HTML/CSS, algoritmlar va ma’lumotlar. Har bir darsda tushuntirish, kod, savol va to‘g‘ri javob izohi bor.
- **JavaScript kod maydoni:** kodni ishga tushirish, konsol, xatolar va boshlang‘ich holatga qaytarish. Web Worker va 2 soniya chegarasi uzoq sikllardan interfeysni himoya qiladi.
- **Shaxsiy rivojlanish:** XP, kunlik maqsad, haftalik faoliyat, o‘rganish davomiyligi va ochiladigan yutuqlar. Haftaning har kuni boshqa savol beriladi; takroriy javob uchun XP qayta berilmaydi.
- **Kurs katalogi:** kategoriya filtri, qidiruv va kursdan davom etish.
- **Moslashuvchan dizayn:** telefon, planshet va kompyuter, klaviatura navigatsiyasi, fokus boshqaruvi, dialoglar va kamaytirilgan animatsiya rejimi.

## Ishga tushirish

Node.js 22.12+ (tavsiya: 24) va npm kerak.

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 3000
```

Terminal ko‘rsatgan manzilni oching. Sahifalar: `/#home`, `/#courses`, `/#practice`, `/#achievements`.

```sh
npm run build    # dist/ ichiga production build
npm run preview  # production buildni mahalliy ko‘rish
npm run lint     # statik tekshiruv
npm test         # Playwright brauzer sinovlari
```

Birinchi brauzer testi oldidan `npx playwright install chromium` buyrug‘ini bajaring. Muhitda `/usr/bin/chromium` bo‘lsa, testlar undan foydalanadi. Boshqa o‘rnatilgan brauzer yo‘li uchun `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` ni belgilang. GitHub Actions build, lint va brauzer sinovlarini avtomatik bajaradi.

## Tuzilishi

| Fayl                                  | Vazifasi                                                           |
| ------------------------------------- | ------------------------------------------------------------------ |
| `src/App.tsx`                         | Sahifalar, dars oynasi, profil va o‘rganish jarayoni               |
| `src/App.css`, `src/index.css`        | Dizayn, original CSS illyustratsiyalar va moslashuvchan ko‘rinish  |
| `src/data.ts`                         | Kurslar, tushuntirishlar va mashqlar                               |
| `src/storage.ts`                      | Brauzerda natijalarni saqlash va faoliyat hisobi                   |
| `src/runner.ts`, `src/code.worker.ts` | JavaScript mashq muhiti                                            |
| `tests/app.spec.ts`                   | Foydalanuvchi oqimlari, mobil ko‘rinish va accessibility sinovlari |

## Hozirgi versiya chegaralari

Bu ishlaydigan **frontend MVP**. Profil va natijalar shu qurilmaning `localStorage` xotirasida saqlanadi; server hisobi, qurilmalararo sinxronlash, to‘lov va sertifikat tizimi hali yo‘q. Brauzer ma’lumotlarini o‘chirish natijalarni ham o‘chiradi. Kod maydoni JavaScript’ni bajaradi; JavaScript darsidan misolni kod maydoniga ochish mumkin. Yozilgan kod ham brauzer xotirasida saqlanadi, Ctrl+Enter bilan bajariladi. Python va HTML/CSS darslari interaktiv savollar orqali o‘rgatiladi; ularning kodini bajaruvchi muhit hali yo‘q. Web Worker boshqa foydalanuvchilardan kelgan ishonchsiz kodni serverda bajarish uchun xavfsizlik muhiti hisoblanmaydi. Shriftlar Google Fonts orqali yuklanadi; tarmoq bo‘lmasa, tizim shriftlari ishlatiladi.

Statik fayllarni qo‘llaydigan hosting uchun `npm run build` dan keyin `dist/` papkasini ishlating. `base: './'` va hash navigatsiya ichki papkaga joylashni ham qo‘llaydi.

React · TypeScript · Vite · Lucide · Playwright · axe-core

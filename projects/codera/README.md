# Codera ✳

**Qiziqishdan bilimga. Bilimdan imkoniyatga.**

Dasturlashni amalda o‘rganish uchun o‘zbekcha va inglizcha interaktiv veb ilova. Brilliant’ning faol o‘rganish g‘oyasidan ilhomlangan, o‘ziga xos dizayn va original darslar bilan yaratilgan.

![Codera bosh sahifasi](artifacts/codera-desktop.png)

## Nimalar ishlaydi?

- **5 yo‘nalish, 92 dars:** JavaScript, Python, HTML/CSS, algoritmlar va ma’lumotlar. Har bir darsda tushuntirish, savol va javob izohi bor. 24 ta mantiqiy va konseptual darsda kod yozish shart emas; qolganlarida misollarni o‘qib javob tanlash mumkin.
- **Haqiqiy kod maydoni:** JavaScript (browser engine), Python (Pyodide WebAssembly), SQL (SQLite WebAssembly / sql.js) va HTML/CSS (sandboxed live preview). Har tilning alohida kod qoralamasi bor; Ctrl+Enter bilan bajariladi. JavaScript 2 soniya, Python/SQL kod bajarilishi 3 soniya bilan chegaralanadi; dvigatelni yuklash uchun 45 soniya ajratiladi.
- **Shaxsiy rivojlanish:** XP, kunlik maqsad, haftalik faoliyat, o‘rganish davomiyligi va ochiladigan yutuqlar. Haftaning har kuni boshqa savol beriladi; takroriy javob uchun XP qayta berilmaydi.
- **Takrorlash markazi:** Darsdagi xato javoblar lokal ro‘yxatga qo‘shiladi; foydalanuvchi tushuntirishni yashirgan holda qayta javob beradi, kerak bo‘lsa yordamni ochadi. To‘g‘ri qayta javob savolni ro‘yxatdan olib tashlaydi, avval olingan XP takroran berilmaydi.
- **Kurs katalogi:** kategoriya filtri, qidiruv va kursdan davom etish.
- **Ikki til va ikki tema:** O‘zbekcha/English, Light/Dark rejimlari saqlanadi; XP va dars progressi tilga bog‘liq emas.
- **Moslashuvchan dizayn:** telefon, planshet va kompyuter, klaviatura navigatsiyasi, fokus boshqaruvi, dialoglar va kamaytirilgan animatsiya rejimi.

## Ishga tushirish

Node.js 22.12+ (tavsiya: 24) va npm kerak.

```sh
npm ci
npm run dev -- --host 0.0.0.0 --port 3000
```

Terminal ko‘rsatgan manzilni oching. Sahifalar: `/#home`, `/#courses`, `/#practice`, `/#review`, `/#missions`, `/#puzzles`, `/#achievements`.

```sh
npm run build    # dist/ ichiga production build
npm run preview  # production buildni mahalliy ko‘rish
npm run lint     # statik tekshiruv
npm test         # Playwright brauzer sinovlari
```

Birinchi brauzer testi oldidan `npx playwright install chromium` buyrug‘ini bajaring. Muhitda `/usr/bin/chromium` bo‘lsa, testlar undan foydalanadi. Boshqa o‘rnatilgan brauzer yo‘li uchun `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` ni belgilang. GitHub Actions build, lint va brauzer sinovlarini avtomatik bajaradi. npm test production build’ni tayyorlab, foydalanuvchi oqimlarini shu build’da, alohida runtime sinovlarini esa source serverda tekshiradi.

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

Bu ishlaydigan **frontend MVP**. Profil, natijalar, til, tema va kod qoralamalari shu brauzerda saqlanadi; server hisobi, qurilmalararo sinxronlash, to‘lov va sertifikat tizimi hali yo‘q. Brauzer ma’lumotlarini o‘chirish natijalarni ham o‘chiradi. Python va SQL WebAssembly fayllari npm build orqali tayyorlanadi, API kaliti yoki server kompilyatori kerak emas. Python birinchi ishga tushganda runtime yuklanishi uchun vaqt olishi mumkin; interaktiv input() va qo‘shimcha tashqi paketlar hozircha qo‘llab-quvvatlanmaydi. Runtime litsenziya xabarnomalari build ichidagi _runtimes.local/licenses/ papkasida. SQL har bir bajarishda yangi mahalliy o‘quv bazasidan foydalanadi. HTML/CSS ko‘rinishi iframe’da script, tashqi manba, forma yuborish va navigatsiyasiz ishlaydi. Workerlar interfeysni bloklashdan himoyalaydi, ammo begona ishonchsiz kod uchun to‘liq xavfsizlik chegarasi emas; faqat ishongan kodingizni bajaring. Shriftlar Google Fonts orqali yuklanadi; tarmoq bo‘lmasa, tizim shriftlari ishlatiladi.

## English summary

Codera offers 92 original interactive lessons in five tracks, available in Uzbek and English, including 24 code-free concept activities. It has persistent dark/light themes and per-language drafts. JavaScript, Python, and SQLite SQL run in browser workers; HTML/CSS renders in a script-free local preview. No paid API or backend account is needed. Interactive Python stdin and additional external Python packages are not bundled. A persistent review center collects missed lesson questions for active recall, with optional hints and no duplicate XP. Progress remains in the current browser.

Statik fayllarni qo‘llaydigan hosting uchun `npm run build` dan keyin `dist/` papkasini ishlating. `base: './'` va hash navigatsiya ichki papkaga joylashni ham qo‘llaydi.

React · TypeScript · Vite · Pyodide · SQLite (sql.js) · Lucide · Playwright · axe-core

### Coding missions

Open **Coding missions** to practice three original Python functions (score
filtering, even-number sums and fruit counting). Each mission runs the submitted
function using the existing browser CPython runtime and shows the actual return
value against three visible examples. Hints, independent drafts and a
mission-completion count work in Uzbek and English. Mission progress is stored
locally and does not alter lesson completion or lesson XP. These are formative
examples, not hidden tests or a secure grading boundary.

### Code puzzles

The Code puzzles page has six original bilingual, no-typing activities: three
Python and three JavaScript programs. Select shuffled lines to assemble a
sequence, remove lines to retry, use a hint, and check the intended order.
Each puzzle shows its target output and explains the program on success.
Native buttons support keyboard and touch. Separate local completion keys
prevent duplicate credit and preserve existing lessons, reviews, and missions.

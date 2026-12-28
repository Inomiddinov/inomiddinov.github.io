export type Lesson = {
  title: string;
  concept: string;
  code: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};
export type Course = {
  id: string;
  title: string;
  category: string;
  description: string;
  color: string;
  symbol: string;
  level: string;
  lessons: Lesson[];
};
export const courses: Course[] = [
  {
    id: "javascript",
    title: "JavaScript asoslari",
    category: "Dasturlash",
    description:
      "Birinchi qatordan haqiqiy dasturgacha. Kod yozing, sinang va natijasini ko‘ring.",
    color: "yellow",
    symbol: "JS",
    level: "Boshlang‘ich",
    lessons: [
      {
        title: "Salom, dunyo!",
        concept:
          "Dastur — kompyuter bajaradigan ko‘rsatmalar ketma-ketligi. JavaScript’da console.log() orqali natijani konsolga chiqaramiz. Matn qo‘shtirnoq ichiga yoziladi.",
        code: 'console.log("Salom, dunyo!");',
        question: "Bu kod konsolga nimani chiqaradi?",
        options: ["Salom, dunyo!", "console.log", "Hech narsa", "Xatolik"],
        answer: 0,
        explanation:
          "console.log() qavs ichidagi qiymatni chiqaradi. Qo‘shtirnoqlar matnning bir qismi emas.",
      },
      {
        title: "O‘zgaruvchilar",
        concept:
          "O‘zgaruvchi qiymat saqlaydigan nomlangan joy. let bilan yaratilgan qiymatni o‘zgartirish mumkin. const esa qayta qiymat berishdan himoya qiladi.",
        code: "let ball = 10;\nball = ball + 5;\nconsole.log(ball);",
        question: "Dastur tugaganda ball nechaga teng?",
        options: ["10", "5", "15", "105"],
        answer: 2,
        explanation:
          "Avval ball = 10. Keyingi qatorda 10 + 5 hisoblanib, 15 yana ball ichiga saqlanadi.",
      },
      {
        title: "Shartlar va qarorlar",
        concept:
          "if sharti rost bo‘lsa, birinchi blok bajariladi. Aks holda else bloki ishlaydi. >= operatori “katta yoki teng” degani.",
        code: 'const yosh = 18;\nif (yosh >= 18) {\n  console.log("Xush kelibsiz!");\n} else {\n  console.log("Hali erta");\n}',
        question: "Qaysi xabar chiqadi?",
        options: ["Hali erta", "Xush kelibsiz!", "18", "Ikkala xabar ham"],
        answer: 1,
        explanation: "18 >= 18 rost, shuning uchun birinchi blok bajariladi.",
      },
      {
        title: "Sikllar",
        concept:
          "Sikl bir ishni takrorlaydi. for siklida boshlang‘ich qiymat, davom etish sharti va har qadamdagi o‘zgarish belgilanadi.",
        code: "let jami = 0;\nfor (let i = 1; i <= 3; i++) {\n  jami += i;\n}\nconsole.log(jami);",
        question: "jami qiymati qanday bo‘ladi?",
        options: ["3", "4", "6", "9"],
        answer: 2,
        explanation: "Sikl 1, 2 va 3 ni qo‘shadi: 0 + 1 + 2 + 3 = 6.",
      },
    ],
  },
  {
    id: "python",
    title: "Python bilan boshlang",
    category: "Dasturlash",
    description:
      "Sodda sintaksis, katta imkoniyatlar. Dasturlashga birinchi qadamingiz.",
    color: "blue",
    symbol: "Py",
    level: "Boshlang‘ich",
    lessons: [
      {
        title: "Birinchi Python kodingiz",
        concept:
          "Python o‘qishga qulay dasturlash tili. print() funksiyasi ma’lumotni ekranga chiqaradi. Sonlar bilan oddiy matematik amallar bajarish mumkin.",
        code: "print(3 * 4 + 2)",
        question: "Ekranga qaysi son chiqadi?",
        options: ["18", "14", "12", "9"],
        answer: 1,
        explanation:
          "Ko‘paytirish qo‘shishdan oldin bajariladi: 3 × 4 + 2 = 14.",
      },
      {
        title: "Ro‘yxatlar",
        concept:
          "Ro‘yxat bir nechta qiymatni saqlaydi. Elementlarning tartib raqami — indeks — 0 dan boshlanadi.",
        code: 'tillar = ["Python", "JavaScript", "Go"]\nprint(tillar[1])',
        question: "Qaysi til chiqariladi?",
        options: ["Python", "Go", "JavaScript", "1"],
        answer: 2,
        explanation: "0-indeks Python, 1-indeks JavaScript, 2-indeks Go.",
      },
      {
        title: "Funksiyalar",
        concept:
          "Funksiya — qayta foydalaniladigan kod bloki. def bilan yaratiladi, return bilan natija qaytaradi.",
        code: "def kvadrat(son):\n    return son * son\n\nprint(kvadrat(5))",
        question: "Funksiya qanday natija qaytaradi?",
        options: ["10", "5", "25", "55"],
        answer: 2,
        explanation: "son = 5 bo‘lganda son * son = 5 × 5 = 25.",
      },
    ],
  },
  {
    id: "web",
    title: "Veb yaratish san’ati",
    category: "Veb dasturlash",
    description:
      "G‘oyangizni ekranga olib chiqing. HTML va CSS bilan chiroyli veb sahifalar yarating.",
    color: "purple",
    symbol: "</>",
    level: "Boshlang‘ich",
    lessons: [
      {
        title: "HTML — sahifa skeleti",
        concept:
          "HTML sahifaning tuzilishini belgilaydi. Teglar sarlavha, paragraf va havola kabi elementlarni ifodalaydi.",
        code: "<h1>Mening birinchi saytim</h1>\n<p>Salom, internet!</p>",
        question: "h1 tegi nimani bildiradi?",
        options: ["Havola", "Asosiy sarlavha", "Rasm", "Tugma"],
        answer: 1,
        explanation:
          "h1 sahifaning eng yuqori darajali sarlavhasidir. p esa paragraf.",
      },
      {
        title: "CSS — rang va uslub",
        concept:
          "CSS elementning ko‘rinishini o‘zgartiradi. Selektor qaysi elementga uslub berishni, xususiyatlar esa qanday ko‘rinishini belgilaydi.",
        code: "button {\n  background: #25634b;\n  color: white;\n  border-radius: 12px;\n}",
        question: "border-radius nimani o‘zgartiradi?",
        options: [
          "Matn rangini",
          "Tugma kengligini",
          "Burchak yumaloqligini",
          "Shrift o‘lchamini",
        ],
        answer: 2,
        explanation:
          "border-radius element burchaklarini yumaloqlaydi. 12px — yumaloqlik radiusi.",
      },
      {
        title: "Flexbox bilan joylashuv",
        concept:
          "Flexbox elementlarni bir yo‘nalishda joylashtiradi. justify-content asosiy o‘q, align-items ko‘ndalang o‘q bo‘ylab tekislaydi.",
        code: ".qator {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}",
        question:
          "Standart qator yo‘nalishida justify-content: center nima qiladi?",
        options: [
          "Gorizontal markazlaydi",
          "Faqat rang beradi",
          "Vertikal cho‘zadi",
          "Elementni yashiradi",
        ],
        answer: 0,
        explanation:
          "Standart flex-direction: row bo‘lganda asosiy o‘q gorizontal bo‘ladi.",
      },
    ],
  },
  {
    id: "algorithms",
    title: "Algoritmik fikrlash",
    category: "Kompyuter fanlari",
    description:
      "Muammoni kichik qadamlarga ajrating. Mantiqni kashf eting, yechimni toping.",
    color: "peach",
    symbol: "⌘",
    level: "O‘rta",
    lessons: [
      {
        title: "Algoritm nima?",
        concept:
          "Algoritm — vazifani yechish uchun aniq, tartibli qadamlar to‘plami. Natijaga erishish uchun har qadam tushunarli bo‘lishi kerak.",
        code: "1. Sonlar ro‘yxatini oling\n2. Birinchi sonni eng katta deb belgilang\n3. Qolgan sonlarni u bilan solishtiring\n4. Kattaroq son topilsa, yangilang",
        question: "[4, 9, 2, 7] uchun natija nima?",
        options: ["4", "9", "2", "7"],
        answer: 1,
        explanation:
          "4 dan boshlaymiz. 9 kattaroq, shuning uchun yangilaymiz. 2 va 7 esa 9 dan kichik.",
      },
      {
        title: "Ikkilik qidiruv",
        concept:
          "Tartiblangan ro‘yxatda ikkilik qidiruv har qadamda qidiruv maydonining yarmini olib tashlaydi. Qidirilayotgan son o‘rtadagidan kichik bo‘lsa, chap tomonni tanlaymiz.",
        code: "[2, 4, 6, 8, 10, 12, 14]\n          ↑\n       o‘rta = 8\nqidirilmoqda: 4",
        question: "Keyingi qadamda qaysi qismda qidiramiz?",
        options: ["[10, 12, 14]", "Butun ro‘yxatda", "[2, 4, 6]", "Faqat [8]"],
        answer: 2,
        explanation: "4 < 8, shuning uchun chapdagi [2, 4, 6] qismi qoladi.",
      },
      {
        title: "Vaqt murakkabligi",
        concept:
          "Big O kirish hajmi oshganda amallar soni qanday o‘sishini tasvirlaydi. Har elementga bir martadan qaraydigan algoritm O(n) bo‘ladi.",
        code: "for (let i = 0; i < n; i++) {\n  console.log(i);\n}",
        question: "Bu siklning vaqt murakkabligi qanday?",
        options: ["O(1)", "O(n)", "O(n²)", "O(log n)"],
        answer: 1,
        explanation:
          "Sikl n marta bajariladi. Kirish ikki baravar oshsa, amallar ham taxminan ikki baravar oshadi.",
      },
    ],
  },
  {
    id: "data",
    title: "Ma’lumotlar olami",
    category: "Ma’lumotlar",
    description:
      "Raqamlar ortidagi hikoyani toping. Ma’lumotlarni tahlil qilishni o‘rganing.",
    color: "mint",
    symbol: "↗",
    level: "Boshlang‘ich",
    lessons: [
      {
        title: "O‘rtacha qiymat",
        concept:
          "Arifmetik o‘rtacha — qiymatlar yig‘indisini ularning soniga bo‘lish. U ma’lumotlarning umumiy darajasini ko‘rsatadi.",
        code: "ballar = [60, 80, 100]\nyig‘indi = 60 + 80 + 100\no‘rtacha = yig‘indi / 3",
        question: "O‘rtacha ball nechaga teng?",
        options: ["60", "80", "100", "240"],
        answer: 1,
        explanation: "(60 + 80 + 100) / 3 = 240 / 3 = 80.",
      },
      {
        title: "Medianani topish",
        concept:
          "Mediana — tartiblangan ma’lumotlarning o‘rtasidagi qiymat. Juda katta yoki kichik alohida qiymatlar unga kam ta’sir qiladi.",
        code: "tartiblangan = [2, 3, 5, 7, 100]",
        question: "Bu ro‘yxatning medianasi nima?",
        options: ["100", "23.4", "5", "7"],
        answer: 2,
        explanation: "5 ta elementning o‘rtasidagi, ya’ni uchinchi qiymati 5.",
      },
      {
        title: "SQL bilan tanishuv",
        concept:
          "SQL ma’lumotlar bazasidan ma’lumot tanlash uchun ishlatiladi. WHERE natijalarni shart bo‘yicha filtrlaydi.",
        code: "SELECT ism\nFROM talabalar\nWHERE ball >= 80;",
        question: "So‘rov qaysi talabalarni tanlaydi?",
        options: [
          "Barcha talabalarni",
          "Faqat 80 ball olganlarni",
          "80 yoki undan yuqori ball olganlarni",
          "80 dan kam ball olganlarni",
        ],
        answer: 2,
        explanation:
          ">= “katta yoki teng” degani. 80 ball ham natijaga kiradi.",
      },
    ],
  },
];
export const totalLessons = courses.reduce((n, c) => n + c.lessons.length, 0);
export const lessonKey = (course: Course, index: number) =>
  `${course.id}-${index}`;

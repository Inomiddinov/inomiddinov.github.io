export type Puzzle = {
  id: string;
  runtime: "Python" | "JavaScript";
  title: { uz: string; en: string };
  goal: { uz: string; en: string };
  hint: { uz: string; en: string };
  explanation: { uz: string; en: string };
  lines: string[];
  shuffle: number[];
  output: string;
};
export const puzzles: Puzzle[] = [
  {
    id: "python-score-bonus",
    runtime: "Python",
    title: { uz: "Ballga bonus qo‘shing", en: "Add a score bonus" },
    goal: {
      uz: "72 ballga 8 bonus qo‘shing va 80 ni ekranga chiqaring.",
      en: "Add 8 bonus points to a score of 72, then print 80.",
    },
    hint: {
      uz: "Avval score o‘zgaruvchisini yarating, keyin bonusni hisoblang.",
      en: "Create score first, then calculate the bonus.",
    },
    explanation: {
      uz: "O‘zgaruvchilar ishlatilishidan oldin yaratiladi. print hisoblangan bonusni chiqaradi.",
      en: "Variables must be defined before use. print displays the computed bonus.",
    },
    lines: ["score = 72", "bonus = score + 8", "print(bonus)"],
    shuffle: [2, 0, 1],
    output: "80",
  },
  {
    id: "python-sum-list",
    runtime: "Python",
    title: { uz: "Ro‘yxatni yig‘ing", en: "Sum a list" },
    goal: {
      uz: "1, 2 va 3 sonlarini sikl yordamida qo‘shing, oxirida 6 ni chiqaring.",
      en: "Add 1, 2 and 3 using a loop, then print 6 once after it ends.",
    },
    hint: {
      uz: "total 0 dan boshlanadi. Ichkariga surilgan qator sikl ichida ishlaydi.",
      en: "Start total at 0. The indented line belongs inside the loop.",
    },
    explanation: {
      uz: "Sikl har bir sonni total ga qo‘shadi. Tashqaridagi print faqat yakuniy yig‘indini chiqaradi.",
      en: "The loop adds each number to total. The unindented print runs once after the loop.",
    },
    lines: [
      "total = 0",
      "for n in [1, 2, 3]:",
      "    total += n",
      "print(total)",
    ],
    shuffle: [3, 1, 0, 2],
    output: "6",
  },
  {
    id: "python-square-function",
    runtime: "Python",
    title: { uz: "Kvadrat funksiyasi", en: "Square function" },
    goal: {
      uz: "square funksiyasini yarating, 5 ning kvadratini hisoblab 25 ni chiqaring.",
      en: "Define square, compute the square of 5, and print 25.",
    },
    hint: {
      uz: "def qatori funksiyani boshlaydi; return funksiyaning tanasi.",
      en: "Start with def; return belongs inside the function.",
    },
    explanation: {
      uz: "Funksiya qiymatni qaytaradi. Natija print ga beriladi.",
      en: "The function returns a value, which is then passed to print.",
    },
    lines: [
      "def square(n):",
      "    return n * n",
      "answer = square(5)",
      "print(answer)",
    ],
    shuffle: [2, 0, 3, 1],
    output: "25",
  },
  {
    id: "js-uppercase",
    runtime: "JavaScript",
    title: { uz: "Katta harflar", en: "Make it uppercase" },
    goal: {
      uz: "hello matnini katta harflarga o‘zgartirib, HELLO ni chiqaring.",
      en: "Convert hello to uppercase and print HELLO.",
    },
    hint: {
      uz: "Matnni yaratish, o‘zgartirish, chiqarish tartibiga e'tibor bering.",
      en: "Create the text before transforming it, then print the result.",
    },
    explanation: {
      uz: "toUpperCase yangi katta harfli matn qaytaradi; console.log uni chiqaradi.",
      en: "toUpperCase returns the uppercase string; console.log displays it.",
    },
    lines: [
      'const word = "hello";',
      "const upper = word.toUpperCase();",
      "console.log(upper);",
    ],
    shuffle: [1, 2, 0],
    output: "HELLO",
  },
  {
    id: "js-array-length",
    runtime: "JavaScript",
    title: { uz: "Ro‘yxatga meva qo‘shing", en: "Add a fruit" },
    goal: {
      uz: "Ikki mevaga yana bitta qo‘shib, mevalar soni 3 ekanini chiqaring.",
      en: "Add one fruit to an array of two, then print its length of 3.",
    },
    hint: {
      uz: "push mavjud ro‘yxatga element qo‘shadi. length ni undan keyin o‘qing.",
      en: "push adds an item to an existing array. Read length afterward.",
    },
    explanation: {
      uz: "push ro‘yxatni o‘zgartiradi; length yangi elementlar sonini beradi.",
      en: "push changes the array; length gives the updated number of items.",
    },
    lines: [
      'const fruits = ["apple", "pear"];',
      'fruits.push("banana");',
      "const count = fruits.length;",
      "console.log(count);",
    ],
    shuffle: [2, 3, 1, 0],
    output: "3",
  },
  {
    id: "js-double-function",
    runtime: "JavaScript",
    title: { uz: "Sonni ikki baravar qiling", en: "Double a number" },
    goal: {
      uz: "double arrow funksiyasini yarating, 9 ni ikki baravar qilib 18 ni chiqaring.",
      en: "Define a double arrow function, call it with 9 and print 18.",
    },
    hint: {
      uz: "const bilan yaratilgan funksiya ishlatilishidan oldin e'lon qilinadi.",
      en: "A const arrow function must be initialized before it is called.",
    },
    explanation: {
      uz: "Arrow funksiya n * 2 ni qaytaradi. Uni chaqirish natijani beradi.",
      en: "The arrow function returns n * 2. Calling it computes the result.",
    },
    lines: [
      "const double = (n) => n * 2;",
      "const result = double(9);",
      "console.log(result);",
    ],
    shuffle: [2, 0, 1],
    output: "18",
  },
];

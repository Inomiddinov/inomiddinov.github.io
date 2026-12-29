import { test, expect } from "@playwright/test";

test("lesson answers, progress persistence, replay deduplication and navigation", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Birinchi darsni boshlash", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("heading", { name: "Salom, dunyo!" }),
  ).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Tekshirish", exact: true }),
  ).toBeDisabled();
  await dialog.getByRole("button", { name: "D Xatolik", exact: true }).click();
  await dialog.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(dialog.getByRole("status")).toContainText("Yaxshi urinish");
  await dialog
    .getByRole("button", { name: "A Salom, dunyo!", exact: true })
    .click();
  await dialog.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(dialog.getByRole("status")).toContainText("Ajoyib");
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page.locator(".stat-card strong")).toHaveText("20 XP");
  await page.reload();
  await expect(page.locator(".stat-card strong")).toHaveText("20 XP");
  await page.locator(".continue-card").click();
  await page
    .getByRole("button", { name: "1-dars: Salom, dunyo!", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "A Salom, dunyo!", exact: true })
    .click();
  await dialog.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".stat-card strong")).toHaveText("20 XP");
  await page.getByRole("button", { name: "Yutuqlarim", exact: true }).click();
  await expect(page.locator(".badge-card.unlocked")).toHaveCount(1);
  await expect(page.locator(".achievement-stat").nth(1)).toContainText("1");
});

test("catalog filters, search, empty state and course content", async ({
  page,
}) => {
  await page.goto("/#courses");
  await expect(page.locator(".course-card")).toHaveCount(5);
  await page
    .getByRole("button", { name: "Veb dasturlash", exact: true })
    .click();
  await expect(page.locator(".course-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Barchasi", exact: true }).click();
  await page.getByRole("textbox", { name: "Kurs qidirish" }).fill("Python");
  await expect(page.locator(".course-card")).toHaveCount(1);
  await page.locator(".course-card").click();
  await expect(
    page.getByRole("heading", { name: "Birinchi Python kodingiz" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("textbox", { name: "Kurs qidirish" }).fill("yoq-kurs");
  await expect(
    page.getByRole("heading", { name: "Kurs topilmadi" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Barcha kurslarni ko‘rish" }).click();
  await expect(page.locator(".course-card")).toHaveCount(5);
});

test("daily challenge awards XP only once and settings persist", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 28, 12));
  await page.goto("/");
  await page.getByRole("button", { name: "6", exact: true }).click();
  await page.getByRole("button", { name: "Javobni tekshirish" }).click();
  await expect(page.locator(".daily-feedback")).toContainText("Yana urinib");
  await page.getByRole("button", { name: "8", exact: true }).click();
  await page.getByRole("button", { name: "Javobni tekshirish" }).click();
  await expect(page.locator(".daily-feedback")).toContainText("To‘g‘ri");
  await expect(page.locator(".stat-card strong")).toHaveText("20 XP");
  await page.reload();
  await page.getByRole("button", { name: "8", exact: true }).click();
  await page.getByRole("button", { name: "Javobni tekshirish" }).click();
  await expect(page.locator(".stat-card strong")).toHaveText("20 XP");
  await page.getByRole("button", { name: "Profil va sozlamalar" }).click();
  await page
    .getByRole("textbox", { name: "Sizni qanday chaqiraylik?" })
    .fill("Og‘abek");
  await page.getByRole("button", { name: "1 mashq Yengil" }).click();
  await page.getByRole("button", { name: "Tayyor", exact: true }).click();
  await page.reload();
  await expect(page.locator(".greeting")).toContainText("OG‘ABEK");
  await expect(page.locator(".goal-circle strong")).toContainText("/1");
});

test("JavaScript runner prints output, reports errors, stops infinite loops", async ({
  page,
}) => {
  await page.goto("/#practice");
  const editor = page.getByRole("textbox", { name: "JavaScript kodi" });
  await editor.fill('console.log(6 * 7); console.log({ hello: "world" });');
  await page
    .getByRole("button", { name: "Ishga tushirish", exact: true })
    .click();
  await expect(page.locator(".console-output")).toContainText("42");
  await expect(page.locator(".console-output")).toContainText(
    '"hello":"world"',
  );
  await editor.fill('throw new Error("Test xatosi")');
  await page
    .getByRole("button", { name: "Ishga tushirish", exact: true })
    .click();
  await expect(page.locator(".console-error")).toContainText("Test xatosi");
  await editor.fill("while(true) {}");
  await page
    .getByRole("button", { name: "Ishga tushirish", exact: true })
    .click();
  await expect(page.locator(".console-error")).toContainText("Vaqt tugadi");
  await page
    .getByRole("button", { name: "Kodni boshlang‘ich holatga qaytarish" })
    .click();
  await expect(editor).toHaveValue(/const ism/);
});

test("desktop screenshot and no browser errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.screenshot({
    path: "artifacts/codera-desktop.png",
    fullPage: true,
  });
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("mobile navigation, lesson modal and screenshots at small widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: "artifacts/codera-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("button", { name: "Menyuni ochish" }).click();
  await page
    .getByRole("navigation", { name: "Asosiy navigatsiya" })
    .getByRole("button", { name: /Barcha kurslar/ })
    .click();
  await expect(page.locator(".course-card")).toHaveCount(5);
  await page.locator(".course-card").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.screenshot({ path: "artifacts/codera-lesson-mobile.png" });
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 320, height: 640 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("main screens have no serious accessibility violations", async ({
  page,
}) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  for (const route of ["home", "courses", "practice", "achievements"]) {
    await page.goto("/#" + route);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      result.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    ).toEqual([]);
  }
});

test("catalog ignores outer spaces in search", async ({ page }) => {
  await page.goto("/#courses");
  await page.getByRole("textbox", { name: "Kurs qidirish" }).fill("  PYTHON  ");
  await expect(page.locator(".course-card")).toHaveCount(1);
  await expect(page.locator(".course-card")).toContainText("Python");
});

test("finishing a later lesson does not claim the whole course is complete", async ({
  page,
}) => {
  await page.goto("/#courses");
  await page.locator(".course-card").first().click();
  const dialog = page.getByRole("dialog");
  // Last lesson in the JavaScript track, even after curriculum expansion.
  await dialog.locator(".lesson-segments button").last().click();
  const question = dialog.getByRole("heading", { level: 2 });
  await expect(question).toBeVisible();
  const { courses: allCourses } = await import("../src/data");
  const lastLesson = allCourses[0].lessons.at(-1)!;
  await dialog.locator(".lesson-options button").nth(lastLesson.answer).click();
  await dialog.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(
    dialog.getByRole("button", { name: "Kursni yakunlash" }),
  ).toHaveCount(0);
  await dialog.getByRole("button", { name: "Qolgan darsga o‘tish" }).click();
  await expect(question).toHaveText("Salom, dunyo!");
});

test("lesson examples can run in the code editor; draft persists and Tab can leave", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Birinchi darsni boshlash", exact: true })
    .click();
  await page.getByRole("button", { name: "Kod maydonida sinash" }).click();
  const editor = page.getByRole("textbox", { name: "JavaScript kodi" });
  await expect(editor).toHaveValue('console.log("Salom, dunyo!");');
  await editor.fill('console.log("Mening mashqim");');
  await page.reload();
  await expect(editor).toHaveValue('console.log("Mening mashqim");');
  await editor.focus();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Ishga tushirish", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".console-output")).toContainText("Mening mashqim");
});

test("all five tracks contain expanded original lessons with valid choices", async () => {
  const { courses: allCourses, totalLessons } = await import("../src/data");
  expect(totalLessons).toBe(92);
  expect(
    allCourses
      .flatMap((course) => course.lessons)
      .filter((lesson) => !lesson.code.trim()),
  ).toHaveLength(24);
  expect(allCourses).toHaveLength(5);
  for (const course of allCourses) {
    expect(course.lessons.length).toBeGreaterThanOrEqual(18);
    expect(new Set(course.lessons.map((lesson) => lesson.title)).size).toBe(
      course.lessons.length,
    );
    for (const lesson of course.lessons) {
      expect(lesson.options).toHaveLength(4);
      expect(new Set(lesson.options).size).toBe(4);
      expect(Number.isInteger(lesson.answer)).toBe(true);
      expect(lesson.answer).toBeGreaterThanOrEqual(0);
      expect(lesson.answer).toBeLessThan(lesson.options.length);
      expect(lesson.explanation.length).toBeGreaterThan(15);
    }
  }
});

test("the daily question changes with the local day and awards each day once", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 28, 12));
  await page.goto("/");
  await expect(page.locator(".challenge-card pre")).toContainText("x * 2");
  await page.getByRole("button", { name: "8", exact: true }).click();
  await page.getByRole("button", { name: "Javobni tekshirish" }).click();
  await expect(page.locator(".stat-card strong")).toHaveText("20 XP");
  await page.clock.setFixedTime(new Date(2026, 11, 29, 12));
  await page.reload();
  await expect(page.locator(".challenge-card pre")).toContainText("length");
  await page.getByRole("button", { name: "3", exact: true }).click();
  await page.getByRole("button", { name: "Javobni tekshirish" }).click();
  await expect(page.locator(".stat-card strong")).toHaveText("40 XP");
  await page.reload();
  await page.getByRole("button", { name: "3", exact: true }).click();
  await page.getByRole("button", { name: "Javobni tekshirish" }).click();
  await expect(page.locator(".stat-card strong")).toHaveText("40 XP");
});

test("English translates navigation, curriculum and daily practice without losing progress", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 28, 12));
  await page.goto("/");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { name: "What will we discover today?" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Start your first lesson", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("heading", { name: "Hello, world!" }),
  ).toBeVisible();
  await dialog
    .getByRole("button", { name: "A Hello, world!", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(dialog.getByRole("status")).toContainText("Well done");
  await page.keyboard.press("Escape");
  await expect(page.locator(".stat-card strong")).toHaveText("20 XP");
  await page
    .getByRole("button", { name: "All courses", exact: true })
    .first()
    .click();
  await page.getByRole("textbox", { name: "Search courses" }).fill("Python");
  await expect(page.locator(".course-card")).toHaveCount(1);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("button", { name: "O‘zbekcha", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "uz");
  await page.getByRole("button", { name: "Yutuqlarim", exact: true }).click();
  await expect(page.locator(".achievement-stat").nth(1)).toContainText("1");
});

test("dark mode persists, renders dark surfaces and works on narrow mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByRole("button", { name: "Dark mode", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const rgb = await page
    .locator("body")
    .evaluate((el) => getComputedStyle(el).backgroundColor || "");
  expect(rgb).toBe("rgb(16, 21, 18)");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.setViewportSize({ width: 320, height: 640 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("button", { name: "Open menu" }).click();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("button", { name: /All courses/ })
    .click();
  await page.locator(".course-card").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Dark mode", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("English dark screens retain contrast and accessible controls", async ({
  page,
}) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  await page.goto("/");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByRole("button", { name: "Dark mode", exact: true }).click();
  for (const route of ["home", "courses", "practice", "achievements"]) {
    await page.goto("/#" + route);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      result.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    ).toEqual([]);
  }
});

test("English has a complete corresponding curriculum and matching answer keys", async () => {
  const { courses: uz } = await import("../src/data");
  const { englishCourses: en, getEnglishDailyChallenge } =
    await import("../src/data.en");
  expect(en.map((course) => course.id)).toEqual(uz.map((course) => course.id));
  expect(en.reduce((total, course) => total + course.lessons.length, 0)).toBe(
    92,
  );
  for (let i = 0; i < uz.length; i++) {
    expect(en[i].title).not.toBe(uz[i].title);
    expect(en[i].lessons).toHaveLength(uz[i].lessons.length);
    for (let j = 0; j < uz[i].lessons.length; j++) {
      const localized = en[i].lessons[j];
      expect(localized.title.trim().length).toBeGreaterThan(0);
      expect(localized.question).not.toBe(uz[i].lessons[j].question);
      expect(localized.concept).not.toBe(uz[i].lessons[j].concept);
      expect(localized.options).toHaveLength(4);
      expect(localized.answer).toBe(uz[i].lessons[j].answer);
    }
  }
  expect(getEnglishDailyChallenge(new Date(2026, 11, 29)).hint).toBe(
    "Count the items in the array.",
  );
});

test("capture English dark desktop, mobile and Python playground", async ({
  page,
}) => {
  test.setTimeout(75_000);
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.goto("/");
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByRole("button", { name: "Dark mode", exact: true }).click();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: "artifacts/codera-dark-desktop.png",
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "artifacts/codera-dark-mobile.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Start your first lesson", exact: true })
    .click();
  await page.screenshot({
    path: "artifacts/codera-dark-lesson.png",
    animations: "disabled",
  });
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.goto("/#practice");
  await page
    .getByRole("group", { name: "Programming language" })
    .getByRole("button", { name: "Python", exact: true })
    .click();
  await page
    .getByRole("textbox", { name: "Python code" })
    .fill("for i in range(1, 6):\n    print(f'{i} squared = {i*i}')");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(page.locator(".console-output")).toContainText(
    "5 squared = 25",
    { timeout: 45000 },
  );
  await page.screenshot({
    path: "artifacts/codera-dark-python.png",
    fullPage: true,
    animations: "disabled",
  });
});

test("playground offers real Python, SQL and HTML/CSS runtimes with separate saved drafts", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto("/#practice");
  let unexpectedNavigations = 0;
  page.on("framenavigated", (frame) => {
    if (frame === page.mainFrame()) unexpectedNavigations++;
  });
  await page.getByRole("button", { name: "English", exact: true }).click();
  const tabs = page.getByRole("group", { name: "Programming language" });
  await tabs.getByRole("button", { name: "Python", exact: true }).click();
  await page.getByRole("textbox", { name: "Python code" }).fill("print(6 * 7)");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(page.locator(".console-output")).toContainText("42", {
    timeout: 90000,
  });
  await tabs.getByRole("button", { name: "SQL", exact: true }).click();
  await page
    .getByRole("textbox", { name: "SQL code" })
    .fill("SELECT 6 * 7 AS answer;");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  await expect(page.locator(".console-output")).toContainText("42", {
    timeout: 30000,
  });
  await tabs.getByRole("button", { name: "HTML/CSS", exact: true }).click();
  await page
    .getByRole("textbox", { name: "HTML/CSS code" })
    .fill("<h1>My Codera page</h1><style>h1 {color: green}</style>");
  await page.getByRole("button", { name: "Run code", exact: true }).click();
  const frame = page.locator("iframe[title='HTML/CSS preview']");
  await expect(frame).toHaveAttribute("sandbox", "");
  await expect(
    page
      .frameLocator("iframe[title='HTML/CSS preview']")
      .getByRole("heading", { name: "My Codera page" }),
  ).toBeVisible();
  await tabs.getByRole("button", { name: "Python", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Python code" })).toHaveValue(
    "print(6 * 7)",
  );
  expect(unexpectedNavigations).toBe(0);
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Python code" })).toHaveValue(
    "print(6 * 7)",
  );
});

test("concept-only lessons can be completed by choosing an answer without code", async ({
  page,
}) => {
  const { courses } = await import("../src/data");
  const course = courses[0];
  const index = course.lessons.findIndex((lesson) => !lesson.code.trim());
  expect(index).toBeGreaterThanOrEqual(0);
  await page.goto("/");
  await page
    .getByRole("button", { name: "Mashqni boshlash", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await expect(
    dialog.getByRole("heading", { name: course.lessons[index].title }),
  ).toBeVisible();
  await expect(dialog.locator(".lesson-code")).toHaveCount(0);
  await expect(
    dialog.getByText("Kod yozish shart emas", { exact: true }),
  ).toBeVisible();
  await dialog
    .locator(".lesson-options button")
    .nth(course.lessons[index].answer)
    .click();
  await dialog.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await expect(dialog.getByRole("status")).toContainText("Ajoyib");
});

test("missed answers create a persistent bilingual review queue", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Birinchi darsni boshlash", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "D Xatolik", exact: true }).click();
  await dialog.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await dialog
    .getByRole("button", { name: "A Salom, dunyo!", exact: true })
    .click();
  await dialog.getByRole("button", { name: "Tekshirish", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".review-home")).toContainText("1");
  await page.reload();
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page
    .getByRole("button", { name: "Review center", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Review what you learned" }),
  ).toBeVisible();
  await expect(page.locator(".review-list")).toContainText("Hello, world!");
  await page.getByRole("button", { name: "Start review", exact: true }).click();
  await expect(
    dialog.getByRole("heading", { name: "Hello, world!" }),
  ).toBeVisible();
  await expect(dialog.locator(".lesson-concept")).not.toBeVisible();
  await dialog.getByRole("button", { name: "Show hint", exact: true }).click();
  await expect(dialog.locator(".lesson-concept")).toBeVisible();
  const hideHint = dialog.getByRole("button", {
    name: "Hide hint",
    exact: true,
  });
  await expect(hideHint).toBeFocused();
  await expect(hideHint).toHaveAttribute("aria-expanded", "true");
  await hideHint.click();
  await expect(dialog.locator(".lesson-concept")).not.toBeVisible();
  await dialog.getByRole("button", { name: "Show hint", exact: true }).click();
  await dialog.getByRole("button", { name: /error$/i }).click();
  await dialog
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await expect(dialog.getByRole("status")).toContainText("Good try");
  await page.keyboard.press("Escape");
  await expect(page.locator(".review-list")).toContainText("Hello, world!");
  await page.getByRole("button", { name: "Start review", exact: true }).click();
  await dialog.getByRole("button", { name: /Hello, world!$/ }).click();
  await dialog
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "Finish review", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "You're caught up!" }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "You're caught up!" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "My achievements", exact: true })
    .click();
  await expect(page.locator(".achievement-stat").first()).toContainText("20");
});

test("review data is deduplicated and unknown keys are ignored", async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      "codera-progress",
      JSON.stringify({
        completed: ["javascript-0"],
        activity: {},
        goal: 3,
        name: "Learner",
        review: [
          "javascript-0",
          "javascript-0",
          "python-0",
          "nonexistent",
          null,
        ],
      }),
    ),
  );
  await page.goto("/#review");
  await expect(page.locator(".review-list > button")).toHaveCount(2);
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(
    page.getByRole("heading", { name: "O‘rganganlaringizni takrorlang" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("review page and review modal meet accessibility checks in both themes", async ({
  page,
}) => {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  await page.addInitScript(() =>
    localStorage.setItem(
      "codera-progress",
      JSON.stringify({
        completed: [],
        activity: {},
        goal: 3,
        name: "Learner",
        review: ["javascript-0"],
      }),
    ),
  );
  await page.goto("/#review");
  for (const dark of [false, true]) {
    if (dark)
      await page
        .getByRole("button", { name: "Qorong‘i rejim", exact: true })
        .click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      dark ? "dark" : "light",
    );
    const activeNav = page.getByRole("button", {
      name: "Takrorlash markazi",
      exact: true,
    });
    await expect(activeNav).toHaveCSS(
      "color",
      dark ? "rgb(197, 241, 204)" : "rgb(36, 90, 67)",
    );
    await expect(activeNav).toHaveCSS(
      "background-color",
      dark ? "rgb(41, 61, 48)" : "rgb(234, 241, 230)",
    );
    for (const modal of [false, true]) {
      if (modal)
        await page
          .getByRole("button", { name: "Takrorlashni boshlash", exact: true })
          .click();
      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();
      expect(
        result.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => ({
            target: n.target,
            summary: n.failureSummary,
          })),
        })),
      ).toEqual([]);
      if (modal) await page.keyboard.press("Escape");
    }
  }
});

test("review advances through the queue and awards an unfinished lesson only once", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem("codera-language", "en");
    localStorage.setItem(
      "codera-progress",
      JSON.stringify({
        completed: ["javascript-0"],
        activity: {},
        goal: 3,
        name: "Learner",
        review: ["javascript-0", "python-0"],
      }),
    );
  });
  await page.goto("/#review");
  await page.getByRole("button", { name: "Start review", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /Hello, world!$/ }).click();
  await dialog
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "Next review", exact: true })
    .click();
  await expect(
    dialog.getByRole("heading", { name: "Your first Python code" }),
  ).toBeVisible();
  await dialog.getByRole("button", { name: /14$/ }).click();
  await dialog
    .getByRole("button", { name: "Check answer", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "Finish review", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "You're caught up!" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "My achievements", exact: true })
    .click();
  await expect(page.locator(".achievement-stat").first()).toContainText("40");
  await expect(page.locator(".achievement-stat").nth(1)).toContainText("2");
});

test("coding missions check real Python return values and remember progress", async ({
  page,
}) => {
  test.setTimeout(110_000);
  await page.addInitScript(() => {
    localStorage.setItem("codera-language", "en");
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Open missions", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Coding missions" }),
  ).toBeVisible();
  await expect(page.getByRole("status")).toContainText("0 / 3");
  await page.getByRole("button", { name: "Show hint", exact: true }).click();
  await expect(page.getByText(/at least includes the boundary/i)).toBeVisible();
  const editor = page.getByRole("textbox", { name: "Mission code" });
  const check = page.getByRole("button", { name: "Check code", exact: true });
  await editor.fill(
    "def passing_scores(scores, minimum):\n    return [x for x in scores if x > minimum]",
  );
  await check.click();
  await expect(page.getByTestId("mission-summary")).toHaveText(
    "2 / 3 examples passed",
    { timeout: 55_000 },
  );
  await expect(page.getByTestId("mission-case").first()).toContainText("[90]");
  await editor.fill(
    "def passing_scores(scores, minimum):\n    print([x for x in scores if x >= minimum])",
  );
  await check.click();
  await expect(page.getByTestId("mission-summary")).toHaveText(
    "0 / 3 examples passed",
    { timeout: 55_000 },
  );
  await expect(page.getByTestId("mission-case").first()).toContainText("None");
  const correct =
    "def passing_scores(scores, minimum):\n    return [x for x in scores if x >= minimum]";
  await editor.fill(correct);
  await check.click();
  await expect(page.getByTestId("mission-summary")).toHaveText(
    "3 / 3 examples passed",
    { timeout: 55_000 },
  );
  await expect(page.getByRole("status")).toContainText("1 / 3 completed");
  await page.getByRole("button", { name: /Even number sum/ }).click();
  await expect(editor).toHaveValue(/def sum_evens/);
  await page.reload();
  await expect(page.getByRole("status")).toContainText("1 / 3 completed");
  await expect(editor).toHaveValue(correct);
  await page.getByRole("button", { name: /Even number sum/ }).click();
  await editor.fill(
    "def sum_evens(numbers):\n    return sum(n for n in numbers if n % 2 == 0)",
  );
  await check.click();
  await expect(page.getByTestId("mission-summary")).toHaveText(
    "3 / 3 examples passed",
    { timeout: 55_000 },
  );
  await expect(page.getByRole("status")).toContainText("2 / 3 completed");
});

test("coding missions fit mobile and support Uzbek and both themes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/#missions");
  await expect(
    page.getByRole("heading", { name: "Kod missiyalari" }),
  ).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Missiya kodi" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  for (const dark of [false, true]) {
    if (dark)
      await page
        .getByRole("button", { name: "Qorong‘i rejim", exact: true })
        .click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      dark ? "dark" : "light",
    );
    const analysis = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      analysis.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    ).toEqual([]);
  }
});

test("fruit mission handles syntax errors, empty collections and duplicate counts", async ({
  page,
}) => {
  test.setTimeout(110_000);
  await page.addInitScript(() => {
    localStorage.setItem("codera-language", "en");
    localStorage.setItem(
      "codera-mission-completed",
      JSON.stringify(["passing-scores", "passing-scores", "unknown", null]),
    );
  });
  await page.goto("/#missions");
  await expect(page.getByRole("status")).toContainText("1 / 3 completed");
  await page.getByRole("button", { name: /Fruit counter/ }).click();
  const editor = page.getByRole("textbox", { name: "Mission code" });
  await editor.fill("def count_fruits(fruits)\n    return {}");
  await page.getByRole("button", { name: "Check code", exact: true }).click();
  await expect(page.getByTestId("mission-summary")).toHaveText(
    "0 / 3 examples passed",
    { timeout: 55_000 },
  );
  await expect(page.getByTestId("mission-case").first()).toContainText(
    "SyntaxError",
  );
  await editor.fill(
    "def count_fruits(fruits):\n    counts = {}\n    for fruit in fruits:\n        counts[fruit] = counts.get(fruit, 0) + 1\n    return counts",
  );
  await page.getByRole("button", { name: "Check code", exact: true }).click();
  await expect(page.getByTestId("mission-summary")).toHaveText(
    "3 / 3 examples passed",
    { timeout: 55_000 },
  );
  await expect(page.getByRole("status")).toContainText("2 / 3 completed");
  await page.getByRole("button", { name: "Check code", exact: true }).click();
  await expect(page.getByTestId("mission-summary")).toHaveText(
    "3 / 3 examples passed",
    { timeout: 55_000 },
  );
  await expect(page.getByRole("status")).toContainText("2 / 3 completed");
});

test("code order puzzle supports keyboard placement, retry, hints and persistent completion", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("codera-language", "en"));
  await page.goto("/#puzzles");
  await expect(
    page.getByRole("heading", { name: "Code puzzles" }),
  ).toBeVisible();
  await expect(page.getByTestId("puzzle-progress")).toContainText("0 / 6");
  const bank = page.getByTestId("puzzle-bank");
  const answer = page.getByTestId("puzzle-answer");
  const check = page.getByRole("button", { name: "Check order", exact: true });
  await expect(check).toBeDisabled();
  await page.getByRole("button", { name: "Show hint", exact: true }).click();
  await expect(page.getByTestId("puzzle-hint")).toContainText("score");
  await bank.getByRole("button", { name: /print\(bonus\)/ }).focus();
  await page.keyboard.press("Enter");
  await expect(
    answer.getByRole("button", { name: /print\(bonus\)/ }),
  ).toBeVisible();
  await expect(bank.getByRole("button").first()).toBeFocused();
  await bank.getByRole("button", { name: /score = 72/ }).click();
  await bank.getByRole("button", { name: /bonus = score/ }).click();
  await check.click();
  await expect(page.getByTestId("puzzle-feedback")).toContainText("Try again");
  await expect(page.getByTestId("puzzle-progress")).toContainText("0 / 6");
  await answer.getByRole("button", { name: /print\(bonus\)/ }).click();
  await bank.getByRole("button", { name: /print\(bonus\)/ }).click();
  await check.click();
  await expect(page.getByTestId("puzzle-feedback")).toContainText("Correct!");
  await expect(page.getByTestId("puzzle-progress")).toContainText("1 / 6");
  await page.getByRole("button", { name: "Next puzzle", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Sum a list" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Sum a list" })).toBeFocused();
  await page.reload();
  await expect(page.getByTestId("puzzle-progress")).toContainText("1 / 6");
  await expect(page.getByRole("heading", { name: "Sum a list" })).toBeVisible();
});

test("code puzzles fit narrow mobile, render both themes and translate", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/#puzzles");
  await expect(
    page.getByRole("heading", { name: "Kod boshqotirmalari" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  for (const dark of [false, true]) {
    if (dark)
      await page
        .getByRole("button", { name: "Qorong‘i rejim", exact: true })
        .click();
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      dark ? "dark" : "light",
    );
    const r = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      r.violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    ).toEqual([]);
  }
});

test("all six code puzzles can be solved and replayed without duplicate progress", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("codera-language", "en"));
  await page.goto("/#puzzles");
  const cases = [
    ["score = 72", "bonus = score + 8", "print(bonus)"],
    ["total = 0", "for n in [1, 2, 3]:", "total += n", "print(total)"],
    ["def square(n):", "return n * n", "answer = square(5)", "print(answer)"],
    [
      'const word = "hello";',
      "const upper = word.toUpperCase();",
      "console.log(upper);",
    ],
    [
      'const fruits = ["apple", "pear"];',
      'fruits.push("banana");',
      "const count = fruits.length;",
      "console.log(count);",
    ],
    [
      "const double = (n) => n * 2;",
      "const result = double(9);",
      "console.log(result);",
    ],
  ];
  const select = page.getByLabel("Choose a puzzle");
  for (const [index, lines] of cases.entries()) {
    await select.selectOption({ index });
    for (const line of lines) {
      await page
        .getByTestId("puzzle-bank")
        .getByRole("button")
        .filter({ hasText: line })
        .click();
    }
    await page
      .getByRole("button", { name: "Check order", exact: true })
      .click();
    await expect(page.getByTestId("puzzle-feedback")).toContainText("Correct!");
    await expect(page.getByTestId("puzzle-progress")).toContainText(
      index + 1 + " / 6",
    );
  }
  await expect(page.getByTestId("puzzle-feedback")).toContainText(
    "All six puzzles completed",
  );
  await select.selectOption({ index: 0 });
  for (const line of cases[0])
    await page
      .getByTestId("puzzle-bank")
      .getByRole("button")
      .filter({ hasText: line })
      .click();
  await page.getByRole("button", { name: "Check order", exact: true }).click();
  await expect(page.getByTestId("puzzle-progress")).toContainText("6 / 6");
  await page.reload();
  await expect(page.getByTestId("puzzle-progress")).toContainText("6 / 6");
});

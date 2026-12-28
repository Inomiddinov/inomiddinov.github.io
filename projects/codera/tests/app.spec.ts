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
  expect(totalLessons).toBeGreaterThanOrEqual(32);
  expect(allCourses).toHaveLength(5);
  for (const course of allCourses) {
    expect(course.lessons.length).toBeGreaterThanOrEqual(6);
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

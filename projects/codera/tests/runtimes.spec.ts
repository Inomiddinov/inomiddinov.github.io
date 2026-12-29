import { expect, test } from "@playwright/test";

// Load the actual Vite modules, not simulated evaluators.
const modulePath = "/src/runtimes/index.ts";
type Runtimes = typeof import("../src/runtimes/index");

test("Python runs real CPython code and returns output and errors", async ({
  page,
}) => {
  test.setTimeout(75_000);
  await page.goto("/");
  const result = await page.evaluate(async (path) => {
    const { runPython }: Runtimes = await import(path);
    return runPython(
      'import math\nprint("Oʻzbekiston", math.sqrt(81))\nfor i in range(3): print(i)\nraise ValueError("test error")',
      "en",
    );
  }, modulePath);
  expect(result.lines).toEqual(["Oʻzbekiston 9.0", "0", "1", "2"]);
  expect(result.error).toContain("ValueError: test error");
});

test("SQLite executes curriculum queries and independent statements", async ({
  page,
}) => {
  await page.goto("/");
  const results = await page.evaluate(async (path) => {
    const { runSql }: Runtimes = await import(path);
    const result = await runSql(
      "SELECT COUNT(*) FROM books; SELECT DISTINCT color FROM toys; SELECT SUM(points) FROM games; SELECT MAX(score) FROM quiz; SELECT name FROM players WHERE score > 10 AND active = 1; SELECT class, COUNT(*) FROM students GROUP BY class; CREATE TABLE scratch(n); INSERT INTO scratch VALUES(4); SELECT n*2 AS answer FROM scratch;",
      "en",
    );
    const second = await runSql("SELECT * FROM scratch;", "en");
    return { result, second };
  }, modulePath);
  expect(results.result.error).toBeUndefined();
  expect(results.result.lines).toEqual([
    "COUNT(*)",
    "8",
    "color",
    "red",
    "blue",
    "SUM(points)",
    "20",
    "MAX(score)",
    "19",
    "name",
    "Lola",
    "class | COUNT(*)",
    "A | 3",
    "B | 2",
    "Statement executed.",
    "Statement executed.",
    "answer",
    "8",
  ]);
  expect(results.second.error).toContain("no such table: scratch");
});

test("SQLite enforces an execution deadline and output cap", async ({
  page,
}) => {
  await page.goto("/");
  const results = await page.evaluate(async (path) => {
    const { runSql }: Runtimes = await import(path);
    const bounded = await runSql(
      "WITH RECURSIVE nums(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM nums WHERE n < 400) SELECT printf('%02200d', n) FROM nums;",
      "en",
    );
    const timed = await runSql(
      "WITH RECURSIVE nums(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM nums) SELECT sum(n) FROM nums;",
      "en",
    );
    return { bounded, timed };
  }, modulePath);
  expect(results.bounded.error).toBeUndefined();
  expect(results.bounded.lines).toHaveLength(200);
  expect(results.bounded.lines[1]).toHaveLength(2000);
  expect(results.timed.error).toContain("Time limit reached");
});

test("HTML preview keeps inline CSS but removes active HTML", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(async (path) => {
    const { buildHtmlPreview }: Runtimes = await import(path);
    const iframe = document.createElement("iframe");
    iframe.id = "runtime-preview-test";
    iframe.setAttribute("sandbox", "");
    iframe.srcdoc = buildHtmlPreview(
      '<script>alert(1)</script><h1 onclick="alert(2)">Preview</h1><a href="https://example.invalid/">Link</a><img src="https://example.invalid/"><iframe src="https://example.invalid/"></iframe><style>h1 { color: rgb(1, 2, 3); }</style>',
    );
    document.body.append(iframe);
  }, modulePath);
  const frame = page.frameLocator("#runtime-preview-test");
  const heading = frame.locator("h1");
  await expect(heading).toHaveText("Preview");
  await expect(heading).toHaveCSS("color", "rgb(1, 2, 3)");
  await expect(heading).not.toHaveAttribute("onclick");
  await expect(frame.locator("a")).not.toHaveAttribute("href");
  await expect(frame.locator("img")).not.toHaveAttribute("src");
  await expect(frame.locator("script, iframe")).toHaveCount(0);
});

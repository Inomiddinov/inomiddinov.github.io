export type CodeResult = { lines: string[]; error?: string };

// A fresh worker keeps loops away from React. This is a local learning tool,
// not a security boundary for running code submitted by other users.
export function runCode(
  code: string,
  language: "uz" | "en" = "uz",
): Promise<CodeResult> {
  const t = (uz: string, en: string) => (language === "en" ? en : uz);
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("./code.worker.ts", import.meta.url), {
        type: "module",
      });
    } catch {
      resolve({
        lines: [],
        error: t(
          "Brauzer kod muhiti ochilmadi. Sahifani yangilang.",
          "The browser code runtime could not start. Reload the page.",
        ),
      });
      return;
    }
    const finish = (result: CodeResult) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const timer = setTimeout(
      () =>
        finish({
          lines: [],
          error: t(
            "Vaqt tugadi (2 soniya). Cheksiz sikl yo‘qligini tekshiring.",
            "Time limit reached (2 seconds). Check for an infinite loop.",
          ),
        }),
      2000,
    );
    worker.onmessage = ({ data }: MessageEvent<unknown>) => {
      if (
        !data ||
        typeof data !== "object" ||
        !("lines" in data) ||
        !Array.isArray(data.lines) ||
        !data.lines.every((line: unknown) => typeof line === "string")
      )
        return;
      finish({
        lines: data.lines
          .slice(0, 200)
          .map((line: string) => line.slice(0, 2000)),
        error:
          "error" in data && typeof data.error === "string"
            ? data.error.slice(0, 2000)
            : undefined,
      });
    };
    worker.onerror = () =>
      finish({
        lines: [],
        error: t(
          "Kodni bajarib bo‘lmadi. Sintaksisni tekshiring.",
          "Could not execute the code. Check its syntax.",
        ),
      });
    worker.postMessage(code);
  });
}

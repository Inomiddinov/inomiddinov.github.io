import type { CodeResult } from "../runner";

type Language = "uz" | "en";
type Runtime = "python" | "sql";
const startupLimitMs = 45_000;
const executionLimitMs = 3_000;
function execute(
  runtime: Runtime,
  code: string,
  language: Language,
): Promise<CodeResult> {
  const t = (uz: string, en: string) => (language === "en" ? en : uz);
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker =
        runtime === "python"
          ? new Worker(new URL("./python.worker.ts", import.meta.url), {
              type: "module",
            })
          : new Worker(new URL("./sql.worker.ts", import.meta.url), {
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
    let ready = false;
    let ended = false;
    let timer: ReturnType<typeof setTimeout>;
    const finish = (result: CodeResult) => {
      if (ended) return;
      ended = true;
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    timer = setTimeout(
      () =>
        finish({
          lines: [],
          error: t(
            "Kod muhiti 45 soniyada yuklanmadi. Internet aloqasini tekshirib, qayta urinib ko‘ring.",
            "The runtime did not load within 45 seconds. Check your connection and try again.",
          ),
        }),
      startupLimitMs,
    );
    worker.onmessage = ({ data }: MessageEvent<unknown>) => {
      if (!data || typeof data !== "object" || !("type" in data)) return;
      if (data.type === "ready" && !ready) {
        ready = true;
        clearTimeout(timer);
        timer = setTimeout(
          () =>
            finish({
              lines: [],
              error: t(
                "Vaqt tugadi (3 soniya). Cheksiz sikl yo‘qligini tekshiring.",
                "Time limit reached (3 seconds). Check for an infinite loop.",
              ),
            }),
          executionLimitMs,
        );
        worker.postMessage({ code, language });
      } else if (
        data.type === "result" &&
        "lines" in data &&
        Array.isArray(data.lines) &&
        data.lines.every((line: unknown) => typeof line === "string")
      ) {
        finish({
          lines: data.lines.slice(0, 200).map((line) => line.slice(0, 2000)),
          error:
            "error" in data && typeof data.error === "string"
              ? data.error.slice(0, 2000)
              : undefined,
        });
      }
    };
    const onError = () =>
      finish({
        lines: [],
        error: t(
          "Kod muhitida xato yuz berdi. Sahifani yangilang.",
          "The code runtime encountered an error. Reload the page.",
        ),
      });
    worker.onerror = onError;
    worker.onmessageerror = onError;
    const runtimeBaseUrl = new URL(import.meta.env.BASE_URL, document.baseURI);
    worker.postMessage({
      baseUrl: new URL("_runtimes.local/python/", runtimeBaseUrl).href,
    });
  });
}

export const runPython = (code: string, language: Language = "uz") =>
  execute("python", code, language);
export const runSql = (code: string, language: Language = "uz") =>
  execute("sql", code, language);

export { buildHtmlPreview } from "./preview";

export {};
// Capture only a bounded amount of output, then let the parent terminate us.
const lines: string[] = [];
const send = self.postMessage.bind(self);
function format(value: unknown): string {
  if (typeof value === "string") return value;
  if (value === undefined) return "undefined";
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}
function log(...values: unknown[]) {
  if (lines.length < 200)
    lines.push(values.map(format).join(" ").slice(0, 2000));
}
self.console.log = log;
self.console.warn = log;
self.console.error = log;
self.onmessage = async ({ data }: MessageEvent<string>) => {
  try {
    await new Function(`return (async () => {\n${data}\n})()`)();
    send({ lines });
  } catch (error) {
    send({
      lines,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};

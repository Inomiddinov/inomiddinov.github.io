import type { loadPyodide as Loader } from "pyodide";
import {
  createOutput,
  errorMessage,
  maxLineLength,
  maxLines,
  type RunRequest,
} from "./output";

const send = self.postMessage.bind(self);
const output = createOutput();
let line = "";
let capture = false;
function writeByte(byte: number) {
  if (!capture || output.lines.length >= maxLines) return;
  // Pyodide's raw stdout is a byte stream; preserve UTF-8 for Uzbek text.
  if (byte === 10) {
    flush();
    return;
  }
  if (line.length < maxLineLength * 4) line += String.fromCharCode(byte);
}
function flush() {
  const bytes = Uint8Array.from(line, (value) => value.charCodeAt(0));
  output.add(new TextDecoder().decode(bytes));
  line = "";
}

self.onmessage = async ({ data }: MessageEvent<{ baseUrl: string }>) => {
  try {
    const baseUrl = data.baseUrl;
    const loaderUrl = new URL("pyodide.mjs", baseUrl).href;
    const { loadPyodide }: { loadPyodide: typeof Loader } = await import(
      /* @vite-ignore */ loaderUrl
    );
    const pyodide = await loadPyodide({
      indexURL: baseUrl,
      stdin: () => null,
      stdout: () => {},
      stderr: () => {},
    });
    pyodide.setStdout({ raw: writeByte });
    pyodide.setStderr({ raw: writeByte });
    self.onmessage = ({ data }: MessageEvent<RunRequest>) => {
      let error: string | undefined;
      capture = true;
      try {
        const result = pyodide.runPython(data.code);
        if (result && typeof result === "object" && "destroy" in result) {
          result.destroy();
        }
      } catch (cause) {
        error = errorMessage(cause);
      } finally {
        if (line.length > 0) flush();
      }
      send({ type: "result", lines: output.lines, error });
    };
    send({ type: "ready" });
  } catch (error) {
    send({ type: "result", lines: [], error: errorMessage(error) });
  }
};

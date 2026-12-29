export type RunRequest = { code: string; language: "uz" | "en" };
export const maxLines = 200;
export const maxLineLength = 2000;

export function createOutput() {
  const lines: string[] = [];
  return {
    lines,
    add(line: string) {
      if (lines.length < maxLines) lines.push(line.slice(0, maxLineLength));
    },
  };
}

export const errorMessage = (error: unknown) =>
  (error instanceof Error ? error.message : String(error)).slice(0, 2000);

// Keep original Pyodide filenames together (the loader resolves them by name).
// The generated .local directory is ignored by Git, not required in source.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const source = dirname(require.resolve("pyodide/package.json"));
const destination = fileURLToPath(
  new URL("../../public/_runtimes.local/python/", import.meta.url),
);
mkdirSync(destination, { recursive: true });
for (const filename of [
  "pyodide.mjs",
  "pyodide.asm.mjs",
  "pyodide.asm.wasm",
  "pyodide-lock.json",
  "python_stdlib.zip",
]) {
  copyFileSync(join(source, filename), join(destination, filename));
}

const notices = fileURLToPath(
  new URL("../../public/_runtimes.local/licenses/", import.meta.url),
);
mkdirSync(notices, { recursive: true });
for (const filename of ["MPL-2.0.txt", "README.txt"]) {
  copyFileSync(
    new URL(`./notices/${filename}`, import.meta.url),
    join(notices, filename),
  );
}
const sqlSource = dirname(dirname(require.resolve("sql.js")));
for (const filename of ["LICENSE", "AUTHORS"]) {
  copyFileSync(
    join(sqlSource, filename),
    join(notices, `sql.js-${filename}.txt`),
  );
}

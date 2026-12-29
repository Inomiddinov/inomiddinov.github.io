import initSqlJs from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import {
  createOutput,
  errorMessage,
  maxLines,
  type RunRequest,
} from "./output";

const send = self.postMessage.bind(self);
const output = createOutput();
self.onmessage = async () => {
  try {
    const SQL = await initSqlJs({ locateFile: () => wasmUrl });
    self.onmessage = ({ data }: MessageEvent<RunRequest>) => {
      const db = new SQL.Database();
      const t = (uz: string, en: string) => (data.language === "en" ? en : uz);
      let error: string | undefined;
      try {
        db.run(`
          CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, score INTEGER, class TEXT);
          INSERT INTO students VALUES
            (1, 'Ali', 80, 'A'), (2, 'Lola', 95, 'A'), (3, 'Sardor', 72, 'A'),
            (4, 'Malika', 65, 'B'), (5, 'Jasur', 90, 'B');
          CREATE TABLE talabalar (id INTEGER PRIMARY KEY, ism TEXT, ball INTEGER);
          INSERT INTO talabalar SELECT id, name, score FROM students;
          CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT);
          INSERT INTO books(title) VALUES ('Book 1'), ('Book 2'), ('Book 3'), ('Book 4'),
            ('Book 5'), ('Book 6'), ('Book 7'), ('Book 8');
          CREATE TABLE toys (id INTEGER PRIMARY KEY, color TEXT);
          INSERT INTO toys(color) VALUES ('red'), ('blue'), ('red');
          CREATE TABLE games (id INTEGER PRIMARY KEY, points INTEGER);
          INSERT INTO games(points) VALUES (4), (6), (10);
          CREATE TABLE quiz (id INTEGER PRIMARY KEY, score INTEGER);
          INSERT INTO quiz(score) VALUES (16), (8), (19), (11);
          CREATE TABLE players (name TEXT, score INTEGER, active INTEGER);
          INSERT INTO players VALUES ('Ali',10,1), ('Lola',12,1), ('Sam',15,0), ('Eva',9,0);
        `);
        // Step through statements instead of materializing unbounded result sets.
        // A worker deadline also stops long recursive or expensive queries.
        for (const statement of db.iterateStatements(data.code)) {
          const columns = statement.getColumnNames();
          if (columns.length > 0) output.add(columns.join(" | "));
          while (statement.step()) {
            if (output.lines.length >= maxLines) break;
            output.add(
              statement
                .get()
                .map((value) =>
                  value === null
                    ? "NULL"
                    : value instanceof Uint8Array
                      ? `[BLOB ${value.length} bytes]`
                      : String(value).slice(0, 2000),
                )
                .join(" | "),
            );
          }
          if (columns.length === 0)
            output.add(t("Buyruq bajarildi.", "Statement executed."));
          if (output.lines.length >= maxLines) break;
        }
      } catch (cause) {
        error = errorMessage(cause);
      } finally {
        db.close();
      }
      send({ type: "result", lines: output.lines, error });
    };
    send({ type: "ready" });
  } catch (error) {
    send({ type: "result", lines: [], error: errorMessage(error) });
  }
};

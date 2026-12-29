type Language = "uz" | "en";
type Value = number | string | number[] | string[] | Record<string, number>;
type Fixture = { args: Value[]; expected: Value };
export type Mission = {
  id: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  hint: Record<Language, string>;
  signature: string;
  functionName: string;
  cases: Fixture[];
};
export const missions: Mission[] = [
  {
    id: "passing-scores",
    title: { uz: "Ballarni sarala", en: "Keep passing scores" },
    description: {
      uz: "Kamida minimum ball olganlarni yangi ro‘yxat sifatida qaytaring. Tartib va takrorlangan ballarni saqlang.",
      en: "Return a new list of scores at or above the minimum, keeping the original order and duplicates.",
    },
    hint: {
      uz: "Kamida deganda chegara ham kiradi: >= dan foydalaning. Natijani print emas, return orqali qaytaring.",
      en: "At least includes the boundary: use >=. Return your result instead of printing it.",
    },
    signature: "def passing_scores(scores, minimum):",
    functionName: "passing_scores",
    cases: [
      { args: [[58, 60, 90, 60], 60], expected: [60, 90, 60] },
      { args: [[], 60], expected: [] },
      { args: [[59, 55], 60], expected: [] },
    ],
  },
  {
    id: "even-sum",
    title: { uz: "Juft sonlar yig‘indisi", en: "Even number sum" },
    description: {
      uz: "Ro‘yxatdagi faqat juft butun sonlarning yig‘indisini qaytaring. Manfiy sonlar ham hisoblanadi.",
      en: "Return the sum of only the even integers in the list, including negative numbers.",
    },
    hint: {
      uz: "n % 2 == 0 bo‘lsa, son juft. Bo‘sh ro‘yxat uchun yig‘indi 0.",
      en: "An integer is even when n % 2 == 0. The sum of an empty list is 0.",
    },
    signature: "def sum_evens(numbers):",
    functionName: "sum_evens",
    cases: [
      { args: [[1, 2, 3, 4, 6]], expected: 12 },
      { args: [[-4, -1, 0, 2]], expected: -2 },
      { args: [[]], expected: 0 },
    ],
  },
  {
    id: "fruit-counts",
    title: { uz: "Mevalarni sana", en: "Fruit counter" },
    description: {
      uz: "Har bir meva necha marta uchraganini lug‘at (dictionary) sifatida qaytaring. Kalitlar meva nomlari, qiymatlar sonlar.",
      en: "Return a dictionary counting each fruit. Keys are fruit names and values are their counts.",
    },
    hint: {
      uz: "Bo‘sh {} dan boshlang. Har bir meva uchun counts.get(fruit, 0) + 1 ni yozing.",
      en: "Start with {}. For each fruit, update its count with counts.get(fruit, 0) + 1.",
    },
    signature: "def count_fruits(fruits):",
    functionName: "count_fruits",
    cases: [
      {
        args: [["apple", "banana", "apple"]],
        expected: { apple: 2, banana: 1 },
      },
      { args: [[]], expected: {} },
      { args: [["pear", "pear", "pear"]], expected: { pear: 3 } },
    ],
  },
];

export const missionStarter = (mission: Mission) =>
  mission.signature + "\n    pass";
type CaseResult = { passed: boolean; actual: string };
export type MissionResult = { cases: CaseResult[]; error?: string };

export async function checkMission(
  mission: Mission,
  code: string,
  language: Language,
): Promise<MissionResult> {
  // Use fresh globals for each visible example. The worker's existing time
  // limit bounds learner execution. This is practice, not a secure exam judge.
  const marker =
    "CODERA_" +
    Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join("");
  const encodedSource = JSON.stringify(code);
  const encodedFixtures = JSON.stringify(JSON.stringify(mission.cases));
  const name = JSON.stringify(mission.functionName);
  const harness = `import json
import contextlib

class _Sink:
    def write(self, value):
        return len(value)
    def flush(self):
        pass

for _case in json.loads(${encodedFixtures}):
    _expected = _case["expected"]
    try:
        _scope = {}
        with contextlib.redirect_stdout(_Sink()), contextlib.redirect_stderr(_Sink()):
            exec(${encodedSource}, _scope)
            _actual = _scope[${name}](*_case["args"])
        _passed = type(_actual) is type(_expected) and json.dumps(_actual, sort_keys=True) == json.dumps(_expected, sort_keys=True)
        _display = repr(_actual)[:180]
    except Exception as _exc:
        _passed = False
        _display = (type(_exc).__name__ + ": " + str(_exc))[:180]
    print(${JSON.stringify(marker)} + json.dumps({"passed": _passed, "actual": _display}, ensure_ascii=True))
`;
  const { runPython } = await import("./runtimes");
  const result = await runPython(harness, language);
  if (result.error) return { cases: [], error: result.error };
  const cases: CaseResult[] = [];
  for (const line of result.lines) {
    if (!line.startsWith(marker)) continue;
    try {
      const value: unknown = JSON.parse(line.slice(marker.length));
      if (
        value &&
        typeof value === "object" &&
        "passed" in value &&
        typeof value.passed === "boolean" &&
        "actual" in value &&
        typeof value.actual === "string"
      ) {
        cases.push({ passed: value.passed, actual: value.actual });
      }
    } catch {
      // Malformed results cannot mark a mission complete.
    }
  }
  if (cases.length !== mission.cases.length)
    return {
      cases: [],
      error:
        language === "en"
          ? "The example checks did not finish. Try again."
          : "Misollar tekshiruvi tugamadi. Yana urinib ko‘ring.",
    };
  return { cases };
}

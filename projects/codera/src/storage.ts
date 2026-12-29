import { courses, lessonKey } from "./data";
const validLessons = new Set(
  courses.flatMap((c) => c.lessons.map((_, i) => lessonKey(c, i))),
);
export type Progress = {
  completed: string[];
  review: string[];
  activity: Record<string, number>;
  goal: number;
  name: string;
};
const fallback: Progress = {
  completed: [],
  review: [],
  activity: {},
  goal: 3,
  name: "Do‘stim",
};
export function readProgress(): Progress {
  try {
    const value = JSON.parse(localStorage.getItem("codera-progress") || "null");
    if (!value || !Array.isArray(value.completed)) return fallback;
    return {
      completed: [
        ...new Set<string>(
          value.completed.filter(
            (s: unknown): s is string =>
              typeof s === "string" &&
              (validLessons.has(s) || /^daily-\d{4}-\d{2}-\d{2}$/.test(s)),
          ),
        ),
      ],
      review: Array.isArray(value.review)
        ? [
            ...new Set<string>(
              value.review.filter(
                (key: unknown): key is string =>
                  typeof key === "string" && validLessons.has(key),
              ),
            ),
          ]
        : [],
      activity: Object.fromEntries(
        Object.entries(value.activity || {}).filter(
          (entry): entry is [string, number] =>
            /^\d{4}-\d{2}-\d{2}$/.test(entry[0]) &&
            typeof entry[1] === "number" &&
            Number.isFinite(entry[1]) &&
            entry[1] >= 0,
        ),
      ),
      goal: [1, 3, 5].includes(value.goal) ? value.goal : 3,
      name:
        typeof value.name === "string"
          ? value.name.trim().slice(0, 30) || "Do‘stim"
          : "Do‘stim",
    };
  } catch {
    return fallback;
  }
}
export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function streak(activity: Record<string, number>) {
  const date = new Date();
  let days = 0;
  if (!activity[todayKey(date)]) date.setDate(date.getDate() - 1);
  while (activity[todayKey(date)]) {
    days++;
    date.setDate(date.getDate() - 1);
  }
  return days;
}

import type { Units } from "./preferences";
import { maxTrainingSets, validateSets } from "./types";
import { toKilograms } from "./units";

interface SetDraft {
  count: number;
  reps: number;
  weightKg?: number;
}

export function createSetDraft(count: number, reps: number, weightKg?: number): SetDraft | undefined {
  if (!Number.isInteger(count) || count < 1 || count > maxTrainingSets) return;
  try {
    validateSets([{ reps, weightKg: weightKg ?? 0 }]);
    return { count, reps, weightKg };
  } catch {
    return undefined;
  }
}

interface HomeInput {
  query: string;
  draft?: SetDraft;
  invalid?: boolean;
}

const setStart = /[\s,]+(?=-?\d+\s*[x×])/i;
const setPattern = /^(-?\d+)\s*[x×]\s*(-?\d+)(?:\s*(?:at|@)\s*(?:(bodyweight)|(-?(?:\d+(?:[.,]\d+)?|[.,]\d+))\s*(kgs?|lbs?)?))?$/i;

export function parseHomeInput(input: string, units: Units): HomeInput {
  const text = input.trim().replace(/^log\s+/i, "");
  const start = setStart.exec(text);
  if (!start) return { query: text };

  const query = text.slice(0, start.index).trim();
  const match = setPattern.exec(text.slice(start.index + start[0].length));
  if (!match) return { query, invalid: true };

  const [, count, reps, bodyweight, weight, unit] = match;
  const weightUnits = unit ? (unit.toLowerCase().startsWith("lb") ? "lb" : "kg") : units;
  const weightKg = bodyweight ? 0 : weight === undefined ? undefined : toKilograms(Number(weight.replace(",", ".")), weightUnits);
  const draft = createSetDraft(Number(count), Number(reps), weightKg);
  return draft ? { query, draft } : { query, invalid: true };
}

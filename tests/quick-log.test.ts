import { test } from "node:test";
import assert from "node:assert/strict";
import { parseHomeInput } from "../src/storage/quick-log";
import { toKilograms } from "../src/storage/units";

test("Home accepts ordinary catalog search and exercise names with set notation", () => {
  assert.deepEqual(parseHomeInput("  bench press  ", "kg"), { query: "bench press" });
  assert.deepEqual(parseHomeInput("bench press, 3 × 8 at 60 kg", "lb"), {
    query: "bench press",
    draft: { count: 3, reps: 8, weightKg: 60 },
  });
  assert.deepEqual(parseHomeInput("log DB bench press 1x12 @ 135 lb", "kg"), {
    query: "DB bench press",
    draft: { count: 1, reps: 12, weightKg: toKilograms(135, "lb") },
  });
  assert.deepEqual(parseHomeInput("bench press 2x10 @ 27,5", "lb"), {
    query: "bench press",
    draft: { count: 2, reps: 10, weightKg: toKilograms(27.5, "lb") },
  });
});

test("Home distinguishes missing weight from explicit bodyweight", () => {
  assert.deepEqual(parseHomeInput("chin up 3x8", "kg").draft, { count: 3, reps: 8, weightKg: undefined });
  assert.deepEqual(parseHomeInput("chin up 3x8 at bodyweight", "lb").draft, { count: 3, reps: 8, weightKg: 0 });
});

test("invalid or unfinished set notation retains the catalog query without creating a draft", () => {
  for (const suffix of ["0x8", "101x8", "3x0", "3x1001", "3x8 at -60", "3x8 at 5001 kg", "3x8 @", "3x"]) {
    assert.deepEqual(parseHomeInput(`bench press, ${suffix}`, "kg"), { query: "bench press", invalid: true });
  }
});

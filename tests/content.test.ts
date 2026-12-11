import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import raw from "../src/content/bundled.json";
import hits from "../src/content/hit-regions.json";
import { muscleAt } from "../src/content/hits";
import { twoAngleFraming } from "../src/content/compare-framing";
import cropBounds from "../src/content/compare-framing.json";
import type { ContentRelease } from "../src/content/types";
const release = raw as ContentRelease;
import { muscleIds } from "../src/content/types";
test("the offline release contains 45 unique exercises and valid muscle references", () => {
  assert.equal(release.exercises.length, 45);
  assert.equal(new Set(release.exercises.map((e) => e.id)).size, 45);
  for (const e of release.exercises) {
    assert.ok(e.steps.length > 0);
    for (const m of [...e.primary, ...e.secondary])
      assert.ok((muscleIds as readonly string[]).includes(m), m);
  }
});
function* assets(node: unknown): Generator<{ path: string; bytes: number; sha256: string; width: number; height: number }> {
  if (node && typeof node === "object") {
    if ("sha256" in node && "path" in node) yield node as never;
    else for (const value of Object.values(node)) yield* assets(value);
  }
}
test("every bundled file (videos, posters, body views, heroes, icons) matches its published checksum", () => {
  let count = 0;
  for (const asset of assets({ ...release, attribution: undefined })) {
    assert.ok(!asset.path.includes("hevc"));
    const bytes = readFileSync(new URL("../assets/content/" + asset.path, import.meta.url));
    assert.equal(bytes.length, asset.bytes);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), asset.sha256);
    assert.ok(asset.width > 0 && asset.height > 0);
    count++;
  }
  assert.ok(count > 400, String(count));
});
test("both models ship every exercise, a front/back body view and a hero", () => {
  for (const model of ["male", "female"] as const) {
    for (const e of release.exercises) assert.ok(e.media[model], `${e.id} ${model}`);
    assert.ok(release.bodymap[model]?.front && release.bodymap[model]?.back);
    assert.ok(release.heroes[model]);
  }
});
test("body hit regions resolve taps to the right muscle", () => {
  const front = release.bodymap.male!.front!;
  const regions = hits[front.hitRegions.path as keyof typeof hits] as Record<string, number[][]>;
  const found = new Set<string>();
  for (let x = 0; x < 800; x += 4)
    for (let y = 0; y < 1000; y += 4) {
      const muscle = muscleAt(front, x, y);
      if (muscle) found.add(muscle);
    }
  assert.deepEqual([...found].sort(), Object.keys(regions).sort());
  assert.equal(muscleAt(front, 0, 0), undefined);
});
test("body taps prefer direct hits and pick the closest muscle in a nearby gap", () => {
  const view = release.bodymap.male!.front!;
  const regions = {
    [view.hitRegions.path]: {
      biceps: [[100, 100, 140, 100, 140, 140, 100, 140]],
      shoulders: [[150, 110, 190, 110, 190, 150, 150, 150]],
    },
  };
  assert.equal(muscleAt(view, 152, 125, regions), "shoulders");
  assert.equal(muscleAt(view, 143, 125, regions), "biceps");
  assert.equal(muscleAt(view, 147, 125, regions), "shoulders");
  assert.equal(muscleAt(view, 120, 80, regions), "biceps");
  assert.equal(muscleAt(view, 120, 70, regions), undefined);
});
test("leg tap margins give more room sideways without reaching past the muscle vertically", () => {
  const view = release.bodymap.male!.back!;
  const regions = {
    [view.hitRegions.path]: {
      hamstrings: [[350, 515, 425, 515, 425, 590, 350, 590]],
      glutes: [[350, 480, 425, 480, 425, 515, 350, 515]],
    },
  };
  assert.equal(muscleAt(view, 320, 550, regions), "hamstrings");
  assert.equal(muscleAt(view, 455, 550, regions), "hamstrings");
  assert.equal(muscleAt(view, 310, 550, regions), undefined);
  assert.equal(muscleAt(view, 320, 510, regions), undefined);
  assert.equal(muscleAt(view, 380, 510, regions), "glutes");
  assert.equal(muscleAt(view, 380, 591, regions), undefined);
});

test("two-angle layouts enlarge both views and keep all recorded movement inside each pane", () => {
  const width = 338;
  const height = 422.5;
  const labelHeight = 26;
  const border = 1.5;
  for (const exercise of release.exercises) {
    for (const views of Object.values(exercise.media)) {
      const clips = Object.values(views);
      if (clips.length !== 2) continue;
      const layout = twoAngleFraming(clips, width, height, labelHeight, border);
      assert.ok(layout, exercise.id);
      if (exercise.id === "barbell_curl") assert.ok(layout.stacked);
      if (exercise.id === "dumbbell_curl") assert.ok(!layout.stacked);
      const paneWidth = width / (layout.stacked ? 1 : 2) - 2 * border;
      const paneHeight = height / (layout.stacked ? 2 : 1) - 2 * border - labelHeight;
      for (const [index, clip] of clips.entries()) {
        const frame = layout.frames[index]!;
        const area = cropBounds[clip.video.sha256 as keyof typeof cropBounds];
        assert.ok(area);
        assert.equal(area.poster, clip.poster.sha256);
        const originalWidth = width / 2 - 2 * border;
        assert.ok(frame.width > originalWidth, exercise.id);
        if (exercise.id === "barbell_curl") assert.ok(frame.width > originalWidth * 1.25);
        if (exercise.id === "dumbbell_curl") assert.ok(frame.width > originalWidth * 1.4);
        assert.ok(frame.left + frame.width * area.left >= -0.001);
        assert.ok(frame.top + frame.height * area.top >= -0.001);
        assert.ok(frame.left + frame.width * area.right <= paneWidth + 0.001);
        assert.ok(frame.top + frame.height * area.bottom <= paneHeight + 0.001);
      }
    }
  }
});
test("comparison leaves unmeasured video or poster replacements at their original framing", () => {
  const clips = Object.values(release.exercises.find((e) => e.id === "barbell_curl")!.media.male!);
  for (const part of ["video", "poster"] as const) {
    const clip = clips[0]!;
    const replacement = { ...clip, [part]: { ...clip[part], sha256: "unknown" } };
    assert.equal(twoAngleFraming([replacement, clips[1]!], 338, 422.5, 26, 1.5), undefined);
  }
});

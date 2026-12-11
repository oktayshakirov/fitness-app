import generated from "./compare-framing.json";
import type { ExerciseView } from "./types";

interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
const frames: Partial<Record<string, Bounds & { poster: string }>> = generated;

/** Compare cropped previews only when both the clip and its poster were measured. */
export function twoAngleFraming(
  clips: readonly ExerciseView[],
  width: number,
  height: number,
  labelHeight: number,
  borderWidth: number,
) {
  if (clips.length !== 2 || width <= 0 || height <= 0) return undefined;
  const measured = clips.flatMap(({ video, poster }) => {
    const area = frames[video.sha256];
    return area?.poster === poster.sha256 ? [{ area, aspect: video.width / video.height }] : [];
  });
  if (measured.length !== 2) return undefined;

  function fit(stacked: boolean) {
    const paneWidth = width / (stacked ? 1 : 2) - 2 * borderWidth;
    const paneHeight = height / (stacked ? 2 : 1) - 2 * borderWidth - labelHeight;
    // Use the same magnification for the two angles so their motion is easy to compare.
    const frameHeight = Math.min(...measured.map(({ area, aspect }) => Math.min(
      paneWidth / (aspect * (area.right - area.left)),
      paneHeight / (area.bottom - area.top),
    )));
    return { paneWidth, paneHeight, frameHeight, stacked };
  }
  const columns = fit(false);
  const rows = fit(true);
  const { paneWidth, paneHeight, frameHeight, stacked } = rows.frameHeight > columns.frameHeight * 1.1 ? rows : columns;
  const originalHeight = Math.min(...measured.map(({ aspect }) => Math.min(
    (width / 2 - 2 * borderWidth) / aspect,
    height - 2 * borderWidth,
  )));
  if (frameHeight <= originalHeight) return undefined;
  return {
    stacked,
    frames: measured.map(({ area, aspect }) => ({
      width: frameHeight * aspect,
      height: frameHeight,
      left: (paneWidth - (area.left + area.right) * frameHeight * aspect) / 2,
      top: (paneHeight - (area.top + area.bottom) * frameHeight) / 2,
    })),
  };
}

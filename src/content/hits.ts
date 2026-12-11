import hitRegions from "./hit-regions.json";
import type { BodyView, Muscle } from "./types";

type Regions = Record<string, Partial<Record<Muscle, number[][]>>>;

// Margins are measured in the body image's 800×1000 coordinate space.
const tapMargin = 24;
const legTapMargin = 36;
const legMuscles = new Set<Muscle>(["quadriceps", "hamstrings", "calves", "adductors", "abductors"]);

function edgeDistanceSquared(x: number, y: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const projection = lengthSquared ? ((x - ax) * dx + (y - ay) * dy) / lengthSquared : 0;
  const t = Math.max(0, Math.min(1, projection));
  return (x - (ax + dx * t)) ** 2 + (y - (ay + dy * t)) ** 2;
}

/** Resolve a direct hit first, then the closest muscle within its tap margin. */
export function muscleAt(
  view: BodyView,
  x: number,
  y: number,
  regions: Regions = hitRegions as Regions,
) {
  const map = regions[view.hitRegions.path];
  if (!map) return undefined;
  let nearest: Muscle | undefined;
  let nearestDistance = Infinity;
  for (const [muscle, rings] of Object.entries(map) as [Muscle, number[][]][]) {
    const isLeg = legMuscles.has(muscle);
    const margin = isLeg ? legTapMargin : tapMargin;
    let inside = false;
    for (const ring of rings) {
      for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
        const ax = ring[j]!;
        const ay = ring[j + 1]!;
        const bx = ring[i]!;
        const by = ring[i + 1]!;
        const edgeX = (ay > y) !== (by > y) ? ax + ((bx - ax) * (y - ay)) / (by - ay) : undefined;
        if (edgeX !== undefined && x < edgeX) inside = !inside;

        // For legs, compare only against edges crossing the same row. The wider
        // margin helps on either side of the leg without reaching up into the hips.
        const distance = isLeg
          ? edgeX === undefined ? Infinity : (x - edgeX) ** 2
          : edgeDistanceSquared(x, y, ax, ay, bx, by);
        if (distance <= margin * margin && distance < nearestDistance) {
          nearest = muscle;
          nearestDistance = distance;
        }
      }
    }
    if (inside) return muscle;
  }
  return nearest;
}

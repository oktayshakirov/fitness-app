"""Measure the full motion envelope of bundled two-angle clips. Requires FFmpeg and Pillow."""

from concurrent.futures import ThreadPoolExecutor
import json
import math
from pathlib import Path
import subprocess

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets/content"
MANIFEST = ROOT / "src/content/bundled.json"


def measure(clip):
    video, poster = clip["video"], clip["poster"]
    width, height = video["width"] // 2, video["height"] // 2
    command = [
        "ffmpeg", "-nostdin", "-v", "error", "-threads", "1", "-i", str(ASSETS / video["path"]),
        "-an", "-vf", f"scale={width}:{height},format=gray", "-filter_threads", "1",
        "-c:v", "rawvideo", "-threads", "1", "-f", "rawvideo", "-",
    ]
    darkest = Image.new("L", (width, height), 255)
    frames = 0
    with subprocess.Popen(command, stdout=subprocess.PIPE) as process:
        while data := process.stdout.read(width * height):
            darkest = ImageChops.darker(darkest, Image.frombytes("L", (width, height), data))
            frames += 1
        if process.wait() or not frames:
            raise RuntimeError(f"Could not read all frames of {video['path']}")
    with Image.open(ASSETS / poster["path"]) as image:
        darkest = ImageChops.darker(darkest, image.convert("L").resize((width, height), Image.Resampling.BOX))

    # Include the model, equipment and dark shadows in any frame, plus a safe border.
    left, top, right, bottom = darkest.point(lambda value: 255 if value < 247 else 0).getbbox()
    padding = .028
    return video["sha256"], {
        "poster": poster["sha256"],
        "left": max(0, math.floor(1000 * (left / width - padding)) / 1000),
        "top": max(0, math.floor(1000 * (top / height - padding)) / 1000),
        "right": min(1, math.ceil(1000 * (right / width + padding)) / 1000),
        "bottom": min(1, math.ceil(1000 * (bottom / height + padding)) / 1000),
    }


if __name__ == "__main__":
    release = json.loads(MANIFEST.read_text())
    clips = [clip for exercise in release["exercises"] for views in exercise["media"].values()
             if len(views) == 2 for clip in views.values()]
    with ThreadPoolExecutor(max_workers=4) as pool:
        bounds = dict(pool.map(measure, clips))
    (MANIFEST.parent / "compare-framing.json").write_text(json.dumps(bounds, indent=2, sort_keys=True) + "\n")

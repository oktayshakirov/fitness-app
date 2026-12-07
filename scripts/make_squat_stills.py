"""Rebuild the six Form Studio stills from the adjacent fitness-automation checkout."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / "fitness-automation/dist/barbell_back_squat"
DEST = ROOT / "assets/brand/studio/views"


def extract(model, angle):
    clip = SOURCE / model / f"{model}_loop_{angle}.mp4"
    size = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
        "stream=width,height", "-of", "csv=p=0:s=x", str(clip),
    ], text=True).strip()
    width, height = map(int, size.split("x"))
    frame = subprocess.check_output([
        "ffmpeg", "-loglevel", "error", "-ss", "1.15", "-i", str(clip), "-frames:v", "1",
        "-vf", "format=rgba,colorkey=0xFFFFFF:0.035:0.065", "-f", "rawvideo", "-pix_fmt", "rgba", "-",
    ])
    alpha = frame[3::4]
    xs, ys = set(), set()
    for i, opacity in enumerate(alpha):
        if opacity > 40:
            ys.add(i // width)
            xs.add(i % width)
    left, top = max(min(xs)-2, 0), max(min(ys)-2, 0)
    w, h = min(max(xs)+3, width)-left, min(max(ys)+3, height)-top
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgba",
        "-video_size", size, "-i", "-", "-frames:v", "1", "-vf", f"crop={w}:{h}:{left}:{top}",
        str(DEST / f"{model}-{angle}.png"),
    ], input=frame, check=True)


if __name__ == "__main__":
    DEST.mkdir(parents=True, exist_ok=True)
    for model in ("male", "female"):
        for angle in ("threeq", "side", "front"):
            extract(model, angle)

"""만화체 쇼츠 렌더러. 사용: python -m shorts.toon.render 편이름 음성폴더 결과.mp4 [--frames 0.5,3]"""
import argparse
import json
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
FONTS = HERE.parent.parent / "assets" / "toon"
GAP, TAIL = 0.02, 0.35


def cues(lines: list[str], voice: Path) -> tuple[list[dict], float]:
    """음성 앞뒤 무음을 잘라 이어 붙일 때의 문장·자막 시각."""
    words, out, t = json.loads((voice / "words.json").read_text()), [], 0.0
    for line, ws in zip(lines, words):
        a, b = max(0, ws[0][0] - .04), ws[-1][0] + ws[-1][1] + .10
        # 문장 안의 긴 쉼은 0.12초로 줄인다: (원본 시작, 원본 끝) 조각 목록
        parts, s0 = [], a
        for w, n in zip(ws, ws[1:]):
            end = w[0] + w[1]
            if n[0] - end > .3:
                parts.append((s0, end + .08)); s0 = n[0] - .04
        parts.append((s0, b))

        def m(x: float) -> float:
            acc = 0.0
            for p, q in parts:
                if x <= q:
                    return t + acc + max(0, x - p)
                acc += q - p
            return t + acc
        toks = line.split()                       # 문장부호가 붙은 자막 글자
        nw = [[m(w[0]), w[1], w[2]] for w in ws]
        chunks, i = [], 0
        while i < len(nw):
            n = 2 if i + 1 < len(nw) and len(toks[i] + toks[i + 1]) <= 7 and not toks[i][-1] in ",?!." else 1
            chunks.append([nw[i][0] - .03, 0, " ".join(toks[i:i + n]).strip(",.")]); i += n
        end = t + sum(q - p for p, q in parts)
        for c, nx in zip(chunks, chunks[1:] + [[end + GAP]]):
            c[1] = nx[0]
        out.append({"s": t, "e": end, "words": nw, "chunks": chunks, "parts": parts})
        t = end + GAP
    return out, t + TAIL


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("ep"); ap.add_argument("voice", type=Path); ap.add_argument("out", type=Path)
    ap.add_argument("--frames")
    a = ap.parse_args()
    lines = json.loads((HERE / f"{a.ep}.json").read_text())["lines"]
    cs, end = cues(lines, a.voice)
    a.out.parent.mkdir(parents=True, exist_ok=True)
    art = FONTS / a.ep
    job = {"cues": cs, "end": round(end, 3), "out": str(a.out.resolve()), "dir": str(a.out.resolve().parent),
           "fonts": {"Black": str(FONTS / "BlackHanSans-Regular.ttf"), "Jua": str(FONTS / "Jua-Regular.ttf"), "Bungee": str(FONTS / "Bungee-Regular.ttf")},
           "images": {p.stem: str(p) for p in sorted(art.glob("*.*"))} if art.exists() else {},
           "js": [str(HERE / "kit.js"), str(HERE / f"{a.ep}.js")],
           "frames": [float(x) for x in a.frames.split(",")] if a.frames else None}
    jp = a.out.with_suffix(".job.json")
    jp.write_text(json.dumps(job, ensure_ascii=False))
    subprocess.run(["node", str(HERE / "render.cjs"), str(jp)], check=True)


if __name__ == "__main__":
    main()

"""만화체 쇼츠 소리: 음성 조각 + 통통 튀는 배경 음악 + 효과음. 사용: python -m shorts.toon.audio 음성폴더 영상.mp4 결과.mp4"""
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

SR = 44100
rng = np.random.default_rng(3)


def pluck(midi: float, sec: float, bright=.5) -> np.ndarray:
    n = int(SR / (440 * 2 ** ((midi - 69) / 12)))
    buf = rng.uniform(-1, 1, n) * bright + np.sin(np.arange(n) / n * 2 * np.pi) * (1 - bright)
    out = np.empty(0)
    for _ in range(int(sec * SR / n) + 1):
        out = np.append(out, buf); buf = .5 * (buf + np.roll(buf, 1)) * .992
    out = out[:int(sec * SR)]
    return out * np.minimum(1, np.linspace(sec * 12, 0, len(out)))


def tone(f0, f1, sec, vol=.4, shape=1.5):
    n = int(sec * SR); f = np.geomspace(f0, f1, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * vol * np.linspace(1, 0, n) ** shape


def noise(sec, vol=.3, smooth=8, up=False):
    n = int(sec * SR); x = np.convolve(rng.normal(0, 1, n), np.ones(smooth) / smooth, "same")
    return x * vol * (np.sin(np.linspace(0, np.pi, n)) if up else np.linspace(1, 0, n) ** 3)


def seq(notes, dt, sec=.35, vol=.4):
    out = np.zeros(int((dt * len(notes) + sec) * SR))
    for i, m in enumerate(notes):
        p = pluck(m, sec, .3) * vol; a = int(i * dt * SR); out[a:a + len(p)] += p
    return out


def main() -> None:
    voice, src, dst = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    meta = json.loads(src.with_suffix(".job.json").read_text())
    cuts = json.loads(Path(str(src) + ".cuts.json").read_text())
    cues, end = meta["cues"], meta["end"]
    N = int(end * SR); vo, bg = np.zeros(N), np.zeros(N)

    def add(t, at, x):
        a = int(max(0, at) * SR); x = x[:max(0, N - a)]; t[a:a + len(x)] += x

    for i, c in enumerate(cues):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(voice / f"line{i:02d}.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        x, at = np.frombuffer(raw, np.float32).astype(float), c["s"]
        for p, q in c["parts"]:
            y = x[int(p * SR):int(q * SR)].copy(); f = min(200, len(y) // 2)
            y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); add(vo, at, y); at += q - p
    # 음악: 132BPM, C-Am-F-G 뜯는 소리
    beat = 60 / 132; chords = [(48, [60, 64, 67, 72]), (45, [57, 60, 64, 69]), (41, [57, 60, 65, 69]), (43, [59, 62, 67, 71])]
    for b in range(int(end / beat) + 1):
        root, ch = chords[(b // 4) % 4]
        if b % 2 == 0: add(bg, b * beat, pluck(root - 0, .5, .15) * .5); add(bg, b * beat, tone(120, 45, .12, .5))
        else: add(bg, b * beat, noise(.09, .3, 3))
        for h in (0, .5): add(bg, (b + h) * beat, pluck(ch[(b * 2 + int(h * 2) * 3) % 4] + 12, .3, .4) * .28)
        add(bg, (b + .5) * beat, noise(.03, .12, 1))
    sfx = np.zeros(N); say = lambda i, w: next(x[0] for x in cues[i]["words"] if x[2].startswith(w))
    for c in cuts[1:]: add(sfx, c - .12, noise(.24, .55, 14, True))
    add(sfx, 0, tone(300, 900, .18, .4)); add(sfx, cuts[2], tone(900, 110, .5, .5)); add(sfx, cuts[2], noise(.4, .8, 5))
    for k in range(5): add(sfx, cuts[3] + .2 + k * .26, noise(.08, .5, 2))
    add(sfx, cuts[3] + 1.3, seq([96, 100], .06))
    for k in (.55, .7): add(sfx, cuts[5] + k, tone(220, 90, .2, .6))
    add(sfx, cuts[6], tone(250, 1100, .2, .35))
    r = say(5, "이천"); add(sfx, r, seq([72, 76, 79, 84, 88, 91], .06, .5, .55)); add(sfx, r, noise(.6, .25, 1))
    for k in range(5): add(sfx, cuts[8] + .05 + k * .19, noise(.17, .5, 4, True))
    add(sfx, cuts[8] + .62 * (cuts[9] - cuts[8]), seq([84, 88, 91], .06))
    for k in range(6): add(sfx, cuts[9] + k * .22, tone(700 + 90 * k, 500 + 90 * k, .1, .35))
    add(sfx, say(7, "구독"), seq([79, 84, 91], .05, .4, .5))
    vo *= .85 / np.abs(vo).max(); env = np.convolve(np.abs(vo), np.ones(4410) / 4410, "same"); duck = 1 - .55 * np.clip(env / .08, 0, 1)
    mix = vo + bg / np.abs(bg).max() * .30 * duck + sfx * .34
    fo = int(.3 * SR); mix[-fo:] *= np.linspace(1, 0, fo); mix = np.tanh(mix * 1.1) * .92
    wav = dst.with_suffix(".wav")
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-i", str(wav), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "44100", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(dst)], check=True)
    wav.unlink()


if __name__ == "__main__":
    main()

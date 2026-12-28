"""만화체 쇼츠 음성: 문장별 mp3와 단어 시각(words.json)을 만든다. 사용: python -m shorts.toon.voice 대본.json 출력폴더"""
import asyncio
import json
import sys
from pathlib import Path

import edge_tts

from ..tts import EDGE_VOICE


async def one(text: str, out: Path) -> list:
    words = []
    with out.open("wb") as f:
        async for c in edge_tts.Communicate(text, EDGE_VOICE, rate="+28%", boundary="WordBoundary").stream():
            if c["type"] == "audio":
                f.write(c["data"])
            elif c["type"] == "WordBoundary":
                words.append([c["offset"] / 1e7, c["duration"] / 1e7, c["text"]])
    return words


def main() -> None:
    lines, out = json.loads(Path(sys.argv[1]).read_text())["lines"], Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    words = [asyncio.run(one(t, out / f"line{i:02d}.mp3")) for i, t in enumerate(lines)]
    (out / "words.json").write_text(json.dumps(words, ensure_ascii=False))


if __name__ == "__main__":
    main()

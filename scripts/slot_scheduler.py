"""정시 업로드 스케줄러.

GitHub 예약(cron)은 몇 시간씩 늦거나 하루 두어 번만 돌아서(2026-11~12 실측) 정시 편이 빠졌다.
그래서 slots.yml이 스스로 이어 달린다: 지금 올려야 하는데 아직 안 된 편을 실행하고(인자 없음),
다음 정시까지 기다린 뒤(wait) 자기 자신을 다시 실행한다(chain). GitHub 예약 시각에 기대지 않는다.

GitHub 예약은 이어 달리기가 끊겼을 때 다시 살리는 대비용으로 남겨 두는데, 둘이 겹쳐도 두 번 올라가지 않게 세 겹으로 막는다.
1) 기록 확인: 그 정시 이후 기록(data/*history.json, views.json)이 있으면 이미 끝난 것
2) 실행 확인: 그 정시 이후 같은 워크플로·언어 실행이 이미 있으면(대기·진행·끝 모두) 다시 안 부른다
3) 업로드 쪽 4시간 중복 방지(shorts/once.py) + 언어별 동시 실행 그룹
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KST = timezone(timedelta(hours=9))
# (UTC 시, 분, 워크플로, 언어)  = KST 08:52 영어 직업, 10:52 영어 여행, 11:52 한국 여행, 20:52 한국 직업,
# 23:53 조회수 리포트(+오늘 편 수 점검). 2026-11-30: 한국어는 하루 4편 → 2편.
SLOTS = [(23, 52, "jobs.yml", "en"), (1, 52, "travel.yml", "en"),
         (2, 52, "travel.yml", "ko"), (11, 52, "jobs.yml", "ko"),
         (14, 53, "stats.yml", "")]
HISTORY = {("jobs.yml", "ko"): "data/jobs_history.json", ("jobs.yml", "en"): "data/en/jobs_history.json",
           ("travel.yml", "ko"): "data/trip_history.json", ("travel.yml", "en"): "data/en/trip_history.json"}
# 이어 달리기가 끊겨도 이만큼 늦게까지는 빠진 편을 따라잡는다.
CATCH_UP = timedelta(hours=6)
EARLY = timedelta(minutes=20)
# GitHub 작업 하나는 최대 6시간이라 5시간마다 끊어서 이어 간다. 최소 대기는 오류 때 연달아 도는 것을 막는다.
MAX_WAIT = timedelta(hours=5)
MIN_WAIT = timedelta(minutes=1)
AFTER_SLOT = timedelta(seconds=20)   # 정시를 살짝 지나서 깨어나야 due()에 잡힌다


def occurrences(now: datetime) -> list[tuple[datetime, str, str]]:
    base = now.replace(hour=0, minute=0, second=0, microsecond=0)
    out = []
    for d in (-1, 0, 1):
        for h, m, wf, lang in SLOTS:
            out.append((base + timedelta(days=d, hours=h, minutes=m), wf, lang))
    return sorted(out)


def done(at: datetime, wf: str, lang: str, root: Path = ROOT) -> bool:
    """그 정시(20분 전부터) 이후에 같은 시리즈·언어 기록이 있으면 이미 올라간 것."""
    if wf == "stats.yml":   # 조회수 기록은 KST 날짜별
        p = root / "data/views.json"
        return p.exists() and at.astimezone(KST).strftime("%Y-%m-%d") in json.loads(p.read_text())
    p = root / HISTORY[(wf, lang)]
    if not p.exists():
        return False
    for h in json.loads(p.read_text()):
        t = datetime.strptime(h["at"], "%Y%m%d-%H%M%S").replace(tzinfo=timezone.utc)
        if t >= at - EARLY:
            return True
    return False


def due(now: datetime, sent: set = frozenset(), root: Path = ROOT) -> list[tuple[datetime, str, str]]:
    return [o for o in occurrences(now) if now - CATCH_UP <= o[0] <= now and o not in sent and not done(*o, root=root)]


def run_title(wf: str, lang: str) -> str:
    """jobs.yml / travel.yml / stats.yml의 run-name과 같은 규칙."""
    return "slot stats" if wf == "stats.yml" else f"slot {wf.removesuffix('.yml')} {lang}"


def already_started(at: datetime, wf: str, lang: str, runs: list[dict]) -> bool:
    """그 정시 20분 전 이후에 만들어진 같은 워크플로·언어 실행이 있으면(실패 포함) 다시 부르지 않는다.
    실패는 업로드 워크플로가 이미 한 번 다시 시도하고 이슈를 만들기 때문에, 매시간 또 부르면 이슈만 쌓인다."""
    for r in runs:
        t = datetime.fromisoformat(r["created_at"].replace("Z", "+00:00"))
        if t >= at - EARLY and r.get("display_title") == run_title(wf, lang):
            return True
    return False


def recent_runs(wf: str, since: datetime) -> list[dict]:
    repo = os.environ["GITHUB_REPOSITORY"]
    out = subprocess.run(["gh", "api", f"repos/{repo}/actions/workflows/{wf}/runs?per_page=50"
                          f"&created=%3E%3D{since:%Y-%m-%dT%H:%M:%SZ}", "--jq", ".workflow_runs"],
                         check=True, capture_output=True, text=True).stdout
    return json.loads(out or "[]")


def dispatch(wf: str, lang: str) -> None:
    repo = os.environ["GITHUB_REPOSITORY"]
    if wf == "stats.yml":
        inputs = ["-f", "inputs[check]=true"]
    else:
        inputs = ["-f", "inputs[no_upload]=false", "-f", f"inputs[lang]={lang}"]
    subprocess.run(["gh", "api", "-X", "POST", f"repos/{repo}/actions/workflows/{wf}/dispatches",
                    "-f", "ref=main", *inputs], check=True)


def wait_time(now: datetime) -> timedelta:
    """다음 정시까지 기다릴 시간(최소 1분, 최대 5시간)."""
    nxt = min(o[0] for o in occurrences(now) if o[0] > now)
    return max(MIN_WAIT, min(MAX_WAIT, nxt + AFTER_SLOT - now))


def waiting(runs: list[dict]) -> bool:
    """이미 차례를 기다리는 스케줄러가 있으면 그 실행이 이어받는다."""
    return any(r.get("status") in ("queued", "pending", "waiting", "requested") for r in runs)


def chain() -> None:
    if waiting(recent_runs("slots.yml", datetime.now(timezone.utc) - timedelta(days=1))):
        print("[slots] 대기 중인 실행이 이어받음")
        return
    repo = os.environ["GITHUB_REPOSITORY"]
    subprocess.run(["gh", "api", "-X", "POST", f"repos/{repo}/actions/workflows/slots.yml/dispatches",
                    "-f", "ref=main"], check=True)
    print("[slots] 다음 실행 예약함")


def main() -> int:
    if sys.argv[1:] == ["wait"]:
        w = wait_time(datetime.now(timezone.utc))
        print(f"[slots] {w} 기다림", flush=True)
        time.sleep(w.total_seconds())
        return 0
    if sys.argv[1:] == ["chain"]:
        chain()
        return 0
    now = datetime.now(timezone.utc)
    todo = due(now)
    if not todo:
        print("[slots] 지금 올릴 편 없음")
        return 0
    for at, wf, lang in todo:
        if already_started(at, wf, lang, recent_runs(wf, at - EARLY)):
            print(f"[slots] {at:%m-%d %H:%M} UTC {wf} {lang}: 이미 실행 중이거나 실행됨, 건너뜀")
            continue
        print(f"[slots] {at:%m-%d %H:%M} UTC {wf} {lang} 실행")
        dispatch(wf, lang)
    return 0


if __name__ == "__main__":
    sys.exit(main())

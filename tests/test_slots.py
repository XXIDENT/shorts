import json
from datetime import datetime, timezone

from scripts import slot_scheduler as S


def _hist(tmp, rel, stamps):
    p = tmp / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps([{"at": s} for s in stamps]))


def _empty(tmp):
    for rel in S.HISTORY.values():
        _hist(tmp, rel, [])
    (tmp / "data/views.json").write_text("{}")


def test_due_and_done(tmp_path):
    _empty(tmp_path)
    now = datetime(2026, 11, 21, 11, 53, tzinfo=timezone.utc)   # KST 20:53, cron-job.org 정시 호출
    d = S.due(now, root=tmp_path)
    # 6시간 안에는 11:52 한국 직업만 (02:52 한국 여행은 6시간 넘음)
    assert [(o[1], o[2]) for o in d] == [("jobs.yml", "ko")]
    _hist(tmp_path, "data/jobs_history.json", ["20261121-115500"])
    assert S.due(now, root=tmp_path) == []
    # 전날 기록은 오늘 정시를 채우지 않는다
    _hist(tmp_path, "data/jobs_history.json", ["20261120-115500"])
    assert len(S.due(now, root=tmp_path)) == 1


def test_catch_up_when_late(tmp_path):
    _empty(tmp_path)
    now = datetime(2026, 11, 21, 6, 17, tzinfo=timezone.utc)   # 대비용 GitHub 예약이 늦게 돈 경우
    got = {(o[1], o[2]) for o in S.due(now, root=tmp_path)}
    assert got == {("travel.yml", "en"), ("travel.yml", "ko")}   # 전날 23:52 영어 직업은 6시간 넘음


def test_stats_done_by_kst_date(tmp_path):
    _empty(tmp_path)
    now = datetime(2026, 11, 21, 14, 53, tzinfo=timezone.utc)
    assert ("stats.yml", "") in {(o[1], o[2]) for o in S.due(now, root=tmp_path)}
    (tmp_path / "data/views.json").write_text(json.dumps({"2026-11-21": {}}))
    assert ("stats.yml", "") not in {(o[1], o[2]) for o in S.due(now, root=tmp_path)}


def test_already_started():
    at = datetime(2026, 11, 21, 11, 52, tzinfo=timezone.utc)
    runs = [{"created_at": "2026-11-21T11:53:10Z", "display_title": "slot jobs ko"}]
    assert S.already_started(at, "jobs.yml", "ko", runs)
    assert not S.already_started(at, "jobs.yml", "en", runs)
    old = [{"created_at": "2026-11-20T11:53:10Z", "display_title": "slot jobs ko"}]
    assert not S.already_started(at, "jobs.yml", "ko", old)
    assert S.run_title("stats.yml", "") == "slot stats"


def test_four_uploads_a_day():
    occ = S.occurrences(datetime(2026, 11, 21, 12, tzinfo=timezone.utc))
    day = [o for o in occ if o[0].date() == datetime(2026, 11, 21).date() and o[1] != "stats.yml"]
    assert len(day) == 4 and sum(o[2] == "en" for o in day) == 2


def test_wait_until_next_slot():
    def w(*a):
        return S.wait_time(datetime(2026, 12, 24, *a, tzinfo=timezone.utc)).total_seconds()
    assert w(10, 52) == 3620                       # 11:52 한국 직업까지 1시간 + 20초
    assert w(3, 0) == S.MAX_WAIT.total_seconds()   # 다음 정시가 멀면 5시간에서 끊음
    assert w(11, 51, 59) == 60                     # 최소 1분
    assert w(23, 53) == 2 * 3600 - 60 + 20         # 자정을 넘어 01:52
    # 깨어난 시각에는 그 편이 바로 잡힌다
    now = datetime(2026, 12, 24, 10, 52, tzinfo=timezone.utc)
    assert any(now < o[0] <= now + S.wait_time(now) for o in S.occurrences(now))


def test_chain_hands_over_to_waiting_run():
    assert S.waiting([{"status": "in_progress"}, {"status": "pending"}])
    assert not S.waiting([{"status": "in_progress"}, {"status": "completed"}])

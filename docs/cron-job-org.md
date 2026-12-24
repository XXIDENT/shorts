# 정시 업로드 예약: cron-job.org (무료)

> **지금은 필요 없습니다(2026-12-24).** `slots.yml`이 스스로 다음 정시까지 기다렸다가 이어 달리므로 외부 예약 없이 돌아갑니다.
> 아래는 외부 예약으로 바꾸고 싶을 때만 참고하세요.

GitHub 예약(cron)은 하루 두어 번만 돌아서 정시 편이 빠졌습니다. 그래서 **cron-job.org가 매시 53분에
`slots.yml`(정시 업로드 스케줄러)을 깨우고**, 스케줄러가 그 시각에 올려야 할 편만 실행합니다.
예약은 **하나만** 만들면 됩니다(업로드 4편 + 조회수 리포트 모두 이 하나로 돌아감).

| KST | 실행 |
|---|---|
| 08:53 | 영어 직업체험 |
| 10:53 | 영어 세계여행 |
| 11:53 | 한국 세계여행 |
| 20:53 | 한국 직업체험 |
| 23:53 | 조회수 리포트 + 오늘 편 수 점검 |

그 밖의 시각에 깨우면 "지금 올릴 편 없음"으로 몇 초 만에 끝납니다.
cron-job.org가 멈춰도 GitHub 예약이 대비용으로 남아 있어 6시간 안에 빠진 편은 따라잡고,
둘이 겹쳐도 두 번 올라가지 않습니다(기록 확인 → 실행 확인 → 4시간 중복 방지).

## 1. GitHub 토큰 만들기 (이 저장소의 Actions만 실행 가능)

1. https://github.com/settings/personal-access-tokens/new 접속
2. **Token name**: `cron-job-org`
3. **Expiration**: 1년(만료 전에 같은 방법으로 다시 만들어 2-④의 값만 바꾸면 됨)
4. **Repository access**: *Only select repositories* → `XXIDENT/shorts` 하나만
5. **Permissions** → Repository permissions → **Actions: Read and write** 하나만 (Metadata: Read는 자동)
6. **Generate token** → `github_pat_...` 값을 복사 (이 화면을 닫으면 다시 못 봄)

이 토큰으로는 이 저장소의 워크플로 실행만 할 수 있고, 코드·비밀값은 건드릴 수 없습니다.

## 2. cron-job.org 예약 만들기

1. https://console.cron-job.org/signup 에서 무료 가입 후 로그인
2. **CREATE CRONJOB**
3. **COMMON** 탭
   - Title: `shorts 정시 업로드`
   - URL: `https://api.github.com/repos/XXIDENT/shorts/actions/workflows/slots.yml/dispatches`
   - Execution schedule: **Custom** → Days of month/Days of week/Months/Hours는 전부(Every), **Minutes는 53 하나만**
4. **ADVANCED** 탭
   - Request method: **POST**
   - Headers (Add 버튼으로 하나씩):
     - `Authorization` : `Bearer github_pat_...` (1단계에서 복사한 값, 앞에 `Bearer ` 띄어쓰기 포함)
     - `Accept` : `application/vnd.github+json`
     - `Content-Type` : `application/json`
   - Request body: `{"ref":"main"}`
5. **TEST RUN** → 응답 **204**가 나오면 성공 → **CREATE**

확인: https://github.com/XXIDENT/shorts/actions/workflows/slots.yml 에 "workflow_dispatch"로 실행이 하나 생기면 끝.

## 문제가 생기면

- 401/403: 토큰이 틀렸거나 만료됨, 또는 Actions 권한이 Read and write가 아님 → 1단계 다시
- 404: URL 오타 또는 토큰의 저장소 선택에서 `XXIDENT/shorts`가 빠짐
- 422: Request body가 `{"ref":"main"}`이 아님
- cron-job.org는 계속 실패하면 예약을 자동으로 꺼 버리고 메일을 보냅니다. 고친 뒤 다시 켜 주세요.

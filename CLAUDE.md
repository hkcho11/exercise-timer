# Exercise Timer

iPhone용 운동 타이머 웹 앱. 운동 시간·라운드·쉬는 시간을 한 화면에서 설정하고, 5초 전 경고음과 종료음으로 타이밍을 알려준다.

## 기술 스택

- **프레임워크:** Vite + React + TypeScript
- **플랫폼:** 웹 (iPhone Safari에서 홈 화면에 추가하여 사용)
- **배포:** Vercel (무료)
- **개발 환경:** Windows

## 핵심 기능

- 운동 시간 설정: 10초 단위, 0:10 ~ 59:50
- 라운드 수 설정: 1 ~ 20회
- 쉬는 시간 설정: 10초 단위, 0:00 ~ 59:50 (0:00 = 쉬는 시간 없음)
- 5초 전 경고음: 1000Hz 사인파 (Web Audio API)
- 종료음: 880→660Hz 하강 스윕 (Web Audio API)
- 설정값 자동 저장/불러오기 (localStorage)

## 앱 상태

```
IDLE → EXERCISE → REST → EXERCISE → ... → DONE → IDLE
```

- `IDLE`: 설정 화면. select 드롭다운으로 설정 (iPhone에서 드럼롤 휠로 표시)
- `EXERCISE`: 운동 중. 남은 시간 카운트다운
- `REST`: 쉬는 시간 중. 쉬는 시간이 0:00이면 이 상태 건너뜀
- `DONE`: 모든 라운드 완료

## 파일 구조

```
src/
  App.tsx           ← 메인 앱 (모든 상태/UI 통합)
  main.tsx          ← 앱 진입점
  index.css         ← 다크 테마 스타일
  vite-env.d.ts     ← Vite 타입 선언
  hooks/
    useTimer.ts     ← 타이머 상태 머신 및 카운트다운
    useSoundAlert.ts ← Web Audio API 소리 관리
  utils/
    storage.ts      ← localStorage 설정값 저장/불러오기
  types.ts          ← TimerPhase, TimerSettings 타입
```

## 소리 구현

Web Audio API의 OscillatorNode를 사용하여 사운드 파일 없이 직접 생성:
- 5초 전 경고: 1000Hz, 0.4초, 선형 페이드아웃
- 종료음: 880→660Hz 하강, 0.8초, 선형 페이드아웃

## 개발

```bash
npm install
npm run dev     # → http://localhost:5173 에서 확인
npm run build   # 프로덕션 빌드
```

## 배포 (Vercel)

```bash
npx vercel      # 첫 배포 (로그인 필요)
npx vercel --prod  # 프로덕션 배포
```

iPhone에서 배포된 URL을 Safari로 열고 **공유 → 홈 화면에 추가** 하면 앱처럼 사용 가능.

## iPhone에서 사용

- Safari에서 접속 → 공유 버튼 → "홈 화면에 추가"
- 설정 시 드롭다운 탭하면 iOS 드럼롤 휠 피커가 자동으로 나타남
- 운동 중 화면이 꺼지면 소리가 울리지 않음 → 화면 켜둔 상태로 사용

## 범위 밖 (Out of Scope)

- 화면 꺼짐 상태에서 소리 재생 (웹 앱 제한)
- Back Tap 지원
- App Store 배포
- Android 별도 지원 (Safari 기준으로 개발)

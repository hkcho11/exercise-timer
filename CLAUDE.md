# Exercise Timer

iPhone용 운동 타이머 앱. 운동 시간·라운드·쉬는 시간을 한 화면에서 설정하고, 5초 전 경고음과 종료음으로 타이밍을 알려준다.

## 기술 스택

- **프레임워크:** React Native + Expo (Managed Workflow)
- **언어:** TypeScript
- **플랫폼:** iOS (iPhone)
- **배포:** EAS Update + Expo Go (App Store 등록 없음)
- **개발 환경:** Windows

## 핵심 기능

- 운동 시간 설정: 10초 단위, 0:10 ~ 59:50
- 라운드 수 설정: 1 ~ 20회
- 쉬는 시간 설정: 10초 단위, 0:00 ~ 59:50 (0:00 = 쉬는 시간 없음)
- 5초 전 경고음: 호루라기 소리 1회 (`warning.mp3`)
- 종료음: 완료 소리 1회 (`complete.mp3`)
- 설정값 자동 저장/불러오기 (AsyncStorage)
- 백그라운드에서도 타이머 및 소리 동작
- Back Tap (iPhone 뒤면 더블탭) 으로 일시정지/재개

## 앱 상태

```
IDLE → EXERCISE → REST → EXERCISE → ... → DONE → IDLE
```

- `IDLE`: 설정 화면. 각 값 탭 시 드럼롤 피커로 인라인 편집
- `EXERCISE`: 운동 중. 남은 시간 카운트다운
- `REST`: 쉬는 시간 중. 쉬는 시간이 0:00이면 이 상태 건너뜀
- `DONE`: 모든 라운드 완료

## 파일 구조

```
src/
  components/
    TimerDisplay.tsx       ← 타이머 숫자 (MM:SS) 표시
    DrumRollPicker.tsx     ← 시간/라운드 드럼롤 피커
    ControlButtons.tsx     ← 시작/일시정지/종료 버튼
  hooks/
    useTimer.ts            ← 타이머 상태 머신 및 카운트다운
    useSoundAlert.ts       ← 5초 전/종료 소리 관리
  screens/
    MainScreen.tsx         ← 메인 화면 (모든 상태 통합)
  utils/
    storage.ts             ← AsyncStorage 설정값 저장/불러오기
  assets/sounds/
    warning.mp3            ← 5초 전 호루라기
    complete.mp3           ← 종료음
```

## 주요 패키지

| 패키지 | 용도 |
|---|---|
| `expo-av` | 소리 재생 + 백그라운드 오디오 세션 |
| `expo-haptics` | 햅틱 피드백 (보조) |
| `@react-native-async-storage/async-storage` | 설정값 영구 저장 |
| `expo-linking` | Back Tap deep link 처리 (`exercisetimer://toggle`) |

## 소리 구현 규칙

- 5초 전 경고는 `남은시간 === 5` 시점에 정확히 1회만 재생
- 종료음은 `남은시간 === 0` 시점에 재생 후 상태 전환
- 일시정지 후 재개 시 이미 울린 경고음 중복 재생 금지
- `expo-av` `keepAudioActiveHint: true` 로 백그라운드 재생 활성화

## 개발 및 테스트

```bash
# 의존성 설치
npm install

# 개발 서버 시작
npx expo start

# iPhone에서 테스트
# → iPhone에 Expo Go 앱 설치 후 QR코드 스캔
```

## 배포

```bash
# 클라우드 번들 배포 (EAS Update)
eas update --branch production
```

## 범위 밖 (Out of Scope)

- Android 지원
- Apple Watch 연동
- 운동 기록/히스토리
- Camera Control 버튼 직접 제어 (iOS 제한)
- Live Activities / Dynamic Island
- App Store 배포

## 참고 문서

- 설계 스펙: `docs/superpowers/specs/2026-06-29-exercise-timer-design.md`

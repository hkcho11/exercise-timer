# Exercise Timer — Design Spec
_Date: 2026-06-29_

## 1. 개요

iPhone용 운동 타이머 앱. 운동 시간·라운드·쉬는 시간을 한 화면에서 설정하고 즉시 시작할 수 있다. 시간이 끝나기 5초 전과 종료 시 스포츠 스타일 소리로 알림을 준다.

**플랫폼:** iOS (iPhone 17 Air 기준)  
**기술 스택:** React Native + Expo (Managed Workflow)  
**배포:** EAS Update + Expo Go (App Store 등록 없이 개인 사용)  
**개발 환경:** Windows

---

## 2. 기능 요구사항

| 항목 | 세부 내용 |
|---|---|
| 운동 시간 | 10초 단위, 0:10 ~ 59:50 |
| 라운드 수 | 1 ~ 20회, 1단위 |
| 쉬는 시간 | 10초 단위, 0:00 ~ 59:50 (0:00 = 쉬는 시간 없음) |
| 5초 전 소리 | 운동/쉬는 시간 끝나기 5초 전 호루라기 소리 1회 |
| 종료 소리 | 운동/쉬는 시간 종료 시 완료음 1회 |
| 설정 저장 | 앱 재시작 시 마지막 설정값 자동 로드 |
| Back Tap | iPhone 뒤면 더블탭으로 일시정지/재개 |
| 백그라운드 | 앱이 백그라운드에 있어도 타이머 및 소리 동작 |

---

## 3. 화면 구조

앱은 화면 1개로 구성된다. 상태에 따라 같은 화면이 다르게 표시된다.

### 3-1. IDLE 상태 (기본 / 설정)

```
┌─────────────────────────┐
│                         │
│        운동 타이머       │
│                         │
│   운동 시간              │
│   [ 03 : 00 ]           │
│                         │
│   라운드 수              │
│   [   5  회  ]          │
│                         │
│   쉬는 시간              │
│   [ 01 : 00 ]           │
│                         │
│         ▶ 시작           │
│                         │
└─────────────────────────┘
```

- 각 값을 탭하면 드럼롤 피커(iOS 네이티브 스타일)가 인라인으로 등장
- 피커 외부 탭 시 닫힘
- 설정값은 AsyncStorage에 자동 저장

### 3-2. EXERCISE / REST 상태 (타이머 실행 중)

```
┌─────────────────────────┐
│                         │
│      ROUND  2 / 5       │
│                         │
│       🔴 운동 중         │
│    (또는 🟡 쉬는 시간)   │
│                         │
│          02:34          │
│                         │
│   [일시정지]   [종료]    │
│                         │
└─────────────────────────┘
```

### 3-3. DONE 상태 (모든 라운드 완료)

```
┌─────────────────────────┐
│                         │
│       운동 완료! 🎉      │
│                         │
│     총 5 라운드 완료     │
│                         │
│        [ 확인 ]         │
│                         │
└─────────────────────────┘
```

---

## 4. 상태 머신

```
IDLE
  │ [시작 버튼]
  ▼
EXERCISE ──── 남은시간 === 5 ──→ warning.mp3 재생
  │           남은시간 === 0 ──→ complete.mp3 재생
  │
  ├── 현재 라운드 < 총 라운드 && 쉬는 시간 > 0 ──→ REST
  ├── 현재 라운드 < 총 라운드 && 쉬는 시간 = 0 ──→ EXERCISE (다음 라운드)
  └── 마지막 라운드 종료 ──→ DONE

REST ──── 남은시간 === 5 ──→ warning.mp3 재생
  │       남은시간 === 0 ──→ complete.mp3 재생
  └── ──→ EXERCISE (다음 라운드)

DONE
  │ [확인 버튼]
  ▼
IDLE
```

**일시정지 처리:**
- 모든 상태에서 일시정지 가능 (DONE 제외)
- 재개 시 남은 시간부터 이어서 진행
- 5초 경고가 이미 울린 상태에서 재개해도 중복 재생 없음

---

## 5. 소리 설계

| 이벤트 | 파일 | 설명 |
|---|---|---|
| 5초 전 경고 | `warning.mp3` | 짧고 날카로운 호루라기 소리 |
| 시간 종료 | `complete.mp3` | 짧고 명확한 완료음 |

- `expo-av`의 `keepAudioActiveHint: true` 설정으로 백그라운드 소리 재생
- 소리는 `useSoundAlert` 훅에서 중앙 관리
- 중복 재생 방지: 소리가 이미 재생 중이면 새 재생 요청 무시

---

## 6. iPhone 내장 기능 연동

### Back Tap
- iOS 설정 > 손쉬운 사용 > 터치 > 뒤로 탭 > 단축어 연결
- 앱에서 `expo-linking`으로 deep link 스킴 등록 (`exercisetimer://toggle`)
- 더블탭 → 일시정지/재개 토글

### 백그라운드 타이머
- `expo-av` audio session으로 백그라운드 실행 유지
- 앱이 백그라운드 상태일 때 타이머 계속 동작
- 소리 알림도 백그라운드에서 재생

---

## 7. 파일 구조

```
exercise-timer/
├── app.json
├── package.json
├── App.tsx
└── src/
    ├── components/
    │   ├── TimerDisplay.tsx       ← 타이머 숫자 (MM:SS) 표시
    │   ├── DrumRollPicker.tsx     ← 시간/라운드 드럼롤 피커
    │   └── ControlButtons.tsx    ← 시작/일시정지/종료 버튼
    ├── hooks/
    │   ├── useTimer.ts            ← 타이머 상태 머신 및 카운트다운
    │   └── useSoundAlert.ts      ← 5초 전/종료 소리 관리
    ├── screens/
    │   └── MainScreen.tsx        ← 메인 화면 (IDLE/EXERCISE/REST/DONE 통합)
    ├── utils/
    │   └── storage.ts            ← AsyncStorage 설정값 저장/불러오기
    └── assets/
        └── sounds/
            ├── warning.mp3       ← 5초 전 호루라기
            └── complete.mp3      ← 종료음
```

---

## 8. 주요 패키지

| 패키지 | 용도 |
|---|---|
| `expo-av` | 소리 재생 + 백그라운드 오디오 세션 |
| `expo-haptics` | 햅틱 피드백 (보조) |
| `@react-native-async-storage/async-storage` | 설정값 영구 저장 |
| `expo-linking` | Back Tap deep link 처리 |

---

## 9. 배포 방식

1. `eas update --branch production` 으로 클라우드에 번들 업로드
2. iPhone에 **Expo Go** 앱 설치 (App Store 무료)
3. Expo Go에서 프로젝트 URL 접속 → 설치 완료
4. 이후 업데이트 시 Expo Go 재접속하면 자동 반영

App Store 등록 및 유료 Apple Developer 계정 불필요.

---

## 10. 범위 밖 (Out of Scope)

- Android 지원
- Apple Watch 연동
- 운동 기록 저장/히스토리
- Camera Control 버튼 직접 제어 (iOS 제한으로 불가)
- Live Activities / Dynamic Island

# Slide Deck Authoring Feature

## 목적

마스터 에디터에서 정의한 디자인 토큰과 레이아웃을 기반으로, 실제 슬라이드 덱을 구성하는 화면이다.
각 슬라이드에 레이아웃을 선택하고, 슬롯별 콘텐츠를 입력한 뒤, 전체 덱을 export하여
별도 프로젝트(reveal.js, Remotion 등)에서 AI 기반 또는 수동으로 슬라이드를 생성할 수 있게 한다.

---

## 라우팅

| 경로 | 화면 | 설명 |
|------|------|------|
| `#/master` (기본) | 마스터 에디터 | 기존 화면. 토큰/프레임/레이아웃 설정 |
| `#/deck` | 슬라이드 제작 | 신규 화면. 덱 구성 + export |

- 외부 라우터 라이브러리 없이 `useHashRoute` 훅으로 구현
- 상단 네비게이션 바로 전환

---

## 화면 구조

```
┌──────────────────────────────────────────────────────┐
│ [Master] [Deck]                        상단 네비게이션 │
├────────────┬─────────────────────┬───────────────────┤
│ 슬라이드    │                     │ 슬라이드 편집      │
│ 목록       │   구조 프리뷰        │ 패널              │
│ (200px)    │   (flex)            │ (300px)           │
│            │                     │                   │
│ [+ Add]    │                     │                   │
└────────────┴─────────────────────┴───────────────────┘
```

### 좌측: 슬라이드 목록 (SlideListPanel)
- 슬라이드 번호 + 레이아웃명 카드
- 클릭으로 선택 (활성 표시)
- 추가 버튼 (레이아웃 선택 후 생성)
- 삭제 버튼 (X)

### 중앙: 구조 프리뷰 (SlidePreview)
- 선택된 슬라이드를 실제 레이아웃 컴포넌트로 렌더링
- 마스터 토큰 적용, 입력된 텍스트가 슬롯에 표시
- useSlideScale로 반응형 스케일

### 우측: 슬라이드 편집 패널 (SlideEditorPanel)
- 레이아웃 선택 드롭다운 (변경 가능)
- 슬롯별 입력 필드 (layoutSlotSchema 기반 동적 생성)
- 마스터 프레임 속성은 읽기 전용 표시
- Save / Export 버튼

---

## 데이터 모델

### SlideEntry

```ts
type SlideEntry = {
  id: string          // uuid
  layoutId: string    // 'header-body-footer' | 'title-only' | ...
  slots: Record<string, string>  // 슬롯명 → 텍스트/프롬프트
}
```

### DeckConfig

```ts
type DeckConfig = {
  slides: SlideEntry[]
}
```

### 저장: `data/deck.json`

```json
{
  "slides": [
    {
      "id": "abc123",
      "layoutId": "title-only",
      "slots": {
        "title": "프로젝트 소개",
        "subtitle": "Design Token 기반 슬라이드 시스템"
      }
    }
  ]
}
```

---

## 슬롯 스키마 (레이아웃별)

### header-body-footer

| 슬롯 키 | 라벨 | 멀티라인 |
|---------|------|---------|
| headerTag | Header Tag | |
| headerTitle | Header Title | |
| headerSubtitle | Header Subtitle | |
| bodyPrompt | Body | O |
| footerLeft | Footer Left | |
| footerRight | Footer Right | |
| narration | Narration | O |

### title-only

| 슬롯 키 | 라벨 | 멀티라인 |
|---------|------|---------|
| title | Title | |
| subtitle | Subtitle | |
| narration | Narration | O |

### two-column

| 슬롯 키 | 라벨 | 멀티라인 |
|---------|------|---------|
| headerTag | Header Tag | |
| headerTitle | Header Title | |
| headerSubtitle | Header Subtitle | |
| leftPrompt | Left Column | O |
| rightPrompt | Right Column | O |
| footerLeft | Footer Left | |
| footerRight | Footer Right | |
| narration | Narration | O |

### blank-canvas

| 슬롯 키 | 라벨 | 멀티라인 |
|---------|------|---------|
| contentPrompt | Content | O |
| narration | Narration | O |

---

## 핵심 로직: buildSlotNodes

슬라이드의 `slots` (문자열 맵) → 레이아웃 컴포넌트가 필요한 ReactNode로 변환.

```
SlideEntry.slots + MasterConfig → renderMasterFrame() 호출용 FrameConfig 생성
                                → 레이아웃별 슬롯 ReactNode 생성
```

- 마스터 프레임 config를 deep clone
- 슬라이드의 텍스트 값으로 `.text` 필드만 교체
- 구조(align, border, variant)는 마스터 설정 유지
- `renderMasterFrame(overriddenFrame, tokens)` 호출
- body/content 프롬프트는 간단한 `<p>` 태그로 렌더링

### 레이아웃 변경 시

- 기존 slots Record 유지
- 새 레이아웃의 스키마에 없는 키는 무시 (삭제하지 않음)
- 다시 원래 레이아웃으로 돌아오면 값 복원

---

## Export

### Export 구조

```json
{
  "masterConfig": {
    "tokens": { ... },
    "frame": { ... },
    "layouts": { ... }
  },
  "css": "/* Full master stylesheet */",
  "slides": [
    {
      "id": "abc123",
      "layoutId": "title-only",
      "layoutClass": "layout-title-only",
      "slots": {
        "title": "프로젝트 소개",
        "subtitle": "Design Token 기반 슬라이드 시스템"
      }
    }
  ]
}
```

### Export 모드

| 모드 | 내용 |
|------|------|
| JSON | masterConfig + css + slides |
| CSS | exportMasterStylesheet(masterConfig) |
| Guide (MD) | 레이아웃별 HTML 구조, 클래스명, 슬롯 매핑 설명 |

### Markdown 가이드 포함 내용

- 사용 가능한 레이아웃 목록 + CSS 클래스명
- 레이아웃별 HTML 구조 예시
- 슬롯 → HTML 요소 매핑
- CSS 변수 목록
- 슬라이드별 콘텐츠와 레이아웃 정보

---

## API

| 메서드 | 경로 | 설명 |
|--------|------|------|
| GET | /api/deck | deck.json 읽기 |
| PUT | /api/deck | deck.json 쓰기 |
| GET | /api/config | master-config.json 읽기 (기존) |
| PUT | /api/config | master-config.json 쓰기 (기존) |

---

## 구현 순서

### Phase 1: 라우팅 + 앱 분리
1. `src/hooks/useHashRoute.ts`
2. `src/App.tsx` 리팩토링 (MasterScreen 분리 + 라우터 + 네비게이션)
3. `src/globals.css`에 `.deck-layout` 추가

### Phase 2: 데이터 + API
1. `src/features/slide-deck/model/types.ts`
2. `src/features/slide-deck/model/slot-schema.ts`
3. `vite.config.ts` — `/api/deck` 미들웨어 추가
4. `data/deck.json` 초기 파일
5. `src/features/slide-deck/model/useDeckConfig.ts` 훅

### Phase 3: 덱 화면 UI
1. `src/features/design-token/ui/editors/TextArea.tsx`
2. `src/features/slide-deck/ui/buildSlotNodes.tsx`
3. `src/features/slide-deck/ui/SlidePreview.tsx`
4. `src/features/slide-deck/ui/SlideListPanel.tsx`
5. `src/features/slide-deck/ui/SlideEditorPanel.tsx`
6. `src/features/slide-deck/ui/DeckScreen.tsx`

### Phase 4: Export
1. `src/features/slide-deck/model/export-deck.ts`
2. `src/features/slide-deck/ui/DeckExportPanel.tsx`

---

## 파일 목록

### 신규 생성

| 파일 | 설명 |
|------|------|
| `src/hooks/useHashRoute.ts` | 해시 기반 라우터 훅 |
| `src/features/slide-deck/model/types.ts` | SlideEntry, DeckConfig 타입 |
| `src/features/slide-deck/model/slot-schema.ts` | 레이아웃별 슬롯 필드 정의 |
| `src/features/slide-deck/model/useDeckConfig.ts` | 덱 CRUD 훅 |
| `src/features/slide-deck/model/export-deck.ts` | export 로직 (JSON, CSS, MD) |
| `src/features/slide-deck/ui/DeckScreen.tsx` | 덱 화면 메인 |
| `src/features/slide-deck/ui/SlideListPanel.tsx` | 좌측 슬라이드 목록 |
| `src/features/slide-deck/ui/SlideEditorPanel.tsx` | 우측 슬라이드 편집 |
| `src/features/slide-deck/ui/SlidePreview.tsx` | 중앙 구조 프리뷰 |
| `src/features/slide-deck/ui/buildSlotNodes.tsx` | 슬롯 → ReactNode 변환 |
| `src/features/slide-deck/ui/DeckExportPanel.tsx` | export UI |
| `src/features/design-token/ui/editors/TextArea.tsx` | 멀티라인 입력 |
| `data/deck.json` | 덱 저장 파일 |

### 수정

| 파일 | 변경 내용 |
|------|----------|
| `src/App.tsx` | MasterScreen 분리, 라우터, 네비게이션 |
| `src/globals.css` | `.deck-layout` 추가 |
| `vite.config.ts` | `/api/deck` 미들웨어 추가 |

---

## 제약 및 원칙

- 마스터 설정(토큰, 프레임, 레이아웃 구조)은 덱 화면에서 수정 불가. 읽기 전용
- 슬라이드에서 변경 가능한 것은 텍스트 콘텐츠뿐
- 구조 프리뷰는 입력된 텍스트를 슬롯에 배치하는 것. AI 생성 아님
- Export는 소비 프로젝트에서 활용할 수 있는 구조화된 데이터. 렌더링은 소비 프로젝트 책임

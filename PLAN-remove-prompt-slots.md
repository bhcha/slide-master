# Plan: Prompt 슬롯 제거 및 fill 스킬 대화형 전환

## 목표

Deck의 prompt 슬롯을 제거하고, 콘텐츠 제작을 fill 스킬의 대화형 방식으로 이관한다.
이미지, 테이블, 비디오 등 리치 콘텐츠를 fill/enhance에서 자연스럽게 처리할 수 있게 한다.

## 배경

현재: Deck prompt → scaffold `<!-- AI: ... -->` → fill이 기계적 교체
문제: 프롬프트가 프로젝트 파일에 고정되어 콘텐츠 수정 시 전체 파이프라인 재실행 필요
변경: Deck은 구조만, fill에서 대화형으로 콘텐츠를 직접 편집

---

## Phase 1: Studio — prompt 슬롯 제거

### 1-1. 레이아웃 정의에서 prompt 슬롯 제거

**파일**: `studio/src/features/layout-registry/model/layout-definitions.ts`

- HeaderBodyFooter: `bodyPrompt` 슬롯 제거 (line 61, 73)
  - `buildSlideSlots`에서 `bodyPrompt` 참조 제거 (line 26)
- TwoColumn: `leftPrompt`, `rightPrompt` 슬롯 제거 (line 192-193, 200-201)
  - `buildSlideSlots`에서 참조 제거 (line 150, 157)
- BlankCanvas: `contentPrompt` 슬롯 제거 (line 248, 252)
  - `buildSlideSlots`에서 참조 제거 (line 210)

### 1-2. 슬롯 타입에서 prompt 관련 제거

**파일**: `studio/src/features/layout-registry/model/types.ts`

- `SlotType`에서 `'prompt'` 제거 → `type SlotType = 'content'`
- `SlotFieldGroup`에서 `'prompt'` 제거 → `type SlotFieldGroup = 'content' | 'narration'`

### 1-3. 슬롯 필드 그룹 분류 정리

**파일**: `studio/src/features/layout-registry/model/slot-fields.ts`

- prompt 분기 로직 제거

### 1-4. UI에서 Prompt 섹션 제거

**파일**: `studio/src/features/slide-deck/ui/SlideEditorPanel.tsx`

- `promptFields` 필터 제거 (line 86)
- `<AccordionSection title="Prompt">` 블록 제거 (line 210-212)

### 1-5. export-deck에서 prompt 분리 로직 제거

**파일**: `studio/src/features/slide-deck/model/export-deck.ts`

- `ExportSlide.prompts` 필드 제거 (line 15)
- `splitSlots()`에서 prompt 분기 제거 (line 41-58)
- 마크다운 export에서 Prompts 테이블 생성 제거 (line 138, 141, 192-203)
- 프로젝트 JSON에서 prompts 필드 미포함

### 1-6. 프로젝트 파일 저장 시 prompt 제거

**파일**: `studio/src/lib/storage.ts`

- v1→v2 마이그레이션에서 `prompts` 병합 로직 제거 (line 104-112)
- 저장 시 slots에 prompt 키가 포함되지 않도록 필터링

---

## Phase 2: scaffold — placeholder 제거

### 2-1. create-from-export.js 수정

**파일**: `reveal-skill/skills/scaffold/create-from-export.js`

- `<!-- AI: ... -->` 생성 로직 제거 (line 64-71)
- prompt 기반 bodyHtml 생성 → 빈 콘텐츠 영역으로 대체
- slide 파싱에서 `prompts` 객체 제거 (line 221-224)

변경 전:
```html
<!-- AI: Body content prompt -->
<p>Slide 1 Body Content Here</p>
```

변경 후:
```html
<div class="body-content">
  <!-- fill 스킬로 콘텐츠를 채우세요 -->
</div>
```

---

## Phase 3: fill 스킬 재설계

### 3-1. SKILL.md 전면 재작성

**파일**: `reveal-skill/skills/fill/SKILL.md`

변경 전: placeholder 교체 가이드
변경 후: 대화형 콘텐츠 제작 가이드

포함할 내용:
- **사용법**: `/fill 슬라이드 2에 아키텍처 다이어그램 넣어줘`
- **콘텐츠 유형별 처리**:
  - 텍스트: 카드, 리스트, 인용 등 패턴
  - 이미지: 디렉토리 스캔 → 사용자 확인 → 배치 (r-stretch, figure+figcaption)
  - 테이블: 데이터 확인 → `<table>` 생성
  - 비디오/iframe: `<video>`, `<iframe>` 삽입
- **에셋 탐색 규칙**:
  - 프레젠테이션 디렉토리에서 이미지/미디어 파일 스캔
  - 파일이 없으면 사용자에게 경로 확인
- **수정 모드**: 기존 콘텐츠가 있으면 교체/추가 선택
- **CSS 클래스 레퍼런스**: 기존 목록 유지

---

## Phase 4: enhance 스킬 이미지/미디어 패턴 추가

### 4-1. SKILL.md에 미디어 섹션 추가

**파일**: `reveal-skill/skills/enhance/SKILL.md`

추가할 패턴:
- 이미지 순차 겹침: `r-stack` + `fragment`
- 이미지 전환: `auto-animate` + 크기/위치 변환
- 배경 이미지: `data-background-image` + 오버레이 텍스트
- before/after 비교: `r-stack` + `current-visible`
- 테이블 순차 표시: 행/열별 `fragment`
- 비디오 제어: 자동재생, 배경 비디오

### 4-2. advanced-features.md에 이미지 레퍼런스 추가

**파일**: `reveal-skill/skills/enhance/advanced-features.md`

- 이미지 배치 패턴 상세 (단일, 복수, 캡션)
- 미디어 반응형 처리 (r-stretch, object-fit)
- 비디오/iframe 삽입 패턴

---

## Phase 5: 테스트 수정

### 5-1. 단위 테스트

- `slot-fields.test.ts`: prompt 관련 테스트 제거
- `buildSlotNodes.test.tsx`: prompt placeholder 테스트 제거
- `storage.test.ts`: prompts 필드 관련 테스트 제거
- `export-deck` 관련 테스트: prompts 분리 검증 제거

### 5-2. E2E 테스트

- `05-deck-fill-random.spec.ts`: prompt 슬롯 입력 제거 (Body, Left/Right Column, Content)
- `06-reload-and-open.spec.ts`: prompt 슬롯 복원 검증 수정

---

## Phase 6: 문서 정리

- `studio/CLAUDE.md`: 레이아웃별 슬롯 테이블에서 Prompt 열 제거
- `slide-master/CLAUDE.md`: 핵심 타입에서 prompt 관련 설명 정리
- `reveal-skill/README.md`: fill 스킬 설명 업데이트

---

## 실행 순서

1. Phase 1 (Studio) → Phase 5-1 (단위 테스트) → Studio 빌드 확인
2. Phase 2 (scaffold)
3. Phase 3 (fill SKILL.md)
4. Phase 4 (enhance SKILL.md)
5. Phase 5-2 (E2E 테스트)
6. Phase 6 (문서)

## 영향받는 타입 변경

```
Before:
  SlotType = 'content' | 'prompt'
  SlotFieldGroup = 'content' | 'narration' | 'prompt'
  ExportSlide = { content, narration?, prompts }

After:
  SlotType = 'content'    (또는 타입 자체 제거)
  SlotFieldGroup = 'content' | 'narration'
  ExportSlide = { content, narration? }
```

## 프로젝트 파일 변경

```json
// Before
{
  "slides": [{
    "id": "...",
    "layoutId": "header-body-footer",
    "slots": {
      "headerTag": "Chapter 1",
      "headerTitle": "Introduction",
      "bodyPrompt": "핵심 내용 3가지를 카드로 보여줘"
    }
  }]
}

// After
{
  "slides": [{
    "id": "...",
    "layoutId": "header-body-footer",
    "slots": {
      "headerTag": "Chapter 1",
      "headerTitle": "Introduction"
    }
  }]
}
```

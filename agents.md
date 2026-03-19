# Slide Master Project Guideline

## 목적

이 프로젝트는 `reveal.js`, `Remotion` 등 다양한 소비처에서 공통으로 사용할 수 있는 **Shared Design System(슬라이드 마스터 + 디자인 토큰)**을 만드는 것이 목표다.

최종 소비처는 특정 렌더링 엔진이 아니라, 이 마스터와 토큰을 가져다 쓰는 모든 환경이다.

핵심 요구사항은 다음과 같다.

1. 슬라이드 마스터를 만들 수 있다.
2. 슬라이드 마스터를 만들면서 정의한 폰트, spacing 등을 토큰으로 확인할 수 있다.
3. 토큰을 export 해서 재사용 가능하게 만든다. (CSS 변수 + 레이아웃 구조 + 타이포그래피 규칙 전체 stylesheet)
4. 4개 레이아웃을 제공한다. (HeaderBodyFooter, TitleOnly, TwoColumn, BlankCanvas)
5. 슬라이드는 레이아웃을 깨지 못해야 한다.
6. 레이아웃은 분리된 구조로 설계하고, 이후 추가 가능해야 한다.
7. 슬라이드 덱을 구성하고 export 할 수 있다.

---

## 기술 스택

- **빌드**: Vite 8.0 + @vitejs/plugin-react 6.0
- **프레임워크**: React 19.2.4
- **언어**: TypeScript 5.8
- **검증**: Zod 3.24
- **영상**: Remotion 4.0 (@remotion/player)
- **테스트**: Vitest 4.1
- **린트**: ESLint 9 (eslint-plugin-typescript-sort-keys)
- **포매터**: Prettier 3.5 (@trivago/prettier-plugin-sort-imports)
- **Git hooks**: Husky 9 (pre-commit: lint + typecheck)

---

## 화면 구성

### 라우팅

| 경로 | 화면 | 설명 |
|------|------|------|
| `#/master` (기본) | 마스터 에디터 | 토큰/프레임/레이아웃 설정 |
| `#/deck` | 슬라이드 제작 | 덱 구성 + export |

해시 기반 라우팅 (`useHashRoute` 훅), 상단 네비게이션 바로 전환.
상단 nav 우측에 Export 버튼 (Master/Deck 공통). 탭 전환 시 미저장 변경사항이 있으면 확인 다이얼로그 표시.

### 마스터 에디터 (`#/master`)

| 영역 | 내용 |
|------|------|
| 좌측 (flex) | 슬라이드 프리뷰 (레이아웃별 쇼케이스) |
| 우측 (280px) | Webflow 스타일 다크 에디터 패널 |

에디터 패널:
- 레이아웃 선택 (아이콘 카드)
- Frame / Tokens 탭
- 항상 resolved 값 편집, 변경은 레이아웃 오버라이드로 저장
- 오버라이드된 값에 주황색 도트 + Reset 버튼
- Save ▼ 드롭다운: "Save" / "Apply to All"
- Export: 상단 nav 우측 버튼 → 모달 (All Layouts / Current / Variables + Copy + Download)

### 슬라이드 제작 (`#/deck`)

| 영역 | 내용 |
|------|------|
| 좌측 (200px) | 슬라이드 목록 (추가/삭제/선택) |
| 중앙 (flex) | 구조 프리뷰 (선택된 슬라이드, 빈 슬롯은 placeholder 표시) |
| 우측 (300px) | 슬라이드 편집 패널 |

슬라이드 편집 패널:
- 헤더: "Slide" 라벨 + Save 아이콘 (Export는 상단 nav)
- 레이아웃 선택 ("Select layout..." 기본, 빈 상태로 생성)
- Content 섹션 (AccordionSection): 확정 텍스트 (headerTag, title, footer 등)
- Prompt 섹션 (AccordionSection): AI 생성용 프롬프트 (bodyPrompt, leftPrompt 등)
- 미저장 변경 시 탭 전환/브라우저 닫기 경고

---

## 프로젝트 정의

### 1. Slide Master System

- 고정 레이아웃의 **header/footer 프레임**을 정의하고 통제한다.
- body 영역은 **컨테이너(safe area, 간격, 제약)**만 제공한다.
- 디자인 토큰이 body 콘텐츠에도 자동으로 적용된다.
- 슬라이드가 임의 좌표 배치를 하지 못하게 제한한다.

### 2. Design Token System

- 마스터에서 실제 사용하는 토큰을 관리한다.
- 토큰을 TS 객체, CSS stylesheet로 export 한다.
- 토큰 캐스케이드: 글로벌 → 레이아웃 기본 → 사용자 오버라이드
- 모든 토큰 (colors, typography, spacing, radius) 오버라이드 가능

### 3. Slide Deck Authoring

- 슬라이드 추가/삭제, 레이아웃 선택
- 슬롯별 구조화된 입력 (content vs prompt 구분)
- 구조 프리뷰 (마스터 토큰 적용, 입력 텍스트 슬롯 배치)
- Export: JSON (content + prompts 분리) + CSS + Markdown 가이드

---

## 현재 완료된 범위

### 레이아웃

| 레이아웃 | 구조 | features |
|---------|------|----------|
| HeaderBodyFooter | header + body(1fr) + footer | header, footer, narrationBar |
| TitleOnly | 중앙 정렬 tag/title/subtitle | narrationBar |
| TwoColumn | header + 2열 body + footer | header, footer, narrationBar |
| BlankCanvas | 전체 콘텐츠 영역 (pageX/pageY padding 적용) | narrationBar |

- SlideShell 공통 컴포넌트 (배경, border, radius, narrationBar)
- LayoutDefinition에 features, label, defaultTokenOverrides
- getAllLayouts() API

### 마스터 에디터

- Webflow 스타일 다크 테마 (#1e1e1e, 280px)
- 레이아웃 아이콘 카드 선택
- Frame / Tokens 탭 분리
- AccordionSection, SegmentButton, 컴팩트 인풋
- 토큰 오버라이드: 편집 → 자동 오버라이드, 도트 표시, Reset
- Save ▼: "Save" / "Apply to All" (글로벌 승격 + 오버라이드 클리어)
- Export: All Layouts (레이아웃별 구조 CSS + 변수 오버라이드) / Current / Variables

### 슬라이드 덱 제작

- 슬라이드 추가 (빈 상태) / 삭제 / 선택
- 레이아웃 선택 ("Select layout..." 기본)
- 슬롯별 Content/Prompt 분리 입력 (AccordionSection)
- 구조 프리뷰 (buildSlotNodes: 마스터 프레임 + 슬라이드 텍스트)
- Save/Export 아이콘 (에디터 패널 헤더)
- Export 모달: JSON / CSS / Guide(MD) + Copy + Download

### 프레임 시스템

- HeaderFrame: tag/title/subtitle + align + borderBottom
- FooterFrame: left/right + align + borderTop
- NarrationBar: absolute 위치 (top: 85%), toast 스타일
- FrameItem variant (badge/text) 지원

### 토큰

- colors (11종) / typography (6종) / spacing (9종) / radius (3종)
- Export CSS: Font Import + 변수 + 레이아웃 구조 + 타이포그래피 + 유틸리티
- Export 레이아웃별: 구조 CSS (.layout-*) + 변수 오버라이드

### 데이터 저장

| 파일 | 내용 | API |
|------|------|-----|
| data/master-config.json | 글로벌 tokens + frame + 레이아웃별 overrides | GET/PUT /api/config |
| data/deck.json | 슬라이드 목록 (id, layoutId, slots) | GET/PUT /api/deck |

- Vite dev server plugin으로 미들웨어 제공
- 앱 시작 시 JSON 로드 → 로딩 화면 → 설정 적용

### 기타

- deepMerge/DeepPartial 공유 유틸리티
- MasterConfig/LayoutConfig 타입 (글로벌 + 레이아웃별 오버라이드)
- Zod 스키마 런타임 검증
- barrel export (피처별 index.ts)
- 반응형: 900px 이하에서 에디터 하단 이동
- 프리뷰 스케일: 래퍼 크기 동기화 (overflow 없음)

### 제외

- 자유 레이아웃 편집
- drag & drop 에디터
- 복잡한 애니메이션 빌더
- 템플릿 마켓플레이스
- AI 콘텐츠 생성 (프롬프트만 관리, 생성은 소비 프로젝트 책임)

---

## 디렉토리 구조

```text
index.html                      # Vite 진입 HTML
vite.config.ts                  # Vite 설정 + /api/config, /api/deck 미들웨어
data/
  master-config.json            # 마스터 설정 (tokens + frame + layouts)
  deck.json                     # 슬라이드 덱 (slides[])
src/
  main.tsx                      # React 진입점
  App.tsx                       # 라우터 + 네비게이션 (Master/Deck 전환)
  globals.css                   # 글로벌 CSS + .editor-layout + .deck-layout + 반응형
  hooks/
    useHashRoute.ts             # 해시 기반 라우터 훅
  screens/
    MasterScreen.tsx            # 마스터 에디터 화면
  features/
    design-token/
      index.ts                  # barrel export
      model/
        colors.ts
        spacing.ts
        typography.ts
        radius.ts
        index.ts                # SlideTokens, TextStyleToken 타입 및 baseSlideTokens
        schema.ts               # Zod 스키마
        deep-merge.ts           # deepMerge, DeepPartial 공유 유틸리티
        export-tokens.ts        # exportSlideStylesheet, exportMasterStylesheet
      ui/
        editor-theme.ts         # 에디터 다크 테마
        MasterEditorPanel.tsx   # 마스터 에디터: 레이아웃 선택 + 토큰 편집 + 오버라이드
        AccordionSection.tsx    # 아코디언 섹션
        TokenPanel.tsx
        TokenPreview.tsx
        TokenCard.tsx
        CssExportBlock.tsx      # All Layouts/Current/Variables + 클립보드 복사
        editors/
          ColorInput.tsx
          NumberInput.tsx
          TextInput.tsx
          TextArea.tsx           # 멀티라인 입력
          SelectInput.tsx
          SegmentButton.tsx
          ToggleRow.tsx

    slide-master/
      index.ts                  # barrel export
      model/
        constants.ts            # SLIDE_WIDTH, SLIDE_HEIGHT, defaultFrameConfig
        create-slide-master.ts
        create-slide-theme.ts
        create-text-slide.ts
        types.ts                # FrameConfig, MasterConfig, LayoutConfig, NarrationBar
      ui/
        SlideMasterProvider.tsx
        SlideRenderer.tsx
        TextSlideBody.tsx
        ShowcaseSlideBody.tsx   # 2열 컴팩트 프리뷰
        render-master-frame.tsx
        useSlideScale.ts

    layout-registry/
      index.ts                  # barrel export
      model/
        registry.ts             # registerLayout/getLayout/getAllLayouts
        types.ts                # LayoutId, LayoutDefinition, LayoutFeatures, 슬롯 타입들
        constants.ts
      ui/
        SlideShell.tsx          # 공통 셸 (배경, border, narrationBar)
        HeaderBodyFooter/
          HeaderBodyFooterLayout.tsx
        TitleOnly/
          TitleOnlyLayout.tsx
        TwoColumn/
          TwoColumnLayout.tsx
        BlankCanvas/
          BlankCanvasLayout.tsx

    slide-deck/
      model/
        types.ts                # SlideEntry, DeckConfig
        slot-schema.ts          # 레이아웃별 슬롯 필드 (content/prompt 타입 구분)
        useDeckConfig.ts        # 덱 CRUD 훅 + masterConfig 로드
        export-deck.ts          # JSON (content+prompts 분리), CSS, Markdown 가이드
      ui/
        DeckScreen.tsx          # 3패널 조립 (목록/프리뷰/편집)
        SlideListPanel.tsx      # 슬라이드 목록 (추가/삭제/선택)
        SlideEditorPanel.tsx    # 슬라이드 편집 (레이아웃+Content+Prompt)
        SlidePreview.tsx        # 구조 프리뷰 (레이아웃 컴포넌트 렌더링)
        buildSlotNodes.tsx      # 슬롯 문자열 → ReactNode 변환
        DeckExportPanel.tsx     # Export 모달 (JSON/CSS/Guide)
```

---

## 핵심 타입

```ts
// 토큰
export type SlideTokens = {
  colors: { background, border, onOverlay, onPrimary, overlay, primary, secondary, surface, text, textMuted, textSecondary }
  radius: { lg, md, xl }
  spacing: { footerHeight, headerHeight, itemGap, pageX, pageY, sectionGap, stackLg, stackMd, stackSm }
  typography: { body, caption, code, heading, small, subheading } // 각 TextStyleToken
}

// 프레임
export type FrameConfig = {
  footer?: FooterFrame     // align, borderTop, left, right
  header?: HeaderFrame     // align, borderBottom, tag, title, subtitle
  narrationBar?: NarrationBar  // text
}

// 마스터 설정
export type MasterConfig = {
  frame: FrameConfig
  layouts: Record<string, LayoutConfig>  // 레이아웃별 오버라이드
  tokens: SlideTokens
}

// 레이아웃 정의
export type LayoutDefinition<TSlots> = {
  Component: ComponentType<LayoutRenderProps<TSlots>>
  defaultFrameOverrides?: DeepPartial<FrameConfig>
  defaultTokenOverrides?: DeepPartial<SlideTokens>
  features: LayoutFeatures  // header?, footer?, narrationBar?
  id: string
  label: string
}

// 슬라이드 덱
export type SlideEntry = { id: string; layoutId: string; slots: Record<string, string> }
export type DeckConfig = { slides: SlideEntry[] }

// 슬롯 스키마
export type SlotFieldDef = { key: string; label: string; multiline?: boolean; type: 'content' | 'prompt' }
```

---

## 토큰 캐스케이드

```
글로벌 토큰 (MasterConfig.tokens)
  → deepMerge(레이아웃 기본 오버라이드)      // LayoutDefinition.defaultTokenOverrides
    → deepMerge(사용자 레이아웃 오버라이드)   // MasterConfig.layouts[id].tokenOverrides
      → 최종 resolved 토큰
```

- 편집: 항상 resolved 값을 수정. 글로벌과 같으면 오버라이드 자동 제거
- Save: 현재 상태 저장 (오버라이드 유지)
- Apply to All: resolved 값을 글로벌로 승격, 오버라이드 클리어

---

## Export

### 마스터 CSS Export (`exportMasterStylesheet`)

1. Font Import (@import Google Fonts)
2. Layout Wrapper (`[class^="layout-"]` width/height 100%)
3. CSS Variables (:root)
4. Layout Structure (.slide, .slide-header, .slide-body, .slide-footer, .slide-narration-*)
5. Components (.badge justify-self:center, .card, .overlay-bar)
6. Utilities (.slide-grid-2, .slide-grid-3, box-sizing)
7. Typography Rules (h1~code)
8. Layout Variants (.layout-title-only, .layout-two-column, .layout-blank-canvas)
9. Layout Token Overrides (.layout-* 별 CSS 변수 오버라이드)

주요 CSS 규칙:
- `.slide { width: 100%; height: 100%; grid-template-rows: auto 1fr auto; position: relative }`
- `.badge { justify-self: center }` — grid 컨테이너에서 stretch 방지
- `.layout-blank-canvas .slide-body { height: 100%; padding: pageX }`
- `.layout-blank-canvas .slide { padding: 0 }` — 콘텐츠 전체 영역

### 덱 Export

| 모드 | 내용 |
|------|------|
| JSON | `{ masterConfig, css, slides: [{ content, prompts, layoutId, layoutClass }] }` |
| CSS | exportMasterStylesheet(masterConfig) |
| Guide (MD) | 레이아웃별 HTML 구조 + 슬라이드별 content/prompts 테이블 + 소비자 규칙 |

소비자 규칙 (Guide MD에 포함):
- 슬라이드 데이터에 없는 슬롯은 렌더링하지 말 것
- content/prompts에 없는 내용을 임의로 추가하지 말 것
- content는 그대로 렌더링, prompts는 AI 생성 지시문

---

## 아키텍처 원칙

1. **슬라이드는 레이아웃을 모른다** — 슬롯에만 콘텐츠를 넣는다
2. **레이아웃은 독립 모듈이다** — SlideShell 공통 + 각자 구조
3. **토큰은 마스터에서 나온다** — 실제 사용 값 기준
4. **토큰은 재사용 가능하다** — TS 객체, CSS stylesheet, 프리뷰
5. **Compound Component Pattern** — 조립 허용, 구조 파괴 금지
6. **Content와 Prompt 분리** — 확정 텍스트 vs AI 생성용 프롬프트

---

## 최종 기준

- 슬라이드 마스터가 존재한다.
- 마스터는 header/footer 프레임을 통제하고, body는 컨테이너만 제공한다.
- 4개 레이아웃이 제공되며 추가 가능하다.
- 토큰 캐스케이드로 글로벌/레이아웃별 값을 관리한다.
- 토큰을 전체 stylesheet로 export 할 수 있다. (레이아웃별 포함)
- 슬라이드 덱을 구성하고, content/prompts를 구분하여 export 할 수 있다.
- 슬라이드는 고정 레이아웃을 깨지 못한다.
- 마스터와 토큰은 reveal.js, Remotion 등 다양한 소비처에서 공통으로 사용할 수 있다.
- 설정은 JSON 파일로 저장/로드된다. (master-config.json + deck.json)

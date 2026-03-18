# Slide Master Project Guideline

## 목적

이 프로젝트는 `reveal.js`, `Remotion` 등 다양한 소비처에서 공통으로 사용할 수 있는 **Shared Design System(슬라이드 마스터 + 디자인 토큰)**을 만드는 것이 목표다.

최종 소비처는 특정 렌더링 엔진이 아니라, 이 마스터와 토큰을 가져다 쓰는 모든 환경이다.

핵심 요구사항은 다음과 같다.

1. 슬라이드 마스터를 만들 수 있다.
2. 슬라이드 마스터를 만들면서 정의한 폰트, spacing 등을 토큰으로 확인할 수 있다.
3. 토큰을 export 해서 재사용 가능하게 만든다. (CSS 변수 + 레이아웃 구조 + 타이포그래피 규칙 전체 stylesheet)
4. `Header / Body / Footer` 고정 레이아웃을 제공한다.
5. 슬라이드는 레이아웃을 깨지 못해야 한다.
6. 레이아웃은 분리된 구조로 설계하고, 이후 추가 가능해야 한다.

---

## 기술 스택

- **빌드**: Vite 8.0 + @vitejs/plugin-react 6.0
- **프레임워크**: React 19.2.4 (Next.js에서 마이그레이션 완료)
- **언어**: TypeScript 5.8
- **검증**: Zod 3.24
- **영상**: Remotion 4.0 (@remotion/player)
- **테스트**: Vitest 4.1
- **린트**: ESLint 9 (eslint-plugin-typescript-sort-keys)
- **포매터**: Prettier 3.5 (@trivago/prettier-plugin-sort-imports)
- **Git hooks**: Husky 9 (pre-commit: lint + typecheck)

---

## 프로젝트 정의

이 프로젝트는 아래 둘을 동시에 제공해야 한다.

### 1. Slide Master System

- 고정 레이아웃의 **header/footer 프레임**을 정의하고 통제한다.
- body 영역은 **컨테이너(safe area, 간격, 제약)**만 제공한다. body 콘텐츠는 마스터가 소유하지 않으며, 나중에 콘텐츠 제작 단계에서 별도로 채운다.
- 단, 디자인 토큰이 body 콘텐츠에도 자동으로 적용되어야 한다. 콘텐츠를 추가할 때 별도 스타일링 없이 마스터의 typography, colors, spacing이 적용되는 구조여야 한다.
- 슬라이드가 임의 좌표 배치를 하지 못하게 제한한다.

### 2. Design Token System

- 마스터에서 실제 사용하는 토큰을 관리한다.
- 토큰을 TS 객체로 export 한다.
- 토큰을 CSS 전체 stylesheet로 export 한다. (변수 + 레이아웃 + 타이포그래피 규칙)
- 홈 화면에서 토큰 프리뷰 패널과 쇼케이스 슬라이드로 확인할 수 있다.

즉, `토큰 프로젝트`가 아니라 `토큰을 내장한 슬라이드 마스터 프로젝트`로 본다. 이 마스터와 토큰은 reveal.js, Remotion 등 어디서든 가져다 쓸 수 있는 Shared Design System이다.

---

## 현재 완료된 범위

- `HeaderBodyFooterLayout` 1종 (header/footer 구분선 토글, narration bar 지원)
- `SlideMasterProvider`
- `createSlideTheme` (deep merge 기반)
- `createSlideMaster` (FrameConfig 포함)
- 디자인 토큰: colors(11종) / typography(6종) / spacing(9종) / radius(3종)
- **Webflow 스타일 인터랙티브 에디터**
  - 다크 테마 패널 (#1e1e1e, 280px)
  - Frame / Tokens 탭 분리
  - 아코디언 섹션, 세그먼트 버튼, 컴팩트 인풋 (26px)
  - Save/Export 아이콘 버튼
- 확장된 프레임 시스템
  - HeaderFrame: tag/title/subtitle + align + borderBottom
  - FooterFrame: left/right + align + borderTop
  - NarrationBar: absolute 위치 (top: 85%), toast 스타일
- FrameItem variant (badge/text) 지원
- 토큰 export
  - @import Google Fonts (토큰 폰트 기반 자동 생성)
  - CSS 변수 + 반응형 레이아웃 (auto 1fr auto + min-height)
  - 타이포그래피 규칙 + badge/card/overlay/grid 유틸리티 CSS
  - .slide { width: 100%; height: 100% } — 소비자 컨테이너에 맞춤
- 쇼케이스 슬라이드 (2열 컴팩트 레이아웃: 타이포그래피 + 컬러칩/뱃지/카드/radius)
- **JSON 설정 저장/로드**
  - data/slide-tokens.json, data/frame-config.json
  - Vite dev server plugin으로 /api/config (GET/PUT) 미들웨어
  - 앱 시작 시 JSON 로드 → 로딩 화면 → 설정 적용
- Zod 스키마 런타임 검증
- layout-registry 확장 구조 (registerLayout/getLayout)
- barrel export (피처별 index.ts)
- 반응형: 900px 이하에서 에디터가 하단으로 이동
- 프리뷰 스케일: 래퍼 크기 동기화 (overflow 없음)

### 제외

- 자유 레이아웃 편집
- drag & drop 에디터
- 다중 레이아웃 동시 지원
- 복잡한 애니메이션 빌더
- 템플릿 마켓플레이스

---

## 아키텍처 원칙

### 원칙 1. 슬라이드는 레이아웃을 모른다

슬라이드는 좌표를 직접 가지지 않는다.
슬라이드는 반드시 레이아웃이 제공하는 슬롯에만 콘텐츠를 넣는다.

### 원칙 2. 레이아웃은 독립 모듈이다

현재는 하나의 레이아웃만 제공하지만, 구조는 처음부터 분리한다.

예상 추가 레이아웃:

- `HeroLayout`
- `TwoColumnLayout`
- `TitleCodeLayout`
- `CompareLayout`

### 원칙 3. 토큰은 마스터에서 나온다

토큰은 추상적인 디자인 변수 모음이 아니라, 실제 마스터를 만들면서 정의된 값을 기준으로 관리한다.

### 원칙 4. 토큰은 재사용 가능해야 한다

다음 형태를 모두 지원한다.

- TypeScript export (TS 객체)
- CSS stylesheet export (변수 + 레이아웃 + 타이포그래피 규칙)
- 홈 화면 프리뷰 (쇼케이스 슬라이드 + 토큰 패널)

### 원칙 5. Compound Component Pattern을 적용한다

`MasterLayout.Header`, `MasterLayout.Body`, `MasterLayout.Footer`처럼 조립은 허용하되, 구조 파괴는 허용하지 않는다.

---

## 디렉토리 구조

```text
index.html                      # Vite 진입 HTML
vite.config.ts                  # Vite 설정 + /api/config 미들웨어 플러그인
data/
  slide-tokens.json             # 토큰 설정 (JSON, 수동 저장)
  frame-config.json             # 프레임 설정 (JSON, 수동 저장)
src/
  main.tsx                      # React 진입점
  App.tsx                       # 메인 앱 (프리뷰 + 에디터)
  globals.css                   # 글로벌 CSS + 반응형 미디어쿼리
  features/
    design-token/
      index.ts                  # barrel export
      model/
        colors.ts
        spacing.ts
        typography.ts
        radius.ts
        index.ts                # SlideTokens, TextStyleToken 타입 및 baseSlideTokens
        schema.ts               # Zod 스키마 (런타임 검증)
        export-tokens.ts        # CSS stylesheet export (Font Import + 변수 + 레이아웃 + 타이포그래피 + 유틸리티)
      ui/
        editor-theme.ts         # 에디터 다크 테마 (#1e1e1e 기반)
        MasterEditorPanel.tsx   # 메인 에디터: Frame/Tokens 탭 + Save/Export
        AccordionSection.tsx    # 아코디언 섹션 (border-bottom 구분)
        TokenPanel.tsx          # 토큰 패널 (읽기 전용)
        TokenPreview.tsx        # 토큰 프리뷰
        TokenCard.tsx           # 접힘/펼침 카드 (TokenPreview에서 사용)
        CssExportBlock.tsx      # Full/Variables 모드 + 클립보드 복사
        editors/
          ColorInput.tsx        # 16x16 칩 + hex 값
          NumberInput.tsx       # 가로 배치, 26px 높이
          TextInput.tsx         # 가로 배치, 26px 높이
          SelectInput.tsx       # 드롭다운
          SegmentButton.tsx     # 세그먼트 버튼 (Center|Left 등)
          ToggleRow.tsx         # 14px 토글 + 들여쓰기 하위 콘텐츠

    slide-master/
      index.ts                  # barrel export
      model/
        constants.ts            # SLIDE_WIDTH, SLIDE_HEIGHT, defaultFrameConfig
        create-slide-master.ts
        create-slide-theme.ts   # deepMerge 기반, DeepPartial 타입
        create-text-slide.ts    # Zod 런타임 검증 포함
        types.ts                # FrameConfig, HeaderFrame, FooterFrame, NarrationBar
      ui/
        SlideMasterProvider.tsx
        SlideRenderer.tsx
        TextSlideBody.tsx
        ShowcaseSlideBody.tsx   # 2열 컴팩트 레이아웃 (타이포+컬러/컴포넌트)
        render-master-frame.tsx # 프레임 → ReactNode 렌더링 (narrationBar 포함)
        useSlideScale.ts        # ResizeObserver 기반 스케일 계산

    layout-registry/
      index.ts                  # barrel export
      model/
        registry.ts             # Map 기반 registerLayout/getLayout API
        types.ts                # LayoutId, HeaderBodyFooterSlots 정의
        constants.ts            # DEFAULT_LAYOUT_ID
      ui/
        HeaderBodyFooter/
          HeaderBodyFooterLayout.tsx  # auto 1fr auto 그리드 + narrationBar absolute
```

---

## 핵심 타입

```ts
export type TextStyleToken = {
  fontFamily: string
  fontSize: number
  fontWeight: number
  letterSpacing: string
  lineHeight: number
}

export type SlideTokens = {
  colors: {
    background: string
    border: string
    onOverlay: string
    onPrimary: string
    overlay: string
    primary: string
    secondary: string
    surface: string
    text: string
    textMuted: string
    textSecondary: string
  }
  radius: { lg: number; md: number; xl: number }
  spacing: {
    footerHeight: number
    headerHeight: number
    itemGap: number
    pageX: number
    pageY: number
    sectionGap: number
    stackLg: number
    stackMd: number
    stackSm: number
  }
  typography: {
    body: TextStyleToken
    caption: TextStyleToken
    code: TextStyleToken
    heading: TextStyleToken
    small: TextStyleToken
    subheading: TextStyleToken
  }
}
```

```ts
export type FrameItem = {
  color?: string
  text: string
  variant?: 'badge' | 'text'
}

export type HeaderFrame = {
  align?: 'center' | 'left'
  borderBottom?: boolean
  subtitle?: FrameItem
  tag?: FrameItem
  title?: FrameItem
}

export type FooterFrame = {
  align?: 'center' | 'left'
  borderTop?: boolean
  left?: FrameItem
  right?: FrameItem
}

export type NarrationBar = {
  text: string
}

export type FrameConfig = {
  footer?: FooterFrame
  header?: HeaderFrame
  narrationBar?: NarrationBar
}

export type SlideMaster = {
  frame: FrameConfig
  layoutId: LayoutId
  tokens: SlideTokens
}
```

```ts
export type HeaderBodyFooterSlots = {
  body: ReactNode
  footer?: ReactNode
  header?: ReactNode
}
```

슬라이드는 이 슬롯 구조를 벗어날 수 없어야 한다.

---

## 레이아웃 규칙

### 현재 레이아웃

`HeaderBodyFooterLayout`
- grid-template-rows: auto 1fr auto
- header: min-height 토큰 기반, footer: min-height 토큰 기반
- body: 1fr (나머지 공간 채움)
- narrationBar: position absolute, top 85%

### 마스터가 통제하는 영역

| 영역 | 마스터 통제 | 설명 |
|:-----|:----------:|:-----|
| Header 프레임 | O | 위치, 최소 높이, 스타일 고정 |
| Footer 프레임 | O | 위치, 최소 높이, 스타일 고정 |
| Body 컨테이너 | O | safe area, 간격, 제약만 제공 |
| Body 콘텐츠 | X | 콘텐츠 제작 단계에서 별도로 채움 |
| Narration Bar | O | absolute 위치, toast 스타일 |

### 토큰 자동 적용

body에 나중에 콘텐츠(제목, 본문, 코드블록 등)를 넣으면, 별도 스타일링 없이 마스터의 디자인 토큰(typography, colors, spacing)이 자동으로 적용되어야 한다.

### 제약

- 헤더 영역 최소 높이 토큰 기반
- 바디 영역은 나머지 공간 채움 (1fr)
- 풋터 영역 최소 높이 토큰 기반
- safe area 적용
- 슬롯 외 렌더링 금지
- absolute positioning 기반 자유 배치 금지 (narrationBar 제외)

### 목표

사용자는 레이아웃을 선택할 수는 있지만, 레이아웃 내부 구조를 임의로 깨서는 안 된다.

---

## 토큰 설계 원칙

### typography (6종, 역할 기반)

| 토큰 | 역할 |
|:-----|:-----|
| heading | 제목 |
| subheading | 부제목 |
| body | 본문 |
| small | 보조 텍스트 |
| caption | 캡션, 프레임 텍스트 |
| code | 코드 (monospace) |

### spacing

- 페이지 좌우 여백 (pageX)
- 페이지 상하 여백 (pageY)
- 헤더 최소 높이 (headerHeight)
- 풋터 최소 높이 (footerHeight)
- 섹션 간격 (sectionGap)
- 아이템 간격 (itemGap)
- 스택 간격 (stackSm, stackMd, stackLg)

### colors (11종, 디자인 시스템 표준 명칭)

| 카테고리 | 토큰 | 용도 |
|:---------|:-----|:-----|
| Brand | primary, onPrimary | 메인 브랜드 색상 + 위 텍스트 |
| Brand | secondary | 보조 브랜드 색상 |
| Surface | background | 페이지 배경 |
| Surface | surface | 카드/패널 배경 |
| Surface | border | 테두리 |
| Text | text | 기본 텍스트 |
| Text | textSecondary | 보조 텍스트 |
| Text | textMuted | 비활성/캡션 텍스트 |
| Overlay | overlay, onOverlay | 나레이션 바, 코드블록 배경 + 위 텍스트 |

### radius

- md, lg, xl

초기에는 shadow, motion, border 토큰은 최소화한다.

---

## 토큰 export 원칙

### TypeScript export

```ts
export { baseSlideTokens, colors, radius, spacing, typography } from './model'
export type { SlideTokens, TextStyleToken } from './model'
```

### CSS stylesheet export

`exportSlideStylesheet(options?)` 가 다음을 포함한 전체 CSS를 동적으로 생성한다:

1. **Font Import** — `@import url(Google Fonts)` 토큰 폰트 기반 자동 생성
2. **CSS Variables** — 전체 토큰 + badge/narration 파생 변수
3. **Layout Structure** — `.slide` (100% 채움, auto 1fr auto), `.slide-header`, `.slide-body`, `.slide-footer`, `.slide-narration-wrap`, `.slide-narration-bar`
4. **Components** — `.badge`, `.badge--secondary`, `.card` (내부 h2/p 포함), `.overlay-bar`
5. **Utilities** — `.slide-grid-2`, `.slide-grid-3`, box-sizing 리셋
6. **Typography Rules** — h1~code 셀렉터별 토큰 매핑

소비처(reveal.js, Remotion 등)에서 이 CSS 하나를 import하면 동일한 룩앤필을 재현할 수 있다.

```html
<!-- 소비처 사용 예시 -->
<style>/* exportSlideStylesheet() 출력 */</style>
<div class="slide">
  <header class="slide-header">
    <span class="badge">INTRO</span>
    <p>Caption</p>
  </header>
  <main class="slide-body">
    <h1>제목</h1>
    <p>본문</p>
  </main>
  <footer class="slide-footer">
    <p>Left</p>
    <p>Right</p>
  </footer>
  <div class="slide-narration-wrap">
    <div class="slide-narration-bar">나레이션 텍스트</div>
  </div>
</div>
```

---

## 설정 저장/로드

- `data/slide-tokens.json` — 토큰 기본값 (JSON)
- `data/frame-config.json` — 프레임 설정 (JSON)
- Vite dev server plugin이 `/api/config` (GET/PUT) 미들웨어 제공
- 앱 시작 시 JSON 로드, Save 버튼으로 수동 저장
- JSON 파일이 없으면 하드코딩된 기본값 (baseSlideTokens, defaultFrameConfig)으로 폴백

---

## 에디터 UI

Webflow 스타일 다크 테마 에디터:
- 배경: #1e1e1e, 패널 폭: 280px
- 상단: "Editor" 라벨 + Save(아이콘)/Export(아이콘) 버튼
- Frame/Tokens 탭 전환
- AccordionSection으로 섹션 접힘/펼침 (border-bottom 구분)
- SegmentButton (Center|Left 등 2~4개 선택지)
- 컴팩트 인풋: 높이 26px, 가로 배치
- 토글: 14px, ON시 하위 콘텐츠 들여쓰기 표시
- 반응형: 900px 이하에서 에디터 하단 이동

---

## 최종 기준

이 프로젝트는 아래 기준을 만족해야 한다.

- 슬라이드 마스터가 존재한다.
- 마스터는 header/footer 프레임을 통제하고, body는 컨테이너만 제공한다.
- 마스터에서 정의한 토큰을 확인할 수 있다. (쇼케이스 슬라이드 + 토큰 패널)
- 토큰을 전체 stylesheet로 export 할 수 있다. (Font Import + CSS 변수 + 레이아웃 + 타이포그래피 + 유틸리티)
- body에 콘텐츠를 추가하면 토큰이 자동으로 적용된다.
- 슬라이드는 고정 레이아웃을 깨지 못한다.
- 레이아웃은 분리되어 있고 나중에 추가 가능하다.
- 마스터와 토큰은 reveal.js, Remotion 등 다양한 소비처에서 공통으로 사용할 수 있다.
- 설정은 JSON 파일로 저장/로드되며, Save 버튼으로 수동 저장한다.

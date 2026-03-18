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

## 기술 스택 기준

기술 스택은 [fe_stec.md](/Users/chabh/workspace/remotion-slidemaster/fe_stec.md)를 단일 기준 문서로 사용한다.

이 문서에는 기술 선택의 세부 목록을 중복 기재하지 않는다.
프로젝트 구현 시 필요한 프레임워크, 스타일링, 영상 렌더링, 검증, 테스트, 컨벤션은 모두 `fe_stec.md`를 우선 참조한다.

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

- `HeaderBodyFooterLayout` 1종 (header/footer 구분선 토글, subtitle bar 지원)
- `SlideMasterProvider`
- `createSlideTheme` (deep merge 기반)
- `createSlideMaster` (FrameConfig 포함)
- 디자인 토큰: colors(11종) / typography(6종) / spacing(9종) / radius(3종)
- 인터랙티브 마스터 에디터 (실시간 프리뷰 + 토큰/프레임 편집)
- 확장된 프레임 시스템 (HeaderFrame: tag/title/subtitle + align + borderBottom, FooterFrame: left/right + align + borderTop, SubtitleBar)
- FrameItem variant (badge/text) 지원
- 토큰 export (CSS 변수 + 레이아웃 구조 + 타이포그래피 규칙 + badge/card/overlay CSS)
- 쇼케이스 슬라이드 (모든 토큰 요소를 16:9 고정 비율 레이아웃에서 시각적으로 확인)
- Zod 스키마 런타임 검증
- layout-registry 확장 구조 (registerLayout/getLayout)
- barrel export (피처별 index.ts)
- 툴링 설정 (.prettierrc, eslint.config.js)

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
src/
  features/
    design-token/
      index.ts                    # barrel export
      model/
        colors.ts
        spacing.ts
        typography.ts
        radius.ts
        index.ts                  # SlideTokens, TextStyleToken 타입 및 baseSlideTokens
        schema.ts                 # Zod 스키마 (런타임 검증)
        export-tokens.ts          # CSS stylesheet export (변수 + 레이아웃 + 타이포그래피)
      ui/
        editor-theme.ts           # 에디터 UI 전용 테마 상수
        MasterEditorPanel.tsx     # 메인 에디터: 프레임 + 토큰 편집 + export
        TokenPanel.tsx            # 토큰 패널 (읽기 전용, compact)
        TokenPreview.tsx          # 토큰 프리뷰 (compact/full)
        TokenCard.tsx             # 접힘/펼침 카드
        ColorSwatchGrid.tsx
        TypographySampleList.tsx
        SpacingGrid.tsx
        RadiusGrid.tsx
        CssExportBlock.tsx        # Full/Variables 모드 + 클립보드 복사
        editors/
          ColorInput.tsx          # 색상 피커
          NumberInput.tsx         # 숫자 입력
          TextInput.tsx           # 텍스트 입력
          SelectInput.tsx         # 드롭다운
          ToggleRow.tsx           # 토글 스위치

    slide-master/
      index.ts                    # barrel export
      model/
        create-slide-master.ts
        create-slide-theme.ts     # deepMerge 기반, DeepPartial 타입
        create-text-slide.ts      # Zod 런타임 검증 포함
        types.ts                  # LayoutId는 layout-registry에서 import
      ui/
        SlideMasterProvider.tsx
        SlideRenderer.tsx
        TextSlideBody.tsx         # 프리뷰/검증용
        ShowcaseSlideBody.tsx     # 토큰 쇼케이스 프리뷰
        render-frame-slots.tsx    # 프레임 슬롯 렌더링 유틸

    layout-registry/
      index.ts                    # barrel export
      model/
        registry.ts               # Map 기반 registerLayout/getLayout API
        types.ts                  # LayoutId, HeaderBodyFooterSlots 정의
      ui/
        HeaderBodyFooter/
          HeaderBodyFooterLayout.tsx

app/
  page.tsx                        # 홈 — 쇼케이스 슬라이드 + 토큰 패널
```

`fe_stec.md`의 FSD 원칙을 참고하되, 초기 규모에서는 과도하게 쪼개지지 않도록 `feature 중심`으로만 적용한다.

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

export type FrameConfig = {
  footer?: FooterFrame
  header?: HeaderFrame
  subtitleBar?: { text: string }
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

### 마스터가 통제하는 영역

| 영역 | 마스터 통제 | 설명 |
|:-----|:----------:|:-----|
| Header 프레임 | O | 위치, 높이, 스타일 고정 |
| Footer 프레임 | O | 위치, 높이, 스타일 고정 |
| Body 컨테이너 | O | safe area, 간격, 제약만 제공 |
| Body 콘텐츠 | X | 콘텐츠 제작 단계에서 별도로 채움 |

### 토큰 자동 적용

body에 나중에 콘텐츠(제목, 본문, 코드블록 등)를 넣으면, 별도 스타일링 없이 마스터의 디자인 토큰(typography, colors, spacing)이 자동으로 적용되어야 한다.

### 제약

- 헤더 영역 높이 고정
- 바디 영역만 콘텐츠에 따라 유동
- 풋터 영역 높이 고정
- safe area 적용
- 슬롯 외 렌더링 금지
- absolute positioning 기반 자유 배치 금지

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
- 헤더 높이 (headerHeight)
- 풋터 높이 (footerHeight)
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
| Overlay | overlay, onOverlay | 자막 바, 코드블록 배경 + 위 텍스트 |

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

`exportSlideStylesheet()`가 토큰 값, 레이아웃 구조, 타이포그래피 규칙을 모두 포함한 전체 CSS를 동적으로 생성한다.

소비처(reveal.js, Remotion 등)에서 이 CSS 하나를 import하면 동일한 룩앤필을 재현할 수 있다.

```html
<!-- 소비처 사용 예시 -->
<style>/* exportSlideStylesheet() 출력 */</style>
<div class="slide">
  <header class="slide-header"><p>Header</p></header>
  <main class="slide-body">
    <h1>제목</h1>
    <p>본문</p>
  </main>
  <footer class="slide-footer"><p>Footer</p></footer>
</div>
```

---

## 스택 적용 원칙

- 구현 중 기술 선택이 필요하면 먼저 `fe_stec.md`를 확인한다.
- `fe_stec.md`에 없는 기술은 원칙적으로 추가하지 않는다.
- 예외적으로 추가가 필요하면, 먼저 `fe_stec.md`를 갱신한 뒤 이 지침에 반영한다.

---

## 최종 기준

이 프로젝트는 아래 기준을 만족해야 한다.

- 슬라이드 마스터가 존재한다.
- 마스터는 header/footer 프레임을 통제하고, body는 컨테이너만 제공한다.
- 마스터에서 정의한 토큰을 확인할 수 있다. (쇼케이스 슬라이드 + 토큰 패널)
- 토큰을 전체 stylesheet로 export 할 수 있다. (CSS 변수 + 레이아웃 + 타이포그래피)
- body에 콘텐츠를 추가하면 토큰이 자동으로 적용된다.
- 슬라이드는 고정 레이아웃을 깨지 못한다.
- 레이아웃은 분리되어 있고 나중에 추가 가능하다.
- 마스터와 토큰은 reveal.js, Remotion 등 다양한 소비처에서 공통으로 사용할 수 있다.

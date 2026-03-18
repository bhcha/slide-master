# Slide Master Project Guideline

## 목적

이 프로젝트는 `reveal.js`, `Remotion` 등 다양한 소비처에서 공통으로 사용할 수 있는 **Shared Design System(슬라이드 마스터 + 디자인 토큰)**을 만드는 것이 목표다.

최종 소비처는 특정 렌더링 엔진이 아니라, 이 마스터와 토큰을 가져다 쓰는 모든 환경이다.

핵심 요구사항은 다음과 같다.

1. 슬라이드 마스터를 만들 수 있다.
2. 슬라이드 마스터를 만들면서 정의한 폰트, spacing 등을 토큰으로 확인할 수 있다.
3. 토큰을 export 해서 재사용 가능하게 만든다.
4. MVP 단계에서는 `Header / Body / Footer` 고정 레이아웃만 제공한다.
5. 슬라이드는 레이아웃을 깨지 못해야 한다.
6. 레이아웃은 분리된 구조로 설계하고, MVP 이후 추가 가능해야 한다.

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
- 토큰을 CSS 변수로 export 한다.
- 토큰 미리보기 페이지를 제공한다.

즉, `토큰 프로젝트`가 아니라 `토큰을 내장한 슬라이드 마스터 프로젝트`로 본다. 이 마스터와 토큰은 reveal.js, Remotion 등 어디서든 가져다 쓸 수 있는 Shared Design System이다.

---

## MVP 범위

### 포함

- `HeaderBodyFooterLayout` 1종
- `SlideMasterProvider`
- `SlideTheme` 생성 함수
- typography / spacing / colors / radius 토큰
- 토큰 export
- 토큰 preview 화면
- 프리뷰/검증용 슬라이드 3종 (마스터가 body 콘텐츠를 소유하는 것이 아님)
  - `TitleSlide`
  - `BulletSlide`
  - `CodeSlide`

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

MVP에서는 하나의 레이아웃만 제공하지만, 구조는 처음부터 분리한다.

예상 추가 레이아웃:

- `HeroLayout`
- `TwoColumnLayout`
- `TitleCodeLayout`
- `CompareLayout`

### 원칙 3. 토큰은 마스터에서 나온다

토큰은 추상적인 디자인 변수 모음이 아니라, 실제 마스터를 만들면서 정의된 값을 기준으로 관리한다.

### 원칙 4. 토큰은 재사용 가능해야 한다

다음 형태를 모두 지원한다.

- TypeScript export
- CSS variables export
- Storybook / Preview page 시각 확인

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
        export-tokens.ts          # CSS variable export
      ui/
        editor-theme.ts           # 에디터 UI 전용 테마 상수
        TokenPreview.tsx           # 토큰 프리뷰 (compact/full)
        TokenCard.tsx
        ColorSwatchGrid.tsx
        TypographySampleList.tsx
        SpacingGrid.tsx
        RadiusGrid.tsx
        CssExportBlock.tsx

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
        TextSlideBody.tsx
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
  page.tsx                        # 에디터 프리뷰 (editorTheme 사용)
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
    accent: string
    background: string
    foreground: string
    heading: string
    muted: string
    panel: string
    panelBorder: string
    textSecondary: string
  }
  radius: {
    lg: number
    md: number
    xl: number
  }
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
    body: { lg: TextStyleToken; md: TextStyleToken; sm: TextStyleToken }
    caption: TextStyleToken
    code: TextStyleToken
    headings: {
      h1: TextStyleToken
      h2: TextStyleToken
      h3: TextStyleToken
      h4: TextStyleToken
      h5: TextStyleToken
      h6: TextStyleToken
    }
  }
}
```

```ts
// layout-registry/model/types.ts 에 정의
export type LayoutId = 'header-body-footer'

// slide-master/model/types.ts 에 정의 (LayoutId는 layout-registry에서 import)
export type SlideMaster = {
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

### MVP 레이아웃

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

### typography

- 제목용 폰트
- 본문용 폰트
- 코드용 폰트
- 제목 크기
- 본문 크기
- 캡션 크기

### spacing

- 페이지 좌우 여백
- 페이지 상하 여백
- 헤더 높이
- 풋터 높이
- 섹션 간격
- 아이템 간격

### colors

- 배경색
- 전경색
- 강조색
- 보조 텍스트색

### radius

- 카드 반경
- 캡션 반경
- 코드블록 반경

초기에는 shadow, motion, border 토큰은 최소화한다.

---

## 토큰 export 원칙

### TypeScript export

```ts
export { colors } from './colors'
export { radius } from './radius'
export { spacing } from './spacing'
export { typography } from './typography'
```

### CSS variable export

```css
:root {
  --slide-color-background: #f5f0eb;
  --slide-spacing-page-x: 72px;
  --slide-font-title: 'Pretendard';
}
```

### Preview

`/tokens` 페이지에서 아래를 확인할 수 있어야 한다.

- 컬러 스와치
- 폰트 샘플
- spacing scale
- radius sample

---

## 구현 순서

1. `design-token` feature 생성
2. typography / spacing / colors / radius 정의
3. `create-slide-theme.ts` 작성
4. `HeaderBodyFooterLayout` 작성
5. `SlideMasterProvider` 작성
6. `SlideRenderer` 작성
7. `TitleSlide`, `BulletSlide`, `CodeSlide` 연결
8. `/tokens` preview 페이지 작성
9. `/editor` preview 페이지 작성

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
- 마스터에서 정의한 토큰을 확인할 수 있다.
- 토큰을 export 할 수 있다.
- body에 콘텐츠를 추가하면 토큰이 자동으로 적용된다.
- 슬라이드는 고정 레이아웃을 깨지 못한다.
- 레이아웃은 분리되어 있고 나중에 추가 가능하다.
- 마스터와 토큰은 reveal.js, Remotion 등 다양한 소비처에서 공통으로 사용할 수 있다.

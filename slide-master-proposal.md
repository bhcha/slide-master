# Next.js + Remotion Slide Master Proposal

## Goal

PPT의 `슬라이드 마스터`처럼 다음을 중앙집중식으로 제어하는 구조를 만든다.

- 공통 레이아웃
- 디자인 토큰
- 슬라이드 타입별 템플릿
- 공통 애니메이션 규칙
- 자막/워터마크/하단 팁바 같은 오버레이
- 슬라이드 데이터 스키마 검증

핵심은 `슬라이드 한 장`을 직접 꾸미는 방식이 아니라, `마스터 -> 레이아웃 -> 슬라이드 템플릿 -> 콘텐츠 데이터` 순서로 조합하게 만드는 것이다.

---

## Recommended Stack

### Core

- `Next.js` App Router
- `remotion`
- `@remotion/player`

### Data / Validation

- `zod`

### Styling

- `tailwindcss`
- CSS variables 기반 토큰 시스템
- `class-variance-authority`
- `clsx`

### Slide / Motion helpers

- `remotion-ui` for copy-in primitives and theme ideas
- `remotion-bits` for text reveals and motion building blocks
- `shiki` for code block highlighting

### Optional

- `ahgsql/remotion-subtitles` for SRT/자막 템플릿
- `lucide-react` for line icons

---

## Architecture

```text
app/
  editor/
    page.tsx              # 웹 편집기
  api/
    render/route.ts       # 렌더 요청

src/
  remotion/
    Root.tsx
    compositions/
      SlideDeck.tsx
    master/
      SlideMasterProvider.tsx
      create-slide-theme.ts
      create-slide-master.ts
      slide-layout.tsx
    slides/
      TitleSlide.tsx
      BulletSlide.tsx
      CodeSlide.tsx
      CompareSlide.tsx
      QuoteSlide.tsx
    overlays/
      CaptionBar.tsx
      TipBar.tsx
      Watermark.tsx
    motion/
      presets.ts
    schema/
      slide-schema.ts
      deck-schema.ts
    tokens/
      theme.css
      tokens.ts
```

---

## Key Design

### 1. `SlideTheme`

브랜드 토큰 집합이다. PPT의 색상/폰트/간격/반경/그림자 정의에 해당한다.

```ts
type SlideTheme = {
  colors: {
    canvas: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    codeBg: string;
    codeText: string;
  };
  typography: {
    heading: string;
    body: string;
    mono: string;
  };
  spacing: Record<"xs" | "sm" | "md" | "lg" | "xl", number>;
  radius: {
    md: number;
    lg: number;
    xl: number;
  };
  motion: {
    enterFrames: number;
    staggerFrames: number;
    transitionFrames: number;
  };
};
```

### 2. `SlideMaster`

모든 슬라이드에 공통 적용되는 규칙이다.

```ts
type SlideMaster = {
  aspectRatio: "16:9" | "9:16" | "1:1";
  background: "solid" | "gradient" | "pattern";
  header?: React.ReactNode;
  footer?: React.ReactNode;
  watermark?: React.ReactNode;
  captionBar?: boolean;
  tipBar?: boolean;
  pageNumber?: boolean;
  safeArea: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  transitionPreset: "fade" | "slide-up" | "wipe" | "none";
};
```

### 3. `SlideLayout`

마스터를 실제 화면 구조로 바꾸는 레이아웃 계층이다.

- `HeroLayout`
- `TwoColumnLayout`
- `CodeFocusLayout`
- `CompareLayout`
- `CenteredStatementLayout`

즉, `마스터`가 공통 룰이라면 `레이아웃`은 슬라이드 골격이다.

### 4. `SlideTemplate`

슬라이드 타입별 템플릿이다.

- `TitleSlide`
- `SectionSlide`
- `BulletSlide`
- `CodeSlide`
- `DiagramSlide`
- `CompareSlide`
- `QuoteSlide`
- `CTA Slide`

템플릿은 콘텐츠만 받는다.

```ts
type SlideTemplateProps<T> = {
  content: T;
  theme: SlideTheme;
  master: SlideMaster;
};
```

### 5. `Deck`

영상 전체는 결국 슬라이드 배열이다.

```ts
type Deck = {
  meta: {
    title: string;
    fps: number;
    width: number;
    height: number;
  };
  master: SlideMaster;
  slides: SlideNode[];
};
```

---

## Slide Master Rules

PPT처럼 쓰려면, 사용자가 슬라이드 컴포넌트를 직접 건드리지 않도록 해야 한다.

### Rule 1

슬라이드는 반드시 `master + layout + content`로만 생성한다.

```ts
<SlideScene slide={slide} master={master} theme={theme} />
```

### Rule 2

공통 오버레이는 마스터에서만 선언한다.

- 자막 바
- 워터마크
- 페이지 번호
- 하단 팁바
- 배경 장식

### Rule 3

애니메이션은 템플릿 내부에서 자유롭게 만들지 말고 preset만 허용한다.

```ts
const motionPresets = {
  titleEnter: { type: "spring", delay: 0 },
  subtitleEnter: { type: "fade-up", delay: 6 },
  bodyEnter: { type: "fade-up", delay: 12 },
  codeEnter: { type: "scale-fade", delay: 16 },
};
```

### Rule 4

콘텐츠는 JSON/TS object로 관리하고 `zod`로 검증한다.

이렇게 해야 Claude/Codex/백오피스 UI/DB 어느 쪽에서 넣어도 같은 템플릿으로 렌더된다.

---

## Concrete API

```ts
const theme = createSlideTheme({
  preset: "warm-tech",
});

const master = createSlideMaster({
  aspectRatio: "16:9",
  watermark: <BrandMark />,
  captionBar: true,
  tipBar: true,
  transitionPreset: "fade",
});

const slides = [
  titleSlide({
    badge: "INIT",
    title: "프로그래매틱 영상 생성 도구들을 조사하고",
    highlight: "워크플로우 구축했다",
    subtitle: "실제 예시로 보는 구조",
  }),
  codeSlide({
    title: "render 파이프라인",
    code: "npx create-video@latest --next",
    tip: "슬라이드 마스터를 먼저 고정한다",
  }),
];
```

이 API의 목적은 "슬라이드 내용을 쓰는 사람"과 "슬라이드 시스템을 만드는 사람"을 분리하는 것이다.

---

## Why Next.js

Next.js를 같이 쓰는 이유는 단순하다.

- 에디터 UI를 만들기 쉽다
- `@remotion/player`를 붙여 웹에서 즉시 프리뷰할 수 있다
- App Router API로 렌더 요청 엔드포인트를 만들 수 있다
- 나중에 템플릿 선택기, JSON 폼, 브랜드 설정 페이지를 붙이기 쉽다

권장 방향은 `영상 렌더 엔진 = Remotion`, `운영 UI = Next.js`로 분리하는 것이다.

---

## Library Recommendation By Priority

### Must-have

1. `remotion`
2. `@remotion/player`
3. `zod`

### Strongly recommended

1. `tailwindcss`
2. `class-variance-authority`
3. `clsx`
4. `shiki`

### Use as reference / copy-in, not as hard dependency

1. `remotion-ui`
2. `remotion-bits`

`remotion-ui`는 shadcn/ui처럼 컴포넌트를 소스에 복사해 소유하는 철학이어서 슬라이드 마스터와 잘 맞는다.
`remotion-bits`는 텍스트 등장, 스태거, 그라디언트 트랜지션 같은 저수준 모션을 빠르게 조합하기 좋다.

---

## Recommendation

현 시점에서 가장 현실적인 선택은 아래다.

### Best practical combo

- 베이스: `remotion-dev/template-next-app-dir`
- 마스터 설계: 직접 구현
- 모션 보강: `remotion-bits`
- 컴포넌트 참고: `remotion-ui`
- 데이터 검증: `zod`
- 코드블록: `shiki`

이유는 간단하다.

- Remotion 공식 Next.js 템플릿은 `@remotion/player`와 `@remotion/lambda`가 이미 통합되어 있다.
- 하지만 PPT의 슬라이드 마스터를 그대로 제공하는 오픈소스는 아직 없다.
- 따라서 마스터 레이어는 직접 만드는 편이 맞고, 주변 생태계는 조합형으로 쓰는 것이 가장 안정적이다.

---

## Build Order

1. `npx create-video@latest --next`로 베이스 생성
2. `SlideTheme`, `SlideMaster`, `DeckSchema` 먼저 정의
3. `SlideLayout` 3종만 우선 구현
4. `TitleSlide`, `BulletSlide`, `CodeSlide`부터 만든다
5. `@remotion/player` 붙인 `/editor` 페이지 만든다
6. JSON 입력 폼 또는 CMS 연결
7. 마지막에 렌더 API 붙인다

초기에는 슬라이드 종류를 늘리지 말고, `Title / Bullet / Code` 세 개만 제대로 만드는 것이 맞다.

---

## Suggested First Milestone

첫 번째 마일스톤은 아래 정도가 적당하다.

- 16:9 한 가지 비율만 지원
- warm-tech 테마 한 가지
- 슬라이드 3종
- 공통 자막 바
- 공통 워터마크
- JSON 기반 콘텐츠 입력
- 브라우저 프리뷰

여기까지 되면 이미 "일관된 슬라이드 마스터 기반 설명 영상"을 찍기 시작할 수 있다.

---

## References

- Remotion official site: https://www.remotion.dev/
- Remotion GitHub: https://github.com/remotion-dev/remotion
- Official Next.js template for Remotion: https://github.com/remotion-dev/template-next-app-dir
- Remotion Player docs: https://www.remotion.dev/docs/player
- Remotion Lambda docs: https://www.remotion.dev/docs/lambda
- remotion-ui: https://github.com/rrh1441/remotion-ui
- Remotion Bits: https://remotion-bits.dev/
- Remotion Bits GitHub: https://github.com/av/remotion-bits
- Spectacle: https://github.com/FormidableLabs/spectacle
- Zod: https://zod.dev/
- Tailwind theme variables: https://tailwindcss.com/docs/theme

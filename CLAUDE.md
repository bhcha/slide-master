# Slide Master — Project Guideline

## 프로젝트 구조

Studio(디자인 토큰 + 슬라이드 마스터 편집기)와 Claude Code 플러그인(reveal.js 생성)이 단일 저장소에 통합되어 있다.

```
slide-master/
├── .claude-plugin/plugin.json          # 플러그인 매니페스트 (name: slide-master)
├── reveal-skills/                      # reveal.js 스킬 (plugin.json에서 등록)
│   ├── studio/SKILL.md                 # /slide-master:studio
│   ├── scaffold/                       # /slide-master:scaffold
│   │   ├── SKILL.md
│   │   └── create-from-export.js       # 프로젝트 파일 → reveal.js HTML+CSS
│   ├── fill/SKILL.md                   # /slide-master:fill
│   ├── enhance/                        # /slide-master:enhance
│   │   ├── SKILL.md
│   │   ├── advanced-features.md        # Fragment, Auto-Animate, Speaker Notes 등
│   │   └── charts.md                   # Chart.js 통합 가이드
│   ├── check/                          # /slide-master:check
│   │   ├── SKILL.md
│   │   └── check-overflow.js           # Puppeteer overflow 검사
│   ├── review/SKILL.md                 # /slide-master:review
│   └── edit/                           # /slide-master:edit
│       ├── SKILL.md
│       └── edit-html.js                # 브라우저 텍스트 편집 서버
├── references/
│   └── base-additions.css              # reveal.js override CSS
├── studio/                             # React 프로젝트
│   ├── src/
│   │   ├── App.tsx                     # 라우터 + 파일 메뉴 (New/Open/Save/Save As)
│   │   ├── main.tsx                    # React 진입점
│   │   ├── globals.css                 # 글로벌 CSS + 반응형
│   │   ├── lib/
│   │   │   └── storage.ts             # File System Access API (파일 열기/저장)
│   │   ├── hooks/
│   │   │   └── useHashRoute.ts        # 해시 기반 라우터
│   │   ├── screens/
│   │   │   └── MasterScreen.tsx       # Master 화면
│   │   ├── types/
│   │   │   └── file-system.d.ts       # File System Access API 타입
│   │   └── features/
│   │       ├── design-token/          # 디자인 토큰 시스템
│   │       │   ├── model/             # colors, typography, spacing, radius, schema, export, deep-merge
│   │       │   └── ui/               # MasterEditorPanel, AccordionSection, editors/*
│   │       ├── slide-master/          # 슬라이드 마스터
│   │       │   ├── model/             # types, constants, resolve-config, create-slide-theme, default-config
│   │       │   └── ui/               # ResolvedSlidePreview, render-master-frame, useSlideScale
│   │       ├── layout-registry/       # 레이아웃 레지스트리
│   │       │   ├── model/             # registry, types, slot-fields, constants
│   │       │   └── ui/               # SlideShell, HeaderBodyFooter/, TitleOnly/, TwoColumn/, BlankCanvas/
│   │       └── slide-deck/            # 슬라이드 덱 제작
│   │           ├── model/             # types, deck-validation, export-deck, default-deck
│   │           └── ui/               # DeckScreen, SlideListPanel, SlideEditorPanel, SlidePreview, buildSlotNodes
│   ├── e2e/                           # E2E 테스트
│   ├── index.html                     # Vite 진입점
│   ├── dist/                          # 빌드 결과 (gitignored)
│   ├── package.json                   # npm 패키지 + 스크립트
│   ├── vite.config.ts                 # Vite 빌드 설정
│   ├── vitest.config.ts               # 단위 테스트 설정
│   ├── playwright.config.ts           # E2E 테스트 설정
│   ├── tsconfig.json                  # TypeScript 설정
│   ├── eslint.config.js               # ESLint 설정
│   ├── .prettierrc                    # Prettier 설정
│   ├── .husky/                        # pre-commit: lint + typecheck
│   └── CLAUDE.md                      # Studio 전용 지침
```

---

## 기능 목록

### 1. 공통 기능 (App.tsx)

| 기능 | 설명 |
|------|------|
| **New** | 새 프로젝트 생성 (빈 상태). dirty면 확인 다이얼로그 |
| **Open** | File System Access API로 프로젝트 파일(.json) 열기 |
| **Save** | 열린 파일에 덮어쓰기. 파일 핸들 없으면 Save As 동작. Ctrl+S 단축키 |
| **Save As** | 새 파일로 저장 (파일 선택 다이얼로그) |
| **Master / Deck 탭** | 해시 라우터로 화면 전환 |
| **파일명 + dirty 표시** | 상단 nav 우측에 파일명, 수정 시 • 표시 |
| **beforeunload 경고** | dirty 상태에서 브라우저 닫기/새로고침 시 경고 |
| **미지원 브라우저 차단** | Chrome/Edge 외 브라우저에서 안내 메시지 |

프로젝트 파일 포맷: `{ master: MasterConfig, deck: DeckConfig, css: string }`
- Save 시 CSS를 exportMasterStylesheet()로 자동 생성하여 포함
- 파일 하나에 마스터 설정 + 덱 + CSS가 모두 들어감

### 2. Master 기능 (MasterScreen)

| 기능 | 설명 |
|------|------|
| **레이아웃 선택** | 아이콘 카드로 4개 레이아웃 선택 (HeaderBodyFooter, TitleOnly, TwoColumn, BlankCanvas) |
| **실시간 프리뷰** | 선택한 레이아웃으로 쇼케이스 슬라이드 렌더링, useSlideScale로 반응형 |
| **Frame 탭** | 프레임 구조 설정 |
| **Tokens 탭** | 디자인 토큰 편집 |
| **토큰 캐스케이드** | 글로벌 → 레이아웃 기본 → 사용자 오버라이드. 오버라이드 도트 표시 + Reset |
| **Save ▼ 드롭다운** | Save (오버라이드 유지) / Apply to All (글로벌 승격 + 오버라이드 클리어) |

#### Frame 탭 상세

**Header 섹션:**
- Align: Center / Left (SegmentButton)
- Visibility:
  - Border (toggle)
  - Tag (toggle) → on일 때 Tag Style: Badge / Text (SegmentButton, 들여쓰기)
  - Title (toggle)
  - Subtitle (toggle)

**Footer 섹션:**
- Align: Between / Center
- Visibility:
  - Border (toggle)
  - Left (toggle)
  - Right (toggle)

**Narration Bar 섹션:**
- Visibility:
  - Narration Bar (toggle)

#### Tokens 탭 상세

| 섹션 | 항목 | 편집 방식 |
|------|------|----------|
| Colors | 11종 (background, primary, text 등) | ColorInput (칩 + hex) |
| Typography | 6 role (heading~code) × Size/Weight/Height | NumberInput, 역할별 그룹 |
| Spacing | 9종 (pageX, headerHeight 등) | NumberInput |
| Radius | 3종 (md, lg, xl) | NumberInput |

- 모든 토큰은 레이아웃별 오버라이드 가능
- 오버라이드된 값에 주황색 도트, Reset(x) 버튼
- 글로벌과 같은 값으로 변경하면 자동으로 오버라이드 해제

### 3. Deck 기능 (DeckScreen)

| 기능 | 설명 |
|------|------|
| **슬라이드 목록** (좌 200px) | 추가/삭제/복제/순서 변경(↑↓), 클릭 선택, validation 표시 |
| **구조 프리뷰** (중앙) | 선택된 슬라이드를 마스터 토큰 적용하여 레이아웃 렌더링 |
| **슬라이드 편집** (우 300px) | 레이아웃 선택 + 슬롯별 입력 |

#### 슬라이드 편집 패널 상세

- **Layout**: 드롭다운 (빈 상태로 생성 → 이후 선택)
- **Content 섹션** (AccordionSection): 확정 텍스트 (headerTag, headerTitle, footerLeft 등)
- **Prompt 섹션** (AccordionSection): AI 생성용 프롬프트 (bodyPrompt, leftPrompt 등)
- **Narration 섹션** (AccordionSection): 나레이션 텍스트

#### 레이아웃별 슬롯

| Layout | Content 슬롯 | Prompt 슬롯 |
|--------|-------------|------------|
| HeaderBodyFooter | headerTag, headerTitle, headerSubtitle, footerLeft, footerRight, narration | bodyPrompt |
| TitleOnly | headerTag, title, subtitle, narration | (없음) |
| TwoColumn | headerTag, headerTitle, headerSubtitle, footerLeft, footerRight, narration | leftPrompt, rightPrompt |
| BlankCanvas | narration | contentPrompt |

#### 프리뷰

- 마스터에서 꺼놓은 프레임 항목은 프리뷰에서 안 보임
- 빈 슬롯은 placeholder (opacity 35%, italic) 표시
- 값 입력하면 실시간으로 프리뷰 반영

### 4. Plugin 기능 (slide-master)

| 스킬 | 설명 |
|------|------|
| `/slide-master:studio` | Studio 에디터 열기 (npx serve로 정적 파일 서빙) |
| `/slide-master:scaffold` | 프로젝트 파일 → reveal.js HTML + CSS 스캐폴드 생성 |
| `/slide-master:fill` | `<!-- AI: ... -->` placeholder를 실제 콘텐츠로 채우기 |
| `/slide-master:enhance` | Fragment, Auto-Animate, Transition, Background, Chart.js 적용 |
| `/slide-master:check` | Puppeteer로 슬라이드 overflow 검사 |
| `/slide-master:review` | decktape 스크린샷 촬영 + 시각 리뷰 |
| `/slide-master:edit` | 브라우저 텍스트 편집 서버 실행 |

#### 워크플로우

```
Studio에서 Save → slide-project.json
  ↓
/slide-master:scaffold slide-project.json → presentation/
  ↓
/slide-master:fill → AI 콘텐츠 채우기
  ↓
/slide-master:enhance → 차트/애니메이션 적용
  ↓
/slide-master:check → overflow 검사
  ↓
/slide-master:review → 스크린샷 리뷰
  ↓
/slide-master:edit → 미세 조정
```

#### scaffold 동작

1. 프로젝트 파일에서 `css`, `deck.slides` 추출
2. 각 슬라이드의 `layoutClass`로 래퍼 div 생성
3. content 필드 → HTML 직접 배치
4. prompts 필드 → `<!-- AI: prompt text -->` 주석으로 마킹
5. narration → `<aside class="notes">` 자동 변환
6. CSS → styles.css + reveal.js override
7. reveal.js CDN (1280x720, margin:0)

#### enhance 사용 가능 기능

| 기능 | 설명 |
|------|------|
| Fragment | 클릭 시 순차 표시 (fade-in, fade-up, highlight-*) |
| Auto-Animate | data-id 매칭 요소 자동 전환 |
| Transition | per-slide 전환 효과 (fade, slide, zoom) |
| Background | 단색, 그라데이션, 이미지 (--slide-* 변수 사용) |
| Chart.js | bar, line, pie, doughnut (--slide-color-* 연동) |
| Speaker Notes | narration → aside.notes |
| Code Highlight | 구문 강조 + 라인별 step-through |

---

## 기술 스택

- **빌드**: Vite 8.0 + @vitejs/plugin-react 6.0
- **프레임워크**: React 19.2.4
- **언어**: TypeScript 5.8
- **검증**: Zod 3.24
- **테스트**: Vitest 4.1 (단위), Playwright 1.58 (E2E)
- **린트**: ESLint 9 (perfectionist, TypeScript parser)
- **포매터**: Prettier 3.5
- **Git hooks**: Husky 9 (pre-commit: lint + typecheck)
- **저장**: File System Access API (showOpenFilePicker / showSaveFilePicker)
- **배포**: 정적 빌드 (studio/dist/) — 플러그인 studio 스킬에서 직접 서빙

---

## 핵심 타입

```ts
type ProjectFile = {
  css?: string               // exportMasterStylesheet() 결과
  deck: DeckConfig            // 슬라이드 목록
  master: MasterConfig        // 토큰 + 프레임 + 레이아웃 오버라이드
}

type MasterConfig = {
  frame: FrameConfig
  layouts: Record<string, LayoutConfig>
  tokens: SlideTokens
}

type LayoutConfig = {
  frameOverrides?: DeepNullablePartial<FrameConfig>
  tokenOverrides?: DeepPartial<SlideTokens>
}

type DeckConfig = { slides: SlideEntry[] }
type SlideEntry = { id: string; layoutId: string; slots: Record<string, string> }
```

---

## 아키텍처 원칙

1. **슬라이드는 레이아웃을 모른다** — 슬롯에만 콘텐츠를 넣는다
2. **레이아웃은 단일 메타데이터 소스** — slotSchema, buildSlideSlots, exportCssVariant, exportHtmlExample 포함
3. **토큰 캐스케이드** — 글로벌 → 레이아웃 기본 → 사용자 오버라이드
4. **프로젝트 = 파일** — File System Access API, localStorage 미사용
5. **Content와 Prompt 분리** — 확정 텍스트 vs AI 생성 지시문
6. **마스터는 구조, 덱은 콘텐츠** — 마스터에서 텍스트 편집 안 함 (토글/정렬/스타일만)

---

## E2E 테스트 (Playwright)

- **실행**: `cd studio && npx playwright test`
- **설정**: `studio/playwright.config.ts` (Vite dev 서버 자동 실행, Chromium)
- **공통 헬퍼**: `studio/e2e/helpers.ts` — File System Access API 모킹, 토글 조작, 저장 유틸

### File System Access API 모킹

`e2e/helpers.ts`의 `mockFileSystemAPI()`로 `showSaveFilePicker`/`showOpenFilePicker`를 메모리 기반으로 모킹. 저장 데이터는 `window.__savedProjectData`에 보관, `reloadAndRestoreMock()`으로 새로고침 후 복원.

# Studio — React App Guideline

## 디렉토리 구조

```
studio/
├── src/
│   ├── App.tsx                     # 라우터 + 파일 메뉴 (New/Open/Save/Save As)
│   ├── main.tsx                    # React 진입점
│   ├── globals.css                 # 글로벌 CSS + 반응형
│   ├── lib/
│   │   └── storage.ts             # File System Access API (파일 열기/저장)
│   ├── hooks/
│   │   └── useHashRoute.ts        # 해시 기반 라우터
│   ├── screens/
│   │   └── MasterScreen.tsx       # Master 화면
│   ├── types/
│   │   └── file-system.d.ts       # File System Access API 타입
│   └── features/
│       ├── design-token/          # 디자인 토큰 시스템
│       │   ├── model/             # colors, typography, spacing, radius, schema, export, deep-merge
│       │   └── ui/               # MasterEditorPanel, AccordionSection, editors/*
│       ├── slide-master/          # 슬라이드 마스터
│       │   ├── model/             # types, constants, resolve-config, create-slide-theme, default-config
│       │   └── ui/               # ResolvedSlidePreview, render-master-frame, useSlideScale
│       ├── layout-registry/       # 레이아웃 레지스트리
│       │   ├── model/             # registry, types, slot-fields, constants
│       │   └── ui/               # SlideShell, HeaderBodyFooter/, TitleOnly/, TwoColumn/, BlankCanvas/
│       └── slide-deck/            # 슬라이드 덱 제작
│           ├── model/             # types, deck-validation, export-deck, default-deck
│           └── ui/               # DeckScreen, SlideListPanel, SlideEditorPanel, SlidePreview, buildSlotNodes
├── e2e/                           # E2E 테스트
├── index.html                     # Vite 진입점
├── dist/                          # 빌드 결과 (gitignored)
├── package.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── tsconfig.json
├── eslint.config.js
├── .prettierrc
└── .husky/                        # pre-commit: lint + typecheck
```

## 실행

```bash
cd studio
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # → dist/
pnpm test       # Vitest
pnpm lint       # ESLint
pnpm typecheck  # TypeScript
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
- Visibility: Border, Tag (→ Tag Style: Badge/Text), Title, Subtitle

**Footer 섹션:**
- Align: Between / Center
- Visibility: Border, Left, Right

**Narration Bar 섹션:**
- Visibility: Narration Bar (toggle)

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

#### 레이아웃별 슬롯

| Layout | Content 슬롯 | Prompt 슬롯 |
|--------|-------------|------------|
| HeaderBodyFooter | headerTag, headerTitle, headerSubtitle, footerLeft, footerRight, narration | bodyPrompt |
| TitleOnly | headerTag, title, subtitle, narration | (없음) |
| TwoColumn | headerTag, headerTitle, headerSubtitle, footerLeft, footerRight, narration | leftPrompt, rightPrompt |
| BlankCanvas | narration | contentPrompt |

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

- **실행**: `npx playwright test`
- **설정**: `playwright.config.ts` (Vite dev 서버 자동 실행, Chromium)
- **공통 헬퍼**: `e2e/helpers.ts` — File System Access API 모킹, 토글 조작, 저장 유틸

### File System Access API 모킹

`e2e/helpers.ts`의 `mockFileSystemAPI()`로 `showSaveFilePicker`/`showOpenFilePicker`를 메모리 기반으로 모킹. 저장 데이터는 `window.__savedProjectData`에 보관, `reloadAndRestoreMock()`으로 새로고침 후 복원.

# Slide Master — Project Guideline

## 레포 전략

Multi-repo 구조. 마스터 repo가 git submodule로 하위 프로젝트를 조율한다.

```
slide-master/              ← 마스터 repo (이 저장소)
├── studio/                ← submodule: slide-master-studio
├── reveal-skill/          ← submodule: slide-master-reveal
├── (remotion-skill/)      ← 향후 추가
├── scripts/
│   └── sync-studio-dist.sh
├── refer/                 ← 참고 자료 (gitignored)
├── CLAUDE.md
└── README.md
```

### 각 repo의 역할

| Repo | 역할 | 독립 배포 |
|------|------|----------|
| **slide-master** | 조율, 문서, 빌드 스크립트 | X |
| **slide-master-studio** | React 앱 (디자인 토큰 + 덱 편집기) | O (정적 빌드) |
| **slide-master-reveal** | Claude Code 플러그인 (reveal.js 생성) | O (플러그인 설치) |

### 의존성 흐름

```
slide-master-studio
    ↓ pnpm build → dist/
    ↓ scripts/sync-studio-dist.sh
slide-master-reveal/skills/studio/dist/  (git tracked)
    ↓
사용자가 /slide-master-reveal:studio 실행 → dist/ 서빙
```

---

## 폴더 구조

### slide-master-studio

```
slide-master-studio/
├── src/
│   ├── App.tsx                     # 라우터 + 파일 메뉴
│   ├── main.tsx                    # React 진입점
│   ├── globals.css
│   ├── lib/storage.ts              # File System Access API
│   ├── hooks/useHashRoute.ts
│   ├── screens/MasterScreen.tsx
│   └── features/
│       ├── design-token/           # 토큰 시스템 (colors, typography, spacing, radius)
│       ├── slide-master/           # 마스터 설정 (frame, resolve, theme)
│       ├── layout-registry/        # 4개 레이아웃 (HBF, TitleOnly, TwoColumn, BlankCanvas)
│       └── slide-deck/             # 덱 제작 (slides, slots, validation, export)
├── e2e/                            # Playwright E2E 테스트
├── index.html
├── package.json                    # pnpm dev/build/test/lint/typecheck
├── vite.config.ts
├── CLAUDE.md                       # Studio 전용 지침
└── dist/                           # 빌드 결과 (gitignored)
```

### slide-master-reveal

```
slide-master-reveal/
├── .claude-plugin/
│   └── plugin.json                 # name: "slide-master-reveal"
├── skills/                         # Claude Code가 자동 탐색
│   ├── studio/
│   │   ├── SKILL.md                # 에디터 열기
│   │   └── dist/                   # Studio 빌드 복사본 (git tracked)
│   ├── scaffold/
│   │   ├── SKILL.md                # reveal.js 스캐폴드 생성
│   │   ├── create-from-export.js   # 프로젝트 파일 → HTML+CSS
│   │   └── base-additions.css      # reveal.js override CSS
│   ├── fill/SKILL.md               # 대화형 콘텐츠 채우기
│   ├── enhance/
│   │   ├── SKILL.md                # 고급 기능 (차트, 애니메이션)
│   │   ├── advanced-features.md
│   │   └── charts.md
│   ├── check/
│   │   ├── SKILL.md                # overflow 검사
│   │   └── check-overflow.js
│   ├── review/SKILL.md             # 스크린샷 리뷰
│   └── edit/
│       ├── SKILL.md                # 브라우저 텍스트 편집
│       └── edit-html.js
└── README.md
```

---

## 스킬 워크플로우

```
/slide-master-reveal:studio     → Studio 에디터 열기
/slide-master-reveal:scaffold   → template + slides/*.html + styles.css 생성
/slide-master-reveal:fill       → slides/slide-N-body.html 편집 → assemble → check
/slide-master-reveal:enhance    → body 파일 + section 속성 편집 → assemble
/slide-master-reveal:check      → assemble → overflow 검사
/slide-master-reveal:review     → assemble → 스크린샷 리뷰
/slide-master-reveal:edit       → 브라우저 텍스트 편집
```

---

## 개발 명령어

### Studio 개발

```bash
cd studio
pnpm install
pnpm dev          # http://localhost:5173
pnpm test         # Vitest 단위 테스트
pnpm build        # → dist/
```

### Studio dist → Reveal 플러그인 동기화

```bash
./scripts/sync-studio-dist.sh
# 또는 수동 (마스터 repo 루트에서):
cd studio && pnpm build && cp -r dist/ ../reveal-skill/skills/studio/dist/
# reveal-skill/은 submodule이므로 변경 후 해당 repo에서도 commit 필요
```

> **자동 동기화**: `.githooks/pre-commit` 훅이 설정되어 있어, studio/ 파일이 커밋에 포함되면 자동으로 빌드 → dist 동기화 → reveal-skill/skills/studio/dist/ 스테이징이 실행됩니다. 수동 동기화는 커밋 없이 테스트할 때만 필요합니다.

### Reveal 플러그인 테스트

```bash
cd reveal-skill
claude --plugin-dir .
# 또는
/plugin marketplace add .
```

### Submodule 관리

```bash
git submodule update --init          # 처음 클론 후
git submodule update --remote        # 최신으로 업데이트
```

---

## 핵심 타입

```ts
type ProjectFile = {
  css?: string               // exportMasterStylesheet() 결과
  deck: DeckConfig
  master: MasterConfig
}

type MasterConfig = {
  frame: FrameConfig
  layouts: Record<string, LayoutConfig>
  tokens: SlideTokens
}

type DeckConfig = { slides: SlideEntry[] }
type SlideEntry = { id: string; layoutId: string; slots: Record<string, string> }
```

---

## 아키텍처 원칙

1. **스킬은 독립 배포** — 각 스킬 repo는 자체 `.claude-plugin/` 포함, 독립 설치 가능
2. **Studio는 빌드 결과만 전달** — 스킬 repo에 dist/ 복사본 포함 (git tracked)
3. **슬라이드는 레이아웃을 모른다** — 슬롯에만 콘텐츠를 넣는다
4. **토큰 캐스케이드** — 글로벌 → 레이아웃 기본 → 사용자 오버라이드
5. **프로젝트 = 파일** — File System Access API, localStorage 미사용
6. **구조와 콘텐츠 분리** — Studio는 구조(레이아웃+텍스트)만, 리치 콘텐츠는 fill 스킬에서 대화형으로 추가

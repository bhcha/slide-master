# Slide Master

프레젠테이션을 위한 공유 디자인 시스템 — 슬라이드 마스터, 디자인 토큰, 덱 구조를 설계하고 reveal.js로 내보냅니다.

## Features

- **Visual Studio Editor** — 브라우저 기반 WYSIWYG 에디터로 디자인 토큰과 레이아웃 설계
- **Design Token System** — 색상, 타이포그래피, 간격, 반경을 토큰으로 관리, 레이아웃별 오버라이드 지원
- **4 Built-in Layouts** — Header/Body/Footer, Title Only, Two Column, Blank Canvas
- **Body Separation Architecture** — 구조(template)와 콘텐츠(body 파일)를 분리하여 안전한 편집 보장
- **AI-Powered Content** — Claude Code 플러그인으로 텍스트, 이미지, 테이블, 차트를 대화형으로 채움
- **Overflow Protection** — Puppeteer 기반 자동 overflow 검사 + 슬라이드 크기 제약 가이드
- **reveal.js Plugins** — Speaker Notes, Code Highlighting, Search, Chart.js 기본 포함

## Architecture

```
slide-master/                  ← 마스터 repo (이 저장소)
├── studio/                    ← submodule: React 에디터 (디자인 토큰 + 덱)
├── reveal-skill/              ← submodule: Claude Code 플러그인 (reveal.js 생성)
├── scripts/
│   └── sync-studio-dist.sh    ← Studio 빌드 → 플러그인 배포
├── .githooks/
│   └── pre-commit             ← Studio 변경 시 자동 빌드+배포
└── CLAUDE.md
```

| Repo | 역할 | 독립 배포 |
|------|------|----------|
| **slide-master** | 조율, 문서, 빌드 스크립트 | - |
| **slide-master-studio** | React 앱 (디자인 토큰 + 덱 편집기) | O (정적 빌드) |
| **slide-master-reveal** | Claude Code 플러그인 (reveal.js 생성) | O (플러그인 설치) |

## Quick Start

```bash
# 클론
git clone --recurse-submodules <repo-url>
cd slide-master

# Studio 개발
cd studio && pnpm install && pnpm dev
# → http://localhost:5173

# reveal 플러그인 로컬 테스트
cd reveal-skill && claude --plugin-dir .
```

## Workflow

```
1. /studio         → 에디터에서 마스터 설정 + 덱 구조 설계, .json 저장
2. /scaffold       → template + slides/*.html + styles.css 생성
3. /fill           → slides/slide-N-body.html 편집 (텍스트, 이미지, 테이블)
4. /enhance        → 차트, 애니메이션, 트랜지션, 배경 효과
5. /check          → overflow 자동 검사
6. /review         → 스크린샷 촬영 + 시각 검증
```

### 생성되는 프레젠테이션 구조

```
presentation/
├── index.template.html     ← 레이아웃 구조 (마커 보존)
├── index.html              ← assemble 결과 (최종 HTML)
├── styles.css              ← 디자인 토큰 CSS
└── slides/
    ├── slide-1-body.html   ← 콘텐츠 (fill이 편집)
    ├── slide-1-notes.html  ← 발표자 노트
    └── ...
```

## Studio

브라우저 기반 에디터로 두 가지 탭을 제공합니다:

**Master 탭**
- 4개 레이아웃 중 선택 후 Frame(헤더/푸터 구조) 설정
- Tokens(색상 11종, 타이포 6종, 간격 9종, 반경 3종) 편집
- 레이아웃별 토큰 오버라이드 (글로벌 → 레이아웃 기본 → 사용자 오버라이드)

**Deck 탭**
- 슬라이드 추가/삭제/복제/순서 변경
- 구조 슬롯(헤더, 푸터) 텍스트 입력
- Body와 나레이션은 프리뷰에 placeholder로 표시 → fill/enhance에서 채움

## Development

```bash
# Studio
cd studio
pnpm install
pnpm dev          # http://localhost:5173
pnpm test         # Vitest 단위 테스트
pnpm build        # → dist/

# Studio 빌드 → 플러그인 배포
./scripts/sync-studio-dist.sh

# Submodule 관리
git submodule update --init          # 처음 클론 후
git submodule update --remote        # 최신으로 업데이트
```

> Studio 파일이 커밋에 포함되면 `.githooks/pre-commit`이 자동으로 빌드 → dist 동기화를 실행합니다.

## Based On

reveal.js 스킬은 [ryanbbrown/revealjs-skill](https://github.com/ryanbbrown/revealjs-skill)을 기반으로 Slide Master 디자인 토큰 시스템에 맞게 재구성했습니다.

[팀관리](../팀관리.md)

# FE 기술 스택

이 문서는 `remotion-slidemaster` 프로젝트에서 실제로 사용하는 프론트엔드 기술만 정리한다.

## 프레임워크와 런타임

| 이름 | 버전 | 선택 이유 |
|:--|:--|:--|
| **Next.js** | `15.3.4 이상` | App Router 기반으로 에디터 UI, 토큰 프리뷰, API route, 서버/클라이언트 경계를 함께 관리하기 좋음. 필요 시 상위 버전으로 업데이트 가능 |
| **React** | `19.1.0 이상` | Next.js 15와 함께 사용하는 기본 UI 런타임 |
| **TypeScript** | `^5.8.3` | 슬라이드 마스터, 토큰, 레이아웃 슬롯을 타입으로 강하게 제한하기 위해 사용 |
| **Node.js** | `v22.14.0 권장` | 최신 환경 기준. 최소 버전은 Next.js 요구사항을 따른다 |

## 패키지 매니저

- `pnpm`

## 스타일과 UI

| 이름 | 버전 | 선택 이유 |
|:--|:--|:--|
| **Tailwind CSS** | `v4.1.0 이상` | 토큰 기반 스타일링과 빠른 UI 구성에 적합 |
| **ShadCN UI** | 최신 | 토큰 프리뷰, 설정 UI 같은 운영 화면을 빠르게 만들기 좋음 |

### 필요 시 추가 (현재 미설치)

| 이름 | 선택 이유 |
|:--|:--|
| **class-variance-authority** | 슬롯/컴포넌트 variant를 타입 안전하게 관리. Tailwind 도입 후 필요 시 추가 |
| **clsx** | 조건부 class 조합. Tailwind 도입 후 필요 시 추가 |

## 영상 및 슬라이드 렌더링

| 이름 | 버전 | 선택 이유 |
|:--|:--|:--|
| **remotion** | Next.js 및 Node 호환 범위 내 최신 | 슬라이드 마스터가 최종적으로 소비하는 영상 렌더 엔진 |
| **@remotion/player** | remotion과 동일 메이저 | Next.js 내부에서 슬라이드/영상 프리뷰를 제공 |

## 검증과 데이터 모델링

| 이름 | 버전 | 선택 이유 |
|:--|:--|:--|
| **Zod** | 프레임워크 호환 범위 내 최신 | 토큰, 슬라이드 스키마, 레이아웃 입력 검증 |

## 코드 표현

| 이름 | 버전 | 선택 이유 |
|:--|:--|:--|
| **Shiki** | 프레임워크 호환 범위 내 최신 | `CodeSlide` 코드 하이라이팅 품질 확보 |

## 테스트와 문서화

| 이름 | 버전 | 선택 이유 |
|:--|:--|:--|
| **Vitest** | 프레임워크 호환 범위 내 최신 | 토큰, schema, 유틸 테스트 |
| **Storybook** | 프레임워크 호환 범위 내 최신 | 레이아웃, 슬롯, 토큰 프리뷰 컴포넌트 검증 |

## 디자인 패턴

- `FSD(Feature-Sliced Design)` 참고
- `compound component pattern` 사용

적용 원칙:

- 초기 MVP에서는 과도한 분리를 피하고 `feature 중심`으로 적용한다.
- `MasterLayout.Header`, `MasterLayout.Body`, `MasterLayout.Footer` 같은 조합은 허용하되, 구조 파괴는 허용하지 않는다.

## 컨벤션

- `ESLint`
- `Prettier`
- `Husky`

### .prettierrc

```json
{
  "arrowParens": "always",
  "semi": false,
  "tabWidth": 2,
  "printWidth": 80,
  "singleQuote": true,
  "jsxSingleQuote": true,
  "trailingComma": "es5",
  "bracketSpacing": true,
  "endOfLine": "lf",
  "plugins": [
    "@trivago/prettier-plugin-sort-imports",
    "prettier-plugin-tailwindcss"
  ],
  "importOrder": [
    "^react$",
    "^next(.*)$",
    "^@storybook/react$",
    "^zod(.*)$",
    "^@/shared(.*)$",
    "^@/entities(.*)$",
    "^@/features(.*)$",
    "^@/components(.*)$",
    "^@/lib(.*)$",
    "^@/types(.*)$",
    "^@?\\w",
    "^[./]",
    "^.+\\.s?css$"
  ],
  "importOrderSortSpecifiers": true
}
```

### eslint.config.js

```js
import { FlatCompat } from '@eslint/eslintrc'
import typescriptSortKeys from 'eslint-plugin-typescript-sort-keys'
import { dirname } from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    plugins: {
      'typescript-sort-keys': typescriptSortKeys,
    },
    rules: {
      'typescript-sort-keys/interface': 'error',
      'typescript-sort-keys/string-enum': 'error',
    },
  },
  {
    ignores: ['node_modules/**/*'],
  },
]

export default eslintConfig
```

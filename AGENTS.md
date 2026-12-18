# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project Overview

This repository is a modern **Node.js + TypeScript (ESM)** starter template designed for clean architecture, strict type safety, fast testing, and bundled/obfuscated production builds.

- **Runtime**: Node.js `>=26.0.0` (see `.nvmrc`)
- **Module System**: Native ESM (`"type": "module"`, `module: "NodeNext"`)
- **Package Manager**: Yarn (`yarn.lock`)
- **Language**: TypeScript `^6.0.3` (strict mode; do **not** upgrade to TypeScript 7.x until `typescript-eslint` supports `>=7.0.0`)
- **Validation**: Zod v4 (`zod`)
- **Testing**: Vitest 5 (`vitest` + `@vitest/coverage-v8`, Vite 8 native `resolve.tsconfigPaths`)
- **Linting & Formatting**: ESLint 10 flat config (`eslint.config.mjs`) + Prettier 3 (`.prettierrc`) + Husky / `lint-staged`
- **Build Pipeline**: `tsc --noEmit` -> `tsup` (ESM bundle) -> `javascript-obfuscator` (`obfuscator.json`)

## Repository Structure

```text
.
├── src/
│   ├── config/          # Environment loading & Zod validation (env.ts)
│   ├── core/            # Process-level runtime setup & cross-cutting core utilities
│   ├── decorators/      # Native TC39 Stage 3 decorator types & reusable decorators
│   ├── modules/         # Feature / domain modules (vertical slices)
│   ├── shared/          # Pure shared helpers, types, and domain-agnostic utilities
│   ├── main.ts          # Application entry logic invoked by root.ts
│   └── root.ts          # Bootstrapper (dotenv, BigInt JSON, signal handlers, error exit)
├── tests/               # Unit & integration tests mirroring src/ structure
├── .github/workflows/   # GitHub Actions CI workflow (ci.yml)
├── .gitlab-ci.yml       # GitLab CI/CD pipeline (validate -> test -> build)
├── .env.example         # Template of all supported environment variables
├── Dockerfile           # Multi-stage Node 26 Alpine production image
├── eslint.config.mjs    # ESLint 10 flat config using defineConfig + projectService
├── obfuscator.json      # Production obfuscation settings
├── tsconfig.json        # Strict TS 6 config (noEmit, ES2024, NodeNext, path aliases)
├── tsup.config.ts       # Bundler config (entry: src/root.ts, ESM, target: node26)
└── vitest.config.ts     # Vitest config with native tsconfigPaths & v8 coverage
```

## Path Aliases & Import Rules

Always prefer the configured `tsconfig.json` path aliases over deep relative imports (`../../..`):

| Alias           | Target               |
| --------------- | -------------------- |
| `@config/*`     | `./src/config/*`     |
| `@core/*`       | `./src/core/*`       |
| `@decorators/*` | `./src/decorators/*` |
| `@modules/*`    | `./src/modules/*`    |
| `@shared/*`     | `./src/shared/*`     |

**Import conventions:**

1. Include explicit `.ts` extensions on internal imports (e.g., `import { parseEnv } from '@config/env.ts';`) because `moduleResolution: "NodeNext"` and `allowImportingTsExtensions: true` are enabled.
2. Always use `import type` (or inline `type` imports) for type-only imports — enforced by both `verbatimModuleSyntax: true` and `@typescript-eslint/consistent-type-imports`.

## Commands

| Command              | Purpose                                                    |
| -------------------- | ---------------------------------------------------------- |
| `yarn start:dev`     | Run in watch mode with `tsx`                               |
| `yarn typecheck`     | Run TypeScript type checking (`tsc --noEmit`)              |
| `yarn lint`          | Check ESLint rules across the project                      |
| `yarn lint:fix`      | Auto-fix ESLint issues                                     |
| `yarn format`        | Format all files with Prettier                             |
| `yarn format:check`  | Verify Prettier formatting without modifying files         |
| `yarn test`          | Run Vitest suite once                                      |
| `yarn test:watch`    | Run Vitest in watch mode                                   |
| `yarn test:coverage` | Run Vitest with V8 coverage report                         |
| `yarn build`         | Typecheck, bundle with `tsup`, and obfuscate `dist/`       |
| `yarn start`         | Run the built bundle (`node dist/root.js`)                 |
| `yarn execute`       | Full pipeline: typecheck -> lint -> test -> build -> start |

## Architectural & Coding Standards

### TypeScript Strictness

- `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noImplicitReturns`, and `noFallthroughCasesInSwitch` are all enabled.
- Never use `any`; prefer `unknown` with narrowing, generics, or Zod schemas.
- Prefix intentionally unused parameters or variables with `_`.

### Decorators (TC39 Stage 3 Only)

- This project uses **native TC39 Stage 3 decorator types** (`src/decorators/types.ts`).
- **Do NOT enable** `experimentalDecorators` or `emitDecoratorMetadata` in `tsconfig.json`.
- Use the helper types defined in `src/decorators/types.ts` (`ClassDecoratorFn`, `MethodDecoratorFn`, `FieldDecoratorFn`, `DecoratorFactory`, etc.).
- Note: `tsx`/`tsup` (esbuild) and `vitest` (Vite 8 / Oxc) do not lower TC39 Stage 3 `@decorator` syntax by default; prefer explicit function composition or configure a Stage 3 transformer if runtime `@decorator` syntax is needed.

### Environment Variables & Secrets

- Load `.env` once at the top of `src/root.ts` via `import 'dotenv/config'`.
- Define and validate all environment variables in `src/config/env.ts` using Zod v4 (`envSchema`).
- Whenever you add, rename, or remove an environment variable, update both `src/config/env.ts` and `.env.example` (and its unit tests in `tests/config/env.test.ts`).
- Never commit `.env`, `.env.local`, credentials, API keys, or secrets.

### Zod v4 Usage

- Use Zod v4 APIs (`z.email()`, `z.url()`, `z.uuid()`, `z.prettifyError()`, etc.) instead of deprecated Zod v3 patterns.

### Bootstrap vs. Application Logic

- Keep `src/root.ts` focused exclusively on process startup, global runtime hooks (e.g., `registerBigIntJson`, signal handlers), and top-level error catching.
- Place application orchestration in `src/main.ts` and domain logic inside `src/modules/<feature>/`.

### Testing Guidelines

- Mirror `src/` paths inside `tests/` using `*.test.ts` or `*.spec.ts`.
- Vitest globals (`describe`, `it`, `expect`, `vi`, `beforeEach`, `afterEach`) are enabled globally — no need to import them unless preferred.
- Keep modules pure and dependency-injectable (e.g., `parseEnv(source)` accepts an explicit env object) so unit tests remain fast and isolated.

## Verification Checklist for Agents

Before considering any task complete:

1. Run `yarn typecheck` — must pass with 0 errors.
2. Run `yarn lint` — must pass with 0 errors/warnings.
3. Run `yarn format:check` — must pass with all files formatted.
4. Run `yarn test` — all unit tests must pass.
5. Run `yarn build` (and `yarn start` if runtime behavior changed) when touching build config, entry points, or dependencies.
6. Keep `AGENTS.md`, `README.md`, and `.env.example` updated when changing project architecture, scripts, dependencies, or environment variables.

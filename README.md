![Logo](https://miro.medium.com/v2/resize:fit:900/1*rVjj_JOGVJIS8pGEJVrLww.png)

# Mockop: Node.js + TypeScript Template

Plantilla moderna de **Node.js + TypeScript (ESM)** configurada con tipado estricto (TypeScript 6), validación con Zod v4, ESLint 10, Prettier 3, Vitest 5, empaquetado con tsup 9, ofuscación de producción, hooks con Husky y despliegue multi-stage con Docker.

Desarrollado por [Daniel Campaz](https://github.com/DanielCampaz).

---

## Requisitos previos

- **Node.js** `>=26.0.0` (versión fijada en `.nvmrc`, puedes usar `nvm use` / `fnm use`).
- **Yarn** (`yarn.lock`).
- **Docker** (opcional, para construir y ejecutar la imagen de producción).

---

## Guía de uso paso a paso

### 1. Instalar dependencias

```bash
yarn install
```

> Al instalar, el script `prepare` inicializa automáticamente **Husky** para activar el hook `pre-commit` (`.husky/pre-commit`), que ejecuta `lint-staged` (ESLint + Prettier) sobre los archivos en staging antes de cada commit.

### 2. Configurar variables de entorno

Copia `.env.example` a `.env` y ajusta los valores según tu entorno:

```bash
cp .env.example .env
```

Variables soportadas por defecto:

| Variable    | Valores permitidos                      | Valor por defecto          | Descripción                    |
| ----------- | --------------------------------------- | -------------------------- | ------------------------------ |
| `NODE_ENV`  | `development` \| `test` \| `production` | `development`              | Entorno de ejecución de la app |
| `APP_NAME`  | Cualquier cadena no vacía               | `mockop-nodejs-typescript` | Nombre identificador de la app |
| `LOG_LEVEL` | `debug` \| `info` \| `warn` \| `error`  | `info`                     | Nivel mínimo de logs           |

**¿Cómo agregar una nueva variable de entorno?**

1. Declárala y valídala en `src/config/env.ts` dentro de `envSchema` (Zod v4).
2. Documéntala en `.env.example`.
3. Agrega o actualiza el caso correspondiente en `tests/config/env.test.ts`.

### 3. Ejecutar en modo desarrollo

```bash
yarn start:dev
```

Ejecuta `src/root.ts` con `tsx watch`, recargando automáticamente ante cualquier cambio en los archivos.

### 4. Agregar nuevos módulos y código

La arquitectura sigue una separación limpia por responsabilidades:

- **`src/root.ts`**: Bootstrap del proceso (carga `.env`, registra serialización de `BigInt` en JSON, maneja señales `SIGINT`/`SIGTERM` y captura errores fatales). **No colocar lógica de negocio aquí.**
- **`src/main.ts`**: Orquestación principal de la aplicación.
- **`src/config/`**: Carga y validación de configuración/variables de entorno.
- **`src/core/`**: Utilidades transversales de infraestructura o ciclo de vida del runtime.
- **`src/decorators/`**: Tipos y utilidades para decoradores nativos TC39 Stage 3.
- **`src/modules/`**: Módulos de dominio/funcionalidad (vertical slices, p. ej. `src/modules/users/`).
- **`src/shared/`**: Helpers puros, constantes y tipos compartidos independientes del dominio.
- **`tests/`**: Pruebas unitarias y de integración replicando la estructura de `src/`.

#### Alias de rutas e importaciones

Usa siempre los alias definidos en `tsconfig.json` en lugar de rutas relativas profundas:

| Alias           | Ruta destino         |
| --------------- | -------------------- |
| `@config/*`     | `./src/config/*`     |
| `@core/*`       | `./src/core/*`       |
| `@decorators/*` | `./src/decorators/*` |
| `@modules/*`    | `./src/modules/*`    |
| `@shared/*`     | `./src/shared/*`     |

**Convenciones obligatorias de TypeScript ESM (`NodeNext`):**

- Incluye la extensión `.ts` en importaciones internas: `import { parseEnv } from '@config/env.ts';`
- Usa `import type` para importaciones solo de tipos: `import type { Env } from '@config/env.ts';`

### 5. Validar calidad, formato y pruebas

```bash
yarn typecheck       # Verifica tipos con TypeScript (tsc --noEmit)
yarn lint            # Analiza reglas de ESLint
yarn format:check    # Comprueba formato con Prettier
yarn test            # Ejecuta la suite de Vitest una vez
yarn test:coverage   # Ejecuta Vitest con reporte de cobertura V8
```

### 6. Compilar y ejecutar en producción

```bash
yarn build           # typecheck -> bundle ESM con tsup -> ofuscación en dist/
yarn start           # Ejecuta node dist/root.js
```

También puedes correr todo el flujo de verificación + build + ejecución en un solo comando:

```bash
yarn execute
```

### 7. Construir y ejecutar con Docker

El `Dockerfile` usa un build multi-stage sobre `node:26-alpine`, instala solo dependencias de producción en la imagen final y ejecuta el proceso con el usuario sin privilegios `node`:

```bash
docker build -t mockop-nodejs-typescript .
docker run --rm --env-file .env mockop-nodejs-typescript
```

---

## Estructura del proyecto

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml           # Pipeline de CI en GitHub Actions
├── .husky/
│   └── pre-commit           # Hook pre-commit que ejecuta lint-staged
├── .vscode/
│   └── settings.json        # Formato automático con Prettier y fixes de ESLint al guardar
├── src/
│   ├── config/
│   │   └── env.ts           # Esquema y validación de variables de entorno con Zod v4
│   ├── core/
│   │   └── bigint-json.ts   # Soporte de BigInt en JSON.stringify
│   ├── decorators/
│   │   └── types.ts         # Tipos nativos TC39 Stage 3 para decoradores
│   ├── modules/             # Módulos de dominio
│   ├── shared/              # Utilidades y tipos compartidos
│   ├── main.ts              # Punto de entrada lógico de la aplicación
│   └── root.ts              # Bootstrapper del proceso
├── tests/
│   ├── config/              # Pruebas de configuración
│   ├── core/                # Pruebas de utilidades core
│   ├── decorators/          # Pruebas de tipos de decoradores
│   ├── modules/             # Pruebas de módulos
│   └── shared/              # Pruebas de utilidades compartidas
├── .dockerignore            # Exclusiones del contexto de build Docker
├── .env.example             # Plantilla de variables de entorno
├── .gitignore               # Archivos ignorados por Git
├── .gitlab-ci.yml           # Pipeline de CI/CD en GitLab CI
├── .nvmrc                   # Versión recomendada de Node.js (26)
├── .prettierignore          # Rutas ignoradas por Prettier
├── .prettierrc              # Reglas de formato de Prettier
├── AGENTS.md                # Guía técnica para agentes de IA
├── Dockerfile               # Imagen multi-stage de producción
├── eslint.config.mjs        # Configuración flat de ESLint 10
├── obfuscator.json          # Reglas de ofuscación para dist/
├── package.json             # Manifiesto, scripts y dependencias
├── tsconfig.json            # Configuración estricta de TypeScript 6
├── tsup.config.ts           # Configuración del bundler ESM
└── vitest.config.ts         # Configuración de Vitest 5 y cobertura V8
```

---

## ¿Qué hace cada dependencia?

### Dependencias de producción (`dependencies`)

| Paquete  | Versión    | ¿Qué hace?                                                                                                                     |
| -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `dotenv` | `^18.0.10` | Carga automáticamente las variables definidas en el archivo `.env` dentro de `process.env` al arrancar (`src/root.ts`).        |
| `zod`    | `^4.6.7`   | Librería de validación de esquemas e inferencia estática de tipos en TypeScript; se usa para validar `env` y datos de entrada. |

### Dependencias de desarrollo (`devDependencies`)

#### Lenguaje, tipos y ejecución

| Paquete       | Versión    | ¿Qué hace?                                                                                                                                                |
| ------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `typescript`  | `^6.0.3`   | Compilador y verificador de tipos de TypeScript (`yarn typecheck`). Se mantiene en `6.x` hasta que `typescript-eslint` soporte oficialmente TypeScript 7. |
| `@types/node` | `^26.6.12` | Definiciones de tipos TypeScript para todas las APIs nativas de Node.js 26 (`process`, `fs`, `crypto`, señales, etc.).                                    |
| `tsx`         | `^4.23.16` | Ejecutor rápido de archivos `.ts` con soporte ESM y modo watch (`yarn start:dev`) sin necesidad de compilar manualmente antes.                            |

#### Build y protección del código

| Paquete                 | Versión   | ¿Qué hace?                                                                                                                                       |
| ----------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tsup`                  | `^9.0.0`  | Empaquetador ultrarrápido que compila `src/root.ts` a un bundle ESM optimizado, minificado y con tree-shaking en `dist/` (`tsup.config.ts`).     |
| `javascript-obfuscator` | `^5.12.1` | Ofusca el código JavaScript generado en `dist/` según `obfuscator.json` (aplanamiento de flujo, array de strings y autodefensa) para producción. |

#### Pruebas y cobertura

| Paquete               | Versión  | ¿Qué hace?                                                                                                                                   |
| --------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `vitest`              | `^5.1.2` | Framework de pruebas unitarias y de integración rápido con soporte nativo de TypeScript, ESM y globals (`describe`, `it`, `expect`, `vi`).   |
| `vite`                | `^8.4.4` | Motor subyacente de Vitest 5; provee resolución nativa de alias de `tsconfig.json` mediante `resolve.tsconfigPaths: true` sin plugins extra. |
| `@vitest/coverage-v8` | `^5.1.2` | Proveedor nativo de cobertura de código basado en el motor V8 de Node.js para `yarn test:coverage` (reportes `text` y `lcov`).               |

#### Linting, formato y Git hooks

| Paquete                  | Versión    | ¿Qué hace?                                                                                                                                     |
| ------------------------ | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `eslint`                 | `^10.17.0` | Analizador estático de código con soporte de flat config (`eslint.config.mjs`) para detectar errores, código muerto y malas prácticas.         |
| `@eslint/js`             | `^10.0.1`  | Conjunto oficial de reglas base recomendadas de JavaScript para ESLint 10 (`js.configs.recommended`).                                          |
| `typescript-eslint`      | `^8.76.0`  | Parser y reglas de ESLint con conciencia de tipos para TypeScript (`projectService: true`, `consistent-type-imports`, `no-unused-vars`, etc.). |
| `eslint-config-prettier` | `^10.2.0`  | Desactiva cualquier regla de formato en ESLint que pueda entrar en conflicto con Prettier.                                                     |
| `prettier`               | `^3.10.3`  | Formateador automático de código para `.ts`, `.mjs`, `.json` y `.md` siguiendo las reglas de `.prettierrc`.                                    |
| `husky`                  | `^9.1.7`   | Gestiona los Git hooks del repositorio (`.husky/pre-commit`) de forma reproducible al ejecutar `yarn install`.                                 |
| `lint-staged`            | `^17.7.0`  | Ejecuta ESLint y Prettier únicamente sobre los archivos modificados en staging antes de confirmar un commit, manteniendo los commits rápidos.  |

---

## Scripts disponibles

| Script                 | Comando ejecutado                                                      | Descripción                                                       |
| ---------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `yarn prepare`         | `husky`                                                                | Instala los Git hooks de Husky (se corre al hacer `yarn install`) |
| `yarn start:dev`       | `tsx watch src/root.ts`                                                | Inicia la app en modo desarrollo con recarga automática           |
| `yarn typecheck`       | `tsc --noEmit`                                                         | Verifica tipos con TypeScript sin emitir archivos                 |
| `yarn lint`            | `eslint .`                                                             | Ejecuta ESLint en todo el proyecto                                |
| `yarn lint:fix`        | `eslint . --fix`                                                       | Ejecuta ESLint corrigiendo problemas automáticamente              |
| `yarn format`          | `prettier --write .`                                                   | Formatea todos los archivos soportados con Prettier               |
| `yarn format:check`    | `prettier --check .`                                                   | Verifica el formato sin modificar archivos                        |
| `yarn test`            | `vitest run`                                                           | Ejecuta todas las pruebas una vez                                 |
| `yarn test:watch`      | `vitest`                                                               | Ejecuta las pruebas en modo interactivo/watch                     |
| `yarn test:coverage`   | `vitest run --coverage`                                                | Ejecuta las pruebas generando el reporte de cobertura V8          |
| `yarn build`           | `yarn typecheck && yarn build:tsup && yarn build:obfuscate`            | Valida tipos, genera el bundle en `dist/` y lo ofusca             |
| `yarn build:tsup`      | `tsup`                                                                 | Genera únicamente el bundle ESM en `dist/`                        |
| `yarn build:obfuscate` | `javascript-obfuscator dist --output dist --config obfuscator.json`    | Aplica la ofuscación sobre `dist/`                                |
| `yarn start`           | `node dist/root.js`                                                    | Ejecuta el bundle compilado de producción                         |
| `yarn execute`         | `yarn typecheck && yarn lint && yarn test && yarn build && yarn start` | Pipeline completo de validación, compilación y arranque           |

---

## CI/CD (GitHub Actions y GitLab CI)

La plantilla incluye pipelines listos para usar en ambos proveedores:

- **GitHub Actions** (`.github/workflows/ci.yml`): se ejecuta automáticamente en `push` sobre cualquier rama (`'**'`) y de forma manual (`workflow_dispatch`). Corre en paralelo `quality` (`typecheck`, `lint`, `format:check`) y `test` (`test:coverage` con artefacto `coverage/`), seguido de `build` (`yarn build` + smoke test `yarn start` + artefacto `dist/`) y validación de imagen en `docker` (`docker build`).
- **GitLab CI/CD** (`.gitlab-ci.yml`): se ejecuta en cualquier rama (`$CI_COMMIT_BRANCH`), tags, Merge Requests (evitando pipelines duplicados) y ejecución manual (`web`). Define las etapas `validate` (`typecheck`, `lint`, `format:check`), `test` (`test:coverage` con extracción automática de porcentaje de cobertura y artefacto `coverage/`) y `build` (`yarn build` + `yarn start` + artefacto `dist/`, más un job manual `docker:build` con Docker-in-Docker).

---

## Agentes de IA

Si trabajas en este proyecto con asistentes o agentes de IA (Antigravity, Claude Code, Codex, Cursor, Copilot, etc.), consulta [AGENTS.md](./AGENTS.md) para ver las reglas de arquitectura, alias de rutas, convenciones de TypeScript estricto, manejo de variables de entorno y checklist de verificación.

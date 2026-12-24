# @nimoh-digital-solutions/create-nimoh-app

## 1.5.0

### Minor Changes

- 63936a3: In a full project, the backend knows how to open the mobile app from the links in its emails. The checks of the mobile template are only kept in an app that stands on its own, because GitHub ignores them in a subfolder.
- 5b70ccb: `packages/shared` now comes from the mobile template instead of a second copy inside this package. The containers of the web app can read it, and it uses the zod version of the app that imports it.
- b07c807: Every project now gets a working CI workflow in its root. Before, only projects with a mobile app had one, and three of its four jobs failed. The workflows of `backend/` and `frontend/`, which GitHub ignores, are gone.
- f33d62a: New projects record the template commit they started from in `.nimoh-template.json`, so you can see what changed in the template since. `--template-ref` starts from another branch or tag. `create-nimoh-app` installs a backend version that fits the templates and always runs the newest scaffolders.

## 1.4.5

### Patch Changes

- 6499992: Fix blank page when FE runs in Docker with port offset: skip Vite port patch when Docker is enabled (container always listens on 3000, Docker maps the host port). Also give FE docker-compose a distinct project name (-fe suffix) to prevent BE docker-down from killing FE containers.

## 1.4.4

### Patch Changes

- 38f9433: Add --no-git flag to create-tast-app and pass it from create-nimoh-app so sub-scaffolders don't create .git directories — git init only happens at the monorepo root

## 1.4.3

### Patch Changes

- 250034e: Preserve underscores in project names — `my_app` now stays `my_app` instead of being converted to `my-app`

## 1.4.2

### Patch Changes

- e1b6398: Clean up project directory on scaffold failure instead of leaving partial files behind

## 1.4.1

### Patch Changes

- 0df751b: Fix: remove mobile_app_scheme from backend scaffold config (it's a runtime env var, not a CLI scaffold key)

## 1.4.0

### Minor Changes

- a49460d: Add `--mobile` flag to scaffold a full-stack project with Expo mobile app
  - New `--mobile` flag (and interactive prompt) to include an Expo (React Native) mobile app
  - Scaffolds `packages/shared/` with TypeScript types, Zod schemas, i18n, constants, and utils
  - Invokes `create-tast-mobile-app` to clone and configure the mobile template
  - Patches FE Dockerfile to include shared package in Docker builds
  - Passes `use_mobile`, `use_push`, `mobile_app_scheme` to backend scaffolding
  - Generates `.github/workflows/ci.yml` and `.github/dependabot.yml` when mobile is active
  - Mobile sections added to root `.gitignore`, `Makefile`, `README.md`, `.env.example`
  - Added `--help` and `--version` flags

## 1.3.0

### Minor Changes

- 00d64da: Add `--ai-helpers` flag to scaffold AI helper assets alongside the full-stack project
  - Opt-in via `--ai-helpers` flag or interactive prompt
  - Syncs agents, skills, instructions, prompts, and workflows into `.github` and `.claude`
  - Non-fatal: prints manual sync command if the download fails

## 1.2.0

### Minor Changes

- 8e48d1d: feat: scaffolder improvements — non-interactive mode, workflow patching, expanded summary
  - Add --yes/-y flag for non-interactive scaffolding (CI-friendly)
  - Patch FE GitHub workflow files for standalone projects (ci.yml + release.yml)
  - Clean monorepo-specific .gitignore entries and remove commitlint.config.js
  - Generate root .env.example with shared APP_NAME variable
  - Expand summary with all ports (PostgreSQL, Redis, prod) and root Makefile commands
  - Generate root README.md with ports table and quick-start instructions
  - Add patchReplace() utility with mismatch warnings for safer template patching
  - Add graceful error handling to root git init
  - Log warnings when hoistDirectory skips existing files

### Patch Changes

- e5a4651: fix: pass offset-aware frontend_url to backend CLI config so CORS_ALLOWED_ORIGINS and FRONTEND_URL match the actual FE dev port when a port offset is used

## 1.1.2

### Patch Changes

- cdadb86: fix: preserve Django app directory when hoisting backend files (name collision with project slug)

## 1.1.1

### Patch Changes

- 8bfcdac: fix: hoist backend project files to backend/ instead of nesting under backend/<slug>/

## 1.1.0

### Minor Changes

- cd8dcdf: New package: full-stack project scaffolder (Django BE + React FE)
  - `npx @nimoh-digital-solutions/create-nimoh-app` scaffolds a complete project with `backend/` and `frontend/` directories
  - Checks prerequisites (Python ≥3.12, Node ≥18, git)
  - Asks shared values (project name, port offset) once, passes them to both sub-CLIs
  - Creates `.venv` inside `backend/`, installs `nimoh-be-django-base[cli]`, runs `nimoh-base init` interactively
  - Runs `create-tast-app` interactively for the frontend
  - Initialises a single git repo at the project root

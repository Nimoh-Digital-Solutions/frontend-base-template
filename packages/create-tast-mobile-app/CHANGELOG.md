# @nimoh-digital-solutions/create-tast-mobile-app

## 0.3.0

### Minor Changes

- a8e5ee7: An app created on its own keeps its shared types and schemas; it used to refer to a folder that did not exist. In a larger project, `--shared-dir ../packages/shared` moves them next to the app.
- f33d62a: New projects record the template commit they started from in `.nimoh-template.json`, so you can see what changed in the template since. `--template-ref` starts from another branch or tag. `create-nimoh-app` installs a backend version that fits the templates and always runs the newest scaffolders.

### Patch Changes

- 63936a3: In a full project, the backend knows how to open the mobile app from the links in its emails. The checks of the mobile template are only kept in an app that stands on its own, because GitHub ignores them in a subfolder.

## 0.2.2

### Patch Changes

- 360cc30: Create .env from .env.example during scaffold so the mobile app runs out of the box with correct EXPO_PUBLIC_API_URL

## 0.2.0

### Minor Changes

- a49460d: New package: CLI to scaffold an Expo (React Native) mobile app from the react-native-base-template
  - `npx @nimoh-digital-solutions/create-tast-mobile-app <name>` clones the template, strips bundled shared/, adjusts @shared/\* paths for monorepo layout, replaces tokens, and cleans up artifacts
  - Supports `--yes` (non-interactive), `--no-git`, `--no-install`, `--port-offset`, `--bundle-id` flags
  - Designed for standalone use or as the mobile scaffolder called by `create-nimoh-app --mobile`

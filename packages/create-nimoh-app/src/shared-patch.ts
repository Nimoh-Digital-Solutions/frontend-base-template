import path from 'path';
import { exists, logOk, logStep, logWarn, readText, writeText } from './utils.js';

/**
 * After both FE and mobile are scaffolded, verify and patch cross-platform
 * references so `packages/shared/` is consumable from both.
 *
 * Key patches:
 * 1. Give the web app's containers access to `packages/shared/`
 * 2. Verify FE tsconfig/vite @shared aliases exist (should be from template)
 * 3. Verify mobile tsconfig/babel/metro @shared paths are monorepo-relative
 * 4. Give the backend the link scheme of the app
 */
export function patchSharedReferences(projectRoot: string): void {
  logStep('Patching shared package references');

  patchFrontendDocker(projectRoot);
  verifyFrontendSharedAlias(projectRoot);
  verifyMobileSharedPaths(projectRoot);
  connectBackendToApp(projectRoot);
}

/** Tell the backend how to open the app from the links in its emails. */
function connectBackendToApp(projectRoot: string): void {
  const app = JSON.parse(readText(path.join(projectRoot, 'mobile', 'app.json'))) as {
    expo: { scheme: string };
  };
  for (const name of ['.env', '.env.example']) {
    const file = path.join(projectRoot, 'backend', name);
    if (!exists(file)) continue;
    const text = readText(file);
    if (!/^MOBILE_APP_SCHEME=$/m.test(text)) {
      logWarn(`Set MOBILE_APP_SCHEME to ${app.expo.scheme} in backend/${name}`);
      continue;
    }
    writeText(file, text.replace(/^MOBILE_APP_SCHEME=$/m, `MOBILE_APP_SCHEME=${app.expo.scheme}`));
  }
  logOk('Backend opens the app from its emails');
}

// ─── 1. Frontend containers ─────────────────────────────────────────────────

/**
 * `packages/shared/` is outside the build context of the web app (`frontend/`),
 * so Docker gets it as a second context named `shared`. It lands in
 * `/packages/shared`, where the `@shared` alias points from `/app`.
 */
function patchFrontendDocker(projectRoot: string): void {
  const frontendDir = path.join(projectRoot, 'frontend');

  patch(
    path.join(frontendDir, 'Dockerfile'),
    '# Copy project files\nCOPY . .\n',
    '# Copy the shared types and schemas. docker-compose.yml passes this context; without\n' +
      '# compose: docker build --build-context shared=../packages/shared .\n' +
      'COPY --from=shared . /packages/shared/\n\n' +
      '# Copy project files\nCOPY . .\n',
  );

  const composePath = path.join(frontendDir, 'docker-compose.yml');
  patch(composePath, '      - .:/app\n', '      - .:/app\n      - ../packages/shared:/packages/shared:ro\n');
  patch(
    composePath,
    '      context: .\n      dockerfile: Dockerfile\n',
    '      context: .\n      dockerfile: Dockerfile\n      additional_contexts:\n        shared: ../packages/shared\n',
  );
}

function patch(filePath: string, search: string, replacement: string): void {
  const name = `frontend/${path.basename(filePath)}`;
  if (!exists(filePath)) {
    logWarn(`${name} not found — skipping`);
    return;
  }
  const content = readText(filePath);
  if (!content.includes(search)) {
    logWarn(`${name} — nothing to patch; give the container access to packages/shared yourself`);
    return;
  }
  writeText(filePath, content.replace(search, replacement));
  logOk(`${name} — can use packages/shared`);
}

// ─── 2. Frontend @shared alias verification ─────────────────────────────────

function verifyFrontendSharedAlias(projectRoot: string): void {
  const tsconfigPath = path.join(projectRoot, 'frontend', 'tsconfig.json');
  if (!exists(tsconfigPath)) return;

  const content = readText(tsconfigPath);
  if (content.includes('@shared/*')) {
    logOk('Frontend tsconfig.json — @shared/* alias present');
  } else {
    logWarn('Frontend tsconfig.json — @shared/* alias not found; FE may not resolve shared types');
  }

  const vitePath = path.join(projectRoot, 'frontend', 'vite.config.ts');
  if (exists(vitePath)) {
    const viteContent = readText(vitePath);
    if (viteContent.includes('@shared')) {
      logOk('Frontend vite.config.ts — @shared alias present');
    } else {
      logWarn('Frontend vite.config.ts — @shared alias not found');
    }
  }
}

// ─── 3. Mobile @shared path verification ─────────────────────────────────────

function verifyMobileSharedPaths(projectRoot: string): void {
  const mobileDir = path.join(projectRoot, 'mobile');
  if (!exists(mobileDir)) return;

  const tsconfigPath = path.join(mobileDir, 'tsconfig.json');
  if (exists(tsconfigPath)) {
    const content = readText(tsconfigPath);
    if (content.includes('../packages/shared')) {
      logOk('Mobile tsconfig.json — @shared/* points to ../packages/shared');
    } else {
      logWarn('Mobile tsconfig.json — @shared/* path may not be correct');
    }
  }

  const babelPath = path.join(mobileDir, 'babel.config.js');
  if (exists(babelPath)) {
    const content = readText(babelPath);
    if (content.includes('../packages/shared')) {
      logOk('Mobile babel.config.js — @shared alias points to ../packages/shared');
    } else {
      logWarn('Mobile babel.config.js — @shared alias may not be correct');
    }
  }

  const metroPath = path.join(mobileDir, 'metro.config.js');
  if (exists(metroPath)) {
    const content = readText(metroPath);
    if (content.includes("'..', 'packages', 'shared'") || content.includes("'..', 'packages'")) {
      logOk('Mobile metro.config.js — watchFolders includes ../packages/shared');
    } else {
      logWarn('Mobile metro.config.js — watchFolders may not include shared package');
    }
  }
}

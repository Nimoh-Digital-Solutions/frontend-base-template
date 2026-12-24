import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import { patchSharedReferences } from '../shared-patch.js';

const template = path.resolve(__dirname, '../../../..');
let projectRoot: string;

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  projectRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'nimoh-shared-'));
  fs.mkdirSync(path.join(projectRoot, 'frontend'));
});

afterEach(() => {
  vi.restoreAllMocks();
  fs.rmSync(projectRoot, { recursive: true, force: true });
});

it('gives the containers of the web app access to packages/shared', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  for (const file of ['Dockerfile', 'docker-compose.yml', 'tsconfig.json', 'vite.config.ts']) {
    fs.copyFileSync(path.join(template, file), path.join(projectRoot, 'frontend', file));
  }

  patchSharedReferences(projectRoot);

  const read = (file: string) => fs.readFileSync(path.join(projectRoot, 'frontend', file), 'utf-8');
  const dockerfile = read('Dockerfile');
  expect(dockerfile).toContain('COPY --from=shared . /packages/shared/');
  expect(dockerfile.indexOf('COPY --from=shared')).toBeLessThan(dockerfile.indexOf('RUN yarn build'));
  expect(read('docker-compose.yml')).toContain('        shared: ../packages/shared\n');
  expect(read('docker-compose.yml')).toContain('- ../packages/shared:/packages/shared:ro');
  // Every replacement still matches the template
  expect(warn).not.toHaveBeenCalled();
});

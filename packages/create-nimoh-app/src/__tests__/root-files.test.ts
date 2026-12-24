import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createRootFiles } from '../root-files.js';

let projectRoot: string;

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  projectRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'nimoh-root-'));
});

afterEach(() => {
  vi.restoreAllMocks();
  fs.rmSync(projectRoot, { recursive: true, force: true });
});

const read = (file: string) => fs.readFileSync(path.join(projectRoot, file), 'utf-8');
const create = (includeMobile: boolean) =>
  createRootFiles({ projectName: 'my-app', portOffset: 0, projectRoot, includeMobile });

describe('CI', () => {
  it('checks the backend and web app of a project without a mobile app', () => {
    fs.mkdirSync(path.join(projectRoot, 'backend', '.github', 'workflows'), { recursive: true });
    create(false);

    const ci = read('.github/workflows/ci.yml');
    expect(ci).toMatch(/^ {2}backend:$/m);
    expect(ci).toMatch(/^ {2}frontend:$/m);
    expect(ci).not.toMatch(/^ {2}(mobile|shared):$/m);
    expect(ci).toContain('TEST_DATABASE_URL: postgresql://my_app:');
    expect(ci).toContain('group: ${{ github.workflow }}');
    expect(read('.github/dependabot.yml')).not.toContain('/mobile');
    expect(fs.existsSync(path.join(projectRoot, 'backend', '.github'))).toBe(false);
  });

  it('also checks the mobile app and shared package', () => {
    create(true);

    expect(read('.github/workflows/ci.yml')).toMatch(/^ {2}mobile:$/m);
    expect(read('.github/workflows/ci.yml')).toMatch(/^ {2}shared:$/m);
    expect(read('.github/dependabot.yml')).toContain('/mobile');
  });
});

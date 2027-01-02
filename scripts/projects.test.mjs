import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('lists public Pages projects including fizz and skips ineligible repos', async () => {
  const cwd = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), 'portfolio-'));
  const fetch = globalThis.fetch;
  try {
    process.chdir(dir);
    globalThis.fetch = async (url) => {
      if (url.endsWith('/readme')) return new Response('Example');
      const repo = { has_pages: true, pushed_at: '2026-01-01' };
      return Response.json([
        { ...repo, name: 'gram' },
        { ...repo, name: 'fizz', pushed_at: '2026-01-02' },
        { ...repo, name: 'sweeneyngo.github.io' },
        { ...repo, name: 'private', private: true },
        { ...repo, name: 'fork', fork: true },
        { ...repo, name: 'archived', archived: true },
        { ...repo, name: 'no-pages', has_pages: false },
      ]);
    };
    await import('./fetch-projects.mjs');
    const projects = JSON.parse(readFileSync('src/data/projects.json', 'utf8'));
    assert.deepEqual(
      projects.map((project) => project.name),
      ['fizz', 'gram'],
    );
    assert.equal(projects[0].url, 'https://ifuxyl.dev/fizz/');
  } finally {
    globalThis.fetch = fetch;
    process.chdir(cwd);
    rmSync(dir, { recursive: true });
  }
});

import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('owner-only Fizz is absent from the public project list', async () => {
  const cwd = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), 'portfolio-'));
  const fetch = globalThis.fetch;
  try {
    process.chdir(dir);
    globalThis.fetch = async (url) => {
      if (url.endsWith('/readme')) return new Response('Example');
      return Response.json(['gram', 'Fizz', 'fizz', 'sweeneyngo.github.io'].map(name => ({ name, has_pages: true, pushed_at: '2026-01-01' })));
    };
    await import('./fetch-projects.mjs');
    const projects = JSON.parse(readFileSync('src/data/projects.json', 'utf8'));
    assert.deepEqual(projects.map(p => p.name), ['gram']);
  } finally {
    globalThis.fetch = fetch;
    process.chdir(cwd);
    rmSync(dir, { recursive: true });
  }
});

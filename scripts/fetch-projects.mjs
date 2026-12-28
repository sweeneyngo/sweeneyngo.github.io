// Writes src/data/projects.json: every public, non-fork, non-archived repo of
// OWNER with GitHub Pages enabled. The user site's custom domain applies to all
// project sites, so each one is served at https://ifuxyl.dev/<repo>/.
import fs from 'node:fs';
import path from 'node:path';

const OWNER = 'sweeneyngo';
const SITE = 'https://ifuxyl.dev';
const SELF = `${OWNER}.github.io`;
const MAX_PARAGRAPHS = 3;
const OUT = path.join(process.cwd(), 'src/data/projects.json');

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': `${OWNER}-homepage-build`,
  ...(process.env.GITHUB_TOKEN && {
    Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
  }),
};

async function api(url, accept) {
  const res = await fetch(url, {
    headers: accept ? { ...headers, Accept: accept } : headers,
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${url}`);
  return accept ? res.text() : res.json();
}

async function listRepos() {
  const repos = [];
  for (let page = 1; ; page++) {
    const batch = await api(
      `https://api.github.com/users/${OWNER}/repos?type=owner&per_page=100&page=${page}`,
    );
    repos.push(...batch);
    if (batch.length < 100) return repos;
  }
}

const blockKind = (block) =>
  /^```/.test(block)
    ? 'code'
    : /^\|/.test(block)
      ? 'table'
      : /^([-*+]|\d+\.)\s/.test(block)
        ? 'list'
        : /^#/.test(block)
          ? 'heading'
          : /^(-{3,}|\*{3,}|_{3,})$/.test(block)
            ? 'rule'
            : 'paragraph';

// The README's opening prose: paragraphs after the title, up to the first
// heading, rule, code block, table or list. A paragraph that introduces one of
// those ("Benchmarks:") is dropped with it.
function readmeIntro(markdown, repo) {
  const blocks = markdown
    .replace(/<!--[\s\S]*?-->/g, '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => block && !block.startsWith('<'))
    .map((block) =>
      block
        .replace(/\[?!\[[^\]]*\]\([^)]*\)\]?(\([^)]*\))?/g, '')
        .replace(/<[^>]+>/g, '')
        .replace(
          /\[([^\]]+)\]\((?!https?:|#|mailto:)([^)]+)\)/g,
          (_, text, href) =>
            `[${text}](https://github.com/${OWNER}/${repo}/blob/HEAD/${href.replace(/^\.?\//, '')})`,
        )
        .trim(),
    )
    .filter(Boolean);

  const paragraphs = [];
  for (const [i, block] of blocks.entries()) {
    const kind = blockKind(block);
    if (kind === 'heading' && i === 0 && block.startsWith('# ')) continue;
    if (kind === 'paragraph') {
      paragraphs.push(block.replace(/\s*\n\s*/g, ' '));
      continue;
    }
    const introducesCut =
      kind === 'code' || kind === 'table' || kind === 'list';
    if (introducesCut && paragraphs.length > 1) paragraphs.pop();
    break;
  }
  return paragraphs.slice(0, MAX_PARAGRAPHS);
}

async function main() {
  const repos = (await listRepos())
    .filter((r) => r.has_pages && !r.fork && !r.archived && !r.private)
    .filter((r) => r.name !== SELF && r.name.toLowerCase() !== 'fizz')
    .sort((a, b) => b.pushed_at.localeCompare(a.pushed_at));

  const projects = await Promise.all(
    repos.map(async (r) => {
      const readme = await api(
        `https://api.github.com/repos/${OWNER}/${r.name}/readme`,
        'application/vnd.github.raw',
      );
      return {
        name: r.name,
        url: `${SITE}/${r.name}/`,
        description: r.description ?? '',
        intro: readme ? readmeIntro(readme, r.name) : [],
        language: r.language,
        topics: r.topics ?? [],
        createdAt: r.created_at,
        pushedAt: r.pushed_at,
      };
    }),
  );

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(projects, null, 2) + '\n');
  console.log(
    `projects: wrote ${projects.length} to ${path.relative(process.cwd(), OUT)}`,
  );
}

await main().catch((error) => {
  if (!process.env.CI && fs.existsSync(OUT)) {
    console.warn(`projects: fetch failed, reusing ${OUT}\n${error}`);
    return;
  }
  console.error(error);
  process.exit(1);
});

# home

![](https://img.shields.io/github/actions/workflow/status/sweeneyngo/home/deploy-build.yml)

My personalized homepage (think: Linktree/Caard).

## Building

Not necessarily developed with collaboration in mind, but:
Need Node v20, depreciation for v22+.
```bash
pnpm install && pnpm run start
```

## Projects page

`/projects` lists every public, non-fork, non-archived repo with GitHub Pages enabled — i.e. everything served at `ifuxyl.dev/<repo>`. `scripts/fetch-projects.mjs` runs before `dev` and `build`, reads the GitHub API (set `GITHUB_TOKEN` to avoid rate limits), and writes `src/data/projects.json` (gitignored) with each repo's description and the opening paragraphs of its README. The deploy workflow also runs daily, so a new project appears within a day without touching this repo.

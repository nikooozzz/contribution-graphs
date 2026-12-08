# Contributing

Thanks for helping out with Contribution Graphs! This document covers how to report bugs, propose changes and get a development environment running.

## Reporting Bugs

- Open a [GitHub issue](https://github.com/nikooozzz/contribution-graphs/issues) using one of the provided issue templates.
- Include the request URL (or the parameters you used), what you expected and what actually happened.
- Mention which adapter(s) are affected: `github`, `gitlab`, `aur` or `hf`.

## Suggesting Features

Feature ideas are welcome, especially new contribution adapters. Check the [ROADMAP](ROADMAP.md) first: if the idea is already planned, comment on the roadmap discussion instead of opening a new issue.

## Development Setup

The service is a Cloudflare Worker. You need Node.js and npm:

```bash
git clone https://github.com/nikooozzz/contribution-graphs
cd contribution-graphs
npm install
npm run dev
```

`npm run dev` starts Wrangler's local dev server. The public deployment lives at `api.nikoware.com`; do not test against it, use your local instance.

## Pull Requests

1. Fork or branch from `main` with a short, descriptive branch name (for example `feat/hf-adapter`).
2. Keep changes focused: one feature or fix per PR.
3. Follow the existing commit style (`feat:`, `fix:`, `docs:`, `chore:` prefixes).
4. Make sure the checks pass locally before pushing:

```bash
npm run test
npm run lint
```

5. Open the PR using the provided template and link any related issue.

Maintainers will review your PR; small PRs with a clear description get merged fastest.

## Adding an Adapter

New contribution sources are the most useful kind of contribution. Look at an existing adapter for the expected shape: it should fetch public, aggregated contribution counts only, never private data, and never persist anything. If your source needs an API token, it must be read from environment configuration, not committed.

## Code Style

- Formatting and linting are enforced with ESLint and Prettier (see `npm run lint` and `npm run format`).
- Pre-commit hooks run lint-staged via Husky; let them format your files.

## Licensing

Contribution Graphs is licensed under the [GNU Affero General Public License v3.0](https://github.com/nikooozzz/contribution-graphs/blob/main/LICENSE). By contributing, you agree that your contributions will be licensed under the AGPL-3.0 as well.

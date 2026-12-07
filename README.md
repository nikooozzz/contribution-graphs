# Contribution Graph Service

[![Docs](https://img.shields.io/badge/docs-nikooozzz.github.io-blue?logo=readthedocs)](https://nikooozzz.github.io/contribution-graphs/)

A simple contribution graph service that lives at `api.nikoware.com/v1/contribution-graphs`. Generates an embeddable contribution graph from adapters (GitHub, GitLab, AUR and HuggingFace) for you to show on your profile.

## Quick Start

Embed the contribution graph into a compatible markdown document:

```markdown
![My Contributions](https://api.nikoware.com/v1/contribution-graphs?user=YOUR_USERNAME)
```

This will use the `user` query parameter to look up your user on GitHub by default.

### Sample

Here is a live graph for `nikooozzz`:

![Sample contribution graph](https://api.nikoware.com/v1/contribution-graphs?user=nikooozzz)

### Configuration

Adapters are selectable with the `sources` parameter, and usernames can be set per adapter (for example `gitlab_user`). See the [configuration documentation](https://nikooozzz.github.io/contribution-graphs/configuration/) for all options.

## Installation

The service is a Cloudflare Worker. To run it locally you need Node.js and [Wrangler](https://developers.cloudflare.com/workers/):

```bash
npm install
npm run dev
```

## Deployment

To deploy the worker, authenticate with Wrangler (`npx wrangler login`) and use the deploy script:

```bash
npm run deploy
```

## Contributing

I appreciate any help with making this functional, whether it is through reporting bugs or making Pull Requests. Please make sure to read the [CONTRIBUTING](https://nikooozzz.github.io/contribution-graphs/CONTRIBUTING/) file for guidelines on how to contribute.

I've also written a [ROADMAP](docs/ROADMAP.md) file to track long-term plans for upcoming versions.

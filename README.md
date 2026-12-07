# Contribution Graph Service

A simple contribution graph service that lives at api.nikoware.com/v1/contribution-graphs. Generates an embeddable contribution graph from adapters (GitHub, GitLab and AUR) for you to show on your profile.


## Quick Start

Embed the contribution graph into a compatible markdown document:
```markdown
![My Contributions](https://api.nikoware.com/v1/contribution-graphs?user=YOUR_USERNAME)
```

This will use the `user` query parameter to look up your user on GitHub by default. 

More documentation is available at https://nikooozzz.github.io/contribution-graphs/

## Deployment

To deploy the worker, use the deploy script:
```bash
npm run deploy
```

## Contributing

I appreciate any help with making this functional, whether it is through reporting bugs or making Pull Requests. Please make sure to read the [CONTRIBUTING](https://nikooozzz.github.io/contribution-graphs/contribute) file for guidelines on how to contribute.

I've also written a [ROADMAP](docs/ROADMAP.md) file to track long-term plans for upcoming versions.
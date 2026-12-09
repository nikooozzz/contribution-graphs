# Configuration

`contribution-graphs` can be customised in multiple ways.

## Setting Your Username

The `user` parameter works as the general username search across adapters, and is required for the service to respond with a valid graph.

```text
https://api.nikoware.com/v1/contribution-graphs?sources=github,gitlab&user=ThePrimagen
```
*This URL fetches all contributions made by the user ThePrimagen across GitHub and GitLab*

## Configuring Sources

`contribution-graphs` only fetches from GitHub by default, but more sources can be fetched and merged into the graph by providing the `sources` query parameter. The following sources are available:

- `github` for contributions to GitHub repositories (enabled by default)
- `gitlab` for contributions to GitLab repositories
- `aur` for contributions to the Arch User Repository (supports `aur_author` for a username different from `user`)
- `hf` for contributions to HuggingFace

Each adapter has its own documentation page describing what counts as activity, a copy-pasteable embed example and rate-limit notes: [GitHub](adapters/github.md), [GitLab](adapters/gitlab.md), [AUR](adapters/aur.md) and [HuggingFace](adapters/hf.md).

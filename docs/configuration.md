# Configuration

`contribution-graphs` can be customised in multiple ways.

## Setting Your Username

The `user` parameter works as the general username search across adapters, and is required for the service to respond with a valid graph.

```text
https://api.nikoware.com/v1/contribution-graphs?sources=github,gitlab&user=ThePrimagen
```
*This URL fetches all contributions made by the user ThePrimagen across GitHub and GitLab*

### Different usernames on different platforms

If your username is not the same everywhere, you can tell each platform which name to use. Add the platform's name plus `_user` to the URL, for example `gitlab_user`.

```text
https://api.nikoware.com/v1/contribution-graphs?sources=github,gitlab&user=ThePrimagen&gitlab_user=ThePrimagenGitLab
```
*GitHub looks up ThePrimagen, GitLab looks up ThePrimagenGitLab*

Platforms you don't mention just use the regular `user` name. The available parameters are `github_user`, `gitlab_user`, `aur_user` and `hf_user`.


## Configuring Sources

`contribution-graphs` only fetches from GitHub by default, but more sources can be fetched and merged into the graph by providing the `sources` query parameter. The following sources are available:

- `github` for contributions to GitHub repositories (enabled by default)
- `gitlab` for contributions to GitLab repositories
- `aur` for contributions to the Arch User Repository (supports `aur_user` and the `aur_author` commit filter)
- `hf` for contributions to HuggingFace

Each adapter has its own documentation page describing what counts as activity, a copy-pasteable embed example and rate-limit notes: [GitHub](adapters/github.md), [GitLab](adapters/gitlab.md), [AUR](adapters/aur.md) and [HuggingFace](adapters/hf.md).

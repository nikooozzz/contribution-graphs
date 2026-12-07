# Configuration

`contribution-graphs` can be customised in multiple ways.

## Setting Your Username

The `user` parameter works as the general username search across adapters, and is required for the service to respond with a valid graph.

```text
https://api.nikoware.com/v1/contribution-graphs/?sources=github,gitlab&user=ThePrimagen
```
*This URL fetches all contributions made by the user ThePrimagen across GitHub and GitLab*

### Adapter-Specific Usernames

Usernames can also be provided per-adapter by prefixing it with the short adapter name.
```text
https://api.nikoware.com/v1/contribution-graphs/?sources=github,gitlab&user=ThePrimagen&gitlab_user=ThePrimagenGitLab
```
*This URL fetches contributions made by the user ThePrimagen on GitHub as well as contributions made by the user ThePrimagenGitLab on GitLab*

## Configuring Sources

`contribution-graphs` only fetches from GitHub by default, but more sources can be fetched and merged into the graph by providing the `sources` query parameter. The following sources are available:

- `github` for contributions to GitHub repositories (enabled by default)
- `gitlab` for contributions to GitLab repositories
- `aur` for contributions to the Arch User Repository
- `hf` for contributions to HuggingFace

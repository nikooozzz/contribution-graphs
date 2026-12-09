# AUR Adapter

**Source name:** `aur`

## What counts as activity

The Arch User Repository adapter looks up packages where you are the **maintainer** (AUR RPC `search?by=maintainer`), then reads each package base's git commit feed and counts commits by day. In practice, a contribution is a package update or commit pushed to a package base you maintain.

Important characteristics:

- The search is by maintainer, so packages you merely co-maintain or contribute to without maintaining are not included.
- If the same person maintains many packages, only that person's graph is served by this adapter; there is no per-package view.
- Pass `aur_author` to filter commits to a specific committer name (case-insensitive) when a package base has multiple maintainers pushing to it. This is currently the only adapter-specific username parameter.

## Embed example

```markdown
![My AUR activity](https://api.nikoware.com/v1/contribution-graphs?sources=aur&user=octocat)
```

With a commit filter for multi-maintainer package bases:

```markdown
![My AUR activity](https://api.nikoware.com/v1/contribution-graphs?sources=aur&user=octocat&aur_author=Octo Cat)
```

## Rate limits

- The AUR RPC interface asks for at most **1 request per second** per client, and the git web feeds (cgit) are plain HTTP with no stated limit. Please keep it that way: this adapter already fans out one feed request per maintained package, so graphs for users with many packages take proportionally longer to build.
- The AUR is a community-run service. There is no token to configure, and none is needed; the 4-hour edge cache in front of the service keeps repeat requests cheap.

## Environment configuration

No secrets are used by this adapter.

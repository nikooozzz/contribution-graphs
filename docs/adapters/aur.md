# AUR Adapter

**Source name:** `aur`

## What counts as activity

Commits to package bases you **maintain** in the Arch User Repository. In practice, a contribution is a package update or commit pushed to one of your AUR packages.

Two things to keep in mind:

- The search is by maintainer, so packages you merely co-maintain or contribute to without maintaining are not included.
- If a package base has multiple people pushing to it, you can pass `aur_author` to count only commits from a specific name (case-insensitive). This is currently the only adapter-specific username parameter.

## Embed example

```markdown
![My AUR activity](https://api.nikoware.com/v1/contribution-graphs?sources=aur&user=octocat)
```

With a commit filter for multi-maintainer package bases:

```markdown
![My AUR activity](https://api.nikoware.com/v1/contribution-graphs?sources=aur&user=octocat&aur_author=Octo Cat)
```

## Using a different username

If your username on this platform is not the same as the one you use elsewhere, add `aur_user` to the URL with that username. The rest of the graph keeps using the normal `user` value.

```markdown
![My contributions](https://api.nikoware.com/v1/contribution-graphs?sources=github,gitlab&user=octocat&aur_user=MyAURName)
```

On the AUR there is also `aur_author`, which does something different: it filters package commits by committer name. Use `aur_user` to pick whose packages to look at, and `aur_author` to narrow the commits within them.


## Things to know

No token or setup is needed for the AUR. Graphs for users who maintain many packages take a little longer to build, since each maintained package's history is checked, but repeat views are served from the service's cache for up to 4 hours.

<details>
<summary>Technical details</summary>

The adapter queries the AUR RPC interface (`search?by=maintainer`) and then reads each package base's git commit feed. The AUR RPC guidelines ask for at most 1 request per second per client, and the cgit feeds are plain HTTP with no stated limit; the fan-out is one feed request per maintained package, so please avoid lowering the service's cache duration if you self-host.

</details>

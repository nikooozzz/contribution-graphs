# GitHub Adapter

**Source name:** `github` (enabled by default)

## What counts as activity

Anything GitHub counts on your public profile: commits, pull requests, issues, discussions and reviews on public repositories. This is the same data as the contribution graph on your GitHub profile page.

Two things to keep in mind:

- Private repository activity only shows up if you have opted in to showing private contributions on your profile.
- The graph covers roughly the **last 12 months**, not all-time history.

## Embed example

```markdown
![My GitHub contributions](https://api.nikoware.com/v1/contribution-graphs?sources=github&user=octocat)
```

Since `github` is the default source, the `sources` parameter can be omitted:

```markdown
![My GitHub contributions](https://api.nikoware.com/v1/contribution-graphs?user=octocat)
```

## Using a different username

If your username on this platform is not the same as the one you use elsewhere, add `github_user` to the URL with that username. The rest of the graph keeps using the normal `user` value.

```markdown
![My contributions](https://api.nikoware.com/v1/contribution-graphs?sources=github,gitlab&user=octocat&github_user=MyOtherGitHubName)
```


## Things to know

Repeat views of your graph are served from the service's cache for up to 4 hours, so embedding the graph is cheap and your profile page won't hammer GitHub. If you self-host the worker, setting a `GITHUB_TOKEN` is recommended so the service doesn't run into GitHub's anonymous limits.

<details>
<summary>Technical details</summary>

The adapter calls the GitHub GraphQL API (`contributionsCollection.contributionCalendar`), which costs at least 1 rate-limit point per request. Unauthenticated requests get 50 points/hour per IP; a fine-grained PAT or classic token (no extra scopes needed) raises this to 5,000 points/hour. The service identifies itself with a static User-Agent and sends the token as a Bearer token when configured.

| Secret | Required | Purpose |
| --- | --- | --- |
| `GITHUB_TOKEN` | no | Raises the GraphQL rate limit for the service's lookups |

</details>

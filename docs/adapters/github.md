# GitHub Adapter

**Source name:** `github` (enabled by default)

## What counts as activity

The GitHub adapter reads your **contribution calendar** through the GitHub GraphQL API. This is the same data that powers the contribution graph on your GitHub profile, so a day counts whenever GitHub counts it: commits, pull requests, issues, discussions and reviews on public repositories.

Important characteristics:

- Only activity visible on your public profile is included. Contributions to private repositories are counted only if you have opted in to showing private contributions on your profile.
- The calendar covers roughly the **last 12 months**, so the graph shows the past year, not all-time history.
- The `user` parameter must match your GitHub **login** (not your display name).

## Embed example

```markdown
![My GitHub contributions](https://api.nikoware.com/v1/contribution-graphs?sources=github&user=octocat)
```

Since `github` is the default source, the `sources` parameter can be omitted:

```markdown
![My GitHub contributions](https://api.nikoware.com/v1/contribution-graphs?user=octocat)
```

## Rate limits

- Unauthenticated GraphQL requests are heavily rate-limited (50 points/hour per IP), and each graph request costs at least 1 point. With a configured `GITHUB_TOKEN` (a fine-grained PAT or classic token with no extra scopes needed), the limit rises to 5,000 points/hour.
- The service itself caches responses for up to 4 hours on the edge, so repeat views of your graph generally do not consume upstream rate limit.
- If you self-host the worker, set `GITHUB_TOKEN` as a Wrangler secret for comfortable limits.

## Environment configuration

| Secret | Required | Purpose |
| --- | --- | --- |
| `GITHUB_TOKEN` | no | Raises the GraphQL rate limit for the service's lookups |

# GitLab Adapter

**Source name:** `gitlab`

## What counts as activity

The GitLab adapter resolves your username to a GitLab user ID, then counts **public user events** from the GitLab events API. Each event (push, merge request, issue, comment, and so on) counts as one contribution on the day it happened.

Important characteristics:

- Only events visible without authentication are counted, so activity in private projects is not included.
- The events endpoint currently returns the most recent page of events (`per_page=100`), which means the graph reflects your **recent activity** rather than a full year of history. Expect fewer, more recent data points than the GitHub adapter provides.
- The `user` parameter must match your GitLab **username**.

## Embed example

```markdown
![My GitLab contributions](https://api.nikoware.com/v1/contribution-graphs?sources=gitlab&user=octocat)
```

To combine GitHub and GitLab in one graph:

```markdown
![My contributions](https://api.nikoware.com/v1/contribution-graphs?sources=github,gitlab&user=octocat)
```

## Rate limits

- Unauthenticated GitLab API access allows up to 500 requests per minute per IP, which is generous for this use case. A configured `GITLAB_TOKEN` (personal access token with `read_api` scope) raises this and avoids shared-IP throttling.
- Each graph request uses 2 upstream calls: one to resolve the username, one to fetch events. Both are served from the service's 4-hour edge cache afterwards.

## Environment configuration

| Secret | Required | Purpose |
| --- | --- | --- |
| `GITLAB_TOKEN` | no | `read_api` personal access token for higher, more reliable rate limits |

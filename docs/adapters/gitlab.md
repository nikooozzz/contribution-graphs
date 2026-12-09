# GitLab Adapter

**Source name:** `gitlab`

## What counts as activity

Public activity events on GitLab: pushes, merge requests, issues, comments and similar actions, each counting once on the day it happened.

Two things to keep in mind:

- Only activity in public projects is counted.
- The graph shows your **recent activity** rather than a full year of history, because the adapter reads the most recent page of events only.

## Embed example

```markdown
![My GitLab contributions](https://api.nikoware.com/v1/contribution-graphs?sources=gitlab&user=octocat)
```

To combine GitHub and GitLab in one graph:

```markdown
![My contributions](https://api.nikoware.com/v1/contribution-graphs?sources=github,gitlab&user=octocat)
```

## Using a different username

If your username on this platform is not the same as the one you use elsewhere, add `gitlab_user` to the URL with that username. The rest of the graph keeps using the normal `user` value.

```markdown
![My contributions](https://api.nikoware.com/v1/contribution-graphs?sources=github,gitlab&user=octocat&gitlab_user=MyGitLabName)
```

Without `gitlab_user` in this example, GitLab would be searched for `octocat` too, which is probably not you if your handles differ.


## Things to know

GitLab's anonymous limits are generous, so the adapter works fine without any setup, and results are served from the service's cache for up to 4 hours afterwards. If you self-host the worker, a read-only GitLab token makes the lookups more reliable.

<details>
<summary>Technical details</summary>

The adapter makes two upstream calls per graph: one to resolve the username to a user ID (`GET /users?username=`), one to fetch events (`GET /users/:id/events?per_page=100`). Unauthenticated GitLab API access allows up to 500 requests per minute per IP; a personal access token with the `read_api` scope raises this and avoids shared-IP throttling. The token is sent as `PRIVATE-TOKEN` when configured.

| Secret | Required | Purpose |
| --- | --- | --- |
| `GITLAB_TOKEN` | no | `read_api` personal access token for higher, more reliable rate limits |

</details>

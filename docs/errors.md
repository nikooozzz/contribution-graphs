# Errors

The service responds with plain-text error bodies and stable messages, so clients (and embeds) can rely on the exact wording. Error responses are never cached.

| Status | Body | When |
| --- | --- | --- |
| `400` | `Missing "user" parameter` | The request had no `user` (or adapter-specific `<source>_user`) parameter. |
| `400` | `Invalid source(s): <names>. Allowed: github, gitlab, aur, hf` | The `sources` parameter contained one or more unknown adapter names. |
| `502` | `Failed to fetch contributions from all requested sources (<source>: <message>; ...)` | Every requested adapter failed to return data. |

## The `400` responses

### Missing username

```text
GET /v1/contribution-graphs?sources=github

HTTP/1.1 400 Bad Request

Missing "user" parameter
```

Provide `user`, or a per-adapter username such as `gitlab_user`:

```text
https://api.nikoware.com/v1/contribution-graphs?user=octocat
```

### Invalid source

```text
GET /v1/contribution-graphs?user=octocat&sources=github,bitbucket

HTTP/1.1 400 Bad Request

Invalid source(s): bitbucket. Allowed: github, gitlab, aur, hf
```

Fix the `sources` parameter. Unknown names are listed first, followed by the allowed values.

## The `502` response

If every requested adapter fails, the worker responds with `502 Bad Gateway` naming each failed source and its underlying error, for example:

```text
Failed to fetch contributions from all requested sources (github: GitHub user "octocat" not found or API error.)
```

Common causes: a misspelled username, a username that does not exist on the requested platform, or upstream rate limiting. Retry after a moment if the message suggests rate limiting.

If only some sources fail, the graph is still rendered from the sources that succeeded, so a GitLab outage will not take down your GitHub-only data.

## Behaviour in embeds

A markdown embed renders a broken image when the service returns an error, so a typo in a `user` parameter silently shows nothing on your profile page. If your graph stops appearing, request the URL directly in a browser to see the error body.

## Notes for self-hosters

- Successful responses are edge-cached for 4 hours; error responses are sent with `Cache-Control: no-store` and never cached.
- Adapter failures are logged to the ephemeral worker logs, never persisted.

# HuggingFace Adapter

**Source name:** `hf`

## What counts as activity

Your public **models, datasets and Spaces** on HuggingFace. An artifact counts on the day it was created or last updated, so uploading a model, updating a model card or pushing a new Space version all show as activity.

Two things to keep in mind:

- HuggingFace only reports when an artifact was last touched, not every intermediate push, so the graph shows "something happened on this day" rather than every step.
- The `user` parameter is your HuggingFace username or organization name.

## Embed example

```markdown
![My HuggingFace activity](https://api.nikoware.com/v1/contribution-graphs?sources=hf&user=octocat)
```

## Using a different username

If your username on this platform is not the same as the one you use elsewhere, add `hf_user` to the URL with that username. The rest of the graph keeps using the normal `user` value.

```markdown
![My contributions](https://api.nikoware.com/v1/contribution-graphs?sources=github,gitlab&user=octocat&hf_user=MyOrgOrName)
```


## Things to know

The adapter works without any setup, and repeat views are served from the service's cache for up to 4 hours. If you self-host the worker, a read-only HuggingFace access token gives the service more comfortable limits.

<details>
<summary>Technical details</summary>

The adapter calls the HuggingFace Hub API once each for models, datasets and Spaces (3 calls per graph) and reads each artifact's `lastModified` (falling back to `createdAt`) timestamp. Unauthenticated requests are rate-limited per IP with fair-use limits; a user access token with read access provides higher, authenticated limits, sent as a Bearer token when configured.

| Secret | Required | Purpose |
| --- | --- | --- |
| `HUGGINGFACE_TOKEN` | no | Read-only access token for higher Hub API limits |

</details>

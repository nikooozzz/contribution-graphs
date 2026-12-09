# HuggingFace Adapter

**Source name:** `hf`

## What counts as activity

The HuggingFace adapter lists your public **models, datasets and Spaces** through the HuggingFace Hub API, and counts each artifact on the day it was last modified (falling back to its creation date). A contribution is therefore "something of yours was created or updated on that day".

Important characteristics:

- Updating a model card, uploading a revision, or pushing a new Space version all move the artifact's `lastModified` timestamp, so re-uploads show as activity.
- Only the most recent modification per artifact is known to the API, so the graph shows when artifacts were last touched, not every intermediate push.
- The `user` parameter is your HuggingFace **username or organization name**.

## Embed example

```markdown
![My HuggingFace activity](https://api.nikoware.com/v1/contribution-graphs?sources=hf&user=octocat)
```

## Rate limits

- The HuggingFace Hub API is rate-limited per IP for unauthenticated requests, with fair-use limits that are comfortable for this workload (3 calls per graph: one each for models, datasets and Spaces).
- A configured `HUGGINGFACE_TOKEN` (a user access token with read access) provides higher, authenticated limits.
- Results are served from the service's 4-hour edge cache afterwards.

## Environment configuration

| Secret | Required | Purpose |
| --- | --- | --- |
| `HUGGINGFACE_TOKEN` | no | Read-only access token for higher Hub API limits |

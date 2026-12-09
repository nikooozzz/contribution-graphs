# Privacy Policy

Last updated: 2026-12-10

This policy describes how the Contribution Graphs service ("the service", available at `api.nikoware.com`) handles information when you request a contribution graph.

## What the service is

The service is a stateless Cloudflare Worker that generates an embeddable SVG contribution graph. It counts public contributions for a given public username on GitHub, GitLab, the Arch User Repository (AUR) and HuggingFace.

## Information the service processes

The service does not require accounts, does not use cookies, and does not track users. When you request a graph, the service processes:

- **Query parameters** you supply, such as `user`, `sources`, `github_user`, `gitlab_user`, `aur_user`, `aur_author`, `hf_user` and `nocache`. These are typically public usernames, not private personal data.
- **The request URL itself**, which is used as the cache key and may include the parameters above.

The service does **not** collect names, email addresses, passwords, payment details, or the contents of any private repository. It reads only public, aggregated contribution data.

## Third-party services

To count contributions, the service forwards the username you provide to the following third-party public APIs, strictly as a lookup of that username:

- GitHub (`api.github.com`)
- GitLab (`gitlab.com`)
- Arch User Repository (`aur.archlinux.org`)
- HuggingFace (`huggingface.co`)

Requests to these services identify the service with a static User-Agent string and, where configured, a service-owned API token. No user-supplied information other than the username (and the adapter parameters listed above) is forwarded. How those providers handle requests is governed by their own privacy policies.

## Caching

Responses are cached on Cloudflare's edge network, keyed by the full request URL, for up to 4 hours (plus a stale-while-revalidate window of up to 24 hours). This means a username and the aggregate contribution counts for that username may be stored in the edge cache during that period. Cached entries expire automatically and are not copied to any other storage.

## Logging

The service does not persist request logs. Application error messages are written to Cloudflare's ephemeral worker logs for debugging and are not used to profile users. As the hosting provider, Cloudflare may process standard network metadata (such as IP addresses) for security and abuse prevention; see [Cloudflare's privacy policy](https://www.cloudflare.com/privacypolicy/) for details.

## Data retention

The service has no database and no persistent storage. The only retained data is the temporary edge cache described above, which expires within 24 hours at most.

## Your choices

- Adding `nocache` to a request bypasses the cache for that request.
- If a username appearing in a cached URL concerns you, contact the maintainer and the relevant cache entries can be purged.

## Changes to this policy

Changes will be published in this repository. The "Last updated" date above reflects the most recent revision.

## Contact

For questions about this policy, open an issue at [github.com/nikooozzz/contribution-graphs](https://github.com/nikooozzz/contribution-graphs/issues) or contact [@nikooozzz](https://github.com/nikooozzz).

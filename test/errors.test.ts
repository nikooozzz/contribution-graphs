import { describe, it, expect, vi, beforeEach } from 'vitest';
import worker from '../src/index';

const BASE = 'https://example.com/v1/contribution-graphs';

// The worker uses the Cloudflare Cache API, which plain vitest does not provide.
vi.stubGlobal('caches', {
	default: {
		match: async () => undefined,
		put: async () => undefined,
	},
});

describe('API error responses', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		vi.stubGlobal('caches', {
			default: {
				match: async () => undefined,
				put: async () => undefined,
			},
		});
	});

	it('returns 400 with the exact body when the user parameter is missing', async () => {
		const res = await worker.fetch(new Request(`${BASE}?nocache`), {} as any, {} as ExecutionContext);
		expect(res.status).toBe(400);
		expect(await res.text()).toBe('Missing "user" parameter');
		expect(res.headers.get('Cache-Control')).toBe('no-store');
	});

	it('returns 400 with the exact body when an unknown source is requested', async () => {
		const res = await worker.fetch(new Request(`${BASE}?nocache&user=octocat&sources=github,bitbucket`), {} as any, {} as ExecutionContext);
		expect(res.status).toBe(400);
		expect(await res.text()).toBe('Invalid source(s): bitbucket. Allowed: github, gitlab, aur, hf');
	});

	it('returns 502 naming the failed source when every requested source fails', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockImplementation(async () => new Response('Not Found', { status: 404 }))
		);

		const res = await worker.fetch(new Request(`${BASE}?nocache&user=nobody-here`), {} as any, {} as ExecutionContext);
		expect(res.status).toBe(502);
		expect(await res.text()).toBe(
			'Failed to fetch contributions from all requested sources (github: GitHub user "nobody-here" not found or API error.)'
		);
		expect(res.headers.get('Cache-Control')).toBe('no-store');
	});

	it('still returns a graph when at least one source succeeds', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockImplementation(async (url: string) => {
				if (url.includes('api.github.com/graphql')) {
					return new Response(
						JSON.stringify({
							data: {
								user: {
									contributionsCollection: {
										contributionCalendar: {
											weeks: [
												{ contributionDays: [{ date: '2026-12-11', contributionCount: 2 }] },
											],
										},
									},
								},
							},
						}),
						{ status: 200 }
					);
				}
				// GitLab and any other upstream fails
				return new Response('Not Found', { status: 404 });
			})
		);

		const res = await worker.fetch(new Request(`${BASE}?nocache&user=octocat&sources=github,gitlab`), {} as any, {} as ExecutionContext);
		expect(res.status).toBe(200);
		expect(res.headers.get('Content-Type')).toBe('image/svg+xml');
	});
});

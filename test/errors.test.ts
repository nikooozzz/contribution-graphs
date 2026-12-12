import { describe, it, expect, vi, beforeEach } from 'vitest';
import worker from '../src/index';

const BASE = 'https://example.com/v1/contribution-graphs';

const stubCaches = () => vi.stubGlobal('caches', {
	default: {
		match: async () => undefined,
		put: async () => undefined,
	},
});

describe('API error responses', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		stubCaches();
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
			vi.fn().mockImplementation(async () => new Response(null, { status: 404, statusText: 'Not Found' }))
		);

		const res = await worker.fetch(new Request(`${BASE}?nocache&user=nobody-here`), {} as any, {} as ExecutionContext);
		expect(res.status).toBe(502);
		expect(res.headers.get('Cache-Control')).toBe('no-store');
		const body = await res.text();
		expect(body.startsWith('Failed to fetch contributions from all requested sources (github: ')).toBe(true);
		expect(body).toContain('nobody-here');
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
				// every other upstream fails
				return new Response(null, { status: 404, statusText: 'Not Found' });
			})
		);

		const res = await worker.fetch(new Request(`${BASE}?nocache&user=octocat&sources=github,gitlab`), {} as any, {} as ExecutionContext);
		expect(res.status).toBe(200);
		expect(res.headers.get('Content-Type')).toBe('image/svg+xml');
	});
});

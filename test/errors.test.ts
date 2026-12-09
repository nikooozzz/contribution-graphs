import { describe, it, expect, vi, beforeEach } from 'vitest';
import worker from '../src/index';

const BASE = 'https://example.com/v1/contribution-graphs';

describe('API error responses', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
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

	it('returns 502 with the adapter message when every requested source fails', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockImplementation(async () => new Response('Not Found', { status: 404 }))
		);

		const res = await worker.fetch(new Request(`${BASE}?nocache&user=nobody-here`), {} as any, {} as ExecutionContext);
		expect(res.status).toBe(502);
		expect(await res.text()).toBe('GitHub user "nobody-here" not found or API error.');
		expect(res.headers.get('Cache-Control')).toBe('no-store');
	});
});

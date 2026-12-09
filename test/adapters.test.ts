import { describe, it, expect, vi, beforeEach } from 'vitest';
import { aurAdapter } from '../src/adapters/aur';
import { huggingfaceAdapter } from '../src/adapters/huggingface';
import { githubAdapter } from '../src/adapters/github';
import { resolveUsername } from '../src/adapters/username';

describe('Contribution Graph Adapters & Logic', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
	});

	describe('resolveUsername', () => {
		it('should prefer the adapter-specific parameter over the shared user value', () => {
			const params = new URLSearchParams('user=shared&gitlab_user=specific');
			expect(resolveUsername('gitlab', 'shared', params)).toBe('specific');
		});

		it('should fall back to the shared user value when no adapter-specific parameter is set', () => {
			const params = new URLSearchParams('user=shared');
			expect(resolveUsername('gitlab', 'shared', params)).toBe('shared');
		});

		it('should fall back when the adapter-specific parameter is blank', () => {
			const params = new URLSearchParams('user=shared&gitlab_user=');
			expect(resolveUsername('gitlab', 'shared', params)).toBe('shared');
		});

		it('should fall back when no url params are given', () => {
			expect(resolveUsername('github', 'shared', undefined)).toBe('shared');
		});
	});

	describe('AUR Adapter', () => {
		it('should parse commit dates from cgit Atom feeds and filter by author', async () => {
			const mockSearchResponse = {
				results: [{ PackageBase: 'test-pkg', Name: 'test-pkg' }],
			};

			const mockAtomFeed = `
				<feed>
					<entry>
						<author><name>TestAuthor</name></author>
						<updated>2026-10-22T12:00:00Z</updated>
					</entry>
					<entry>
						<author><name>SecondTestAuthor</name></author>
						<updated>2026-10-22T13:00:00Z</updated>
					</entry>
					<entry>
						<author><name>TestAuthor</name></author>
						<updated>2026-10-23T02:00:00Z</updated>
					</entry>
				</feed>`;

			vi.stubGlobal(
				'fetch',
				vi.fn().mockImplementation(async (url: string) => {
					if (url.includes('rpc/v5/search')) {
						return new Response(JSON.stringify(mockSearchResponse), { status: 200 });
					}
					if (url.includes('cgit/aur.git/atom')) {
						return new Response(mockAtomFeed, { status: 200});
					}
					return new Response('Not Founder', { status: 404 });
				})
			);

			const urlParams = new URLSearchParams('aur_author=TestAuthor');
			const activity = await aurAdapter.fetchActivity('test', {}, urlParams);

			expect(activity).toEqual({
				'2026-10-22': 1,
				'2026-10-23': 1,
			});
		});

		it('should look up packages for aur_user when provided instead of the shared user', async () => {
			const fetchMock = vi.fn().mockImplementation(async (url: string) => {
				if (url.includes('rpc/v5/search')) {
					return new Response(JSON.stringify({ results: [] }), { status: 200 });
				}
				return new Response('Not Found', { status: 404 });
			});
			vi.stubGlobal('fetch', fetchMock);

			const urlParams = new URLSearchParams('user=shared&aur_user=aurhandle');
			await aurAdapter.fetchActivity('shared', {}, urlParams);

			const searchUrl = fetchMock.mock.calls.map((c: any[]) => c[0] as string)
				.find((u: string) => u.includes('rpc/v5/search'));
			expect(searchUrl).toContain(encodeURIComponent('aurhandle'));
			expect(searchUrl).not.toContain(encodeURIComponent('shared'));
		});
	});

	describe('Hugging Face Adapter', () => {
		it('should aggregate lastModified dates from models, datasets, and spaces', async () => {
			vi.stubGlobal(
				'fetch',
				vi.fn().mockImplementation(async (url: string) => {
					if (url.includes('/api/models')) {
						return new Response(
							JSON.stringify([{ lastModified: '2026-10-22T08:00:00Z' }]),
							{ status: 200 }
						);
					}
					if (url.includes('/api/datasets')) {
						return new Response(
							JSON.stringify([{ lastModified: '2026-10-22T09:00:00Z' }]),
							{ status: 200 }
						);
					}
					if (url.includes('/api/spaces')) {
						return new Response(
							JSON.stringify([{ lastModified: '2026-10-23T10:00:00.000Z' }]),
							{ status: 200 }
						);
					}
					return new Response('[]', { status: 200 });
				})
			);

			const activity = await huggingfaceAdapter.fetchActivity('test', {});

			expect(activity).toEqual({
				'2026-10-22': 2,
				'2026-10-23': 1,
			});
		});

		it('should query hf_user when provided instead of the shared user', async () => {
			const fetchMock = vi.fn().mockImplementation(async (url: string) => {
				if (url.includes('/api/')) {
					return new Response('[]', { status: 200 });
				}
				return new Response('Not Found', { status: 404 });
			});
			vi.stubGlobal('fetch', fetchMock);

			const urlParams = new URLSearchParams('user=shared&hf_user=hfhandle');
			await huggingfaceAdapter.fetchActivity('shared', {}, urlParams);

			const urls = fetchMock.mock.calls.map((c: any[]) => c[0] as string);
			expect(urls.some((u: string) => u.includes('author=hfhandle'))).toBe(true);
			expect(urls.some((u: string) => u.includes('author=shared'))).toBe(false);
		});
	});

	describe('GitHub Adapter', () => {
    it('should query GitHub GraphQL API and parse contribution calendar days', async () => {
        const mockGraphQLResponse = {
            data: {
                user: {
                    contributionsCollection: {
                        contributionCalendar: {
                            weeks: [
                                {
                                    contributionDays: [
                                        { date: '2026-10-22', contributionCount: 3 },
                                        { date: '2026-10-23', contributionCount: 0 },
                                    ],
                                },
                                {
                                    contributionDays: [
                                        { date: '2026-10-24', contributionCount: 5 },
                                    ],
                                },
                            ],
                        },
                    },
                },
            },
        };

        vi.stubGlobal(
            'fetch',
            vi.fn().mockImplementation(async (url: string) => {
                if (url.includes('api.github.com/graphql')) {
                    return new Response(
                        JSON.stringify(mockGraphQLResponse),
                        { status: 200 }
                    );
                }
                return new Response('Not Found', { status: 404 });
            })
        );

        const activity = await githubAdapter.fetchActivity('octocat', {});

        expect(activity).toEqual({
            '2026-10-22': 3,
            '2026-10-23': 0,
            '2026-10-24': 5,
        });
    });

    it('should query github_user when provided instead of the shared user', async () => {
        let capturedBody = '';
        vi.stubGlobal(
            'fetch',
            vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
                if (url.includes('api.github.com/graphql')) {
                    capturedBody = String(init?.body ?? '');
                    return new Response(
                        JSON.stringify({
                            data: {
                                user: {
                                    contributionsCollection: {
                                        contributionCalendar: { weeks: [] },
                                    },
                                },
                            },
                        }),
                        { status: 200 }
                    );
                }
                return new Response('Not Found', { status: 404 });
            })
        );

        const urlParams = new URLSearchParams('user=shared&github_user=ghhandle');
        await githubAdapter.fetchActivity('shared', {}, urlParams);

        expect(capturedBody).toContain('ghhandle');
        expect(capturedBody).not.toContain('shared');
    });
	});
});

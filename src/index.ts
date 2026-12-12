import { Env } from './types';
import { ALLOWED_SOURCES, getAdapter } from './adapters';
import { generateSvgGraph } from './renderer';

export default {

	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url);

		const cacheKey = new Request(request.url, request);
		const cache = caches.default;
		if (url.searchParams.has('nocache')) {
			return await handleGraphRequest(cacheKey, url, env);
		}

		const cacheResp = await cache.match(cacheKey);
		if (cacheResp) {
			console.log('Cache hit for request!');
			ctx.waitUntil(updateCacheInBackground(cacheKey, url, env));
			return cacheResp;
		}

		return await handleGraphRequest(cacheKey, url, env);
	},
};

function errorResponse(status: number, message: string): Response {
	return new Response(message, {
		status,
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'no-store',
		},
	});
}

async function handleGraphRequest(cacheKey: Request, url: URL, env: Env): Promise<Response> {
	try {
		return await generateAndCacheGraph(cacheKey, url, env);
	} catch (err) {
		console.error('Failed to generate graph:', err);
		const message = err instanceof Error && err.message
			? err.message
			: 'Failed to generate the contribution graph';
		return errorResponse(502, message);
	}
}

async function generateAndCacheGraph(cacheKey: Request, url: URL, env: Env): Promise<Response> {
	const user = url.searchParams.get('user');
	const sourcesParam = url.searchParams.get('sources');
	if (!user) {
		return errorResponse(400, 'Missing "user" parameter');
	}

	const sources = sourcesParam ? sourcesParam.split(',').map((s) => s.trim().toLowerCase()) : ['github'];

	const invalidSources = sources.filter((s) => !ALLOWED_SOURCES.includes(s));
	if (invalidSources.length > 0) {
		return errorResponse(400, `Invalid source(s): ${invalidSources.join(', ')}. Allowed: ${ALLOWED_SOURCES.join(', ')}`);
	}

	const failures: string[] = [];
	const activityPromises = sources.map(async (sourceName) => {
		const adapter = getAdapter(sourceName);
		if (!adapter) return {};
		try {
			return await adapter.fetchActivity(user, env, url.searchParams);
		} catch (err) {
			console.error(`Error fetching from ${sourceName}:`, err);
			failures.push(`${sourceName}: ${err instanceof Error ? err.message : String(err)}`);
			return {};
		}
	});

	const results = await Promise.all(activityPromises);

	if (failures.length === sources.length) {
		throw new Error(`Failed to fetch contributions from all requested sources (${failures.join('; ')})`);
	}

	const mergedActivity: Record<string, number> = {};
	for (const data of results) {
		for (const [date, count] of Object.entries(data)) {
			mergedActivity[date] = (mergedActivity[date] || 0) + count;
		}
	}

	const svgContent = generateSvgGraph(user, mergedActivity, sources);

	const response = new Response(svgContent, {
		headers: {
			'Content-Type': 'image/svg+xml',
			'Cache-Control': 'public, max-age=14400, stale-while-revalidate=86400',
		},
	});

	await caches.default.put(cacheKey, response.clone());
	return response;
}

async function updateCacheInBackground(cacheKey: Request, url: URL, env: Env) {
	try {
		await generateAndCacheGraph(cacheKey, url, env);
	} catch (err) {
		console.error('Background cache update failed:', err);
	}
}

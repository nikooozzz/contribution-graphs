export function resolveUsername(adapterName: string, fallbackUser: string, urlParams?: URLSearchParams): string {
	if (!urlParams) return fallbackUser;
	const specific = urlParams.get(`${adapterName}_user`);
	const trimmed = specific?.trim();
	return trimmed ? trimmed : fallbackUser;
}

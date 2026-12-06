const THEME = {
	bg: '#0d1117',
	text: '#8b949e',
	empty: '#161b22',
	levels: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
};

export const SVG_FORMAT_ID = 'contribution-graphs';
export const SVG_FORMAT_VERSION = 1;
export const PROJECT_URL = 'https://github.com/nikooozzz/contribution-graphs';

const SOURCE_CONFIG: Record<string, { label: string; color: string }> = {
	github: { label: 'GH', color: '#24292e' },
	gitlab: { label: 'GL', color: '#fc6d26' },
	aur: { label: 'AUR', color: '#1793d1' },
	hf: { label: 'HF', color: '#ffd21e' },
};

/**
 * Escape a string for safe inclusion in XML text and attribute values.
 * The user parameter comes from a URL query string, as it must never be
 * templated into the SVG unescaped: invalid XML breaks the whole image.
 */
export function escapeXml(value: string): string {
	return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function getColorForCount(count: number): string {
	if (count <= 0) return THEME.levels[0];
	if (count <= 3) return THEME.levels[1];
	if (count <= 6) return THEME.levels[2];
	if (count <= 9) return THEME.levels[3];
	return THEME.levels[4];
}

export function generateSvgGraph(user: string, activityMap: Record<string, number>, activeSources: string[] = []): string {
	const TILE_SIZE = 10;
	const GAP = 3;
	const PADDING_LEFT = 30;
	const PADDING_TOP = 30;
	const WEEKS = 53;
	const DAYS_PER_WEEK = 7;

	const totalWidth = PADDING_LEFT + WEEKS * (TILE_SIZE + GAP) + 20;
	const totalHeight = PADDING_TOP + DAYS_PER_WEEK * (TILE_SIZE + GAP) + 25;

	const today = new Date();
	const endDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());

	const startDate = new Date(endDate);
	startDate.setDate(startDate.getDate() - (WEEKS * 7 - 1));
	startDate.setDate(startDate.getDate() - startDate.getDay());

	let rectsSvg = '';
	let totalContributions = 0;
	const currentDate = new Date(startDate);

	for (let week = 0; week < WEEKS; week++) {
		for (let day = 0; day < DAYS_PER_WEEK; day++) {
			if (currentDate > endDate) break;

			const dateStr = currentDate.toISOString().split('T')[0];
			const count = activityMap[dateStr] || 0;
			totalContributions += count;

			const x = PADDING_LEFT + week * (TILE_SIZE + GAP);
			const y = PADDING_TOP + day * (TILE_SIZE + GAP);
			const color = getColorForCount(count);

			rectsSvg += `
				<rect
					x="${x}" y="${y}"
					width="${TILE_SIZE}" height="${TILE_SIZE}"
					rx="2" ry="2"
					fill="${color}">
				<title>${count} contributions on ${dateStr}</title>
				</rect>`;

			currentDate.setDate(currentDate.getDate() + 1);
		}
	}

	const indicatorsSvg = generateSvgIndicators(activeSources, totalWidth, totalHeight);
	const metadataSvg = generateSvgMetadata(user, endDate, activeSources);

	// data-generated is date-only (not a full timestamp) so unit tests stay
	// deterministic and the value still reveals cache staleness when debugging.
	const generatedDate = endDate.toISOString().split('T')[0];
	const safeUser = escapeXml(user);
	const safeSources = escapeXml(activeSources.join(','));

	return `
	<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}" viewBox="0 0 ${totalWidth} ${totalHeight}" 
		data-format="${SVG_FORMAT_ID}" 
		data-version="${SVG_FORMAT_VERSION}"
		data-sources="${safeSources}" 
		data-generated="${generatedDate}">
		${metadataSvg}
		<style>
			.bg { fill: ${THEME.bg}; rx: 6px; }
			.header { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 12px; fill: ${THEME.text}; font-weight: 600; }
			.day-label { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 9px; fill: ${THEME.text}; }
		</style>

		<rect class="bg" width="100%" height="100%" />

		<text x="${PADDING_LEFT}" y="18" class="header">
			${totalContributions} contributions in the last year for @${safeUser}
		</text>

		<text x="10" y="${PADDING_TOP + 1 * (TILE_SIZE + GAP) + 8}" class="day-label">Mon</text>
		<text x="10" y="${PADDING_TOP + 3 * (TILE_SIZE + GAP) + 8}" class="day-label">Wed</text>
		<text x="10" y="${PADDING_TOP + 5 * (TILE_SIZE + GAP) + 8}" class="day-label">Fri</text>

		<g>
			${rectsSvg}
		</g>

		${indicatorsSvg}
	</svg>`.trim();
}

/**
 * Standard SVG <metadata> provenance block (RDF/XML with Dublin Core terms).
 *
 * - rdf:about="" means "this document itself", the same convention EPUB
 * 	 metadata and image XMP blocks use.
 * - The xmlns declarations live on the <metadata> element so the block is
 * 	 self-contained; strjct XML/RDF parsers reject undeclared prefixes.
 */
function generateSvgMetadata(user: string, generatedAt: Date, activeSources: string[]): string {
	const safeUser = escapeXml(user);
	const safeSources = escapeXml(activeSources.join(',') || 'none');

	return `
	<metadata>
		<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
				 xmlns:dc="http://purl.org/dc/elements/1.1/">
			<rdf:Description rdf:about="">
				<dc:title>Contribution graph for @${safeUser}</dc:title>
				<dc:creator>${SVG_FORMAT_ID} v${SVG_FORMAT_VERSION}</dc:creator>
				<dc:date>${generatedAt.toISOString()}</dc:date>
				<dc:source>${PROJECT_URL}</dc:source>
				<dc:description>Sources: ${safeSources}</dc:description>
			</rdf:Description>
		</rdf:RDF>
	</metadata>`;
}

function generateSvgIndicators(activeSources: string[] = [], width: number, height: number) {
	let indicatorsSvg = '';
	if (activeSources.length > 0) {
		const badgeWidth = 28;
		const badgeHeight = 16;
		const spacing = 4;
		const startX = width - 20 - activeSources.length * (badgeWidth + spacing);
		const startY = height - 22;

		indicatorsSvg = activeSources
			.map((source, index) => {
				const config = SOURCE_CONFIG[source.toLowerCase()] || { label: source.toUpperCase(), color: '#555' };
				const x = startX + index * (badgeWidth + spacing);

				return `
				<g transform="translate(${x}, ${startY})" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="9" font-weight="600">
					<rect width="${badgeWidth}" height="${badgeHeight}" rx="3" fill="${config.color}" />
					<text x="${badgeWidth / 2}" y="11" fill="#fff" text-anchor="middle">${config.label}</text>
				</g>
			`;
			})
			.join('');
	}
	return indicatorsSvg;
}

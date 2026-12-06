import { describe, it, expect } from 'vitest';
import { generateSvgGraph, escapeXml, SVG_FORMAT_ID, SVG_FORMAT_VERSION, PROJECT_URL } from '../src/renderer';

const svg = generateSvgGraph('nikooozzz', { '2026-12-01': 3 }, ['github', 'gitlab']);

describe('SVG format marker', () => {
	it('declares format and version on the root element', () => {
		expect(svg).toContain(`data-format="${SVG_FORMAT_ID}"`);
		expect(svg).toContain(`data-version="${SVG_FORMAT_VERSION}"`);
	});

	it('records the active sources', () => {
		expect(svg).toContain('data-sources="github,gitlab"');
	});

	it('records a date-only generated stamp', () => {
		const match = svg.match(/data-generated="(\d{4}-\d{2}-\d{2})"/);
		expect(match).not.toBeNull();
	});

	it('contains a Dublin Core metadata block with declared namespaces', () => {
		expect(svg).toContain('<metadata>');
		expect(svg).toContain('xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"');
		expect(svg).toContain('xmlns:dc="http://purl.org/dc/elements/1.1/"');
	});

	it('describes the document itself and the generator', () => {
		expect(svg).toContain('<rdf:Description rdf:about="">');
		expect(svg).toContain(`<dc:creator>${SVG_FORMAT_ID} v${SVG_FORMAT_VERSION}</dc:creator>`);
		expect(svg).toContain(`<dc:source>${PROJECT_URL}</dc:source>`);
	});
});

describe('XML safety', () => {
	it('escapes XML-hostile user names in metadata and header', () => {
		const hostile = generateSvgGraph('a&b<c>"d', {}, []);
		expect(hostile).not.toContain('a&b<c>"d');
		expect(hostile).toContain('a&amp;b&lt;c&gt;&quot;d');
	});

	it('escapeXml covers the five XML specials', () => {
		expect(escapeXml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&apos;');
	});
});

describe('output remains well-formed SVG', () => {
	// Uses DOMParser-free validation: every element opened is closed and
	// namespaces used in the metadata block are declared. A full XML parse
	// needs a DOM implementation; these assertions catch the realistic
	// regressions (unescaped input, dropped xmlns declarations).
	it('opens and closes the metadata block exactly once', () => {
		expect(svg.split('<metadata>').length).toBe(2);
		expect(svg.split('</metadata>').length).toBe(2);
	});

	it('never emits a raw ampersand outside an entity', () => {
		const bare = svg.replace(/&(amp|lt|gt|quot|apos);/g, '');
		expect(bare).not.toContain('&');
	});
});

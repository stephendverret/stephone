// Runs on GitHub every morning: reads your sites' RSS feeds and writes feeds.json for the app.
import { writeFileSync } from 'node:fs';
import { XMLParser } from 'fast-xml-parser';
import FEEDS from './feeds.json.config.mjs';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });
const text = v => (typeof v === 'object' && v !== null ? v['#text'] ?? '' : v ?? '').toString().trim();
const imageOf = it => {
  const m = it['media:content'] || it['media:thumbnail'] || it.enclosure;
  const url = Array.isArray(m) ? m[0]?.url : m?.url;
  if (url) return url;
  return (text(it['content:encoded'] || it.description).match(/<img[^>]+src="([^"]+)"/) || [])[1] || '';
};
const failed = [];
const lists = await Promise.all(FEEDS.map(async f => {
  try {
    const r = await fetch(f.url, { headers: { 'User-Agent': 'Mozilla/5.0 (Stephone personal reader)' }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(r.status);
    const x = parser.parse(await r.text());
    return [].concat(x.rss?.channel?.item || x.feed?.entry || []).slice(0, f.max || 8).map(it => ({
      source: f.name, kind: f.kind, title: text(it.title).replace(/&amp;/g, '&').replace(/&#8217;/g, '’'),
      link: typeof it.link === 'object' ? it.link.href || text(it.link) : text(it.link),
      date: new Date(text(it.pubDate || it.published || it.updated) || 0).toISOString(), image: imageOf(it)
    }));
  } catch (e) { failed.push(f.name); console.log('Could not read', f.name, e.message); return []; }
}));
const items = lists.flat().filter(i => i.title && i.link).sort((a, b) => b.date.localeCompare(a.date));
writeFileSync('feeds.json', JSON.stringify({ updated: new Date().toISOString(), items, failed }, null, 1));
console.log(`Wrote ${items.length} items; failed: ${failed.join(', ') || 'none'}`);

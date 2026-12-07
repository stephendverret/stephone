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
    let x = null, why = '';
    for (const u of [].concat(f.url)) {
      try {
        const r = await fetch(u, { headers: { 'User-Agent': 'Stephone personal feed reader (github.com/stephendverret/stephone)' }, signal: AbortSignal.timeout(15000) });
        if (!r.ok) { why = r.status; continue; }
        const p = parser.parse(await r.text());
        if (p.rss?.channel || p.feed) { x = p; break; } else why = 'not a feed';
      } catch (e) { why = e.message; }
    }
    if (!x) throw new Error(String(why));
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

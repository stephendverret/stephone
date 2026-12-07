// Your sources. kind "news" shows under Reading, "shop" under Products.
// Each source can list a few feed addresses; the first one that works is used.
// Sites that turn away feed readers are simply skipped and listed under "Couldn't reach".
export default [
  { name: 'Outside', kind: 'news', url: ['https://www.outsideonline.com/feed/'] },
  { name: 'Wired', kind: 'news', url: ['https://www.wired.com/feed/rss'] },
  { name: 'Gear Patrol', kind: 'shop', url: ['https://gearpatrol.com/feed/', 'https://www.gearpatrol.com/feed/', 'https://gearpatrol.com/feed'] },
  { name: 'Uncrate', kind: 'shop', url: ['https://uncrate.com/feed/', 'https://feeds.feedburner.com/uncrate'] },
  { name: 'GearJunkie', kind: 'shop', url: ['https://gearjunkie.com/feed'] },
  { name: 'Cool Material', kind: 'shop', url: ['https://coolmaterial.com/feed/'] },
  { name: 'Field Mag', kind: 'shop', url: ['https://www.fieldmag.com/rss', 'https://www.fieldmag.com/feed'] }
];

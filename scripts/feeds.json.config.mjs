// Your sources. kind "news" shows under Reading, "shop" under Products.
// Each source can list a few feed addresses; the first one that works is used.
// Sites that turn away feed readers (Gear Patrol, Uncrate, Huckberry) get one-tap links in the app instead.
export default [
  { name: 'Outside', kind: 'news', url: ['https://www.outsideonline.com/feed/'] },
  { name: 'Wired', kind: 'news', url: ['https://www.wired.com/feed/rss'] },
  { name: 'GearJunkie', kind: 'shop', url: ['https://gearjunkie.com/feed'] },
  { name: 'Cool Material', kind: 'shop', url: ['https://coolmaterial.com/feed/'] },
  { name: 'Field Mag', kind: 'shop', url: ['https://www.fieldmag.com/rss', 'https://www.fieldmag.com/feed'] },
  { name: 'Carryology', kind: 'shop', url: ['https://www.carryology.com/feed/'] },
  { name: 'Werd', kind: 'shop', url: ['https://www.werd.com/feed/'] },
  { name: 'Man of Many', kind: 'shop', url: ['https://manofmany.com/feed'] },
  { name: 'HiConsumption', kind: 'shop', url: ['https://hiconsumption.com/feed/'] }
];

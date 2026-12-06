// Generates public/data/globe-dots.json: land points on a near-even grid, each tagged with its country code.
// Run: node scripts/build-globe.mjs   (build-time only; nothing here ships to the browser)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoContains, geoBounds } from 'd3-geo';

const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-110m.json', import.meta.url)));
const countries = feature(topo, topo.objects.countries).features;
const boxes = countries.map((f) => geoBounds(f));
const step = 2.1; // degrees of latitude between rows
const dots = [];
for (let lat = -58; lat <= 80; lat += step) {
  const n = Math.max(1, Math.round((360 * Math.cos((lat * Math.PI) / 180)) / step));
  for (let i = 0; i < n; i++) {
    const lon = -180 + (i + 0.5) * (360 / n);
    for (let c = 0; c < countries.length; c++) {
      const [[x0, y0], [x1, y1]] = boxes[c];
      const inLon = x0 <= x1 ? lon >= x0 && lon <= x1 : lon >= x0 || lon <= x1;
      if (lat < y0 || lat > y1 || !inLon) continue;
      if (geoContains(countries[c], [lon, lat])) { dots.push([+lat.toFixed(2), +lon.toFixed(2), String(countries[c].id ?? '')]); break; }
    }
  }
}
// Make sure small countries we highlight get at least a few dots.
const ensure = { '100': [42.7, 25.3], '208': [56.0, 9.8], '392': [36.5, 138.5] };
for (const [code, [lat, lon]] of Object.entries(ensure)) {
  if (dots.filter((d) => d[2] === code).length < 6)
    for (const [a, b] of [[0, 0], [0.9, 0.9], [-0.9, 0.9], [0.9, -0.9], [-0.9, -0.9], [0, 1.6]]) dots.push([+(lat + a).toFixed(2), +(lon + b).toFixed(2), code]);
}
mkdirSync(new URL('../public/data/', import.meta.url), { recursive: true });
const names = Object.fromEntries(countries.map((f) => [String(f.id ?? ''), f.properties?.name ?? '']).filter(([k]) => k));
writeFileSync(new URL('../public/data/globe-dots.json', import.meta.url), JSON.stringify({ names, dots }));
console.log('dots', dots.length, 'BG', dots.filter((d) => d[2] === '100').length, 'DK', dots.filter((d) => d[2] === '208').length, 'JP', dots.filter((d) => d[2] === '392').length);

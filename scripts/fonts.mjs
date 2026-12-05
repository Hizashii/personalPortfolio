import fs from 'node:fs/promises';
await fs.mkdir('public/fonts',{recursive:true});
await fs.copyFile('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2','public/fonts/archivo.woff2');
await fs.copyFile('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2','public/fonts/plex-mono.woff2');
const css=await fetch('https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@600;800&text='+encodeURIComponent('日差し作品実験経歴連絡'),{headers:{'User-Agent':'Mozilla/5.0'}}).then(r=>r.text());
const urls=[...css.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]);
if(urls[0])await fs.writeFile('public/fonts/shippori.woff2',Buffer.from(await fetch(urls[0]).then(r=>r.arrayBuffer())));

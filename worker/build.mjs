import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
const types = {'index.html':'text/html','app.js':'text/javascript','reports.js':'text/javascript','style.css':'text/css','bgg-catalog.csv':'text/csv'};
const assets = {};
for (const [file,type] of Object.entries(types)) {
  let bytes;
  try {
    bytes = await readFile('dist/' + file);
  } catch (error) {
    if (file === 'bgg-catalog.csv' && error.code === 'ENOENT') continue;
    throw error;
  }
  assets['/' + file] = {type:type + '; charset=utf-8',data:gzipSync(bytes).toString('base64')};
}
const handler = await readFile('worker/handler.mjs','utf8');
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',handler + '\nexport default createWorker(' + JSON.stringify(assets) + ');\n');

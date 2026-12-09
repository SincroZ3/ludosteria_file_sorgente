import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import worker from './dist/server/index.js';

const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 8080);
const env = {BGG_API_TOKEN:process.env.BGG_API_TOKEN};

createServer(async (req,res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405,{Allow:'GET, HEAD'}).end();
      return;
    }
    const url = new URL('http://localhost' + req.url);
    const response = await worker.fetch(new Request(url),env,{waitUntil() {}});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    if (req.method === 'HEAD' || !response.body) {
      await response.body?.cancel();
      res.end();
      return;
    }
    await pipeline(Readable.fromWeb(response.body),res);
  } catch {
    if (!res.headersSent) res.writeHead(500).end('Errore interno');
    else res.destroy();
  }
}).listen(port,host,() => console.log('Ludosteria su http://' + host + ':' + port));

import { createServer } from 'node:http';
import { cp, mkdir, readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const files = ['index.html', 'styles.css', 'app.js', 'assets', '404.html'];
const root = new URL('./', import.meta.url);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.pdf': 'application/pdf', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

if (process.argv.includes('--build')) {
  const out = new URL('dist/', root);
  await mkdir(out, {recursive: true});
  for (const name of files) await cp(new URL(name, root), new URL(name, out), {recursive: true});
  console.log('Static site ready in ' + fileURLToPath(out));
} else {
  const port = Number(process.env.PORT || 4174);
  createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html';
      if (!files.includes(path) && !/^assets\/(?:fonts\/)?[\w.-]+$/.test(path)) {
        res.writeHead(404, { "Content-Type": types[".html"] }).end(await readFile(new URL("404.html",root)));
        return;
      }
      const data = await readFile(new URL(path, root));
      res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
      res.end(data);
    } catch {
      res.writeHead(404).end();
    }
  }).listen(port, '127.0.0.1', () => console.log('Portfolio at http://127.0.0.1:' + port));
}

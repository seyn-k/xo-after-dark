// Opens the local build of the site in its own window. The desktop icon runs this file.
// A hidden copy of it (--serve) serves the site to this computer only, and stops
// shortly after the last window closes.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORTS = Array.from({ length: 10 }, (_, i) => 5230 + i);
const NAME = 'xo-after-dark';
const site = fileURLToPath(new URL('../release/site', import.meta.url));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

/** The port of a copy that is already running. */
async function findRunning() {
  const found = await Promise.all(
    PORTS.map((port) =>
      fetch(`http://localhost:${port}/__name`, { signal: AbortSignal.timeout(800) })
        .then((r) => r.text())
        .then((text) => (text === NAME ? port : null), () => null),
    ),
  );
  return found.find(Boolean);
}

function serve() {
  // Only files read here can be served, whatever path is asked for.
  const files = new Map();
  for (const file of readdirSync(site, { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const path = join(file.parentPath, file.name);
    files.set(`/${relative(site, path).replaceAll('\\', '/')}`, readFileSync(path));
  }
  // The page holds this connection open, which shows that a window still exists.
  const html = files.get('/index.html').toString().replace('</body>', "<script>new EventSource('/__alive')</script></body>");
  files.set('/index.html', Buffer.from(html));

  let windows = 0;
  let timer;
  const stopAfter = (seconds) => {
    clearTimeout(timer);
    timer = setTimeout(() => process.exit(), seconds * 1000);
  };

  const server = createServer((request, response) => {
    if (!/^localhost(:\d+)?$/.test(request.headers.host ?? '')) return response.writeHead(403).end();
    const { pathname } = new URL(request.url, 'http://localhost');
    if (pathname === '/__name') return response.end(NAME);
    if (pathname === '/__alive') {
      windows += 1;
      clearTimeout(timer);
      response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
      response.write(': open\n\n');
      response.on('close', () => {
        windows -= 1;
        if (!windows) stopAfter(15); // Covers a reload, or the computer waking from sleep.
      });
      return;
    }
    const path = pathname === '/' ? '/index.html' : pathname;
    const body = files.get(path);
    if (!body) return response.writeHead(404).end();
    const headers = {
      'Content-Type': types[extname(path)] ?? 'application/octet-stream',
      'Cache-Control': path.startsWith('/assets/') ? 'max-age=31536000, immutable' : 'no-cache',
      'Accept-Ranges': 'bytes',
    };
    // Browsers ask for video in pieces, so that it can seek and loop.
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '');
    const start = range ? Number(range[1]) : 0;
    const end = range?.[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
    if (range && start > end) return response.writeHead(416, { 'Content-Range': `bytes */${body.length}` }).end();
    if (range) headers['Content-Range'] = `bytes ${start}-${end}/${body.length}`;
    headers['Content-Length'] = end - start + 1;
    response.writeHead(range ? 206 : 200, headers);
    response.end(request.method === 'HEAD' ? undefined : body.subarray(start, end + 1));
  });

  const ports = [...PORTS];
  const listen = () => server.listen(ports.shift(), '127.0.0.1');
  server.on('error', (error) => {
    if (error.code !== 'EADDRINUSE' || !ports.length) throw error;
    listen();
  });
  listen();
  stopAfter(45);
}

function openWindow(url) {
  const roots = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean);
  const browser = ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe']
    .flatMap((app) => roots.map((root) => join(root, app)))
    .find(existsSync);
  const [command, args] = browser ? [browser, [`--app=${url}`]] : ['explorer.exe', [url]];
  spawn(command, args, { detached: true, stdio: 'ignore' }).unref();
}

if (process.argv.includes('--serve')) {
  serve();
} else {
  let port = await findRunning();
  if (!port) {
    spawn(process.execPath, [fileURLToPath(import.meta.url), '--serve'], { detached: true, windowsHide: true, stdio: 'ignore' }).unref();
    for (let i = 0; i < 20 && !port; i += 1) {
      await wait(200);
      port = await findRunning();
    }
  }
  if (port) {
    openWindow(`http://localhost:${port}/`);
  } else {
    console.error('XO After Dark could not start. Run "npm run app" in the project folder to rebuild it.');
    await wait(15000);
  }
}

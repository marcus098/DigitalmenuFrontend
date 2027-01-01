/* Versione statica delle pagine pubbliche, creata dopo la build (npm run build → postbuild).
   Il sito è un'app React: senza JavaScript la pagina è vuota, e molti crawler (soprattutto quelli delle AI)
   non eseguono JavaScript. Qui ogni pagina pubblica viene aperta in Chrome e salvata in
   <build>/prerender/<pagina>.html; nginx serve quei file solo per gli indirizzi elencati in ROUTES.
   index.html resta com'è, perché serve a login, area riservata e a tutte le altre pagine.

   Per aggiungere una pagina: una riga in ROUTES e lo stesso indirizzo nella location "prerender" di nginx.conf.
   Se Chrome non c'è, la build continua e nginx usa index.html: il sito funziona, ma senza testo per i crawler. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BUILD = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'build');

// title, description e canonical: solo dove l'app non li imposta da sola
const ROUTES = [
  { path: "/" },
  { path: "/menu-digitale" },
  { path: "/ordini-al-tavolo" },
  { path: "/gestionale-ristorante" },
  { path: "/menu-digitale-pizzeria" },
  { path: "/menu-digitale-bar" },
  // Sito in inglese (stesse pagine, vedi src/Landing/lang.ts → PAGE_PAIRS)
  { path: "/en" },
  { path: "/en/digital-menu" },
  { path: "/en/qr-table-ordering" },
  { path: "/en/restaurant-management-software" },
  { path: "/en/pizzeria-digital-menu" },
  { path: "/en/bar-digital-menu" },
  // Guide
  { path: "/guide" },
  { path: "/guide/allergeni-menu-ristorante" },
  { path: "/guide/come-creare-menu-qr" },
  { path: "/en/guides" },
  { path: "/en/guides/restaurant-menu-allergens" },
  { path: "/en/guides/how-to-create-a-qr-code-menu" },
];

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.mjs': 'application/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.mp4': 'video/mp4',
};

function chromePath() {
  const list = [
    process.env.PUPPETEER_EXECUTABLE_PATH, '/usr/bin/chromium-browser', '/usr/bin/chromium', '/usr/bin/google-chrome',
    'C:/Program Files/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ];
  return list.find((p) => p && fs.existsSync(p));
}

function startServer(shell) {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    const file = path.join(BUILD, url);
    if (file.startsWith(BUILD) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    } else if (/^\/(api|ws)(\/|$)/.test(url) || path.extname(url)) {
      res.writeHead(404); res.end(); // nessun backend durante la build
    } else {
      res.writeHead(200, { 'Content-Type': MIME['.html'] }); res.end(shell);
    }
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

async function main() {
  const executablePath = chromePath();
  if (!executablePath) {
    console.warn('[prerender] ATTENZIONE: Chrome non trovato, pagine statiche non create (vedi PUPPETEER_EXECUTABLE_PATH).');
    return;
  }
  const { default: puppeteer } = await import('puppeteer-core');
  const server = await startServer(fs.readFileSync(path.join(BUILD, 'index.html')));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const launch = () => puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage', '--lang=it-IT'] });
  let browser;
  const failed = [];
  try {
    browser = await launch().catch(() => launch()); // su una macchina lenta il primo avvio può scadere
    for (const r of ROUTES) {
      const ctx = await browser.createBrowserContext();
      const page = await ctx.newPage();
      await page.setViewport({ width: 1280, height: 900 });
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await page.evaluateOnNewDocument(() => {
        Object.defineProperty(navigator, 'language', { get: () => 'it-IT' });
        Object.defineProperty(navigator, 'languages', { get: () => ['it-IT', 'it'] });
      });
      // Niente richieste fuori dal server locale: né statistiche né API di produzione
      await page.setRequestInterception(true);
      page.on('request', (q) => {
        if (q.url().startsWith(origin) || /^(data|blob):/.test(q.url())) q.continue();
        else if (q.resourceType() === 'stylesheet') q.respond({ status: 200, contentType: 'text/css', body: '' }); // font Google: se manca, Vite blocca la pagina
        else q.abort();
      });
      try {
        await page.goto(origin + r.path, { waitUntil: 'load', timeout: 60000 });
        await page.waitForSelector('h1', { timeout: 30000 });
        // Scorre la pagina, così compaiono anche le sezioni animate o caricate allo scorrimento
        await page.evaluate(async () => {
          for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((f) => setTimeout(f, 60)); }
          window.scrollTo(0, 0);
          await new Promise((f) => setTimeout(f, 800));
        });
        const words = await page.evaluate(({ title, description, canonical, base }) => {
          const head = document.head;
          document.querySelectorAll('[role="dialog"]').forEach((n) => n.remove()); // avviso cookie
          const set = (sel, tag, attrs) => {
            const el = head.querySelector(sel) || head.appendChild(document.createElement(tag));
            Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
          };
          if (title) {
            document.title = title;
            set('meta[property="og:title"]', 'meta', { property: 'og:title', content: title });
          }
          if (description) {
            set('meta[name="description"]', 'meta', { name: 'description', content: description });
            set('meta[property="og:description"]', 'meta', { property: 'og:description', content: description });
          }
          if (canonical) {
            set('link[rel="canonical"]', 'link', { rel: 'canonical', href: canonical });
            set('meta[property="og:url"]', 'meta', { property: 'og:url', content: canonical });
          }
          // L'app che aggiunge da sé i dati strutturati toglie prima quelli segnati qui, per non averli doppi
          head.querySelectorAll('script[type="application/ld+json"]').forEach((n) => n.setAttribute('data-prerendered', ''));
          document.querySelectorAll('[src],[href]').forEach((el) => ['src', 'href'].forEach((a) => {
            const v = el.getAttribute(a);
            if (v && v.startsWith(base + '/')) el.setAttribute(a, v.slice(base.length));
          }));
          return document.body.innerText.split(/\s+/).filter(Boolean).length;
        }, { ...r, base: origin });
        const html = '<!doctype html>\n' + (await page.evaluate(() => document.documentElement.outerHTML));
        if (words < 60) throw new Error(`solo ${words} parole`);
        if (html.includes(origin)) throw new Error('contiene l\'indirizzo del server locale');
        const out = path.join(BUILD, 'prerender', (r.path === '/' ? '/index' : r.path) + '.html');
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, html);
        console.log(`[prerender] ${r.path}: ${words} parole`);
      } catch (e) {
        failed.push(r.path);
        console.warn(`[prerender] ATTENZIONE ${r.path}: ${e.message}`);
      }
      await ctx.close();
    }
  } finally {
    server.close(); // sempre, anche se Chrome non parte: altrimenti il processo non termina e la build resta appesa
    await browser?.close();
  }
  console.log(`[prerender] ${ROUTES.length - failed.length}/${ROUTES.length} pagine create`);
}

main().catch((e) => console.warn('[prerender] ATTENZIONE: pagine statiche non create:', e.message));

// Local stand-in for the Google Sheet: `npm run mock`, then `npm run dev` in a second terminal.
import { createServer } from 'node:http';
import { createBackend } from './fake-apps-script.mjs';

const names = [['Somchai Jaidee', 'Iron Chef'], ['Suda Rakdee', 'Queen of Pop'], ['Anan Wong', 'Space Pirate'], ['Ploy Srisuk', 'Mad Scientist'], ['Krit Boonmee', 'Disco King'], ['Nok Chaiyo', 'Jungle Explorer']];
const backend = createBackend({
  registrations: names.map(([full, character], i) => [new Date(), full, character, `guest${i + 1}@agilent.com`, '', '']),
  votes: [1, 3, 3].map((c, i) => [new Date(), `guest${i + 4}@agilent.com`, `${names[c][1]} (${names[c][0]})`]),
});

createServer((req, res) => {
  let body = '';
  req.on('data', (chunk) => (body += chunk));
  req.on('end', () => {
    const url = new URL(req.url, 'http://localhost');
    const out = req.method === 'POST' ? backend.post(JSON.parse(body)) : backend.get(Object.fromEntries(url.searchParams));
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(out));
  });
}).listen(8787, () => console.log('Mock backend on http://localhost:8787 (secret: dev-secret, emails: guest1..6@agilent.com)'));

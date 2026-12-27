// Readies an Expo web export for Cloudflare's static hosting. Run by `npm run build:web`.
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';

// Cloudflare looks for this name.
copyFileSync('dist/+not-found.html', 'dist/404.html');

// Expo writes one file, such as pay/[id].html, for every address like /pay/123. Cloudflare
// redirects forever when a rule points at a name with brackets, so give each a plain copy.
const folders = readdirSync('dist', { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(`dist/${entry.name}/[id].html`))
  .map((entry) => entry.name);
if (folders.length === 0) throw new Error('No [id] pages found in dist');
mkdirSync('dist/with-id', { recursive: true });
const rules = folders.flatMap((name) => {
  copyFileSync(`dist/${name}/[id].html`, `dist/with-id/${name}.html`);
  // The first rule stops /coach/ being taken for a coach page with an empty id. 200 keeps the
  // address as it is.
  return [`/${name}/ /${name} 301`, `/${name}/* /with-id/${name} 200`];
});
writeFileSync('dist/_redirects', `${rules.join('\n')}\n`);

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

// Biblioteca installs as an app (desktop and Android "Install", iOS "Add to
// Home Screen") from public/site.webmanifest. These checks keep it
// installable: the page links the manifest and icons, and every icon the
// manifest names exists at the size it declares.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const indexHtml = readFileSync(join(root, 'index.html'), 'utf-8');

interface ManifestIcon {
  src: string;
  sizes: string;
  type: string;
  purpose?: string;
}

const manifest = JSON.parse(readFileSync(join(publicDir, 'site.webmanifest'), 'utf-8')) as {
  name: string;
  short_name: string;
  start_url: string;
  scope: string;
  display: string;
  theme_color: string;
  icons: ManifestIcon[];
};

function pngSize(file: string): [number, number] {
  const png = readFileSync(file);
  assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG', `${file} is a PNG`);
  return [png.readUInt32BE(16), png.readUInt32BE(20)];
}

test('the page links the manifest, the favicon and the iOS home-screen icon', () => {
  assert.match(indexHtml, /<link rel="manifest" href="\/site\.webmanifest" \/>/);
  assert.match(indexHtml, /<link rel="icon" href="\/favicon\.ico"/);
  assert.match(indexHtml, /<link rel="apple-touch-icon" href="\/apple-touch-icon\.png" \/>/);
  for (const file of ['favicon.ico', 'favicon-32.png', 'apple-touch-icon.png'])
    assert.ok(existsSync(join(publicDir, file)), `public/${file}`);
  assert.deepEqual(pngSize(join(publicDir, 'apple-touch-icon.png')), [180, 180]);
});

test('the manifest has what browsers require to offer installing it', () => {
  assert.equal(manifest.name, 'Biblioteca');
  assert.ok(manifest.short_name);
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  // the same colour as the page's <meta name="theme-color">
  assert.match(indexHtml, new RegExp(`<meta name="theme-color" content="${manifest.theme_color}" />`));
  const sizes = manifest.icons.filter((i) => i.purpose !== 'maskable').map((i) => i.sizes);
  assert.ok(sizes.includes('192x192') && sizes.includes('512x512'), 'a 192 and a 512 icon');
  assert.ok(manifest.icons.some((i) => i.purpose === 'maskable'), 'a maskable icon for Android launchers');
});

test('every icon the manifest names exists at its declared size', () => {
  for (const icon of manifest.icons) {
    const file = join(publicDir, icon.src.replace(/^\//, ''));
    assert.ok(existsSync(file), icon.src);
    const [w, h] = icon.sizes.split('x').map(Number);
    assert.deepEqual(pngSize(file), [w, h], icon.src);
  }
});

import { access, readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const dist = resolve('dist');
const required = [
  'index.html',
  '404.html',
  'products/index.html',
  'services/index.html',
  'about/index.html',
  'reviews/index.html',
  'gallery/index.html',
  'contact/index.html',
  'refund-policy/index.html',
  'sitemap.xml',
];

for (const file of required) {
  try {
    await access(resolve(dist, file));
  } catch {
    throw new Error('Missing required generated SEO output: dist/' + file);
  }
}

const sitemap = await readFile(resolve(dist, 'sitemap.xml'), 'utf8');
const canonicalOrigin = 'https://www.truckpartdepotauto.com';
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(/&amp;/g, '&'));
if (!sitemapUrls.includes(canonicalOrigin + '/')) {
  throw new Error('Sitemap is missing the canonical homepage URL.');
}
if (sitemapUrls.length === 0 || sitemapUrls.some((url) => {
  try {
    return new URL(url).origin !== canonicalOrigin;
  } catch {
    return true;
  }
})) {
  throw new Error('Sitemap contains a URL with an invalid or unexpected origin.');
}
if (sitemap.includes('/checkout') || sitemap.includes('/admin')) {
  throw new Error('Transactional or admin URLs must not appear in the sitemap.');
}

const productsRoot = resolve(dist, 'products');
const entries = await readdir(productsRoot, { withFileTypes: true });
let prerenderedProducts = 0;
const productTitles = new Set();
const productDescriptions = new Set();
for (const entry of entries) {
  if (!entry.isDirectory()) continue;
  const file = resolve(productsRoot, entry.name, 'index.html');
  try {
    const html = await readFile(file, 'utf8');
    const productSchemas = [...html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    const namedProducts = productSchemas.filter(match => JSON.parse(match[1])['@type'] === 'Product');
    if (namedProducts.length !== 1 || !namedProducts[0][0].includes('data-seo-product-schema')) {
      throw new Error('Product page must contain exactly one tagged Product JSON-LD item: ' + entry.name);
    }
    if (!html.includes('rel="canonical"') || !/<h1[^>]*>/.test(html) || /\bitemscope\b|\bitemtype=|\bitemprop=/.test(html)) {
      throw new Error('Product page missing canonical or server-rendered product heading: ' + entry.name);
    }
    const schema = JSON.parse(namedProducts[0][1]);
    if (schema['@type'] !== 'Product' || !schema.name) {
      throw new Error('Product page JSON-LD does not describe a named Product: ' + entry.name);
    }
    const initialProduct = html.match(/<script type="application\/json" id="initial-product">([\s\S]*?)<\/script>/i);
    if (!initialProduct || JSON.parse(initialProduct[1]).name !== schema.name) {
      throw new Error('First client render is missing the prerendered product: ' + entry.name);
    }
    const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim();
    const description = html.match(/<meta\s+name="description"[^>]*content="([^"]*)"/i)?.[1]?.trim();
    if (!title || productTitles.has(title)) {
      throw new Error('Product page is missing a unique title: ' + entry.name);
    }
    if (!description || productDescriptions.has(description)) {
      throw new Error('Product page is missing a unique description: ' + entry.name);
    }
    productTitles.add(title);
    productDescriptions.add(description);
    prerenderedProducts += 1;
  } catch (error) {
    if (error?.code === 'ENOENT') continue;
    throw error;
  }
}

const productUrls = sitemapUrls.filter((url) => {
  const pathname = new URL(url).pathname;
  return pathname.startsWith('/products/') && pathname !== '/products/';
});
const productCatalog = await readFile(resolve(productsRoot, 'index.html'), 'utf8');
for (const url of productUrls) {
  const pathname = new URL(url).pathname;
  if (!productCatalog.includes('href="' + pathname + '"')) {
    throw new Error('Product sitemap URL is missing an internal catalog link: ' + url);
  }
}

console.log(
  'SEO output validation passed. Static routes: ' + required.length +
  '; prerendered product pages: ' + prerenderedProducts +
  '; product URLs linked from catalog: ' + productUrls.length + '.'
);

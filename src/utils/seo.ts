import type { NavPage, Product } from '../types';
import { getProductDescription, getProductTitle, PAGE_METADATA, type PageMetadata } from './seo-metadata.mjs';
import { getProductPath, slugify } from './seo-slugs.mjs';

export { getProductPath, slugify } from './seo-slugs.mjs';

export const SITE_URL = 'https://www.truckpartdepotauto.com';


function setMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>('meta[' + attribute + '="' + key + '"]');
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

function setCanonical(url: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = url;
}

function setProductStructuredData(product: Product | null | undefined, page: NavPage): void {
  const selector = 'script[data-seo-product-schema]';
  let element = document.head.querySelector<HTMLScriptElement>(selector);
  if (!product) {
    if (page !== 'product-detail') element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement('script');
    element.type = 'application/ld+json';
    element.setAttribute('data-seo-product-schema', '');
    document.head.appendChild(element);
  }
  const imageCandidates = [...(product.images || []), product.image].filter((image) => /^https?:\/\//i.test(image || ''));
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || getProductDescription(product),
    image: [...new Set(imageCandidates)],
    sku: product.sku || undefined,
    mpn: product.oemNumber || undefined,
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    category: product.category || undefined,
    ...(Number(product.price) > 0 ? {
      offers: {
        '@type': 'Offer',
        url: SITE_URL + getProductPath(product),
        priceCurrency: 'USD',
        price: Number(product.price).toFixed(2),
        availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    } : {}),
  };
  element.textContent = JSON.stringify(schema);
}

export function updatePageMetadata(page: NavPage, product?: Product | null): void {
  const metadata: PageMetadata = product
    ? {
        title: getProductTitle(product),
        description: getProductDescription(product),
      }
    : page === 'product-detail'
      ? {
          title: 'Product Not Found | Truck Parts Depot Auto',
          description: 'This product could not be found in the Truck Parts Depot Auto catalogue.',
        }
      : PAGE_METADATA[page] || PAGE_METADATA.home!;

  const path = product ? getProductPath(product) : (window.location.pathname || '/');
  const canonicalUrl = SITE_URL + path;
  const description = metadata.description.length > 160
    ? metadata.description.slice(0, 157).trimEnd() + '...'
    : metadata.description;
  const robots = page === 'admin' || page === 'checkout' || (page === 'product-detail' && !product)
    ? 'noindex, nofollow'
    : 'index, follow';

  document.title = metadata.title;
  setMeta('name', 'description', description);
  setMeta('name', 'robots', robots);
  setMeta('property', 'og:type', product ? 'product' : 'website');
  setMeta('property', 'og:site_name', 'Truck Parts Depot Auto');
  setMeta('property', 'og:title', metadata.title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', metadata.title);
  setMeta('name', 'twitter:description', description);
  setCanonical(canonicalUrl);
  setProductStructuredData(product, page);

  if (product?.image && /^https?:\/\//i.test(product.image)) {
    setMeta('property', 'og:image', product.image);
    setMeta('name', 'twitter:image', product.image);
  }
}

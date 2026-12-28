const storageFolder = 'https://lgbsktcikyqqycjrmyon.supabase.co/storage/v1/object/public/product-images/products/';

export function catalogPhotoIndex(files) {
  const index = new Map();
  for (const file of files) {
    if (/\.(?:jpe?g|png|webp|avif)$/i.test(file)) {
      index.set(file.replace(/\.[^.]+$/, ''), '/catalog-photos/' + encodeURIComponent(file));
    }
  }
  return index;
}

export function catalogPhotoUrl(url, index) {
  if (!url?.startsWith(storageFolder)) return url;
  const stem = url.slice(storageFolder.length).split('?')[0].replace(/\.[^.]+$/, '');
  return index.get(stem) || url;
}

import type { Product } from '../types';
import { catalogPhotoUrl } from '../utils/catalog-photos.mjs';
import { publishedPhotos } from '../utils/publishedPhotos';

// Export only the public product catalog. Receipts and admin credentials never enter this file.
export async function downloadCatalogBackup(products: Product[], progress: (message: string) => void) {
  const sources = new Set(products.flatMap(p => [p.image, ...(p.images || [])]).filter(Boolean));
  const queue = [...sources].filter(url => !url.startsWith('data:'));
  const total = queue.length;
  const photos: Record<string,string> = {};
  let done = 0;
  async function worker() {
    for (let url = queue.shift(); url; url = queue.shift()) {
      try {
        const source = catalogPhotoUrl(url, publishedPhotos);
        const response = await fetch(source, {cache:'force-cache', credentials:'omit', signal:AbortSignal.timeout(4000)});
        if (!response.ok) continue;
        const blob = await response.blob();
        if (!/^image\/(jpeg|png|webp|avif)$/i.test(blob.type) || blob.size > 15000000) continue;
        const bitmap = await createImageBitmap(blob);
        bitmap.close();
        photos[url] = await new Promise<string>((resolve,reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } catch { /* Keep the original URL in the backup for future recovery. */ }
      finally { done++; progress('Checked ' + done + ' of ' + total + ' photo links'); }
    }
  }
  await Promise.all(Array.from({length:4},worker));
  const data = new Blob([JSON.stringify({products, photos})],{type:'application/json'});
  const url = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.download = 'truck-depot-product-backup.json'; link.href = url; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  progress('Exported ' + products.length + ' products and ' + (Object.keys(photos).length + [...sources].filter(u=>u.startsWith('data:')).length) + ' available photos.');
}

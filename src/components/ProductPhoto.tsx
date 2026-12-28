import { useState, type ImgHTMLAttributes } from 'react';
import recoveredPhotos from '../data/recoveredProductPhotos.json';

const backedUp = new Set(recoveredPhotos);
const storageFolder = 'https://lgbsktcikyqqycjrmyon.supabase.co/storage/v1/object/public/product-images/products/';

function localPhoto(url: string) {
  if (!url.startsWith(storageFolder)) return undefined;
  const filename = url.slice(storageFolder.length).replace(/\.jpg$/, '');
  return backedUp.has(filename) ? `/catalog-photos/${filename}.webp` : undefined;
}

type Props = ImgHTMLAttributes<HTMLImageElement> & { alternatives?: string[] };

export function ProductPhoto({ src, alternatives = [], alt, loading = 'lazy', ...props }: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const originals = [src, ...alternatives].filter((url): url is string => Boolean(url));
  const candidates = originals.flatMap(url => [localPhoto(url), url]);
  const source = candidates.find(url => url && !failed.includes(url));
  if (!source) return <span role="img" aria-label={alt} className="text-xs text-neutral-500">Photo unavailable</span>;
  return <img {...props} alt={alt} src={source} loading={loading} decoding="async"
    onError={() => setFailed(previous => previous.includes(source) ? previous : [...previous, source])} />;
}

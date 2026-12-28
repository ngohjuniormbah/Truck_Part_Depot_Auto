import { useState, type ImgHTMLAttributes } from 'react';
import { publishedPhotos } from '../utils/publishedPhotos';

import { catalogPhotoUrl } from '../utils/catalog-photos.mjs';

type Props = ImgHTMLAttributes<HTMLImageElement> & { alternatives?: string[] };

export function ProductPhoto({ src, alternatives = [], alt, loading = 'lazy', ...props }: Props) {
  const [failed, setFailed] = useState<string[]>([]);
  const originals = [src, ...alternatives].filter((url): url is string => Boolean(url));
  const candidates = [...originals.map(url => catalogPhotoUrl(url, publishedPhotos)), ...originals];
  const source = candidates.find(url => url && !failed.includes(url));
  if (!source) return <span role="img" aria-label={alt} className="text-xs text-neutral-500">Photo unavailable</span>;
  return <img {...props} alt={alt} src={source} loading={loading} decoding="async"
    onError={() => setFailed(previous => previous.includes(source) ? previous : [...previous, source])} />;
}

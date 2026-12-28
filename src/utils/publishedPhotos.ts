import { catalogPhotoIndex } from './catalog-photos.mjs';

declare const __CATALOG_PHOTO_FILES__: string[];
export const publishedPhotos = catalogPhotoIndex(__CATALOG_PHOTO_FILES__);

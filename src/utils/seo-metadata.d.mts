import type { NavPage } from '../types';

export type PageMetadata = {
  title: string;
  description: string;
};

export const PAGE_METADATA: Partial<Record<NavPage, PageMetadata>>;

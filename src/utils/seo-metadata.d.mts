import type { NavPage } from '../types';

export type PageMetadata = {
  title: string;
  description: string;
};

export const PAGE_METADATA: Partial<Record<NavPage, PageMetadata>>;
export function getProductTitle(product: {
  name: string;
  id?: string | null;
  sku?: string | null;
  brand?: string | null;
}): string;
export function getProductDescription(product: {
  name?: string | null;
  id?: string | null;
  sku?: string | null;
  brand?: string | null;
  model?: string | null;
  yearRange?: string | null;
  year_range?: string | null;
  engine?: string | null;
  oemNumber?: string | null;
  oem_number?: string | null;
  description?: string | null;
}): string;

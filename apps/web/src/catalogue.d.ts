declare module 'virtual:dartfit-catalogue' {
  import type { Pro, Variant } from '@dartfit/engine';
  import type { ShopLike, ShopPages } from '@dartfit/catalogue/shops';
  export interface Shop extends ShopLike {
    searchTemplate: string;
  }
  export interface PhotoRef {
    url: string;
    cleared: boolean;
  }
  /** A pro's photo (Wikimedia Commons, credited). `file` is a same-origin path or, in the
   *  single-file preview, a data URL. */
  export interface ProPhoto {
    file: string;
    author: string;
    license: string;
    licenseUrl: string;
    source: string;
    cropped: boolean;
  }
  export const proPhotos: Record<string, ProPhoto>;
  export const catalogue: {
    variants: Variant[];
    pros: Pro[];
    shops: Shop[];
    photos: Record<string, PhotoRef>;
    /** What the product photo shows (draw/real-barrel.ts): outline, grooves, and the colour of shaft and flight. */
    outlines: Record<string, { o: string; g: string; s: string | null; f: string | null }>;
    /** Product pages per model, and the stores to try next (see @dartfit/catalogue/shops). */
    pages: ShopPages;
    pageFallback: Record<string, string[]>;
  };
}

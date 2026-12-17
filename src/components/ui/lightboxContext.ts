import { createContext, useContext } from 'react';

export interface LightboxItem {
  src: string;
  caption?: string;
}

export type OpenLightbox = (items: LightboxItem[], index: number) => void;

export const LightboxContext = createContext<OpenLightbox>(() => {});

/** Mở trình xem ảnh toàn màn hình từ bất kỳ component nào */
export const useLightbox = () => useContext(LightboxContext);

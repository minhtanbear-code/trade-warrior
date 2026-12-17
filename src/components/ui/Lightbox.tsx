import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { LightboxContext, type LightboxItem, type OpenLightbox } from './lightboxContext';

interface LightboxState {
  items: LightboxItem[];
  index: number;
}

/**
 * Trình xem ảnh toàn màn hình dùng chung cho cả trang:
 * - Mở bằng useLightbox()(items, index)
 * - Điều hướng bằng nút ← →, phím mũi tên, đóng bằng Esc hoặc bấm nền
 */
export function LightboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LightboxState | null>(null);

  const open = useCallback<OpenLightbox>((items, index) => {
    if (items.length === 0) return;
    setState({ items, index });
  }, []);

  const close = useCallback(() => setState(null), []);

  const go = useCallback((delta: number) => {
    setState((s) =>
      s ? { ...s, index: (s.index + delta + s.items.length) % s.items.length } : s
    );
  }, []);

  const isOpen = state !== null;

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, close, go]);

  const current = state ? state.items[state.index] : null;

  return (
    <LightboxContext.Provider value={open}>
      {children}
      {state &&
        current &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh"
            data-lenis-prevent
            onClick={close}
            className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Đóng"
              className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#E10600] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <img
              key={current.src}
              src={current.src}
              alt={current.caption ?? ''}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[78vh] max-w-[92vw] rounded-2xl object-contain shadow-[0_30px_80px_rgba(0,0,0,0.6)] animate-[lightboxIn_0.4s_cubic-bezier(0.22,1,0.36,1)]"
            />

            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-5 flex items-center gap-4 text-white"
            >
              {state.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Ảnh trước"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 transition hover:border-[#E10600] hover:bg-[#E10600] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              <div className="text-center">
                {current.caption && (
                  <p className="max-w-md text-sm font-medium">{current.caption}</p>
                )}
                <p className="mt-1 font-mono text-xs text-white/50">
                  {String(state.index + 1).padStart(2, '0')} /{' '}
                  {String(state.items.length).padStart(2, '0')}
                </p>
              </div>
              {state.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Ảnh tiếp theo"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 transition hover:border-[#E10600] hover:bg-[#E10600] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              )}
            </div>
          </div>,
          document.body
        )}
    </LightboxContext.Provider>
  );
}

import { useEffect, useRef, useState } from 'react';

/**
 * Con trỏ chuột tùy biến (chỉ bật trên máy có chuột):
 * - Chấm đỏ bám sát chuột + vòng tròn trễ nhẹ phía sau
 * - Phóng to khi rê lên nút/liên kết; hiện nhãn khi rê lên phần tử có data-cursor="..."
 * - Phần tử có data-magnetic bị "hút" nhẹ theo chuột
 */
export function CustomCursor({ reducedMotion }: { reducedMotion: boolean }) {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches
  );
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!enabled || reducedMotion) return;
    document.documentElement.classList.add('has-custom-cursor');

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: mouse.x, y: mouse.y };
    let magnet: HTMLElement | null = null;
    let lastLabel = '';
    let lastActive = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      const target = e.target as Element | null;

      const nextLabel = target?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? '';
      const nextActive = !!target?.closest('a, button, input, [data-magnetic]');
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setLabel(nextLabel);
      }
      if (nextActive !== lastActive) {
        lastActive = nextActive;
        setActive(nextActive);
      }

      const nextMagnet = target?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (nextMagnet !== magnet) {
        if (magnet) magnet.style.transform = '';
        magnet = nextMagnet;
      }
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        magnet.style.transform = `translate(${(dx * 0.28).toFixed(1)}px, ${(dy * 0.38).toFixed(1)}px)`;
      }
    };

    const loop = () => {
      ring.x += (mouse.x - ring.x) * 0.18;
      ring.y += (mouse.y - ring.y) * 0.18;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${ring.x}px, ${ring.y}px)`;
      }
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      if (magnet) magnet.style.transform = '';
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [enabled, reducedMotion]);

  if (!enabled || reducedMotion) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100]"
      >
        <div
          className={`-ml-1 -mt-1 h-2 w-2 rounded-full bg-[#E10600] transition-opacity duration-200 ${
            label ? 'opacity-0' : 'opacity-100'
          }`}
        />
      </div>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[100]"
      >
        <div
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-300 ease-out ${
            label
              ? 'h-20 w-20 border-[#E10600] bg-[#E10600] text-white'
              : active
                ? 'h-14 w-14 border-[#E10600] bg-[#E10600]/10'
                : 'h-9 w-9 border-[#E10600]/50'
          }`}
        >
          {label && (
            <span className="text-[11px] font-semibold uppercase tracking-wider">
              {label}
            </span>
          )}
        </div>
      </div>
    </>
  );
}

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

interface MarqueeStripProps {
  reducedMotion: boolean;
  items: string[];
  variant?: 'red' | 'outline';
}

/**
 * Dải chữ chạy vô tận giữa các phần:
 * - Tự trôi ngang liên tục
 * - Cuộn trang càng nhanh thì chữ chạy càng nhanh (theo vận tốc cuộn)
 */
export function MarqueeStrip({ reducedMotion, items, variant = 'red' }: MarqueeStripProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reducedMotion) return;

    const tween = gsap.to(track, {
      xPercent: -50,
      ease: 'none',
      duration: 32,
      repeat: -1,
    });

    const st = ScrollTrigger.create({
      onUpdate: (self) => {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 250, 5);
        gsap.to(tween, {
          timeScale: boost,
          duration: 0.2,
          overwrite: true,
          onComplete: () => {
            gsap.to(tween, { timeScale: 1, duration: 1.2, ease: 'power2.out' });
          },
        });
      },
    });

    return () => {
      st.kill();
      tween.kill();
    };
  }, [reducedMotion]);

  const isRed = variant === 'red';
  const row = (copy: number) => (
    <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy > 0}>
      {items.map((text, i) => (
        <span key={`${copy}-${i}`} className="flex items-center">
          <span
            className={`whitespace-nowrap px-6 text-3xl sm:text-5xl font-medium tracking-[-0.03em] ${
              isRed
                ? 'text-white'
                : 'text-transparent [-webkit-text-stroke:1.2px_#111113] hover:text-[#E10600] hover:[-webkit-text-stroke:0px] transition-colors'
            }`}
          >
            {text}
          </span>
          <span className={isRed ? 'text-white/70 text-2xl' : 'text-[#E10600] text-2xl'}>
            ✦
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={`relative z-10 overflow-hidden py-5 sm:py-7 ${
        isRed
          ? 'bg-[#E10600] -rotate-[1.5deg] scale-[1.03] shadow-[0_20px_50px_rgba(225,6,0,0.25)]'
          : 'bg-white border-y border-black/8'
      }`}
    >
      <div ref={trackRef} className="flex w-max">
        {row(0)}
        {row(1)}
      </div>
    </div>
  );
}

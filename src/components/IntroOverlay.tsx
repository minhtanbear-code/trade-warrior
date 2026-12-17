import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

interface IntroOverlayProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

const INTRO_TEXT = 'Chào mừng đến với Trade Warrior';

/**
 * Màn mở đầu ngắn gọn, sắc nét:
 * - Tách màn kiểu điện ảnh mở ra giao diện 2D trắng-đỏ rực rỡ
 */
export function IntroOverlay({ reducedMotion, onComplete }: IntroOverlayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const [dismissed, setDismissed] = useState(false);

  const handleSkip = () => {
    if (dismissed) return;
    setDismissed(true);
    timelineRef.current?.kill();

    if (reducedMotion || !containerRef.current) {
      onComplete();
      return;
    }

    const exitTl = gsap.timeline({ onComplete });
    exitTl
      .to(contentRef.current, { opacity: 0, scale: 1.05, duration: 0.25, ease: 'power2.in' })
      .to(topCurtainRef.current, { yPercent: -100, duration: 0.5, ease: 'power4.inOut' }, '-=0.08')
      .to(bottomCurtainRef.current, { yPercent: 100, duration: 0.5, ease: 'power4.inOut' }, '<');
  };

  useEffect(() => {
    if (reducedMotion) {
      onComplete();
      return;
    }

    const ctx = gsap.context(() => {
      const chars = containerRef.current?.querySelectorAll('.intro-char');
      const line = containerRef.current?.querySelector('.intro-line');

      const tl = gsap.timeline({
        onComplete: () => {
          setDismissed(true);
          onComplete();
        },
      });
      timelineRef.current = tl;

      if (line) {
        tl.fromTo(
          line,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.55, ease: 'power3.out' },
          0.1
        );
      }

      if (chars && chars.length > 0) {
        tl.fromTo(
          chars,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.025,
            ease: 'power3.out',
          },
          0.18
        );
      }

      tl.to(
        contentRef.current,
        { scale: 1.08, opacity: 0, duration: 0.45, ease: 'power3.in' },
        1.95
      )
        .to(topCurtainRef.current, { yPercent: -100, duration: 0.68, ease: 'power4.inOut' }, 2.15)
        .to(bottomCurtainRef.current, { yPercent: 100, duration: 0.68, ease: 'power4.inOut' }, 2.15);
    }, containerRef);

    return () => ctx.revert();
  }, [reducedMotion, onComplete]);

  if (reducedMotion) return null;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-label="Màn mở đầu Trade Warrior"
      className="fixed inset-0 z-50 overflow-hidden pointer-events-auto"
    >
      <div
        ref={topCurtainRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#0F0F12] border-b border-[#E10600]/40"
      />
      <div
        ref={bottomCurtainRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0F0F12] border-t border-[#E10600]/40"
      />

      <div
        ref={contentRef}
        className="relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center"
      >
        <h2
          className="font-display text-2xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight max-w-4xl text-sweep"
          aria-label={INTRO_TEXT}
        >
          {INTRO_TEXT.split('').map((char, idx) => (
            <span key={idx} className="intro-char inline-block">
              {char === ' ' ? '\u00A0' : char}
            </span>
          ))}
        </h2>
        <div className="intro-line mt-5 h-[2px] w-40 sm:w-56 origin-center bg-[#E10600]" />
      </div>

      <button
        type="button"
        onClick={handleSkip}
        className="fixed bottom-6 right-6 z-20 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-md transition hover:border-[#E10600] hover:bg-[#E10600] cursor-pointer"
      >
        Bỏ qua →
      </button>
    </div>
  );
}

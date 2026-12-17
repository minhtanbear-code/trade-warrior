import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AwardsSection } from './components/AwardsSection';
import { CurvedGallerySection } from './components/CurvedGallerySection';
import { Footer } from './components/Footer';
import { IntroOverlay } from './components/IntroOverlay';
import { MarqueeStrip } from './components/MarqueeStrip';
import { MembersSection } from './components/MembersSection';
import { Navbar } from './components/Navbar';
import { OrbitalShowcaseSection } from './components/OrbitalShowcaseSection';
import { HeroSection } from './components/hero/HeroSection';
import { CustomCursor } from './components/ui/CustomCursor';
import { LightboxProvider } from './components/ui/Lightbox';
import { useIsMobile, usePrefersReducedMotion } from './hooks/useDeviceAndMotion';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_RED_ITEMS = [
  'TRADE WARRIOR',
  'CHIẾN BINH THƯƠNG MẠI',
  'BẢN LĨNH THỰC CHIẾN',
  'CHINH PHỤC ĐỈNH CAO',
  '14 CHIẾN BINH',
];

const MARQUEE_OUTLINE_ITEMS = [
  'KINH DOANH SỐ',
  'KHỞI NGHIỆP SÁNG TẠO',
  'BUSINESS CASE',
  'CHUỖI CUNG ỨNG',
  'THƯƠNG MẠI QUỐC TẾ',
];

export function App() {
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();
  const [introDone, setIntroDone] = useState<boolean>(reducedMotion);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.25,
      smoothWheel: true,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Bấm menu / nút neo (#id) -> cuộn lướt mượt thay vì nhảy trang
    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, {
        duration: 1.6,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
    };
    document.addEventListener('click', onAnchorClick);

    const ctx = gsap.context(() => {
      // 1. Mỗi section mở rộng mượt từ thẻ bo góc ra toàn màn hình
      gsap.utils.toArray<HTMLElement>('[data-transition]').forEach((section) => {
        gsap.fromTo(
          section,
          { clipPath: 'inset(6% 3.5% 0% 3.5% round 40px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 96%',
              end: 'top 40%',
              scrub: 0.6,
            },
          }
        );
      });

      // 2. Các khối nội dung trượt lên & hiện dần lần lượt
      gsap.set('[data-reveal]', { opacity: 0, y: 36 });
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.11,
            ease: 'power3.out',
            overwrite: true,
          }),
      });

      // 3. Thanh tiến trình cuộn mảnh màu đỏ trên cùng
      if (progressRef.current) {
        gsap.fromTo(
          progressRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.3,
            },
          }
        );
      }
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);

    return () => {
      window.removeEventListener('load', onLoad);
      document.removeEventListener('click', onAnchorClick);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return (
    <LightboxProvider>
      <div className="min-h-screen bg-white text-[#111113]">
        <CustomCursor reducedMotion={reducedMotion} />

        {!introDone && (
          <IntroOverlay
            reducedMotion={reducedMotion}
            onComplete={handleIntroComplete}
          />
        )}

        {!reducedMotion && (
          <div
            ref={progressRef}
            aria-hidden="true"
            className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-[#E10600]"
          />
        )}

        <Navbar />

        <main>
          <HeroSection
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            introDone={introDone}
          />

          <MarqueeStrip
            reducedMotion={reducedMotion}
            items={MARQUEE_RED_ITEMS}
            variant="red"
          />

          <OrbitalShowcaseSection reducedMotion={reducedMotion} />

          <MembersSection reducedMotion={reducedMotion} />

          <MarqueeStrip
            reducedMotion={reducedMotion}
            items={MARQUEE_OUTLINE_ITEMS}
            variant="outline"
          />

          <CurvedGallerySection />

          <AwardsSection reducedMotion={reducedMotion} />
        </main>

        <Footer />
      </div>
    </LightboxProvider>
  );
}

export default App;

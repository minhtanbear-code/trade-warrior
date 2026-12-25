import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AwardsSection } from './components/AwardsSection';
import { CurvedGallerySection } from './components/CurvedGallerySection';
import { Footer } from './components/Footer';
import { FullscreenRail } from './components/FullscreenRail';
import { IntroOverlay } from './components/IntroOverlay';
import { MembersSection } from './components/MembersSection';
import { Navbar } from './components/Navbar';
import { OrbitalShowcaseSection } from './components/OrbitalShowcaseSection';
import { HeroSection } from './components/hero/HeroSection';
import { CustomCursor } from './components/ui/CustomCursor';
import { LightboxProvider } from './components/ui/Lightbox';
import { useIsMobile, usePrefersReducedMotion } from './hooks/useDeviceAndMotion';
import { observeSectionViews } from './utils/analytics';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();
  const [introDone, setIntroDone] = useState<boolean>(reducedMotion);

  const progressRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  useEffect(() => {
    return observeSectionViews([
      'hero',
      'showcase',
      'members',
      'gallery',
      'awards',
      'contact',
    ]);
  }, []);

  const navigateToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        duration: 1.35,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.2,
      smoothWheel: true,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Điều hướng mượt cho toàn bộ link #id
    const onAnchorClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, {
        duration: 1.35,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
      });
    };
    document.addEventListener('click', onAnchorClick);

    const ctx = gsap.context(() => {
      // Hiệu ứng chuyển cảnh toàn màn hình: màn hình tiếp theo mở rộng từ thẻ bo góc ra 100%
      gsap.utils.toArray<HTMLElement>('[data-transition]').forEach((section) => {
        gsap.fromTo(
          section,
          { clipPath: 'inset(6% 3% 0% 3% round 36px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top 98%',
              end: 'top 35%',
              scrub: 0.5,
            },
          }
        );
      });

      gsap.set('[data-reveal]', { opacity: 0, y: 32 });
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.85,
            stagger: 0.1,
            ease: 'power3.out',
            overwrite: true,
          }),
      });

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
              scrub: 0.25,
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
      lenisRef.current = null;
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
        <FullscreenRail onNavigate={navigateToSection} />

        <main>
          <HeroSection
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            introDone={introDone}
          />
          <OrbitalShowcaseSection reducedMotion={reducedMotion} />
          <MembersSection reducedMotion={reducedMotion} />
          <CurvedGallerySection />
          <AwardsSection reducedMotion={reducedMotion} />
        </main>

        <Footer />
      </div>
    </LightboxProvider>
  );
}

export default App;

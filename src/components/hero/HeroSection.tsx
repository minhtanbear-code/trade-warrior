import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import {
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useLightbox } from '../ui/lightboxContext';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  isMobile: boolean;
  reducedMotion: boolean;
  introDone: boolean;
}

interface HeroPhoto {
  src: string;
  caption: string;
  objectPos: string;
}

const HERO_GALLERY: HeroPhoto[] = [
  {
    src: '/assets/team/team-02.jpg',
    caption: 'Giải Tiềm năng · Cuộc thi Kinh doanh số lần 1',
    objectPos: 'object-[50%_22%]',
  },
  {
    src: '/assets/team/team-08.jpg',
    caption: 'Đội hình Trade Warrior tại Ngày hội Khởi nghiệp lần X',
    objectPos: 'object-[50%_26%]',
  },
  {
    src: '/assets/team/team-01.jpg',
    caption: 'Cúp Giải Ba · Cuộc thi Học thuật Tài chính & Kinh doanh FBA',
    objectPos: 'object-[50%_20%]',
  },
  {
    src: '/assets/team/team-07.jpg',
    caption: 'Chuyên đề Từ giảng đường đến kinh doanh số',
    objectPos: 'object-center',
  },
  {
    src: '/assets/team/team-09.jpg',
    caption: 'Khoảnh khắc vinh danh cùng đồng đội Trade Warrior',
    objectPos: 'object-[50%_24%]',
  },
  {
    src: '/assets/team/team-05.jpg',
    caption: 'Ngày hội Khởi nghiệp & Tìm kiếm ý tưởng sáng tạo 2026',
    objectPos: 'object-[50%_72%]',
  },
];

const FLOATING_PARTICLES = [
  { left: '9%', top: '24%', size: 4, red: true, delay: '0s', dur: '6.5s' },
  { left: '16%', top: '68%', size: 3, red: false, delay: '1.2s', dur: '7.5s' },
  { left: '24%', top: '34%', size: 3, red: false, delay: '2.1s', dur: '8s' },
  { left: '34%', top: '18%', size: 4, red: true, delay: '0.6s', dur: '6.8s' },
  { left: '66%', top: '19%', size: 3, red: false, delay: '1.8s', dur: '7.2s' },
  { left: '78%', top: '32%', size: 4, red: true, delay: '0.9s', dur: '6.4s' },
  { left: '85%', top: '64%', size: 3, red: false, delay: '2.5s', dur: '8.4s' },
  { left: '91%', top: '28%', size: 3, red: true, delay: '1.5s', dur: '7s' },
  { left: '12%', top: '48%', size: 3, red: false, delay: '3s', dur: '9s' },
  { left: '88%', top: '46%', size: 3, red: false, delay: '0.4s', dur: '7.8s' },
];

const AUTO_INTERVAL_MS = 5200;

/**
 * SECTION 01 – PREMIUM FUTURISTIC INTERACTIVE HERO:
 * - Background đa lớp: Technical grid phai viền, radial gradient, red ambient glow,
 *   orbital rings SVG xoay chậm, đường nối mảnh & hạt nổi nhẹ có parallax theo chuột.
 * - Digital HUD tinh tế: Section indicator (01 / 06), nhãn nổi, tọa độ trang trí,
 *   circular progress indicator đồng bộ tiến trình gallery.
 * - Sân khấu Gallery 3D đa tầng trên Desktop/Laptop, giảm lớp trên Tablet và
 *   Touch Swipe Carousel tối ưu riêng trên Mobile (< 768px).
 */
export function HeroSection({ isMobile, reducedMotion, introDone }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const orbitalLayerRef = useRef<HTMLDivElement>(null);
  const openLightbox = useLightbox();

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredCenter, setHoveredCenter] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [isTablet, setIsTablet] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth >= 768 && window.innerWidth < 1024;
  });
  const [progress, setProgress] = useState(0);

  const dragRef = useRef({ active: false, startX: 0, moved: 0, captured: false });
  const total = HERO_GALLERY.length;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px) and (max-width: 1023px)');
    const update = () => setIsTablet(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const stepTo = (next: number) => {
    setActiveIndex((next + total) % total);
    setProgress(0);
  };

  // Tự động chạy vòng tròn tiến trình & chuyển ảnh khi người dùng không kéo/hover ảnh giữa
  useEffect(() => {
    if (reducedMotion || dragging || hoveredCenter) return;
    let start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(elapsed / AUTO_INTERVAL_MS, 1);
      setProgress(pct);
      if (pct >= 1) {
        setActiveIndex((prev) => (prev + 1) % total);
        start = now;
        setProgress(0);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, dragging, hoveredCenter, activeIndex, total]);

  // GSAP stagger reveal mượt khi tải trang
  useEffect(() => {
    if (reducedMotion || !introDone) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-reveal',
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          stagger: 0.085,
          ease: 'power3.out',
        }
      );

      gsap.fromTo(
        '.hero-title-word',
        { opacity: 0, y: 34 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: 'power4.out',
          delay: 0.08,
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, introDone]);

  // Cursor-follow lighting + parallax cực nhẹ cho lớp nền SVG (không dịch chuyển chữ/ảnh)
  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (reducedMotion || isMobile) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;

    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (spotlightRef.current) {
      spotlightRef.current.style.background = `radial-gradient(640px circle at ${sx}px ${sy}px, rgba(225, 6, 0, 0.075), transparent 66%)`;
    }

    if (orbitalLayerRef.current) {
      const nx = (sx / rect.width - 0.5) * 14;
      const ny = (sy / rect.height - 0.5) * 10;
      orbitalLayerRef.current.style.transform = `translate3d(${(-nx).toFixed(1)}px, ${(-ny).toFixed(1)}px, 0)`;
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, startX: e.clientX, moved: 0, captured: false };
    setDragging(false);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.moved = Math.abs(dx);
    // Chỉ kích hoạt drag & pointer capture sau khi kéo > 6px để click vào nút ảnh luôn mở Lightbox chuẩn
    if (dragRef.current.moved > 6) {
      if (!dragRef.current.captured) {
        dragRef.current.captured = true;
        setDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer already released
        }
      }
      setDragOffset(dx / (isMobile ? 220 : 280));
    }
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const wasCaptured = dragRef.current.captured;
    dragRef.current.active = false;
    dragRef.current.captured = false;
    setDragging(false);
    setDragOffset(0);

    if (wasCaptured) {
      if (dx < -40) stepTo(activeIndex + 1);
      else if (dx > 40) stepTo(activeIndex - 1);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleCardClick = (idx: number) => {
    if (dragRef.current.moved > 10) return;
    if (idx !== activeIndex) {
      stepTo(idx);
      return;
    }
    openLightbox(
      HERO_GALLERY.map((g) => ({ src: g.src, caption: g.caption })),
      idx
    );
  };

  const getWrappedOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff + dragOffset;
  };

  const activePhoto = HERO_GALLERY[activeIndex] ?? HERO_GALLERY[0];
  const circleRadius = 15;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circleCircumference * (1 - (reducedMotion ? 1 : progress));

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#F5F6F8] pt-24 pb-5 px-4 sm:px-8"
    >
      {/* LAYER 1: Subtle Radial Surface Gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 35%, #FFFFFF 0%, #F5F6F8 62%, #ECEEF3 100%)',
        }}
      />

      {/* LAYER 2: Masked Technical Grid (phai dần ra rìa) */}
      <div
        aria-hidden="true"
        className="bg-tech-grid-light pointer-events-none absolute inset-0 z-0 opacity-90"
        style={{
          maskImage:
            'radial-gradient(ellipse 78% 72% at 50% 48%, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0.25) 75%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 78% 72% at 50% 48%, rgba(0,0,0,0.95) 25%, rgba(0,0,0,0.25) 75%, transparent 100%)',
        }}
      />

      {/* LAYER 3: Ambient Red Glow + Cursor-follow Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[56%] z-0 h-[360px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E10600]/[0.065] blur-[110px]"
      />
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
      />

      {/* LAYER 4: Abstract Orbital Rings & Thin Connecting Lines (Parallax cực nhẹ) */}
      <div
        ref={orbitalLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center transition-transform duration-300 ease-out"
      >
        <svg
          viewBox="0 0 1200 800"
          fill="none"
          className="h-[115%] w-[115%] max-w-[1460px] opacity-85"
        >
          {/* Vòng quỹ đạo lớn ngoài cùng xoay chậm */}
          <g
            className="hero-ambient-anim origin-center"
            style={{
              transformOrigin: '600px 430px',
              animation: reducedMotion ? 'none' : 'orbitSlow 75s linear infinite',
            }}
          >
            <circle
              cx="600"
              cy="430"
              r="370"
              stroke="#101116"
              strokeOpacity="0.06"
              strokeWidth="1"
              strokeDasharray="6 10"
            />
            <circle cx="970" cy="430" r="3" fill="#E10600" fillOpacity="0.55" />
            <circle cx="230" cy="430" r="2.5" fill="#101116" fillOpacity="0.25" />
          </g>

          {/* Vòng quỹ đạo giữa ánh đỏ mảnh xoay ngược chiều */}
          <g
            className="hero-ambient-anim origin-center"
            style={{
              transformOrigin: '600px 430px',
              animation: reducedMotion ? 'none' : 'orbitSlowReverse 54s linear infinite',
            }}
          >
            <circle
              cx="600"
              cy="430"
              r="285"
              stroke="#E10600"
              strokeOpacity="0.14"
              strokeWidth="1"
            />
            <path
              d="M 600 145 A 285 285 0 0 1 802 228"
              stroke="#E10600"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="802" cy="228" r="3.5" fill="#E10600" />
          </g>

          {/* Vòng hình học trong cùng */}
          <circle
            cx="600"
            cy="430"
            r="205"
            stroke="#101116"
            strokeOpacity="0.06"
            strokeWidth="1"
          />

          {/* Đường kết nối kỹ thuật mảnh ngang & dọc */}
          <line x1="80" y1="430" x2="210" y2="430" stroke="#101116" strokeOpacity="0.08" />
          <line x1="990" y1="430" x2="1120" y2="430" stroke="#101116" strokeOpacity="0.08" />
          <line x1="600" y1="70" x2="600" y2="140" stroke="#E10600" strokeOpacity="0.2" />
          {/* Chữ thập tọa độ trang trí */}
          <path d="M 155 210 H 171 M 163 202 V 218" stroke="#101116" strokeOpacity="0.18" />
          <path d="M 1029 210 H 1045 M 1037 202 V 218" stroke="#E10600" strokeOpacity="0.35" />
          <path d="M 155 620 H 171 M 163 612 V 628" stroke="#E10600" strokeOpacity="0.28" />
          <path d="M 1029 620 H 1045 M 1037 612 V 628" stroke="#101116" strokeOpacity="0.18" />
        </svg>
      </div>

      {/* LAYER 5: Subtle Floating Particles (Desktop/Tablet) */}
      {!isMobile && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          {FLOATING_PARTICLES.map((pt, idx) => (
            <span
              key={idx}
              className={`hero-ambient-anim absolute rounded-full ${
                pt.red ? 'bg-[#E10600]/45' : 'bg-[#101116]/20'
              }`}
              style={{
                left: pt.left,
                top: pt.top,
                width: `${pt.size}px`,
                height: `${pt.size}px`,
                animation: reducedMotion
                  ? 'none'
                  : `heroFloat ${pt.dur} ease-in-out ${pt.delay} infinite`,
              }}
            />
          ))}
        </div>
      )}

      {/* NỘI DUNG CHÍNH HERO */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-1 flex-col items-center justify-center">
        {/* Digital HUD Top Strip */}
        <div className="hero-reveal mb-2.5 sm:mb-3 flex w-full items-center justify-center md:justify-between">
          <div className="hidden md:flex items-center gap-2.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#858B98]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E10600]" />
            <span className="text-[#101116]">01</span>
            <span>/ 06</span>
            <span className="h-[1px] w-7 bg-[#E10600]/40" />
            <span>TRANG CHỦ</span>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-[#101116]/10 bg-white/88 px-4 py-1.5 text-[11px] sm:text-xs font-semibold text-[#101116] shadow-[0_6px_20px_rgba(16,17,22,0.05)] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#E10600] shadow-[0_0_8px_rgba(225,6,0,0.65)]" />
            <span>Chiến Binh Thương Mại · ĐH Nguyễn Tất Thành</span>
          </span>

          <div className="hidden md:flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#858B98]">
            <span className="h-[1px] w-6 bg-[#101116]/15" />
            <span>10.77°N · 106.70°E</span>
          </div>
        </div>

        {/* Tiêu đề chính TRADE WARRIOR (reveal tách chữ, tỷ lệ chuẩn mọi viewport) */}
        <div className="flex flex-col items-center text-center">
          <h1
            className="font-display font-extrabold uppercase tracking-[-0.035em] leading-[1.02] text-[#101116]"
            style={{ fontSize: 'clamp(2.45rem, 5.1vw, 4.35rem)' }}
          >
            <span className="hero-title-word inline-block">TRADE</span>{' '}
            <span className="hero-title-word inline-block text-[#E10600]">WARRIOR</span>
          </h1>

          {/* Đường kết nối đỏ mảnh nối Heading -> CTA */}
          <div
            aria-hidden="true"
            className="hero-reveal mt-3.5 flex items-center justify-center gap-2"
          >
            <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[#101116]/20" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#E10600]" />
            <span className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[#101116]/20" />
          </div>

          {/* 2 Nút CTA giữ nguyên nội dung, nâng cấp chi tiết tương tác */}
          <div className="hero-reveal mt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-3.5">
            <a
              href="#members"
              data-magnetic
              className="group inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#E10600] to-[#C80500] px-7 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_14px_30px_rgba(225,6,0,0.28)] transition-all duration-250 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(225,6,0,0.38)]"
            >
              <span>Khám phá đội hình</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-250 group-hover:translate-x-1" />
            </a>

            <a
              href="#awards"
              data-magnetic
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#101116]/16 bg-white/92 px-6 py-3 text-xs sm:text-sm font-semibold text-[#101116] shadow-[0_6px_18px_rgba(16,17,22,0.04)] backdrop-blur-md transition-all duration-250 hover:-translate-y-0.5 hover:border-[#E10600]/55 hover:bg-[#E10600]/[0.04] hover:text-[#E10600]"
            >
              Bảng vàng thành tích
            </a>
          </div>
        </div>

        {/* SÂN KHẤU INTERACTIVE 3D GALLERY (Desktop/Tablet 3D đa tầng · Mobile Touch Carousel) */}
        <div className="hero-reveal relative mt-4 sm:mt-5 w-full">
          {/* Floating HUD labels hai bên sân khấu (Desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-2 top-1/2 z-20 hidden -translate-y-1/2 xl:flex flex-col gap-2"
          >
            <span className="rounded-lg border border-[#101116]/10 bg-white/85 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-widest text-[#858B98] backdrop-blur-md shadow-sm">
              STAGE // 3D
            </span>
            <span className="h-[1px] w-14 bg-gradient-to-r from-[#E10600]/60 to-transparent" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-1/2 z-20 hidden -translate-y-1/2 xl:flex flex-col items-end gap-2"
          >
            <span className="rounded-lg border border-[#101116]/10 bg-white/85 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-widest text-[#858B98] backdrop-blur-md shadow-sm">
              DRAG · CLICK
            </span>
            <span className="h-[1px] w-14 bg-gradient-to-l from-[#E10600]/60 to-transparent" />
          </div>

          {/* Mobile (< 768px): Touch-optimized Carousel không ép 3D desktop */}
          {isMobile ? (
            <div
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className="relative mx-auto w-full max-w-[360px] select-none touch-pan-y"
            >
              <div className="overflow-hidden rounded-2xl border border-[#E10600]/35 bg-white shadow-[0_22px_50px_rgba(16,17,22,0.14)]">
                <button
                  type="button"
                  onClick={() => handleCardClick(activeIndex)}
                  aria-label={activePhoto.caption}
                  className="group relative block aspect-[4/3.2] w-full overflow-hidden text-left"
                >
                  <img
                    src={activePhoto.src}
                    alt={activePhoto.caption}
                    draggable={false}
                    className={`h-full w-full object-cover ${activePhoto.objectPos} pointer-events-none transition-transform duration-300`}
                    style={{
                      transform: `translateX(${(dragOffset * 36).toFixed(1)}px)`,
                    }}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101116]/88 via-[#101116]/30 to-transparent p-4">
                    <span className="font-mono text-[10px] font-semibold tracking-widest text-[#E10600]">
                      {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                    </span>
                    <p className="mt-0.5 line-clamp-2 text-xs font-medium text-white">
                      {activePhoto.caption}
                    </p>
                  </div>
                  <span className="pointer-events-none absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#101116]/60 text-white backdrop-blur-md">
                    <Expand className="h-3.5 w-3.5" />
                  </span>
                </button>
              </div>
            </div>
          ) : (
            /* Desktop & Tablet: Interactive Multi-Layer 3D Perspective Stage */
            <div
              data-cursor={dragging ? 'Trượt' : 'Kéo'}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className={`relative mx-auto flex h-[285px] lg:h-[305px] xl:h-[365px] w-full max-w-[1160px] select-none items-center justify-center touch-pan-y ${
                dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              style={{ perspective: '1350px' }}
            >
              {HERO_GALLERY.map((item, idx) => {
                const offset = getWrappedOffset(idx);
                const absOff = Math.abs(offset);
                const isCenter = idx === activeIndex;
                // Tablet chỉ hiển thị 1 lớp phụ mỗi bên, Desktop hiển thị 2 lớp chiều sâu rõ rệt
                const maxVisibleOffset = isTablet ? 1.35 : 2.35;
                const isVisible = absOff <= maxVisibleOffset;

                const spreadX = isTablet ? 235 : 285;
                const translateX = offset * spreadX - Math.sign(offset) * Math.max(0, absOff - 1) * 42;
                const translateY = Math.min(absOff * 15, 32);
                const baseZ = isCenter
                  ? hoveredCenter && !reducedMotion
                    ? 18
                    : 0
                  : -absOff * (isTablet ? 95 : 120);
                const rotateY = offset * (isTablet ? -20 : -23);
                const scale = isCenter
                  ? hoveredCenter && !reducedMotion
                    ? 1.02
                    : 1
                  : Math.max(0.66, 1 - absOff * 0.16);
                const opacity = isVisible
                  ? isCenter
                    ? 1
                    : Math.max(0.32, 1 - absOff * 0.3)
                  : 0;

                return (
                  <button
                    key={item.src}
                    type="button"
                    data-cursor={isCenter ? 'Phóng to' : 'Chọn'}
                    onMouseEnter={() => {
                      if (isCenter) setHoveredCenter(true);
                    }}
                    onMouseLeave={() => {
                      if (isCenter) setHoveredCenter(false);
                    }}
                    onClick={() => handleCardClick(idx)}
                    aria-label={item.caption}
                    className={`group absolute h-[245px] w-[335px] lg:h-[268px] lg:w-[385px] xl:h-[328px] xl:w-[460px] overflow-hidden rounded-2xl border bg-white text-left ${
                      isCenter
                        ? 'border-[#E10600]/60 shadow-[0_32px_75px_rgba(16,17,22,0.2),0_0_28px_rgba(225,6,0,0.14)]'
                        : 'border-[#101116]/12 shadow-[0_18px_40px_rgba(16,17,22,0.11)] hover:border-[#E10600]/40'
                    }`}
                    style={{
                      zIndex: 30 - Math.round(absOff * 8),
                      opacity,
                      pointerEvents: isVisible ? 'auto' : 'none',
                      transform: `translate3d(${translateX.toFixed(1)}px, ${translateY.toFixed(
                        1
                      )}px, ${baseZ.toFixed(1)}px) rotateY(${rotateY.toFixed(
                        1
                      )}deg) scale(${scale.toFixed(3)})`,
                      transition: dragging
                        ? 'border-color 0.2s ease'
                        : 'transform 0.58s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease, border-color 0.25s ease, box-shadow 0.3s ease',
                    }}
                  >
                    <img
                      src={item.src}
                      alt={item.caption}
                      draggable={false}
                      className={`h-full w-full object-cover ${item.objectPos} pointer-events-none transition-transform duration-500 group-hover:scale-104`}
                    />

                    {/* Viền góc công nghệ mảnh chỉ hiện trên ảnh trung tâm */}
                    {isCenter && (
                      <>
                        <span className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 border-l-2 border-t-2 border-white/80" />
                        <span className="pointer-events-none absolute right-3 bottom-14 h-3.5 w-3.5 border-r-2 border-b-2 border-[#E10600]/90" />
                        <span className="pointer-events-none absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-[#101116]/60 text-white backdrop-blur-md transition group-hover:bg-[#E10600]">
                          <Expand className="h-3.5 w-3.5" />
                        </span>
                      </>
                    )}

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101116]/90 via-[#101116]/35 to-transparent px-4 py-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="line-clamp-1 text-xs sm:text-sm font-medium text-white">
                          {item.caption}
                        </p>
                        <span className="shrink-0 font-mono text-[10px] font-semibold text-[#E10600]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Digital HUD Controls Bar: Circular Progress + Caption + Prev/Next */}
          <div className="mx-auto mt-4 sm:mt-5 flex w-full max-w-[780px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#101116]/10 bg-white/88 px-4 py-2.5 shadow-[0_12px_32px_rgba(16,17,22,0.06)] backdrop-blur-xl">
            {/* Circular Progress Indicator + Active Index */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
                <svg className="h-9 w-9 -rotate-90" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r={circleRadius}
                    fill="none"
                    stroke="#101116"
                    strokeOpacity="0.1"
                    strokeWidth="2"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r={circleRadius}
                    fill="none"
                    stroke="#E10600"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={circleCircumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <span className="absolute font-mono text-[10px] font-bold text-[#101116]">
                  {String(activeIndex + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#858B98]">
                  FRAME {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </p>
                <p className="truncate text-xs font-medium text-[#101116]">
                  {activePhoto.caption}
                </p>
              </div>
            </div>

            {/* Dots + Prev/Next */}
            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex items-center gap-1.5 mr-1">
                {HERO_GALLERY.map((item, idx) => (
                  <button
                    key={item.src}
                    type="button"
                    onClick={() => stepTo(idx)}
                    aria-label={`Xem ảnh ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === activeIndex
                        ? 'w-6 bg-[#E10600]'
                        : 'w-1.5 bg-[#101116]/20 hover:bg-[#101116]/45'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => stepTo(activeIndex - 1)}
                aria-label="Ảnh trước"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#101116]/12 bg-[#F5F6F8] text-[#101116] transition hover:border-[#E10600] hover:bg-[#E10600] hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => stepTo(activeIndex + 1)}
                aria-label="Ảnh tiếp theo"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#101116]/12 bg-[#F5F6F8] text-[#101116] transition hover:border-[#E10600] hover:bg-[#E10600] hover:text-white cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Gợi ý cuộn xuống gọn ở đáy */}
      <div className="hero-reveal relative z-20 mx-auto mt-3 flex w-full max-w-[1360px] items-center justify-center">
        <a
          href="#showcase"
          aria-label="Cuộn xuống"
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#858B98] transition hover:text-[#E10600]"
        >
          <span>Cuộn xuống</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#E10600]" />
        </a>
      </div>
    </section>
  );
}

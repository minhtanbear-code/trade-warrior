import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Sparkles } from 'lucide-react';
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

const ORBIT_POSTERS = [
  {
    src: '/assets/team/team-02.jpg',
    caption: 'Giải Tiềm năng · Cuộc thi Kinh doanh số lần 1',
  },
  {
    src: '/assets/team/team-05.jpg',
    caption: 'Ngày hội Khởi nghiệp & Tìm kiếm ý tưởng sáng tạo 2026',
  },
  {
    src: '/assets/team/team-01.jpg',
    caption: 'Cúp Giải Ba · Bản lĩnh đấu trường học thuật',
  },
  {
    src: '/assets/team/team-06.jpg',
    caption: 'Khoảnh khắc vinh danh Giải Tiềm năng 2026',
  },
  {
    src: '/assets/team/team-09.jpg',
    caption: 'Tinh thần chiến thắng cùng đồng đội Trade Warrior',
  },
  {
    src: '/assets/team/team-12.jpg',
    caption: 'Tự tin tỏa sáng trên sân khấu chung kết',
  },
  {
    src: '/assets/team/team-10.jpg',
    caption: 'Chuyên đề Từ giảng đường đến kinh doanh số',
  },
  {
    src: '/assets/team/team-08.jpg',
    caption: 'Đội hình Trade Warrior tại Ngày hội Khởi nghiệp',
  },
];

/**
 * Hero tương tác trực tiếp:
 * - Kéo xoay vòng ảnh 3D tự do theo quán tính (drag-to-spin 3D ring)
 * - Bấm vào bất kỳ tấm ảnh nào trên vòng xoay để phóng to toàn màn hình (Lightbox)
 * - Đèn spotlight đỏ mềm bám theo chuột + nút bấm nam châm (magnetic)
 */
export function HeroSection({ isMobile, reducedMotion, introDone }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const orbitWrapRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const openLightbox = useLightbox();

  const [tilt, setTilt] = useState({ rx: -7, ry: 0 });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Trạng thái vật lý vòng xoay (góc, vận tốc quán tính, trạng thái kéo)
  const physicsRef = useRef({
    angle: 0,
    velocity: 0.16,
    dragging: false,
    startX: 0,
    lastX: 0,
    moved: 0,
    paused: false,
  });

  useEffect(() => {
    physicsRef.current.paused = hoveredIdx !== null;
  }, [hoveredIdx]);

  // Vòng lặp vật lý quán tính 60fps cho vòng xoay 3D
  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;

    const tick = () => {
      const p = physicsRef.current;
      if (!p.dragging) {
        const baseSpeed = p.paused ? 0.02 : 0.16;
        p.velocity += (baseSpeed - p.velocity) * 0.05;
        p.angle = (p.angle + p.velocity) % 360;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `rotateY(${p.angle.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !introDone) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-editorial',
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'power3.out',
        }
      );

      gsap.to(orbitWrapRef.current, {
        scale: 0.84,
        y: -40,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion, introDone]);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (rect && spotlightRef.current) {
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      spotlightRef.current.style.background = `radial-gradient(560px circle at ${sx}px ${sy}px, rgba(225, 6, 0, 0.08), transparent 70%)`;
    }
    if (!isMobile) {
      const x = (e.clientX / window.innerWidth - 0.5) * 10;
      const y = (e.clientY / window.innerHeight - 0.5) * 8;
      setTilt({ rx: -7 - y, ry: x });
    }
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    p.dragging = true;
    p.startX = e.clientX;
    p.lastX = e.clientX;
    p.moved = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    const dx = e.clientX - p.lastX;
    p.lastX = e.clientX;
    p.moved += Math.abs(dx);
    p.angle += dx * 0.42;
    p.velocity = dx * 0.35;
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = physicsRef.current;
    if (!p.dragging) return;
    p.dragging = false;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleCardClick = (index: number) => {
    // Nếu người dùng vừa kéo xoay (> 8px) thì không mở lightbox nhầm
    if (physicsRef.current.moved > 8) return;
    openLightbox(ORBIT_POSTERS, index);
  };

  const radius = isMobile ? 165 : 265;
  const activeCaption =
    hoveredIdx !== null
      ? ORBIT_POSTERS[hoveredIdx]?.caption
      : 'Kéo ngang để xoay 3D · Bấm vào ảnh để phóng to';

  return (
    <section
      id="hero"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="bg-editorial-grid relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-white pt-24 pb-10 px-6 sm:px-10"
    >
      {/* Đèn spotlight đỏ mềm đi theo chuột */}
      <div
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
      />

      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[1400px] flex-col items-center justify-center">
        {/* Badge nhỏ tinh tế */}
        <div className="hero-editorial mb-4 flex w-full items-center justify-center md:justify-start">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E10600]/20 bg-[#E10600]/[0.05] px-3.5 py-1 text-xs font-medium text-[#E10600]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Chiến Binh Thương Mại · ĐH Nguyễn Tất Thành</span>
          </span>
        </div>

        {/* Tiêu đề chỉ giữ Trade Warrior với font Syne ExtraBold cá tính */}
        <div className="hero-editorial pointer-events-none relative z-20 flex w-full flex-col items-center text-center md:items-start md:text-left">
          <h1
            className="text-5xl sm:text-7xl lg:text-[5.5rem] font-extrabold uppercase tracking-[-0.04em] leading-[0.95] text-[#111113]"
            style={{ fontFamily: '"Syne", sans-serif' }}
          >
            Trade <span className="text-[#E10600]">Warrior</span>
          </h1>
        </div>

        {/* Sân khấu Vòng xoay 3D kéo-thả trực tiếp */}
        <div
          ref={orbitWrapRef}
          data-cursor={isDragging ? 'Xoay' : 'Kéo'}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`hero-editorial relative z-10 -mt-1 md:-mt-12 flex h-[320px] sm:h-[385px] w-full select-none items-center justify-center touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          style={{ perspective: '1250px' }}
        >
          <div
            style={{
              transform: `rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${tilt.ry.toFixed(1)}deg)`,
              transformStyle: 'preserve-3d',
              transition: 'transform 0.3s ease-out',
            }}
            className="relative flex items-center justify-center"
          >
            <div
              ref={ringRef}
              className="relative h-[160px] w-[120px] sm:h-[205px] sm:w-[154px]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {ORBIT_POSTERS.map((poster, i) => {
                const angle = (360 / ORBIT_POSTERS.length) * i;
                const isHovered = hoveredIdx === i;
                return (
                  <button
                    key={i}
                    type="button"
                    data-cursor="Xem"
                    onMouseEnter={() => setHoveredIdx(i)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => handleCardClick(i)}
                    aria-label={poster.caption}
                    className={`group absolute inset-0 overflow-hidden rounded-2xl border bg-white text-left transition-[border-color,box-shadow] duration-300 ${
                      isHovered
                        ? 'border-[#E10600] shadow-[0_22px_50px_rgba(225,6,0,0.28)]'
                        : 'border-black/10 shadow-[0_18px_40px_rgba(0,0,0,0.13)]'
                    }`}
                    style={{
                      transform: `rotateY(${angle}deg) translateZ(${
                        isHovered ? radius + 18 : radius
                      }px)`,
                      transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1)',
                      backfaceVisibility: 'visible',
                    }}
                  >
                    <img
                      src={poster.src}
                      alt={poster.caption}
                      draggable={false}
                      className="h-full w-full object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-2.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-white">
                        0{i + 1} · Phóng to
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chú thích động thay đổi khi rê chuột lên từng ảnh */}
        <p className="hero-editorial mt-1 min-h-[22px] text-center text-xs sm:text-sm font-medium text-[#111113]/60 transition-colors">
          {activeCaption}
        </p>
      </div>

      {/* Đáy Hero: Nút nam châm & gợi ý cuộn */}
      <div className="hero-editorial relative z-20 mx-auto flex w-full max-w-[1400px] items-center justify-between pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="#members"
            data-magnetic
            className="inline-flex items-center gap-2 rounded-full bg-[#E10600] px-7 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-[0_12px_28px_rgba(225,6,0,0.28)] hover:bg-[#c50500]"
          >
            Khám phá đội hình →
          </a>
          <a
            href="#awards"
            data-magnetic
            className="hidden sm:inline-flex items-center gap-2 rounded-full border border-black/12 bg-white/90 px-6 py-3.5 text-xs sm:text-sm font-medium text-[#111113] hover:border-[#E10600] hover:text-[#E10600]"
          >
            Bảng vàng thành tích
          </a>
        </div>

        <a
          href="#showcase"
          data-magnetic
          aria-label="Cuộn xuống"
          className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-2 text-xs font-medium text-[#111113]/65 transition hover:border-[#E10600] hover:text-[#E10600]"
        >
          <span>Cuộn xuống</span>
          <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#E10600]" />
        </a>
      </div>
    </section>
  );
}

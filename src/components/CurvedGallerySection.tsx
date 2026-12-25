import { ChevronLeft, ChevronRight, Expand } from 'lucide-react';
import { type PointerEvent as ReactPointerEvent, useRef, useState } from 'react';
import { useIsMobile } from '../hooks/useDeviceAndMotion';
import { useLightbox } from './ui/lightboxContext';

type EffectMode = 'off' | 'prism' | 'curve';

const GALLERY_ITEMS = [
  {
    id: 'g1',
    src: '/assets/team/team-02.jpg',
    title: 'Cuộc thi Kinh doanh số lần 1 · Giải Tiềm năng',
    meta: 'CHUNG KẾT 2026',
  },
  {
    id: 'g2',
    src: '/assets/team/team-08.jpg',
    title: 'Ngày hội Khởi nghiệp & Tìm kiếm ý tưởng sáng tạo lần X',
    meta: 'KHỞI NGHIỆP 2026',
  },
  {
    id: 'g3',
    src: '/assets/team/team-07.jpg',
    title: 'Lễ trao giải · Từ giảng đường đến kinh doanh số',
    meta: 'SÂN KHẤU NTTU',
  },
  {
    id: 'g4',
    src: '/assets/team/team-11.jpg',
    title: 'Đội hình chiến binh nhận giải Tiềm năng',
    meta: 'ĐỒNG ĐỘI 2026',
  },
  {
    id: 'g5',
    src: '/assets/team/team-03.jpg',
    title: 'Tri ân thầy cô Khoa Quản trị Kinh doanh 20/11',
    meta: 'GẮN KẾT FBA',
  },
  {
    id: 'g6',
    src: '/assets/team/team-04.jpg',
    title: 'Hoạt động phong trào & Hội thao sinh viên Khoa',
    meta: 'NĂNG LƯỢNG TRẺ',
  },
];

/**
 * SECTION 04 – GÓC NHÌN 3D (Trade Warrior 2.0):
 * - Gallery 3D thực sự có chiều sâu (perspective + translateZ + rotateY)
 * - Phương án responsive riêng cho mobile (390px) và desktop (1366/1440px), không méo ảnh hay tràn ngang
 * - Kéo chuột/vuốt, bấm nút trái/phải, bấm ảnh trung tâm để phóng to Lightbox
 */
export function CurvedGallerySection() {
  const isMobile = useIsMobile();
  const openLightbox = useLightbox();
  const [mode, setMode] = useState<EffectMode>('curve');
  const [intensity, setIntensity] = useState<number>(70);
  const [activeIndex, setActiveIndex] = useState<number>(2);
  const [dragOffset, setDragOffset] = useState<number>(0);
  const [dragging, setDragging] = useState<boolean>(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    moved: 0,
  });

  const factor = mode === 'off' ? 0 : intensity / 100;

  const stepTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(GALLERY_ITEMS.length - 1, nextIdx));
    setActiveIndex(clamped);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, startX: e.clientX, moved: 0 };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.moved = Math.abs(dx);
    setDragOffset(dx / (isMobile ? 190 : 250));
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.active = false;
    setDragging(false);
    setDragOffset(0);

    if (dx < -42) stepTo(activeIndex + 1);
    else if (dx > 42) stepTo(activeIndex - 1);

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleCardClick = (idx: number) => {
    if (dragRef.current.moved > 10) return;
    if (idx !== activeIndex) {
      setActiveIndex(idx);
      return;
    }
    openLightbox(
      GALLERY_ITEMS.map((g) => ({ src: g.src, caption: g.title })),
      idx
    );
  };

  const virtualCenter = activeIndex - dragOffset;

  return (
    <section
      id="gallery"
      data-transition
      className="bg-tech-grid-dark relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#101116] pt-24 pb-12 px-5 sm:px-8 text-white"
    >
      {/* Ánh sáng đỏ tinh tế phía sau sân khấu */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E10600]/14 blur-[140px]"
      />

      {/* Đầu section: Tiêu đề + Điều hướng trái/phải */}
      <div
        data-reveal
        className="relative z-20 mx-auto flex w-full max-w-[1320px] flex-wrap items-end justify-between gap-6"
      >
        <div>
          <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E10600]">
            04 · GÓC NHÌN 3D · KÉO HOẶC BẤM ĐỂ CHUYỂN
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-white">
            Uốn theo <span className="text-white/60">góc nhìn 3D</span>
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            data-magnetic
            onClick={() => stepTo(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Ảnh trước"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/18 bg-white/[0.06] text-white backdrop-blur-md transition hover:border-[#E10600] hover:bg-[#E10600] disabled:opacity-30 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="font-mono text-xs text-[#858B98] px-2">
            <span className="text-white font-semibold">
              {String(activeIndex + 1).padStart(2, '0')}
            </span>{' '}
            / {String(GALLERY_ITEMS.length).padStart(2, '0')}
          </span>
          <button
            type="button"
            data-magnetic
            onClick={() => stepTo(activeIndex + 1)}
            disabled={activeIndex === GALLERY_ITEMS.length - 1}
            aria-label="Ảnh tiếp theo"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/18 bg-white/[0.06] text-white backdrop-blur-md transition hover:border-[#E10600] hover:bg-[#E10600] disabled:opacity-30 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Sân khấu 3D Carousel tương tác */}
      <div
        data-cursor={dragging ? 'Trượt' : 'Kéo'}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={`relative z-10 my-6 flex h-[320px] sm:h-[380px] lg:h-[410px] w-full select-none items-center justify-center touch-pan-y ${
          dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{ perspective: '1200px' }}
      >
        {GALLERY_ITEMS.map((item, idx) => {
          const offset = idx - virtualCenter;
          const absOff = Math.abs(offset);
          const isCenter = idx === activeIndex;
          const isVisible = absOff <= (isMobile ? 1.8 : 2.6);

          const stepX = isMobile ? 215 : 295;
          const translateX = offset * stepX;
          const rotY =
            mode === 'curve'
              ? offset * -22 * factor
              : mode === 'prism'
                ? offset * 14 * factor
                : 0;
          const transZ =
            mode === 'curve' ? -absOff * (isMobile ? 65 : 95) * factor : -absOff * 24;
          const skewY = mode === 'prism' ? offset * 4 * factor : 0;
          const scale = isCenter ? 1.03 : Math.max(0.78, 1 - absOff * 0.09);
          const opacity = isVisible ? Math.max(0.22, 1 - absOff * 0.28) : 0;

          return (
            <article
              key={item.id}
              data-cursor={isCenter ? 'Phóng to' : 'Chọn'}
              onClick={() => handleCardClick(idx)}
              className={`group absolute h-[270px] w-[260px] sm:h-[330px] sm:w-[340px] lg:h-[360px] lg:w-[400px] overflow-hidden rounded-2xl border bg-[#171920] shadow-[0_28px_70px_rgba(0,0,0,0.65)] ${
                isCenter
                  ? 'border-[#E10600]/80 shadow-[0_30px_75px_rgba(0,0,0,0.75),0_0_32px_rgba(225,6,0,0.2)]'
                  : 'border-white/14 hover:border-white/35'
              }`}
              style={{
                zIndex: 20 - Math.round(absOff * 4),
                opacity,
                pointerEvents: isVisible ? 'auto' : 'none',
                transform: `translateX(${translateX.toFixed(1)}px) translateZ(${transZ.toFixed(
                  1
                )}px) rotateY(${rotY.toFixed(1)}deg) skewY(${skewY.toFixed(
                  1
                )}deg) scale(${scale.toFixed(3)})`,
                transition: dragging
                  ? 'border-color 0.2s ease'
                  : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.45s ease, border-color 0.25s ease',
              }}
            >
              <img
                src={item.src}
                alt={item.title}
                draggable={false}
                loading="lazy"
                className="h-full w-full object-cover object-center pointer-events-none transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101116]/90 via-[#101116]/20 to-transparent" />

              {isCenter && (
                <span className="pointer-events-none absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#101116]/60 text-white backdrop-blur-md">
                  <Expand className="h-3.5 w-3.5" />
                </span>
              )}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <span className="font-mono text-[10px] font-semibold tracking-widest text-[#E10600]">
                  {item.meta}
                </span>
                <p className="mt-1 text-sm sm:text-base font-medium text-white leading-snug line-clamp-2">
                  {item.title}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Chấm chuyển nhanh & Thanh điều khiển kính mờ */}
      <div className="relative z-20 flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          {GALLERY_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => stepTo(idx)}
              aria-label={`Chọn ảnh ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIndex ? 'w-8 bg-[#E10600]' : 'w-2 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <div
          data-reveal
          className="mx-auto flex w-full max-w-xl flex-wrap items-center justify-between gap-4 rounded-full border border-white/15 bg-white/94 px-4 py-2 text-[#101116] shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl"
        >
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'off', label: 'Tắt' },
                { id: 'prism', label: 'Lăng kính' },
                { id: 'curve', label: 'Uốn' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setMode(btn.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  mode === btn.id
                    ? 'bg-[#E10600] text-white'
                    : 'text-[#858B98] hover:text-[#101116]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-3 pr-2 text-xs font-medium text-[#858B98]">
            <span>Mức độ</span>
            <input
              type="range"
              min={0}
              max={100}
              value={intensity}
              disabled={mode === 'off'}
              onChange={(e) => setIntensity(Number(e.target.value))}
              className="w-24 sm:w-28 accent-[#E10600] cursor-pointer disabled:opacity-40"
            />
            <span className="font-mono font-semibold text-[#101116] w-8 text-right">
              {intensity}%
            </span>
          </label>
        </div>
      </div>
    </section>
  );
}

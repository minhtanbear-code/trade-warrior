import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, BarChart3, Compass, Mic2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLightbox } from './ui/lightboxContext';

gsap.registerPlugin(ScrollTrigger);

const COLLAGE_ITEMS = [
  {
    src: '/assets/team/team-01.jpg',
    caption: 'Cúp Giải Ba · Chinh phục đấu trường học thuật',
    pillar: 0,
  },
  {
    src: '/assets/team/team-02.jpg',
    caption: 'Vòng chung kết Cuộc thi Kinh doanh số lần 1',
    pillar: 1,
  },
  {
    src: '/assets/team/team-05.jpg',
    caption: 'Giải Tiềm năng · Ngày hội Khởi nghiệp lần X',
    pillar: 1,
  },
  {
    src: '/assets/team/team-06.jpg',
    caption: 'Đại diện đội thi nhận bằng khen sáng tạo',
    pillar: 2,
  },
  {
    src: '/assets/team/team-08.jpg',
    caption: 'Tập thể Trade Warrior tại Ngày hội Khởi nghiệp 2026',
    pillar: 1,
  },
  {
    src: '/assets/team/team-09.jpg',
    caption: 'Khoảnh khắc bùng nổ sau vòng phản biện',
    pillar: 2,
  },
  {
    src: '/assets/team/team-10.jpg',
    caption: 'Sân khấu Từ giảng đường đến kinh doanh số',
    pillar: 2,
  },
  {
    src: '/assets/team/team-11.jpg',
    caption: 'Gắn kết đồng đội qua từng mùa giải',
    pillar: 0,
  },
  {
    src: '/assets/team/team-12.jpg',
    caption: 'Tự tin khẳng định dấu ấn sinh viên thương mại',
    pillar: 0,
  },
];

const PILLARS = [
  {
    id: 0,
    code: '01',
    icon: BarChart3,
    title: 'Phân tích dữ liệu & Tài chính',
    desc: 'Mổ xẻ bài toán bằng số liệu thị trường thực tế, mô hình tài chính chặt chẽ và kịch bản quản trị rủi ro rõ ràng.',
  },
  {
    id: 1,
    icon: Compass,
    code: '02',
    title: 'Chiến lược kinh doanh thực chiến',
    desc: 'Xây dựng giải pháp Go-to-Market khả thi, bám sát chuỗi cung ứng, thương mại số và nhu cầu thật của doanh nghiệp.',
  },
  {
    id: 2,
    icon: Mic2,
    code: '03',
    title: 'Bản lĩnh pitching & Phản biện',
    desc: 'Trình bày mạch lạc, thiết kế trực quan sắc bén và phản biện thuyết phục trước hội đồng giám khảo chuyên môn.',
  },
];

/**
 * Section Thực chiến tương tác hai chiều:
 * - Bấm/rê vào từng trụ cột chiến lược bên phải sẽ làm nổi bật nhóm ảnh tương ứng bên trái
 * - Bấm vào bất kỳ tấm ảnh nào ở lưới 3D bên trái để xem toàn màn hình (Lightbox)
 */
export function OrbitalShowcaseSection({ reducedMotion }: { reducedMotion: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const openLightbox = useLightbox();

  const [activePillar, setActivePillar] = useState<number>(1);
  const [filterByPillar, setFilterByPillar] = useState<boolean>(false);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !gridRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        gridRef.current,
        { y: 40, rotateZ: -11, rotateX: 16 },
        {
          y: -40,
          rotateZ: -8,
          rotateX: 10,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="showcase"
      data-transition
      ref={sectionRef}
      className="relative overflow-hidden bg-white border-t border-black/6"
    >
      <div className="mx-auto grid min-h-[86vh] max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Nửa trái: Lưới ảnh 3D tương tác (bấm phóng to + liên kết với trụ cột bên phải) */}
        <div
          className="relative flex min-h-[400px] items-center justify-center overflow-hidden bg-[#F4F4F7] lg:col-span-6 lg:min-h-[86vh]"
          style={{ perspective: '1050px' }}
        >
          <div
            ref={gridRef}
            className="grid w-[122%] grid-cols-3 gap-4 p-4"
            style={{
              transform: reducedMotion
                ? 'rotateZ(-6deg)'
                : 'rotateZ(-10deg) rotateX(14deg)',
            }}
          >
            {COLLAGE_ITEMS.map((item, idx) => {
              const highlighted = !filterByPillar || item.pillar === activePillar;
              return (
                <button
                  key={idx}
                  type="button"
                  data-cursor="Xem"
                  onClick={() => openLightbox(COLLAGE_ITEMS, idx)}
                  aria-label={item.caption}
                  className={`group relative aspect-[3/4] overflow-hidden rounded-2xl border bg-white text-left transition-all duration-300 cursor-pointer ${
                    highlighted
                      ? 'border-black/10 opacity-100 scale-100 shadow-[0_16px_36px_rgba(0,0,0,0.12)] hover:-translate-y-1.5 hover:border-[#E10600] hover:shadow-[0_22px_44px_rgba(225,6,0,0.22)]'
                      : 'border-transparent opacity-30 scale-95 grayscale'
                  }`}
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 line-clamp-2 text-[11px] font-medium leading-tight text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {item.caption}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Nửa phải: Tuyên ngôn + 3 trụ cột tương tác */}
        <div className="flex flex-col justify-center bg-white px-7 py-18 sm:px-14 lg:col-span-6 lg:px-18">
          <p
            data-reveal
            className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#E10600]"
          >
            Phương pháp chiến thắng
          </p>

          <h2
            data-reveal
            className="text-4xl sm:text-5xl lg:text-[3.85rem] font-normal tracking-[-0.035em] leading-[1.05] text-[#111113]"
          >
            Bắt đầu từ
            <span className="block font-semibold text-[#E10600]">thực chiến</span>
          </h2>

          <p
            data-reveal
            className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-[#111113]/65"
          >
            Chạm vào từng mũi nhọn bên dưới để khám phá cách Trade Warrior giải quyết bài
            toán kinh doanh và bấm vào ảnh bên trái để xem khoảnh khắc thực tế.
          </p>

          {/* 3 Trụ cột tương tác Accordion */}
          <div
            data-reveal
            onMouseLeave={() => setFilterByPillar(false)}
            className="mt-7 divide-y divide-black/8 border-y border-black/8"
          >
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isOpen = activePillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onMouseEnter={() => {
                    setActivePillar(pillar.id);
                    setFilterByPillar(true);
                  }}
                  onClick={() => {
                    setActivePillar(pillar.id);
                    setFilterByPillar(true);
                  }}
                  className="group w-full py-4 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                          isOpen
                            ? 'bg-[#E10600] text-white'
                            : 'bg-[#F4F4F7] text-[#111113]/60 group-hover:text-[#E10600]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span
                        className={`text-base sm:text-lg font-semibold tracking-tight transition-colors ${
                          isOpen ? 'text-[#111113]' : 'text-[#111113]/55 group-hover:text-[#111113]'
                        }`}
                      >
                        {pillar.title}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold ${
                        isOpen ? 'text-[#E10600]' : 'text-[#111113]/30'
                      }`}
                    >
                      {pillar.code}
                    </span>
                  </div>

                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100 mt-2.5' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <p className="overflow-hidden pl-12.5 pr-2 text-xs sm:text-sm leading-relaxed text-[#111113]/65">
                      {pillar.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div data-reveal className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#awards"
              data-magnetic
              className="inline-flex items-center gap-2 rounded-full bg-[#111113] px-7 py-3.5 text-xs sm:text-sm font-medium text-white transition hover:bg-[#E10600]"
            >
              <span>Xem bảng vàng thành tích</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

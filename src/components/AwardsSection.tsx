import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Trophy } from 'lucide-react';
import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AWARDS, AWARD_STATS, type Award } from '../data/teamData';
import { useLightbox } from './ui/lightboxContext';

gsap.registerPlugin(ScrollTrigger);

interface AwardsSectionProps {
  reducedMotion: boolean;
}

/**
 * Phần Giải thưởng tương tác kiểu Awwwards:
 * - Bộ lọc trực tiếp theo năm (Tất cả / 2026 / 2025 / 2024)
 * - Khi rê chuột lên từng dòng giải thưởng, ảnh thực tế của giải đó nổi lên và lướt mượt theo con trỏ chuột
 * - Bấm vào bất kỳ giải nào để mở ảnh nhận giải toàn màn hình (Lightbox)
 */
export function AwardsSection({ reducedMotion }: AwardsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const openLightbox = useLightbox();

  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [hoveredAward, setHoveredAward] = useState<Award | null>(null);

  const years = useMemo(() => {
    const unique = Array.from(new Set(AWARDS.map((a) => a.year)));
    return ['ALL', ...unique];
  }, []);

  const visibleAwards = useMemo(() => {
    if (selectedYear === 'ALL') return AWARDS;
    return AWARDS.filter((a) => a.year === selectedYear);
  }, [selectedYear]);

  useEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const counters = sectionRef.current?.querySelectorAll<HTMLElement>('.stat-counter');
      counters?.forEach((el) => {
        const target = Number(el.dataset.target ?? 0);
        const suffix = el.dataset.suffix ?? '';
        const obj = { val: 0 };

        gsap.to(obj, {
          val: target,
          duration: 1.4,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.val)}${suffix}`;
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleListMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !previewRef.current) return;
    previewRef.current.style.transform = `translate(${e.clientX + 24}px, ${
      e.clientY - 110
    }px) rotate(2.5deg)`;
  };

  const handleAwardClick = (award: Award) => {
    if (!award.photo) return;
    const withPhotos = visibleAwards.filter((a) => Boolean(a.photo));
    const idx = withPhotos.findIndex((a) => a.id === award.id);
    openLightbox(
      withPhotos.map((a) => ({
        src: a.photo!,
        caption: `${a.achievement} — ${a.competition} (${a.year})`,
      })),
      Math.max(0, idx)
    );
  };

  return (
    <section
      id="awards"
      data-transition
      ref={sectionRef}
      className="relative bg-white py-28 sm:py-36 px-6 sm:px-10 border-t border-black/6"
    >
      <div className="mx-auto max-w-[1320px]">
        <div
          data-reveal
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end pb-12 border-b border-black/10"
        >
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#E10600]">
              Dấu ấn đấu trường · Bấm để xem ảnh thật
            </p>
            <h2 className="text-4xl sm:text-5xl lg:text-[4rem] font-normal tracking-[-0.035em] leading-[1.05] text-[#111113]">
              Bảng vàng
              <span className="block font-semibold text-[#E10600]">thành tích</span>
            </h2>
          </div>

          {/* Bộ lọc theo năm tương tác */}
          <div className="flex flex-wrap items-center gap-2">
            {years.map((yr) => {
              const active = selectedYear === yr;
              return (
                <button
                  key={yr}
                  type="button"
                  data-magnetic
                  onClick={() => setSelectedYear(yr)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#E10600] text-white shadow-[0_8px_20px_rgba(225,6,0,0.28)]'
                      : 'border border-black/12 bg-white text-[#111113]/65 hover:border-[#E10600] hover:text-[#E10600]'
                  }`}
                >
                  {yr === 'ALL' ? 'Tất cả' : yr}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 chỉ số bộ đếm tăng dần */}
        <div
          data-reveal
          className="grid grid-cols-2 gap-8 py-14 lg:grid-cols-4 border-b border-black/10"
        >
          {AWARD_STATS.map((stat) => (
            <div
              key={stat.id}
              className="group rounded-2xl border border-transparent p-3 transition hover:border-black/8 hover:bg-[#FAFAFC]"
            >
              <div
                className="stat-counter text-4xl sm:text-6xl font-normal tracking-[-0.04em] text-[#111113] group-hover:text-[#E10600] transition-colors"
                data-target={stat.value}
                data-suffix={stat.suffix ?? ''}
              >
                {stat.value}
                {stat.suffix ?? ''}
              </div>
              <p className="mt-2 text-xs sm:text-sm text-[#111113]/55">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Danh sách giải thưởng: Rê chuột hiện ảnh nổi, Bấm để mở Lightbox */}
        <div
          onMouseMove={handleListMouseMove}
          onMouseLeave={() => setHoveredAward(null)}
          className="awards-list divide-y divide-black/8"
        >
          {visibleAwards.map((award) => (
            <article
              key={award.id}
              data-cursor={award.photo ? 'Xem ảnh' : undefined}
              onMouseEnter={() => setHoveredAward(award)}
              onClick={() => handleAwardClick(award)}
              className="group grid grid-cols-1 items-center gap-4 py-7 transition-all duration-200 hover:bg-[#FAFAFC] hover:px-5 sm:px-3 md:grid-cols-12 cursor-pointer rounded-2xl"
            >
              <div className="md:col-span-2 flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E10600]/10 text-[#E10600] transition-colors group-hover:bg-[#E10600] group-hover:text-white ${
                    reducedMotion ? '' : 'group-hover:animate-[spin3d_1.4s_ease-in-out]'
                  }`}
                >
                  <Trophy className="h-4 w-4" />
                </span>
                <span className="font-mono text-sm font-medium text-[#111113]/55">
                  {award.year}
                </span>
              </div>

              <div className="md:col-span-6">
                <h3 className="text-lg sm:text-xl font-medium tracking-tight text-[#111113] group-hover:text-[#E10600] transition-colors">
                  {award.competition}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#111113]/55">
                  {award.organizer}
                </p>
              </div>

              <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-3">
                <span className="inline-block rounded-full border border-[#E10600]/25 bg-[#E10600]/6 px-4 py-1.5 text-xs font-semibold text-[#E10600] group-hover:bg-[#E10600] group-hover:text-white transition-colors">
                  {award.achievement}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[#111113]/30 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E10600]" />
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Thẻ ảnh nổi bám theo chuột trên màn hình desktop */}
      {!reducedMotion && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className={`pointer-events-none fixed left-0 top-0 z-40 hidden lg:block h-48 w-64 overflow-hidden rounded-2xl border-2 border-white bg-[#111113] shadow-[0_24px_60px_rgba(0,0,0,0.28)] transition-opacity duration-200 ${
            hoveredAward?.photo ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {hoveredAward?.photo && (
            <img
              src={hoveredAward.photo}
              alt=""
              className="h-full w-full object-cover"
            />
          )}
        </div>
      )}
    </section>
  );
}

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
 * SECTION 05 – THÀNH TÍCH (Trade Warrior 2.0):
 * - Giữ nguyên toàn bộ 4 số liệu & 5 giải thưởng thực tế + bộ lọc theo năm
 * - Nâng cấp card thống kê, badge giải thưởng, viền/bóng đổ và ảnh nổi bám chuột khi hover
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
          duration: 1.3,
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
    }px) rotate(2deg)`;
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
      className="bg-tech-grid-light relative flex min-h-[100svh] items-center bg-[#F5F6F8] py-24 px-5 sm:px-8"
    >
      <div className="mx-auto w-full max-w-[1320px]">
        <div
          data-reveal
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end pb-10"
        >
          <div>
            <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E10600]">
              05 · THÀNH TÍCH · BẤM ĐỂ XEM ẢNH THẬT
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-[#101116]">
              Bảng vàng <span className="text-[#E10600]">thành tích</span>
            </h2>
          </div>

          {/* Bộ lọc theo năm */}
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
                      : 'border border-[#101116]/12 bg-white text-[#858B98] hover:border-[#E10600] hover:text-[#101116]'
                  }`}
                >
                  {yr === 'ALL' ? 'Tất cả' : yr}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 thẻ thống kê hiện đại */}
        <div
          data-reveal
          className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4 pb-10"
        >
          {AWARD_STATS.map((stat) => (
            <div
              key={stat.id}
              className="group rounded-2xl border border-[#101116]/8 bg-white p-5 sm:p-6 shadow-[0_10px_28px_rgba(16,17,22,0.04)] transition duration-250 hover:-translate-y-0.5 hover:border-[#E10600]/40"
            >
              <div
                className="stat-counter font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#101116] group-hover:text-[#E10600] transition-colors"
                data-target={stat.value}
                data-suffix={stat.suffix ?? ''}
              >
                {stat.value}
                {stat.suffix ?? ''}
              </div>
              <p className="mt-2 text-xs sm:text-sm font-medium text-[#858B98]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Danh sách giải thưởng dạng card sắc nét */}
        <div
          onMouseMove={handleListMouseMove}
          onMouseLeave={() => setHoveredAward(null)}
          className="awards-list space-y-3"
        >
          {visibleAwards.map((award) => (
            <article
              key={award.id}
              data-cursor={award.photo ? 'Xem ảnh' : undefined}
              onMouseEnter={() => setHoveredAward(award)}
              onClick={() => handleAwardClick(award)}
              className="group grid grid-cols-1 items-center gap-4 rounded-2xl border border-[#101116]/8 bg-white p-5 sm:px-6 sm:py-5 shadow-[0_8px_24px_rgba(16,17,22,0.035)] transition-all duration-250 hover:-translate-y-0.5 hover:border-[#E10600]/45 hover:shadow-[0_16px_38px_rgba(225,6,0,0.09)] md:grid-cols-12 cursor-pointer"
            >
              <div className="md:col-span-2 flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E10600]/10 text-[#E10600] transition-colors group-hover:bg-[#E10600] group-hover:text-white">
                  <Trophy className="h-4 w-4" />
                </span>
                <span className="font-mono text-sm font-semibold text-[#858B98] group-hover:text-[#101116]">
                  {award.year}
                </span>
              </div>

              <div className="md:col-span-6">
                <h3 className="font-display text-base sm:text-lg font-bold tracking-tight text-[#101116] group-hover:text-[#E10600] transition-colors">
                  {award.competition}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#858B98]">
                  {award.organizer}
                </p>
              </div>

              <div className="md:col-span-4 flex items-center justify-between md:justify-end gap-3">
                <span className="inline-block rounded-full border border-[#E10600]/25 bg-[#E10600]/[0.07] px-4 py-1.5 text-xs font-semibold text-[#E10600] group-hover:bg-[#E10600] group-hover:text-white transition-colors">
                  {award.achievement}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#858B98] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E10600]" />
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Thẻ ảnh nổi bám theo chuột trên Desktop */}
      {!reducedMotion && (
        <div
          ref={previewRef}
          aria-hidden="true"
          className={`pointer-events-none fixed left-0 top-0 z-40 hidden lg:block h-48 w-64 overflow-hidden rounded-2xl border-2 border-white bg-[#101116] shadow-[0_24px_60px_rgba(16,17,22,0.3)] transition-opacity duration-200 ${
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

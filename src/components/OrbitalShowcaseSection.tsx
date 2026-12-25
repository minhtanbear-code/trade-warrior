import { ArrowUpRight, BarChart3, Compass, Expand, Mic2 } from 'lucide-react';
import { useState } from 'react';
import { useLightbox } from './ui/lightboxContext';

const PILLARS = [
  {
    id: 0,
    code: '01',
    icon: BarChart3,
    title: 'Phân tích dữ liệu & Tài chính',
    desc: 'Mổ xẻ bài toán bằng số liệu thị trường thực tế, mô hình tài chính chặt chẽ và kịch bản quản trị rủi ro rõ ràng.',
    mainPhoto: {
      src: '/assets/team/team-01.jpg',
      caption: 'Cúp Giải Ba · Bản lĩnh phân tích tài chính & học thuật FBA',
    },
    subPhotos: [
      { src: '/assets/team/team-11.jpg', caption: 'Gắn kết đồng đội qua từng mùa giải' },
      { src: '/assets/team/team-12.jpg', caption: 'Dấu ấn sinh viên thương mại' },
    ],
  },
  {
    id: 1,
    code: '02',
    icon: Compass,
    title: 'Chiến lược kinh doanh thực chiến',
    desc: 'Xây dựng giải pháp Go-to-Market khả thi, bám sát chuỗi cung ứng, thương mại số và nhu cầu thật của doanh nghiệp.',
    mainPhoto: {
      src: '/assets/team/team-08.jpg',
      caption: 'Tập thể Trade Warrior tại Ngày hội Khởi nghiệp lần X (2026)',
    },
    subPhotos: [
      { src: '/assets/team/team-02.jpg', caption: 'Vòng chung kết Cuộc thi Kinh doanh số lần 1' },
      { src: '/assets/team/team-05.jpg', caption: 'Giải Tiềm năng · Ngày hội Khởi nghiệp lần X' },
    ],
  },
  {
    id: 2,
    code: '03',
    icon: Mic2,
    title: 'Bản lĩnh pitching & Phản biện',
    desc: 'Trình bày mạch lạc, thiết kế trực quan sắc bén và phản biện thuyết phục trước hội đồng giám khảo chuyên môn.',
    mainPhoto: {
      src: '/assets/team/team-10.jpg',
      caption: 'Sân khấu Từ giảng đường đến kinh doanh số — ĐH Nguyễn Tất Thành',
    },
    subPhotos: [
      { src: '/assets/team/team-06.jpg', caption: 'Đại diện đội thi nhận bằng khen sáng tạo' },
      { src: '/assets/team/team-09.jpg', caption: 'Khoảnh khắc bùng nổ sau vòng phản biện' },
    ],
  },
];

const ALL_SHOWCASE_PHOTOS = PILLARS.flatMap((p) => [p.mainPhoto, ...p.subPhotos]);

/**
 * SECTION 02 – THỰC CHIẾN (Trade Warrior 2.0):
 * - Nền Deep Black #101116 + lưới công nghệ mảnh + ánh đỏ nhẹ tạo chiều sâu
 * - Bên trái: khung ảnh nổi có hệ thống (1 ảnh chính sắc nét + 2 ảnh phụ liên kết với trụ cột đang chọn)
 * - Bên phải: 3 trụ cột thực chiến phân cấp rõ ràng, chuyển đổi nội dung mượt
 */
export function OrbitalShowcaseSection({ reducedMotion: _reducedMotion }: { reducedMotion: boolean }) {
  const openLightbox = useLightbox();
  const [activePillarId, setActivePillarId] = useState<number>(1);

  const activePillar = PILLARS[activePillarId] ?? PILLARS[0];

  const openPhoto = (src: string) => {
    const idx = ALL_SHOWCASE_PHOTOS.findIndex((item) => item.src === src);
    openLightbox(ALL_SHOWCASE_PHOTOS, Math.max(0, idx));
  };

  return (
    <section
      id="showcase"
      data-transition
      className="bg-tech-grid-dark relative flex min-h-[100svh] items-center overflow-hidden bg-[#101116] py-24 px-5 sm:px-8 text-white"
    >
      {/* Gradient ánh đỏ tinh tế tạo chiều sâu */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-1/4 h-[460px] w-[460px] rounded-full bg-[#E10600]/12 blur-[140px]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Cột trái: Hệ thống khung ảnh Floating có thứ bậc rõ ràng */}
        <div data-reveal className="lg:col-span-6 space-y-4">
          {/* Ảnh chính lớn, sắc nét */}
          <button
            key={activePillar.mainPhoto.src}
            type="button"
            data-cursor="Phóng to"
            onClick={() => openPhoto(activePillar.mainPhoto.src)}
            aria-label={activePillar.mainPhoto.caption}
            className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#171920] text-left shadow-[0_28px_70px_rgba(0,0,0,0.5)] transition duration-300 hover:border-[#E10600]/60 cursor-pointer"
          >
            <img
              src={activePillar.mainPhoto.src}
              alt={activePillar.mainPhoto.caption}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-104"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101116]/85 via-transparent to-transparent" />
            <span className="pointer-events-none absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#101116]/65 text-white backdrop-blur-md">
              <Expand className="h-4 w-4" />
            </span>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#E10600]">
                TRỤ CỘT {activePillar.code}
              </span>
              <p className="mt-1 text-sm sm:text-base font-medium text-white">
                {activePillar.mainPhoto.caption}
              </p>
            </div>
          </button>

          {/* 2 ảnh phụ dạng floating cards bên dưới */}
          <div className="grid grid-cols-2 gap-4">
            {activePillar.subPhotos.map((photo) => (
              <button
                key={photo.src}
                type="button"
                data-cursor="Xem"
                onClick={() => openPhoto(photo.src)}
                aria-label={photo.caption}
                className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-[#171920] text-left shadow-[0_14px_34px_rgba(0,0,0,0.4)] transition duration-300 hover:-translate-y-1 hover:border-[#E10600]/60 cursor-pointer"
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-106"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101116]/80 via-transparent to-transparent" />
                <p className="pointer-events-none absolute inset-x-3 bottom-2.5 line-clamp-1 text-xs font-medium text-white/90">
                  {photo.caption}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Cột phải: Nội dung & 3 trụ cột tương tác */}
        <div className="lg:col-span-6">
          <p
            data-reveal
            className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E10600]"
          >
            02 · THỰC CHIẾN
          </p>

          <h2
            data-reveal
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] leading-[1.1] text-white"
          >
            Bắt đầu từ <span className="text-[#E10600]">thực chiến</span>
          </h2>

          <p
            data-reveal
            className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-[#858B98]"
          >
            Chọn từng trụ cột bên dưới để xem phương pháp tiếp cận và hình ảnh thực tế
            của Trade Warrior qua các vòng thi.
          </p>

          {/* 3 Trụ cột có trạng thái active & hover rõ ràng */}
          <div
            data-reveal
            className="mt-8 divide-y divide-white/10 border-y border-white/10"
          >
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              const isActive = activePillarId === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActivePillarId(pillar.id)}
                  className={`group w-full py-4.5 px-3 text-left transition-colors cursor-pointer rounded-xl ${
                    isActive ? 'bg-white/[0.04]' : 'hover:bg-white/[0.025]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                          isActive
                            ? 'border-[#E10600] bg-[#E10600] text-white shadow-[0_0_20px_rgba(225,6,0,0.4)]'
                            : 'border-white/12 bg-white/[0.05] text-[#858B98] group-hover:border-white/25 group-hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span
                        className={`font-display text-base sm:text-lg font-semibold tracking-tight transition-colors ${
                          isActive ? 'text-white' : 'text-white/70 group-hover:text-white'
                        }`}
                      >
                        {pillar.title}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-semibold ${
                        isActive ? 'text-[#E10600]' : 'text-[#858B98]'
                      }`}
                    >
                      {pillar.code}
                    </span>
                  </div>

                  <div
                    className={`grid transition-all duration-300 ease-out ${
                      isActive ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <p className="overflow-hidden pl-[54px] pr-2 text-xs sm:text-sm leading-relaxed text-white/70">
                      {pillar.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div data-reveal className="mt-8">
            <a
              href="#members"
              data-magnetic
              className="inline-flex items-center gap-2 rounded-full bg-[#E10600] px-7 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-[0_12px_28px_rgba(225,6,0,0.3)] transition hover:bg-[#c50500]"
            >
              <span>Xem đội hình chiến binh</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

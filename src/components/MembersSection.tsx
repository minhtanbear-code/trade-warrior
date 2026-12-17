import { ArrowRight, Crown, Search, Users, X } from 'lucide-react';
import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LEADER, MEMBERS, type Member } from '../data/teamData';

interface MembersSectionProps {
  reducedMotion: boolean;
}

const TEAM_FALLBACK_PHOTOS = [
  '/assets/team/team-06.jpg',
  '/assets/team/team-12.jpg',
  '/assets/team/team-05.jpg',
  '/assets/team/team-01.jpg',
  '/assets/team/team-09.jpg',
  '/assets/team/team-08.jpg',
];

function MemberImage({
  member,
  fallbackSrc,
}: {
  member: Member;
  fallbackSrc: string;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <img
      src={imgError ? fallbackSrc : member.image}
      alt={`${member.name} — ${member.role}`}
      loading="lazy"
      decoding="async"
      onError={() => setImgError(true)}
      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
    />
  );
}

/**
 * Phần Thành viên tương tác cao:
 * - Cột trái: 3 gương mặt đại diện dạng chữ lớn tương tác (rê/bấm để đổi thẻ bên phải)
 * - Cột phải: Thẻ kính 3D nghiêng theo góc chuột kèm ánh phản chiếu (specular glare)
 * - Modal 11 thành viên còn lại: có thanh tìm kiếm trực tiếp theo tên/vai trò + bấm vào bất kỳ ai để xem nổi bật
 */
export function MembersSection({ reducedMotion }: MembersSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showAllModal, setShowAllModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const cardRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState('perspective(1050px) rotateX(0deg) rotateY(0deg)');
  const [glare, setGlare] = useState({ x: 50, y: 50, show: false });

  const featuredMembers = useMemo<Member[]>(
    () => [LEADER, MEMBERS[0], MEMBERS[1]],
    []
  );
  const remainingMembers = useMemo<Member[]>(() => MEMBERS.slice(2), []);
  const activeMember = featuredMembers[activeIdx] ?? LEADER;
  const activeFallback = TEAM_FALLBACK_PHOTOS[activeIdx] ?? TEAM_FALLBACK_PHOTOS[0];

  const filteredRemaining = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return remainingMembers;
    return remainingMembers.filter(
      (m) =>
        m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q)
    );
  }, [remainingMembers, searchQuery]);

  useEffect(() => {
    if (!showAllModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAllModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showAllModal]);

  const onCardMove = (e: MouseEvent<HTMLElement>) => {
    if (reducedMotion || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const ry = (px - 0.5) * 14;
    const rx = (0.5 - py) * 14;
    setTilt(
      `perspective(1050px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.015,1.015,1.015)`
    );
    setGlare({ x: px * 100, y: py * 100, show: true });
  };

  const onCardLeave = () => {
    setTilt('perspective(1050px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
    setGlare((g) => ({ ...g, show: false }));
  };

  return (
    <section
      id="members"
      data-transition
      className="bg-editorial-grid relative bg-white py-28 sm:py-36 px-6 sm:px-10 border-t border-black/6"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
          {/* Cột trái: Danh sách tương tác 3 gương mặt đại diện */}
          <div data-reveal className="lg:col-span-7">
            <p className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#E10600]">
              <Users className="h-3.5 w-3.5" />
              <span>Đội hình nòng cốt · 14 Chiến binh</span>
            </p>

            <div className="space-y-1">
              {featuredMembers.map((member, index) => {
                const isActive = index === activeIdx;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onMouseEnter={() => setActiveIdx(index)}
                    onClick={() => setActiveIdx(index)}
                    className={`group flex w-full items-center justify-between gap-4 rounded-2xl px-3 py-3 text-left transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-[#FAFAFC] text-[#111113] translate-x-1'
                        : 'text-[#111113]/22 hover:text-[#111113]/60'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <ArrowRight
                        className={`h-7 w-7 sm:h-10 sm:w-10 shrink-0 text-[#E10600] transition-all duration-300 ${
                          isActive
                            ? 'opacity-100 scale-100'
                            : 'opacity-0 -translate-x-3 scale-75'
                        }`}
                      />
                      <span className="text-3xl sm:text-5xl lg:text-[3.75rem] font-normal tracking-[-0.03em] leading-[1.1]">
                        {member.name}
                      </span>
                    </div>

                    <span
                      className={`hidden sm:inline-block font-mono text-xs transition-opacity ${
                        isActive ? 'text-[#E10600] opacity-100' : 'opacity-0'
                      }`}
                    >
                      0{index + 1} / 03
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-10 pl-3 sm:pl-14 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-magnetic
                onClick={() => setShowAllModal(true)}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#111113] px-7 py-3.5 text-xs sm:text-sm font-medium text-white shadow-[0_12px_28px_rgba(17,17,19,0.16)] transition hover:bg-[#E10600] cursor-pointer"
              >
                <span>Khám phá cả {remainingMembers.length} thành viên còn lại</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Cột phải: Thẻ preview 3D Tilt + Ánh phản chiếu trực tiếp */}
          <div data-reveal className="lg:col-span-5 flex justify-center lg:justify-end">
            <article
              ref={cardRef}
              key={activeMember.id}
              data-cursor="Nghiêng 3D"
              onMouseMove={onCardMove}
              onMouseLeave={onCardLeave}
              style={{ transform: tilt }}
              className="group relative w-full max-w-[420px] overflow-hidden rounded-3xl border border-black/10 bg-white shadow-[0_28px_75px_rgba(0,0,0,0.1)] transition-[transform,box-shadow] duration-200 ease-out hover:border-[#E10600]/45 hover:shadow-[0_32px_85px_rgba(225,6,0,0.16)]"
            >
              {/* Lớp ánh sáng phản chiếu chạy theo chuột */}
              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                  style={{
                    opacity: glare.show ? 1 : 0,
                    background: `radial-gradient(260px circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.38), transparent 70%)`,
                  }}
                />
              )}

              <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#F2F2F5]">
                <MemberImage member={activeMember} fallbackSrc={activeFallback} />
                {activeMember.isLeader && (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#E10600] px-3.5 py-1 text-[11px] font-semibold text-white shadow-md">
                    <Crown className="h-3.5 w-3.5" />
                    <span>Trưởng nhóm</span>
                  </span>
                )}
              </div>

              <div className="p-7 bg-white">
                <h3 className="text-2xl font-semibold tracking-tight text-[#111113]">
                  {activeMember.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-[#E10600]">
                  {activeMember.role}
                </p>
                {activeMember.bio && (
                  <p className="mt-3 text-sm leading-relaxed text-[#111113]/65">
                    {activeMember.bio}
                  </p>
                )}
              </div>
            </article>
          </div>
        </div>
      </div>

      {/* Modal 11 thành viên còn lại (có ô tìm kiếm nhanh theo tên hoặc chuyên môn) */}
      {showAllModal &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Danh sách các thành viên còn lại"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 sm:p-8 backdrop-blur-md"
            onClick={() => setShowAllModal(false)}
          >
            <div
              data-lenis-prevent
              className="relative max-h-[88vh] w-full max-w-6xl overflow-y-auto rounded-3xl border border-black/10 bg-white p-6 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.25)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-black/8 pb-5">
                <div>
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111113]">
                    Đội hình <span className="text-[#E10600]">Trade Warrior</span>
                  </h3>
                  <p className="mt-1 text-sm text-[#111113]/55">
                    Tìm nhanh theo tên hoặc mảng chuyên môn trong {remainingMembers.length} thành viên
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <label className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#111113]/40" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm tên, vai trò..."
                      className="w-48 sm:w-64 rounded-full border border-black/12 bg-[#FAFAFC] py-2 pl-9 pr-4 text-sm text-[#111113] outline-none transition focus:border-[#E10600] focus:bg-white"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowAllModal(false)}
                    aria-label="Đóng danh sách thành viên"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-black/12 bg-white text-[#111113] transition hover:border-[#E10600] hover:bg-[#E10600] hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {filteredRemaining.length === 0 ? (
                <div className="py-16 text-center text-sm text-[#111113]/55">
                  Không tìm thấy thành viên phù hợp với “{searchQuery}”.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {filteredRemaining.map((member, idx) => (
                    <article
                      key={member.id}
                      className="group overflow-hidden rounded-2xl border border-black/8 bg-[#FAFAFB] transition duration-300 hover:-translate-y-1.5 hover:border-[#E10600] hover:shadow-[0_16px_36px_rgba(225,6,0,0.12)]"
                    >
                      <div className="aspect-[4/4.2] w-full overflow-hidden bg-[#F2F2F5]">
                        <MemberImage
                          member={member}
                          fallbackSrc={
                            TEAM_FALLBACK_PHOTOS[idx % TEAM_FALLBACK_PHOTOS.length]
                          }
                        />
                      </div>
                      <div className="bg-white p-4">
                        <h4 className="text-base font-semibold text-[#111113] group-hover:text-[#E10600] transition-colors">
                          {member.name}
                        </h4>
                        <p className="mt-1 text-xs text-[#111113]/60">{member.role}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}

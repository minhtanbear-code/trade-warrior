import { ArrowRight, Crown, Search, Users, X } from 'lucide-react';
import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LEADER, MEMBERS, type Member } from '../data/teamData';

interface MembersSectionProps {
  reducedMotion: boolean;
}

const ALL_MEMBERS: Member[] = [LEADER, ...MEMBERS];

/**
 * Ánh xạ cố định theo member.id để ảnh dự phòng không bao giờ bị lệch khi lọc hoặc đổi người
 */
const MEMBER_FALLBACK_MAP: Record<string, string> = {
  'nguyen-minh-tan': '/assets/team/team-06.jpg',
  'anh-duong': '/assets/team/team-12.jpg',
  'gia-quyen': '/assets/team/team-05.jpg',
  'huynh-giao': '/assets/team/team-08.jpg',
  'lan-anh': '/assets/team/team-11.jpg',
  'le-thuy-trang': '/assets/team/team-02.jpg',
  'mai-minh-huy': '/assets/team/team-01.jpg',
  'ngoc-tran': '/assets/team/team-05.jpg',
  'nhu-hoa': '/assets/team/team-11.jpg',
  'phuong-bang': '/assets/team/team-08.jpg',
  thao: '/assets/team/team-12.jpg',
  'tuong-linh': '/assets/team/team-02.jpg',
  'van-cu': '/assets/team/team-09.jpg',
  vinh: '/assets/team/team-09.jpg',
};

function MemberImage({ member }: { member: Member }) {
  const [imgError, setImgError] = useState(false);
  const fallbackSrc = MEMBER_FALLBACK_MAP[member.id] ?? '/assets/team/team-08.jpg';

  return (
    <img
      src={imgError ? fallbackSrc : member.image}
      alt={`${member.name} — ${member.role}`}
      loading="lazy"
      decoding="async"
      onError={() => setImgError(true)}
      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-104"
    />
  );
}

/**
 * SECTION 03 – ĐỘI HÌNH (Futuristic Team Portfolio):
 * - Đồng bộ 100% qua state `selectedMemberId` (ID -> Ảnh -> Tên -> Vai trò -> Giới thiệu)
 * - Chỉ chuyển thành viên khi click (không bị di chuột lướt ngang làm lệch card)
 * - Tên chưa chọn vẫn đọc rõ nét (#101116/70), tên được chọn có viền đỏ & subtle red glow
 * - Cho phép chọn bất kỳ thành viên nào từ modal 11 thành viên còn lại để hiển thị ngay trên card chính
 */
export function MembersSection({ reducedMotion }: MembersSectionProps) {
  const [selectedMemberId, setSelectedMemberId] = useState<string>(LEADER.id);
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

  // Nguồn sự thật duy nhất cho card bên phải: luôn khớp chính xác với selectedMemberId
  const selectedMember = useMemo<Member>(() => {
    return ALL_MEMBERS.find((m) => m.id === selectedMemberId) ?? LEADER;
  }, [selectedMemberId]);

  const isSelectedFromRemaining = !featuredMembers.some(
    (m) => m.id === selectedMember.id
  );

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
    const ry = (px - 0.5) * 10;
    const rx = (0.5 - py) * 10;
    setTilt(
      `perspective(1050px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
    );
    setGlare({ x: px * 100, y: py * 100, show: true });
  };

  const onCardLeave = () => {
    setTilt('perspective(1050px) rotateX(0deg) rotateY(0deg)');
    setGlare((g) => ({ ...g, show: false }));
  };

  const handleSelectFromModal = (memberId: string) => {
    setSelectedMemberId(memberId);
    setShowAllModal(false);
  };

  return (
    <section
      id="members"
      data-transition
      className="bg-tech-grid-light relative flex min-h-[100svh] items-center bg-[#F5F6F8] py-24 px-5 sm:px-8"
    >
      <div className="mx-auto w-full max-w-[1320px]">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Cột trái: Danh sách thành viên hiện đại, rõ ràng */}
          <div data-reveal className="lg:col-span-7">
            <p className="mb-3 inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E10600]">
              <Users className="h-3.5 w-3.5" />
              <span>03 · ĐỘI HÌNH · {ALL_MEMBERS.length} CHIẾN BINH</span>
            </p>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] text-[#101116]">
              Con người tạo nên <span className="text-[#E10600]">bản lĩnh</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm sm:text-base text-[#858B98]">
              Bấm chọn từng thành viên để xem thông tin chi tiết ở thẻ bên phải.
            </p>

            <div className="mt-8 space-y-3">
              {featuredMembers.map((member, index) => {
                const isSelected = member.id === selectedMember.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedMemberId(member.id)}
                    className={`group flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition-all duration-250 cursor-pointer ${
                      isSelected
                        ? 'border-[#E10600]/45 bg-white text-[#101116] shadow-[0_14px_34px_rgba(225,6,0,0.12)]'
                        : 'border-[#101116]/8 bg-white/65 text-[#101116]/75 hover:border-[#E10600]/30 hover:bg-white hover:text-[#101116]'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold transition-colors ${
                          isSelected
                            ? 'bg-[#E10600] text-white'
                            : 'bg-[#F5F6F8] text-[#858B98] group-hover:text-[#E10600]'
                        }`}
                      >
                        0{index + 1}
                      </span>

                      <div>
                        <span className="block font-display text-xl sm:text-2xl font-bold tracking-tight">
                          {member.name}
                        </span>
                        <span className="mt-0.5 block text-xs sm:text-sm text-[#858B98]">
                          {member.role}
                        </span>
                      </div>
                    </div>

                    <ArrowRight
                      className={`h-5 w-5 shrink-0 transition-all duration-250 ${
                        isSelected
                          ? 'text-[#E10600] translate-x-0 opacity-100'
                          : 'text-[#858B98] -translate-x-1 opacity-50 group-hover:translate-x-0 group-hover:text-[#E10600] group-hover:opacity-100'
                      }`}
                    />
                  </button>
                );
              })}

              {/* Hiển thị badge đồng bộ nếu đang xem một thành viên được chọn từ danh sách 11 người */}
              {isSelectedFromRemaining && (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E10600]/45 bg-white px-5 py-3.5 shadow-[0_12px_30px_rgba(225,6,0,0.12)]">
                  <div>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E10600]">
                      ĐANG XEM TỪ DANH SÁCH ĐẦY ĐỦ
                    </span>
                    <p className="font-display text-lg font-bold text-[#101116]">
                      {selectedMember.name}{' '}
                      <span className="text-sm font-normal text-[#858B98]">
                        — {selectedMember.role}
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-magnetic
                onClick={() => setShowAllModal(true)}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#101116] px-7 py-3.5 text-xs sm:text-sm font-semibold text-white shadow-[0_12px_28px_rgba(16,17,22,0.18)] transition hover:bg-[#E10600] cursor-pointer"
              >
                <span>Khám phá cả {remainingMembers.length} thành viên còn lại</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Cột phải: Card thông tin thành viên đồng bộ tuyệt đối theo selectedMember */}
          <div data-reveal className="lg:col-span-5 flex justify-center lg:justify-end">
            <article
              ref={cardRef}
              key={selectedMember.id}
              data-cursor="Nghiêng 3D"
              onMouseMove={onCardMove}
              onMouseLeave={onCardLeave}
              style={{ transform: tilt }}
              className="group relative w-full max-w-[420px] overflow-hidden rounded-3xl border border-[#E10600]/25 bg-white shadow-[0_26px_70px_rgba(16,17,22,0.12),0_0_32px_rgba(225,6,0,0.08)] transition-[transform,box-shadow] duration-200 ease-out"
            >
              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
                  style={{
                    opacity: glare.show ? 1 : 0,
                    background: `radial-gradient(260px circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.34), transparent 70%)`,
                  }}
                />
              )}

              <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#ECEEF2]">
                <MemberImage key={selectedMember.id} member={selectedMember} />
                {selectedMember.isLeader && (
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#E10600] px-3.5 py-1 text-[11px] font-semibold text-white shadow-md">
                    <Crown className="h-3.5 w-3.5" />
                    <span>Trưởng nhóm</span>
                  </span>
                )}
              </div>

              <div className="p-6 sm:p-7 bg-white">
                <h3 className="font-display text-2xl font-bold tracking-tight text-[#101116]">
                  {selectedMember.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-[#E10600]">
                  {selectedMember.role}
                </p>
                {selectedMember.bio && (
                  <p className="mt-3 text-sm leading-relaxed text-[#858B98]">
                    {selectedMember.bio}
                  </p>
                )}
              </div>
            </article>
          </div>
        </div>
      </div>

      {/* Modal 11 thành viên còn lại (có tìm kiếm & bấm chọn để đồng bộ lên card chính) */}
      {showAllModal &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Danh sách các thành viên còn lại"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#101116]/65 p-4 sm:p-8 backdrop-blur-md"
            onClick={() => setShowAllModal(false)}
          >
            <div
              data-lenis-prevent
              className="relative max-h-[88vh] w-full max-w-6xl overflow-y-auto rounded-3xl border border-[#101116]/10 bg-white p-6 sm:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.28)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#101116]/8 pb-5">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#101116]">
                    Đội hình <span className="text-[#E10600]">Trade Warrior</span>
                  </h3>
                  <p className="mt-1 text-sm text-[#858B98]">
                    Tìm nhanh theo tên hoặc vai trò · Bấm vào thành viên để xem nổi bật
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <label className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#858B98]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm tên, vai trò..."
                      className="w-48 sm:w-64 rounded-full border border-[#101116]/15 bg-[#F5F6F8] py-2 pl-9 pr-4 text-sm text-[#101116] outline-none transition focus:border-[#E10600] focus:bg-white"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowAllModal(false)}
                    aria-label="Đóng danh sách thành viên"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#101116]/15 bg-white text-[#101116] transition hover:border-[#E10600] hover:bg-[#E10600] hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {filteredRemaining.length === 0 ? (
                <div className="py-16 text-center text-sm text-[#858B98]">
                  Không tìm thấy thành viên phù hợp với “{searchQuery}”.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {filteredRemaining.map((member) => {
                    const isSelected = member.id === selectedMember.id;
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => handleSelectFromModal(member.id)}
                        className={`group overflow-hidden rounded-2xl border bg-[#F5F6F8] text-left transition duration-300 hover:-translate-y-1 cursor-pointer ${
                          isSelected
                            ? 'border-[#E10600] shadow-[0_14px_32px_rgba(225,6,0,0.16)]'
                            : 'border-[#101116]/10 hover:border-[#E10600]'
                        }`}
                      >
                        <div className="aspect-[4/4.2] w-full overflow-hidden bg-[#ECEEF2]">
                          <MemberImage key={member.id} member={member} />
                        </div>
                        <div className="bg-white p-4">
                          <h4 className="font-display text-base font-bold text-[#101116] group-hover:text-[#E10600] transition-colors">
                            {member.name}
                          </h4>
                          <p className="mt-1 text-xs text-[#858B98]">{member.role}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </section>
  );
}

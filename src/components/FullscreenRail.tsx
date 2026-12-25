import { useEffect, useState } from 'react';

interface StageItem {
  id: string;
  code: string;
  label: string;
}

const FULLSCREEN_STAGES: StageItem[] = [
  { id: 'hero', code: '01', label: 'Trang chủ' },
  { id: 'showcase', code: '02', label: 'Thực chiến' },
  { id: 'members', code: '03', label: 'Đội hình' },
  { id: 'gallery', code: '04', label: 'Góc nhìn 3D' },
  { id: 'awards', code: '05', label: 'Thành tích' },
  { id: 'contact', code: '06', label: 'Liên hệ' },
];

interface FullscreenRailProps {
  onNavigate: (id: string) => void;
}

/**
 * Thanh điều hướng dọc bên phải cho giao diện Fullscreen Interactive:
 * - Theo dõi màn hình đang hiển thị bằng IntersectionObserver
 * - Cho phép bấm nhảy mượt tới từng màn hình 01 -> 06
 * - Hỗ trợ phím mũi tên Lên/Xuống (khi không mở modal/input)
 */
export function FullscreenRail({ onNavigate }: FullscreenRailProps) {
  const [activeId, setActiveId] = useState<string>('hero');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { threshold: 0.45 }
    );

    FULLSCREEN_STAGES.forEach((stage) => {
      const el = document.getElementById(stage.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (document.querySelector('[role="dialog"]')) return;

      const idx = FULLSCREEN_STAGES.findIndex((s) => s.id === activeId);
      if (idx === -1) return;

      const nextIdx =
        e.key === 'ArrowDown'
          ? Math.min(FULLSCREEN_STAGES.length - 1, idx + 1)
          : Math.max(0, idx - 1);

      if (nextIdx !== idx) {
        e.preventDefault();
        onNavigate(FULLSCREEN_STAGES[nextIdx].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, onNavigate]);

  const activeIdx = Math.max(
    0,
    FULLSCREEN_STAGES.findIndex((s) => s.id === activeId)
  );
  const isDarkStage = activeId === 'showcase' || activeId === 'gallery' || activeId === 'contact';

  return (
    <aside
      aria-label="Điều hướng màn hình"
      className="fixed right-3 sm:right-4 top-1/2 z-40 hidden -translate-y-1/2 xl:flex flex-col items-end gap-3"
    >
      <div
        className={`mb-1 font-mono text-[11px] font-semibold tracking-widest transition-colors ${
          isDarkStage ? 'text-white/70' : 'text-[#111113]/55'
        }`}
      >
        <span className="text-[#E10600]">
          {FULLSCREEN_STAGES[activeIdx]?.code}
        </span>{' '}
        / 0{FULLSCREEN_STAGES.length}
      </div>

      {FULLSCREEN_STAGES.map((stage) => {
        const active = stage.id === activeId;
        return (
          <button
            key={stage.id}
            type="button"
            onClick={() => onNavigate(stage.id)}
            aria-label={`Đi tới ${stage.label}`}
            className="group flex items-center gap-3 py-0.5 cursor-pointer focus:outline-none"
          >
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-medium opacity-0 translate-x-2 pointer-events-none transition-all duration-250 group-hover:opacity-100 group-hover:translate-x-0 bg-[#101116]/90 text-white shadow-md"
            >
              {stage.label}
            </span>

            <span
              className={`block rounded-full transition-all duration-300 ${
                active
                  ? 'h-6 w-2 bg-[#E10600] shadow-[0_0_12px_rgba(225,6,0,0.65)]'
                  : isDarkStage
                    ? 'h-2 w-2 bg-white/35 group-hover:bg-white'
                    : 'h-2 w-2 bg-[#111113]/25 group-hover:bg-[#E10600]'
              }`}
            />
          </button>
        );
      })}
    </aside>
  );
}

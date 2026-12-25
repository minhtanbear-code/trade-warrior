import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

const NAV_LINKS = [
  { id: 'hero', label: 'Trang chủ', href: '#hero' },
  { id: 'showcase', label: 'Thực chiến', href: '#showcase' },
  { id: 'members', label: 'Đội hình', href: '#members' },
  { id: 'gallery', label: 'Góc nhìn 3D', href: '#gallery' },
  { id: 'awards', label: 'Thành tích', href: '#awards' },
];

/**
 * Floating Glass Navigation thích ứng tự động theo section sáng / tối:
 * - Logo bên trái, thanh điều hướng kính mờ ở giữa, nút Liên hệ bên phải
 * - Trạng thái active rõ ràng, hiệu ứng hover mượt
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('hero');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-38% 0px -50% 0px' }
    );

    ['hero', 'showcase', 'members', 'gallery', 'awards', 'contact'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  const isDark =
    activeId === 'showcase' || activeId === 'gallery' || activeId === 'contact';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? isDark
            ? 'bg-[#101116]/78 backdrop-blur-xl border-b border-white/10 py-3'
            : 'bg-white/82 backdrop-blur-xl border-b border-[#101116]/8 py-3 shadow-[0_6px_24px_rgba(16,17,22,0.04)]'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 sm:px-8">
        {/* Logo bên trái */}
        <a
          href="#hero"
          data-magnetic
          className={`flex items-center gap-2.5 focus:outline-none transition-colors ${
            isDark ? 'text-white' : 'text-[#101116]'
          }`}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E10600] text-[11px] font-extrabold tracking-tighter text-white shadow-[0_4px_14px_rgba(225,6,0,0.4)]">
            TW
          </span>
          <span className="font-display text-sm font-extrabold tracking-tight">
            TRADE <span className="text-[#E10600]">WARRIOR</span>
          </span>
        </a>

        {/* Floating Glass Navigation ở giữa (Desktop) */}
        <nav
          aria-label="Điều hướng chính"
          className={`hidden lg:flex items-center gap-1 rounded-full border p-1 backdrop-blur-xl transition-all duration-300 ${
            isDark
              ? 'border-white/12 bg-white/[0.06] shadow-[0_8px_28px_rgba(0,0,0,0.35)]'
              : 'border-[#101116]/10 bg-white/90 shadow-[0_8px_24px_rgba(16,17,22,0.06)]'
          }`}
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? isDark
                      ? 'bg-white text-[#101116] shadow-sm'
                      : 'bg-[#101116] text-white shadow-sm'
                    : isDark
                      ? 'text-white/70 hover:bg-white/10 hover:text-white'
                      : 'text-[#858B98] hover:bg-[#F5F6F8] hover:text-[#101116]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Liên hệ bên phải + Mobile menu */}
        <div className="flex items-center gap-2.5">
          <a
            href="#contact"
            data-magnetic
            className={`hidden sm:inline-flex items-center rounded-full px-5 py-2 text-xs font-semibold transition ${
              activeId === 'contact'
                ? 'bg-white text-[#101116]'
                : 'bg-[#E10600] text-white shadow-[0_6px_18px_rgba(225,6,0,0.28)] hover:bg-[#c50500]'
            }`}
          >
            Liên hệ
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={menuOpen}
            className={`flex lg:hidden h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition cursor-pointer ${
              isDark
                ? 'border-white/15 bg-white/10 text-white hover:border-[#E10600]'
                : 'border-[#101116]/12 bg-white/90 text-[#101116] hover:border-[#E10600] hover:text-[#E10600]'
            }`}
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div
          className={`lg:hidden absolute right-5 sm:right-8 top-full mt-2 w-60 rounded-2xl border p-3.5 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.16)] ${
            isDark
              ? 'border-white/12 bg-[#101116]/95'
              : 'border-[#101116]/10 bg-white/95'
          }`}
        >
          <nav className="flex flex-col gap-1">
            {[...NAV_LINKS, { id: 'contact', label: 'Liên hệ', href: '#contact' }].map(
              (item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    activeId === item.id
                      ? 'bg-[#E10600]/12 text-[#E10600] font-semibold'
                      : isDark
                        ? 'text-white/80 hover:bg-white/8 hover:text-white'
                        : 'text-[#101116]/80 hover:bg-[#F5F6F8] hover:text-[#E10600]'
                  }`}
                >
                  {item.label}
                </a>
              )
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

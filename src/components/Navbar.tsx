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
 * Thanh điều hướng tương tác:
 * - Trên desktop: thanh pill kính mờ nổi ở giữa tự động đổi trạng thái active theo phần đang cuộn
 * - Trên mobile: nút hamburger gọn gàng mở menu thả xuống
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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/85 backdrop-blur-xl border-b border-black/6 py-3'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 sm:px-10">
        <a
          href="#hero"
          data-magnetic
          className="flex items-center gap-2.5 text-[#111113] focus:outline-none"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#E10600] shadow-[0_0_10px_rgba(225,6,0,0.6)]" />
          <span className="text-sm font-semibold tracking-tight">
            Trade <span className="text-[#E10600]">Warrior</span>
          </span>
        </a>

        {/* Thanh pill điều hướng trực tiếp trên Desktop */}
        <nav className="hidden lg:flex items-center gap-1 rounded-full border border-black/8 bg-white/90 p-1 shadow-[0_8px_24px_rgba(0,0,0,0.05)] backdrop-blur-md">
          {NAV_LINKS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#111113] text-white shadow-sm'
                    : 'text-[#111113]/65 hover:text-[#111113]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="#contact"
            data-magnetic
            className="hidden sm:inline-flex items-center rounded-full bg-[#E10600] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(225,6,0,0.25)] transition hover:bg-[#c50500]"
          >
            Liên hệ
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={menuOpen}
            className="flex lg:hidden h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/90 text-[#111113] transition hover:border-[#E10600] hover:text-[#E10600] cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="lg:hidden absolute right-6 sm:right-10 top-full mt-2 w-56 rounded-2xl border border-black/8 bg-white/95 backdrop-blur-xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.1)]">
          <nav className="flex flex-col gap-1.5">
            {[...NAV_LINKS, { id: 'contact', label: 'Liên hệ', href: '#contact' }].map(
              (item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                    activeId === item.id
                      ? 'bg-[#E10600]/10 text-[#E10600]'
                      : 'text-[#111113]/80 hover:bg-[#F5F5F7] hover:text-[#E10600]'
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

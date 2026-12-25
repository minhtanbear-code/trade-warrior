import { ArrowUpRight, Check, Copy, Mail, MapPin } from 'lucide-react';
import { useState } from 'react';
import { TEAM_CONTACT } from '../data/teamData';
import { trackEvent } from '../utils/analytics';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * SECTION 06 – LIÊN HỆ (Trade Warrior 2.0):
 * - Giữ nguyên toàn bộ thông tin liên hệ, liên kết và nút sao chép email
 * - Thiết kế nền Deep Black #101116 + lưới công nghệ + card kính mờ hiện đại
 */
export function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    trackEvent('copy_email_click', { location: 'footer' });
    try {
      await navigator.clipboard.writeText(TEAM_CONTACT.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${TEAM_CONTACT.email}`;
    }
  };

  return (
    <footer
      id="contact"
      data-transition
      className="bg-tech-grid-dark relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#101116] pt-28 pb-12 px-5 sm:px-8 text-white"
    >
      {/* Ánh sáng đỏ tinh tế phía dưới */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 bottom-10 h-[380px] w-[380px] rounded-full bg-[#E10600]/14 blur-[140px]"
      />

      <div className="relative z-10 mx-auto my-auto w-full max-w-[1320px]">
        <div
          data-reveal
          className="flex flex-col items-start justify-between gap-8 pb-14 border-b border-white/12 lg:flex-row lg:items-end"
        >
          <div>
            <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#E10600]">
              06 · LIÊN HỆ
            </p>
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.85rem] font-bold tracking-[-0.03em] leading-[1.08] text-white/40">
              Một mục tiêu
              <span className="mt-1 flex flex-wrap items-center gap-3 text-white">
                <span className="text-[#E10600]">→</span>
                <span>Trade Warrior chinh phục</span>
              </span>
            </h2>
            <p className="mt-5 max-w-2xl text-sm sm:text-base leading-relaxed text-[#858B98]">
              “{TEAM_CONTACT.closingQuote}”
            </p>
          </div>

          <button
            type="button"
            data-magnetic
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-2.5 rounded-full bg-[#E10600] px-7 py-4 text-xs sm:text-sm font-semibold text-white shadow-[0_14px_32px_rgba(225,6,0,0.35)] transition hover:bg-[#c50500] cursor-pointer shrink-0"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>Đã sao chép: {TEAM_CONTACT.email}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Sao chép email liên hệ</span>
              </>
            )}
          </button>
        </div>

        {/* 3 thẻ kết nối mạng xã hội công nghệ */}
        <div
          data-reveal
          className="grid grid-cols-1 gap-5 py-12 sm:grid-cols-3 border-b border-white/10"
        >
          {TEAM_CONTACT.socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              data-magnetic
              target={social.href.startsWith('http') ? '_blank' : undefined}
              rel={social.href.startsWith('http') ? 'noreferrer' : undefined}
              className="group flex items-center justify-between rounded-2xl border border-white/12 bg-white/[0.04] p-5 text-white backdrop-blur-md transition duration-250 hover:-translate-y-1 hover:border-[#E10600]/65 hover:bg-white/[0.07]"
            >
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#858B98]">
                  {social.label}
                </p>
                <p className="mt-1.5 text-sm sm:text-base font-semibold text-white group-hover:text-[#E10600] transition-colors">
                  {social.handle}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/60 transition group-hover:border-[#E10600] group-hover:bg-[#E10600] group-hover:text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </a>
          ))}
        </div>

        {/* Thông tin chân trang */}
        <div className="mt-8 flex flex-col items-center justify-between gap-4 text-xs text-[#858B98] sm:flex-row">
          <p>© {CURRENT_YEAR} Trade Warrior — Chiến Binh Thương Mại.</p>
          <div className="flex flex-wrap items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#E10600]" />
              {TEAM_CONTACT.email}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#E10600]" />
              {TEAM_CONTACT.location}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

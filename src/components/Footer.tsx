import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { TEAM_CONTACT } from '../data/teamData';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Chân trang tương tác:
 * - Nút sao chép email 1 chạm (có phản hồi Đã sao chép ✓)
 * - Các liên kết mạng xã hội có hiệu ứng hút nam châm (data-magnetic)
 */
export function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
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
      className="bg-editorial-grid relative bg-white border-t border-black/8 pt-24 pb-12 px-6 sm:px-10"
    >
      <div className="mx-auto max-w-[1320px]">
        <div
          data-reveal
          className="flex flex-col items-start justify-between gap-8 pb-16 border-b border-black/10 lg:flex-row lg:items-end"
        >
          <div>
            <h2 className="text-4xl sm:text-6xl lg:text-[4.5rem] font-normal tracking-[-0.035em] leading-[1.06] text-[#111113]/30">
              Một mục tiêu
              <span className="mt-1 flex flex-wrap items-center gap-4 text-[#111113]">
                <span className="text-[#E10600]">→</span>
                <span>Trade Warrior chinh phục</span>
              </span>
            </h2>
            <p className="mt-5 max-w-2xl text-sm sm:text-base text-[#111113]/60">
              “{TEAM_CONTACT.closingQuote}”
            </p>
          </div>

          <button
            type="button"
            data-magnetic
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-2.5 rounded-full bg-[#E10600] px-7 py-4 text-xs sm:text-sm font-semibold text-white shadow-[0_14px_32px_rgba(225,6,0,0.28)] transition hover:bg-[#c40500] cursor-pointer shrink-0"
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

        <div
          data-reveal
          className="grid grid-cols-1 gap-6 py-12 sm:grid-cols-3 border-b border-black/8"
        >
          {TEAM_CONTACT.socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              data-magnetic
              target={social.href.startsWith('http') ? '_blank' : undefined}
              rel={social.href.startsWith('http') ? 'noreferrer' : undefined}
              className="group flex items-center justify-between rounded-2xl border border-black/8 bg-white p-5 text-[#111113] transition hover:border-[#E10600] hover:shadow-[0_14px_34px_rgba(225,6,0,0.1)]"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#111113]/45">
                  {social.label}
                </p>
                <p className="mt-1 text-base font-medium group-hover:text-[#E10600] transition-colors">
                  {social.handle}
                </p>
              </div>
              <ArrowUpRight className="h-5 w-5 text-[#111113]/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#E10600]" />
            </a>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-[#111113]/45 sm:flex-row">
          <p>© {CURRENT_YEAR} Trade Warrior — Chiến Binh Thương Mại.</p>
          <p>{TEAM_CONTACT.location}</p>
        </div>
      </div>
    </footer>
  );
}

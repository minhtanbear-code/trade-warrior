declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID = (
  (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined) || 'G-1VQKBJDFHS'
).trim();

let initialized = false;

/**
 * Khởi tạo Google Analytics 4 (GA4) bằng biến môi trường VITE_GA_MEASUREMENT_ID.
 * Chỉ nạp gtag.js khi mã hợp lệ (dạng G-XXXXXXXXXX).
 */
export function initGoogleAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  if (!GA_ID || !/^G-[A-Z0-9]+$/i.test(GA_ID)) return;

  initialized = true;
  window.dataLayer = window.dataLayer || [];
  // gtag.js bắt buộc phải nhận native `arguments` object, nếu dùng `...args` (Array) sẽ bị bỏ qua
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };

  window.gtag('js', new Date());
  window.gtag('config', GA_ID, {
    send_page_view: true,
    anonymize_ip: true,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);
}

/**
 * Gửi sự kiện tùy chỉnh tới GA4 (an toàn nếu chưa cấu hình GA_ID hoặc bị chặn)
 */
export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || !window.gtag || !GA_ID) return;
  window.gtag('event', eventName, params);
}

/**
 * Theo dõi lượt xem từng section (mỗi section chỉ ghi nhận 1 lần mỗi phiên)
 */
export function observeSectionViews(sectionIds: string[]): () => void {
  if (typeof window === 'undefined' || !GA_ID || !('IntersectionObserver' in window)) {
    return () => {};
  }

  const seen = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          if (id && !seen.has(id)) {
            seen.add(id);
            trackEvent('section_view', { section_id: id });
          }
        }
      });
    },
    { threshold: 0.45 }
  );

  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) observer.observe(el);
  });

  return () => observer.disconnect();
}

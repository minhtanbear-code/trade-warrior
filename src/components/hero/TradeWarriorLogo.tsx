import { useEffect, useState } from 'react';

interface TradeWarriorLogoProps {
  reducedMotion: boolean;
  triggerSweep?: boolean;
}

/**
 * Logotype SVG TRADE WARRIOR tối ưu cho nền sáng 2D:
 * - "TRADE" đen sắc nét (#0F0F12), "WARRIOR" đỏ ánh kim (#E10600)
 * - Nét cắt chéo kiểu vết kiếm, chữ A cách điệu mũi giáo
 * - Vệt sáng quét qua một lần bên trong nét chữ khi tải trang
 */
export function TradeWarriorLogo({
  reducedMotion,
  triggerSweep = true,
}: TradeWarriorLogoProps) {
  const [swept, setSwept] = useState(false);

  useEffect(() => {
    if (reducedMotion || !triggerSweep) return;
    const id = requestAnimationFrame(() => setSwept(true));
    return () => cancelAnimationFrame(id);
  }, [reducedMotion, triggerSweep]);

  const letters = (darkFill: string, redFill: string, cutoutFill: string) => (
    <>
      <g clipPath="url(#sword-slash-trade)" fill={darkFill}>
        <polygon points="150,18 242,18 236,34 206,34 206,96 186,96 186,34 156,34" />
        <path d="M262,18 H326 L340,30 V54 L326,64 L344,96 H321 L305,66 H282 V96 H262 Z M282,34 V52 H318 V34 Z" />
        <polygon points="402,14 446,96 424,96 414,75 390,75 380,96 358,96" />
        <polygon points="402,38 394,59 410,59" fill={cutoutFill} />
        <path d="M466,18 H526 L544,34 V80 L526,96 H466 Z M486,34 V80 H518 L524,74 V40 L518,34 Z" />
        <polygon points="566,18 644,18 638,34 586,34 586,49 630,49 625,64 586,64 586,80 644,80 638,96 566,96" />
      </g>

      <g clipPath="url(#sword-slash-warrior)" fill={redFill}>
        <polygon points="42,114 66,114 82,172 98,124 118,124 134,172 150,114 174,114 146,200 124,200 108,150 92,200 70,200" />
        <polygon points="222,110 272,200 248,200 236,177 208,177 196,200 172,200" />
        <polygon points="222,136 213,160 231,160" fill={cutoutFill} />
        <path d="M292,114 H362 L378,128 V154 L362,166 L382,200 H357 L339,168 H314 V200 H292 Z M314,131 V151 H354 V131 Z" />
        <path d="M402,114 H472 L488,128 V154 L472,166 L492,200 H467 L449,168 H424 V200 H402 Z M424,131 V151 H464 V131 Z" />
        <polygon points="514,114 538,114 538,200 514,200" />
        <path d="M564,128 L578,114 H640 L654,128 V186 L640,200 H578 L564,186 Z M586,132 V182 H632 V132 Z" />
        <path d="M678,114 H748 L764,128 V154 L748,166 L768,200 H743 L725,168 H700 V200 H678 Z M700,131 V151 H740 V131 Z" />
      </g>
    </>
  );

  return (
    <div className="relative inline-block w-full max-w-[660px] select-none">
      <svg
        viewBox="30 8 750 202"
        role="img"
        aria-label="TRADE WARRIOR"
        className="w-full h-auto overflow-hidden"
      >
        <defs>
          <linearGradient id="tw-dark-ink" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1B1B22" />
            <stop offset="100%" stopColor="#0A0A0D" />
          </linearGradient>

          <linearGradient id="tw-crimson-metal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF1F19" />
            <stop offset="50%" stopColor="#E10600" />
            <stop offset="100%" stopColor="#990400" />
          </linearGradient>

          <clipPath id="sword-slash-trade">
            <polygon points="0,0 920,0 920,38 0,52" />
            <polygon points="0,56 920,42 920,110 0,110" />
          </clipPath>

          <clipPath id="sword-slash-warrior">
            <polygon points="0,105 920,105 920,152 0,166" />
            <polygon points="0,170 920,156 920,215 0,215" />
          </clipPath>

          <linearGradient id="tw-sweep-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <mask id="tw-sweep-mask">
            <rect x="0" y="0" width="920" height="215" fill="black" />
            {!reducedMotion && (
              <rect
                x="-240"
                y="0"
                width="200"
                height="215"
                fill="url(#tw-sweep-grad)"
                style={{
                  transform: swept
                    ? 'translateX(1200px) skewX(-18deg)'
                    : 'translateX(0px) skewX(-18deg)',
                  transition: 'transform 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.15s',
                }}
              />
            )}
          </mask>
        </defs>

        {letters('url(#tw-dark-ink)', 'url(#tw-crimson-metal)', '#FAFAFB')}

        {!reducedMotion && (
          <g mask="url(#tw-sweep-mask)" opacity="0.75">
            {letters('#FFFFFF', '#FFFFFF', '#FAFAFB')}
          </g>
        )}
      </svg>
    </div>
  );
}

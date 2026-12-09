import { useState } from 'react';
import { Minus, Sparkles, TreePine, X } from 'lucide-react';

export function ChristmasTreeFloat() {
  const [isDismissed, setIsDismissed] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [lightsOn, setLightsOn] = useState(true);

  if (isDismissed) return null;

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          aria-label="Abrir ventana del arbolito de Navidad"
          className="min-h-[48px] px-4 py-2.5 rounded-2xl bg-[#111814] dark:bg-[#161D19] text-white border border-neutral-700 shadow-xl inline-flex items-center gap-2 text-sm font-medium hover:bg-neutral-800 transition-colors cursor-pointer"
        >
          <TreePine className="w-4 h-4 text-[#4ADE80]" aria-hidden="true" />
          <span>Arbolito</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Ventana flotante de Navidad"
      className="fixed bottom-4 right-4 z-40 w-56 sm:w-64 rounded-2xl bg-white/95 dark:bg-[#161D19]/95 backdrop-blur-md border border-neutral-200 dark:border-neutral-700 shadow-2xl overflow-hidden transition-colors"
    >
      {/* Floating Window Title Bar */}
      <div className="px-3.5 py-2.5 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-100 truncate">
          Espíritu navideño
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            aria-label="Minimizar arbolito"
            className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            aria-label="Cerrar ventana del arbolito"
            className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* SVG Christmas Tree with Animated Lights */}
      <div className="p-4 flex flex-col items-center gap-3 bg-gradient-to-b from-[#0E1913] to-[#08100C] text-white">
        <svg
          viewBox="0 0 200 220"
          className="w-36 h-40 sm:w-40 sm:h-44 drop-shadow"
          role="img"
          aria-label="Arbolito de Navidad con luces encendidas"
        >
          <defs>
            <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
            </radialGradient>
            <filter id="bulbGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle Snow Ground */}
          <ellipse cx="100" cy="204" rx="74" ry="8" fill="#1E293B" opacity="0.65" />

          {/* Tree Trunk */}
          <rect x="88" y="172" width="24" height="30" rx="3" fill="#78350F" />

          {/* Gift Boxes */}
          <rect x="48" y="182" width="22" height="18" rx="2" fill="#DC2626" />
          <rect x="57" y="182" width="4" height="18" fill="#FACC15" />
          <rect x="130" y="184" width="20" height="16" rx="2" fill="#0284C7" />
          <rect x="138" y="184" width="4" height="16" fill="#FDE047" />

          {/* Tree Tiers */}
          <polygon points="100,68 34,176 166,176" fill="#065F46" />
          <polygon points="100,48 46,138 154,138" fill="#047857" />
          <polygon points="100,28 60,98 140,98" fill="#059669" />

          {/* Garland Ribbons */}
          <path
            d="M 68 88 Q 100 100 132 88"
            fill="none"
            stroke="#FDE047"
            strokeWidth="2"
            strokeOpacity={lightsOn ? '0.85' : '0.3'}
          />
          <path
            d="M 52 128 Q 100 144 148 128"
            fill="none"
            stroke="#FDE047"
            strokeWidth="2"
            strokeOpacity={lightsOn ? '0.85' : '0.3'}
          />
          <path
            d="M 40 166 Q 100 184 160 166"
            fill="none"
            stroke="#FDE047"
            strokeWidth="2"
            strokeOpacity={lightsOn ? '0.85' : '0.3'}
          />

          {/* Top Star */}
          {lightsOn && <circle cx="100" cy="24" r="18" fill="url(#starGlow)" />}
          <polygon
            points="100,8 104,19 116,19 106,26 110,37 100,30 90,37 94,26 84,19 96,19"
            fill={lightsOn ? '#FACC15' : '#94A3B8'}
          />

          {/* Twinkling Lights */}
          {[
            { cx: 88, cy: 64, color: '#F87171', delay: '0s' },
            { cx: 112, cy: 72, color: '#FDE047', delay: '0.35s' },
            { cx: 98, cy: 86, color: '#38BDF8', delay: '0.7s' },
            { cx: 74, cy: 108, color: '#FDE047', delay: '0.2s' },
            { cx: 102, cy: 112, color: '#F87171', delay: '0.55s' },
            { cx: 126, cy: 118, color: '#4ADE80', delay: '0.9s' },
            { cx: 84, cy: 134, color: '#38BDF8', delay: '0.15s' },
            { cx: 116, cy: 138, color: '#FDE047', delay: '0.65s' },
            { cx: 60, cy: 152, color: '#F87171', delay: '0.45s' },
            { cx: 95, cy: 156, color: '#4ADE80', delay: '0.8s' },
            { cx: 138, cy: 154, color: '#38BDF8', delay: '0.25s' },
            { cx: 74, cy: 168, color: '#FDE047', delay: '0.5s' },
            { cx: 118, cy: 169, color: '#F87171', delay: '0.1s' },
          ].map((bulb, idx) => (
            <circle
              key={idx}
              cx={bulb.cx}
              cy={bulb.cy}
              r={lightsOn ? 4.2 : 3.2}
              fill={lightsOn ? bulb.color : '#475569'}
              filter={lightsOn ? 'url(#bulbGlow)' : undefined}
              className={lightsOn ? 'animate-pulse motion-reduce:animate-none' : ''}
              style={lightsOn ? { animationDelay: bulb.delay } : undefined}
            />
          ))}
        </svg>

        <button
          type="button"
          onClick={() => setLightsOn((on) => !on)}
          className={`w-full min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            lightsOn
              ? 'bg-[#007A33] hover:bg-[#058F3E] text-white'
              : 'bg-white/10 hover:bg-white/20 text-neutral-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{lightsOn ? 'Apagar luces' : 'Encender luces'}</span>
        </button>
      </div>
    </aside>
  );
}

import { cn } from '@/lib/cn';

/**
 * Full-bleed architectural geometric shapes background
 * with slow drift & rotation and top/bottom edge fades.
 */
export function StaticShapesBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_82%,transparent_100%)]',
        className
      )}
    >
      <style>{`
        @keyframes contactShapeDriftA {
          0%, 100% { transform: translate3d(0px, 0px, 0) rotate(0deg); }
          50% { transform: translate3d(12px, -16px, 0) rotate(180deg); }
        }
        @keyframes contactShapeDriftB {
          0%, 100% { transform: translate3d(0px, 0px, 0) rotate(0deg); }
          50% { transform: translate3d(-14px, 14px, 0) rotate(-180deg); }
        }
        @keyframes contactShapeDriftC {
          0%, 100% { transform: translate3d(0px, 0px, 0) rotate(0deg); }
          50% { transform: translate3d(10px, 12px, 0) rotate(180deg); }
        }
        .contact-shape-a {
          transform-box: fill-box;
          transform-origin: center;
          animation: contactShapeDriftA 42s linear infinite;
        }
        .contact-shape-b {
          transform-box: fill-box;
          transform-origin: center;
          animation: contactShapeDriftB 48s linear infinite;
        }
        .contact-shape-c {
          transform-box: fill-box;
          transform-origin: center;
          animation: contactShapeDriftC 36s linear infinite;
        }
      `}</style>

      <svg
        viewBox="0 0 1440 540"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full text-[var(--fg-muted)] opacity-[0.2] dark:opacity-[0.16]"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left cluster */}
        <g className="contact-shape-a">
          <circle cx="130" cy="120" r="64" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="130" cy="120" r="22" fill="none" stroke="currentColor" strokeWidth="0.85" strokeDasharray="3 4" />
        </g>

        <g className="contact-shape-b">
          <rect
            x="195"
            y="250"
            width="74"
            height="74"
            transform="rotate(24 232 287)"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </g>

        <g className="contact-shape-c">
          <polygon
            points="95,380 155,470 40,462"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </g>

        <g className="contact-shape-b">
          <polygon
            points="250,92 284,112 284,152 250,172 216,152 216,112"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.85"
          />
        </g>

        {/* Right cluster */}
        <g className="contact-shape-b">
          <circle cx="1305" cy="390" r="72" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="1305" cy="390" r="30" fill="none" stroke="currentColor" strokeWidth="0.85" strokeDasharray="3 4" />
        </g>

        <g className="contact-shape-a">
          <rect
            x="1190"
            y="105"
            width="78"
            height="78"
            transform="rotate(-18 1229 144)"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </g>

        <g className="contact-shape-c">
          <polygon
            points="1340,190 1392,272 1284,264"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
        </g>

        <g className="contact-shape-a">
          <polygon
            points="1175,355 1210,375 1210,415 1175,435 1140,415 1140,375"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.85"
          />
        </g>

        {/* Subtle outer registration marks */}
        <path
          d="M 64 250 H 80 M 72 242 V 258 M 1360 110 H 1376 M 1368 102 V 118 M 295 430 H 311 M 303 422 V 438 M 1135 190 H 1151 M 1143 182 V 198"
          stroke="currentColor"
          strokeWidth="0.9"
          fill="none"
        />
      </svg>
    </div>
  );
}

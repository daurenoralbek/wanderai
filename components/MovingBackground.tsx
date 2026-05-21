'use client';

export default function MovingBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Animated mesh gradient layer */}
      <div className="absolute inset-0 mesh-bg" />

      {/* Floating orbs */}
      <div className="absolute top-[10%] left-[8%] w-72 h-72 rounded-full bg-coral/30 blur-3xl orb orb-1" />
      <div className="absolute top-[40%] right-[6%] w-96 h-96 rounded-full bg-indigo-500/30 blur-3xl orb orb-2" />
      <div className="absolute bottom-[5%] left-[30%] w-80 h-80 rounded-full bg-fuchsia-500/20 blur-3xl orb orb-3" />
      <div className="absolute top-[60%] left-[55%] w-64 h-64 rounded-full bg-sky-400/20 blur-3xl orb orb-4" />

      {/* Floating travel icons */}
      <FloatingIcon className="top-[15%] left-[50%]" delay="0s" duration="14s">
        ✈️
      </FloatingIcon>
      <FloatingIcon className="top-[55%] left-[15%]" delay="2s" duration="18s">
        🌍
      </FloatingIcon>
      <FloatingIcon className="top-[75%] right-[20%]" delay="4s" duration="16s">
        🧭
      </FloatingIcon>
      <FloatingIcon className="top-[25%] right-[10%]" delay="1s" duration="20s">
        ⛰️
      </FloatingIcon>

      {/* Subtle grain/noise */}
      <div className="absolute inset-0 bg-noise opacity-[0.04] mix-blend-overlay" />

      <style jsx>{`
        .mesh-bg {
          background:
            radial-gradient(at 20% 25%, rgba(249, 115, 22, 0.35) 0%, transparent 50%),
            radial-gradient(at 80% 30%, rgba(99, 102, 241, 0.4) 0%, transparent 50%),
            radial-gradient(at 50% 80%, rgba(217, 70, 239, 0.3) 0%, transparent 50%),
            radial-gradient(at 10% 75%, rgba(56, 189, 248, 0.3) 0%, transparent 50%),
            linear-gradient(135deg, #0F172A 0%, #1E1B4B 50%, #312E81 100%);
          background-size: 200% 200%, 200% 200%, 200% 200%, 200% 200%, 100% 100%;
          animation: meshShift 22s ease-in-out infinite;
        }

        @keyframes meshShift {
          0%, 100% {
            background-position:
              0% 0%, 100% 0%, 50% 100%, 0% 100%, 0% 0%;
          }
          25% {
            background-position:
              100% 30%, 0% 60%, 80% 50%, 30% 30%, 0% 0%;
          }
          50% {
            background-position:
              50% 100%, 50% 0%, 100% 50%, 50% 50%, 0% 0%;
          }
          75% {
            background-position:
              0% 60%, 100% 100%, 0% 80%, 70% 10%, 0% 0%;
          }
        }

        .orb {
          will-change: transform;
        }
        .orb-1 {
          animation: drift1 24s ease-in-out infinite;
        }
        .orb-2 {
          animation: drift2 28s ease-in-out infinite;
        }
        .orb-3 {
          animation: drift3 32s ease-in-out infinite;
        }
        .orb-4 {
          animation: drift4 26s ease-in-out infinite;
        }
        @keyframes drift1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(80px, 60px) scale(1.15); }
        }
        @keyframes drift2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-100px, 40px) scale(1.1); }
        }
        @keyframes drift3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(60px, -50px) scale(1.2); }
        }
        @keyframes drift4 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-70px, -30px) scale(1.1); }
        }

        .bg-noise {
          background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1   0 0 0 0 1   0 0 0 0 1   0 0 0 0.5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
        }
      `}</style>
    </div>
  );
}

function FloatingIcon({
  children,
  className,
  delay,
  duration,
}: {
  children: React.ReactNode;
  className?: string;
  delay: string;
  duration: string;
}) {
  return (
    <div
      className={`absolute text-3xl sm:text-4xl opacity-20 select-none ${className || ''}`}
      style={{
        animation: `floatY ${duration} ease-in-out ${delay} infinite`,
      }}
    >
      {children}
      <style jsx>{`
        @keyframes floatY {
          0%, 100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-30px) rotate(8deg);
          }
        }
      `}</style>
    </div>
  );
}

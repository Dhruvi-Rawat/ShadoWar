import { useEffect, useRef } from "react";

interface Props {
  variant?: "normal" | "threat" | "critical";
  intensity?: number;
}

/**
 * Animated particle + grid background.
 * Variant changes color/density to reflect threat state.
 */
export const CyberBackground = ({ variant = "normal", intensity = 1 }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    };
    resize();
    window.addEventListener("resize", resize);

    const colorFor = () => {
      if (variant === "critical") return "255,60,60";
      if (variant === "threat") return "255,170,40";
      return "0,255,159";
    };

    const particles = Array.from({ length: Math.floor(70 * intensity) }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4 * dpr,
      vy: (Math.random() - 0.5) * 0.4 * dpr,
      r: (Math.random() * 1.5 + 0.5) * dpr,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const c = colorFor();

      // particles + connections
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${c},0.8)`;
        ctx.shadowColor = `rgba(${c},0.9)`;
        ctx.shadowBlur = 8 * dpr;
        ctx.fill();
      });
      ctx.shadowBlur = 0;

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);
          const maxDist = 140 * dpr;
          if (dist < maxDist) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(${c},${0.15 * (1 - dist / maxDist)})`;
            ctx.lineWidth = dpr * 0.5;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [variant, intensity]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* gradient base */}
      <div className="absolute inset-0 bg-gradient-cyber" />
      {/* grid */}
      <div
        className={`absolute inset-0 cyber-grid animate-grid-pan opacity-60 ${
          variant === "critical" ? "opacity-80" : ""
        }`}
      />
      {/* radial glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            variant === "critical"
              ? "radial-gradient(ellipse at 50% 50%, hsl(0 100% 50% / 0.18), transparent 60%)"
              : variant === "threat"
              ? "radial-gradient(ellipse at 50% 50%, hsl(38 100% 50% / 0.12), transparent 60%)"
              : "radial-gradient(ellipse at 50% 30%, hsl(156 100% 50% / 0.08), transparent 60%), radial-gradient(ellipse at 80% 90%, hsl(200 100% 50% / 0.08), transparent 60%)",
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0" />
      {/* scanlines */}
      <div className="absolute inset-0 scanline opacity-40" />
    </div>
  );
};

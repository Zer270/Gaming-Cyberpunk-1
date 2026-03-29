import { useEffect, useRef } from 'react';

export default function SnowEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const flakes: { x: number; y: number; r: number; d: number; opacity: number }[] = [];
    const count = 80;

    function resize() {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 3 + 1,
        d: Math.random() * count,
        opacity: Math.random() * 0.6 + 0.1,
      });
    }

    let angle = 0;
    function draw() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      angle += 0.005;
      for (let i = 0; i < count; i++) {
        const f = flakes[i];
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2, true);
        ctx.fillStyle = `rgba(200, 230, 255, ${f.opacity})`;
        ctx.fill();
        f.y += Math.cos(angle + f.d) + 0.5 + f.r / 2;
        f.x += Math.sin(angle) * 0.5;
        if (f.x > canvas.width + 5 || f.x < -5 || f.y > canvas.height) {
          if (i % 3 > 0) { f.x = Math.random() * canvas.width; f.y = -10; }
          else if (Math.sin(angle) > 0) { f.x = -5; f.y = Math.random() * canvas.height; }
          else { f.x = canvas.width + 5; f.y = Math.random() * canvas.height; }
        }
      }
      animId = requestAnimationFrame(draw);
    }
    draw();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} id="snow-canvas" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }} />;
}

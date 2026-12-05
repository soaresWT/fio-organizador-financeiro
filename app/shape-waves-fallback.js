'use client';

import { useEffect, useRef } from 'react';

// Lightweight Fio fallback used only when WebGPU or its adapter is unavailable.
export default function ShapeWaves() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !context) return undefined;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let ratio = 1;
    let frame = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let visible = true;
    const cell = () => (window.innerWidth < 620 ? 25 : 28);

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 620 ? 1.1 : 1.35);
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(0, true);
    }

    function draw(timestamp, force = false) {
      if (!visible || document.hidden) return;
      if (!force && !motion.matches && timestamp - lastFrame < 42) {
        frame = requestAnimationFrame(draw);
        return;
      }
      if (!force) elapsed += Math.min(timestamp - (lastFrame || timestamp), 48);
      lastFrame = timestamp;
      const spacing = cell();
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);
      context.clearRect(0, 0, width, height);

      for (let row = 0; row <= rows; row += 1) {
        for (let col = 0; col <= cols; col += 1) {
          const x = col * spacing + spacing / 2;
          const y = row * spacing + spacing / 2;
          const phase = elapsed * 0.00022;
          const wave = Math.sin(col * 0.23 + phase) + Math.sin(row * 0.27 - phase * 1.25) * 0.54 + Math.sin((col + row) * 0.11 + phase * 0.7) * 0.28;
          const band = Math.max(0, Math.min(1, (wave + 1.5) / 3));
          const edge = Math.min(1, Math.min(x, width - x) / (width * 0.18), Math.min(y, height - y) / (height * 0.22));
          const strength = (0.04 + band * band * 0.24) * Math.max(0.08, edge);
          if (strength < 0.045) continue;

          const size = spacing * (0.12 + band * 0.26);
          context.globalAlpha = strength;
          context.fillStyle = band > 0.79 ? '#D9FF72' : band > 0.48 ? '#B3E995' : '#A7B0BC';
          const shape = (row + col) % 3;
          if (shape === 0) {
            context.fillRect(x - size / 2, y - size / 2, size, size);
          } else if (shape === 1) {
            context.beginPath();
            context.arc(x, y, size / 2, 0, Math.PI * 2);
            context.fill();
          } else {
            context.beginPath();
            context.moveTo(x, y - size / 1.7);
            context.lineTo(x + size / 1.7, y + size / 2);
            context.lineTo(x - size / 1.7, y + size / 2);
            context.closePath();
            context.fill();
          }
        }
      }
      context.globalAlpha = 1;
      if (!motion.matches) frame = requestAnimationFrame(draw);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(draw);
      else cancelAnimationFrame(frame);
    });
    visibility.observe(canvas);
    const handleMotion = () => {
      cancelAnimationFrame(frame);
      lastFrame = 0;
      draw(0, true);
      if (!motion.matches && visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const handleVisibility = () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else if (visible && !motion.matches) frame = requestAnimationFrame(draw);
    };
    motion.addEventListener('change', handleMotion);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      visibility.disconnect();
      motion.removeEventListener('change', handleMotion);
      document.removeEventListener('visibilitychange', handleVisibility);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas className="shape-waves" ref={canvasRef} aria-hidden="true" />;
}

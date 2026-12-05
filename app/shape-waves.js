'use client';

import { useEffect, useState } from 'react';
import ReactBitsShapeWaves from './reactbits-shape-waves';
import ShapeWavesFallback from './shape-waves-fallback';

export default function ShapeWaves() {
  const [webGpuAvailable, setWebGpuAvailable] = useState(false);
  const [webGpuReady, setWebGpuReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setWebGpuAvailable(Boolean(navigator.gpu && typeof navigator.gpu.requestAdapter === 'function'));
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(preference.matches);
    updateMotion();
    preference.addEventListener('change', updateMotion);
    return () => preference.removeEventListener('change', updateMotion);
  }, []);

  return (
    <div className="shape-waves-stage" aria-hidden="true">
      {!webGpuReady && <ShapeWavesFallback />}
      {webGpuAvailable && <ReactBitsShapeWaves
        className="shape-waves-webgpu"
        shapes="mixed"
        cellSize={28}
        dotSize={0.48}
        color="#A7B0BC"
        hoverColor="#D9FF72"
        backgroundColor="#090C10"
        speed={0.5}
        scale={1.35}
        contrast={1.05}
        brightness={0.28}
        flow={0}
        fade={0.65}
        interactive={false}
        glow={0}
        intro={false}
        paused={reducedMotion}
        onReady={() => setWebGpuReady(true)}
        onError={() => setWebGpuReady(false)}
      />}
    </div>
  );
}

import { useLayoutEffect, useRef, useState } from "react";

/** Scales a fixed-size design (e.g. the hero card fan) to the width of its container. */
export function useFitScale<T extends HTMLElement>(designWidth: number, min = 0.5, max = 1.3) {
  const ref = useRef<T>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(Math.min(max, Math.max(min, w / designWidth)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [designWidth, min, max]);
  return { ref, scale };
}

"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

export function useSidebarNavScroll(navRef: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  const [showScrollHint, setShowScrollHint] = useState(false);

  const updateScrollHint = useCallback(() => {
    const el = navRef.current;
    if (!el) {
      setShowScrollHint(false);
      return;
    }
    const hasOverflow = el.scrollHeight > el.clientHeight + 4;
    const nearBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
    setShowScrollHint(hasOverflow && !nearBottom);
  }, [navRef]);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    updateScrollHint();

    el.addEventListener("scroll", updateScrollHint, { passive: true });
    window.addEventListener("resize", updateScrollHint);

    const resizeObserver = new ResizeObserver(() => {
      updateScrollHint();
    });
    resizeObserver.observe(el);
    if (el.firstElementChild) {
      resizeObserver.observe(el.firstElementChild);
    }

    const raf = window.requestAnimationFrame(updateScrollHint);

    return () => {
      window.cancelAnimationFrame(raf);
      el.removeEventListener("scroll", updateScrollHint);
      window.removeEventListener("resize", updateScrollHint);
      resizeObserver.disconnect();
    };
  }, [navRef, updateScrollHint, ...deps]);

  const scrollDown = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const step = Math.max(160, Math.floor(el.clientHeight * 0.55));
    el.scrollBy({ top: step, behavior: "smooth" });
  }, [navRef]);

  return { showScrollHint, updateScrollHint, scrollDown };
}
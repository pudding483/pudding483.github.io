import { useCallback, useEffect, useState } from "react";
import type { AnimationEvent } from "react";

import "../../styles/top.stylus";

const scrollToTop = (behavior: ScrollBehavior) =>
  window.scrollTo({ top: 0, behavior });

export default function ToTop() {
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  const handleClick = useCallback(() => {
    // 減少動態效果時沒有波紋動畫可等，直接回頂端
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      scrollToTop("auto");
      return;
    }
    setPressed(true);
  }, []);

  // 時間全部由 top.stylus 決定：第一圈波紋散開後才捲動，最後一圈結束後水晶浮回來
  const handleAnimationEnd = useCallback((event: AnimationEvent) => {
    const { classList } = event.target as HTMLElement;
    if (classList.contains("ripple-first")) scrollToTop("smooth");
    if (classList.contains("ripple-last")) setPressed(false);
  }, []);

  useEffect(() => {
    const scrollHandler = () => {
      setVisible(document.documentElement.scrollTop >= 10);
    };
    scrollHandler();
    window.addEventListener("scroll", scrollHandler);
    return () => {
      window.removeEventListener("scroll", scrollHandler);
    };
  }, []);

  return (
    <button
      type="button"
      className={["sidebar-top", visible && "show", pressed && "pressed"]
        .filter(Boolean)
        .join(" ")}
      onClick={handleClick}
      onAnimationEnd={handleAnimationEnd}
      aria-label="回到頂端"
    >
      <span className="ripple ripple-first" />
      <span className="ripple ripple-second" />
      <span className="ripple ripple-last" />
      <span className="crystal-float">
        <span className="crystal" />
      </span>
    </button>
  );
}

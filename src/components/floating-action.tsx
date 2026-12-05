"use client";

import { useEffect, useState, type ReactNode } from "react";

export function FloatingAction({
  children,
  baseBottom,
}: {
  children: ReactNode;
  baseBottom: number;
}) {
  const [footerOffset, setFooterOffset] = useState(0);

  useEffect(() => {
    const updateFooterOffset = () => {
      const footer = document.getElementById("site-footer");
      if (!footer) return;

      const footerTop = footer.getBoundingClientRect().top;
      setFooterOffset(Math.max(0, window.innerHeight - footerTop + 12));
    };

    updateFooterOffset();
    window.addEventListener("scroll", updateFooterOffset, { passive: true });
    window.addEventListener("resize", updateFooterOffset);

    return () => {
      window.removeEventListener("scroll", updateFooterOffset);
      window.removeEventListener("resize", updateFooterOffset);
    };
  }, []);

  return (
    <div
      className="group fixed right-5 z-50 sm:right-7"
      style={{ bottom: `${baseBottom + footerOffset}px` }}
    >
      {children}
    </div>
  );
}

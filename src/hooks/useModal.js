import { useEffect, useRef } from "react";

let lockCount = 0;

/**
 * Modal ochiq bo'lganda:
 *  - sahifa skrollini (va Lenis'ni) to'xtatadi,
 *  - Escape tugmasi bilan yopishga imkon beradi.
 */
export function useModal(isOpen, onClose) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;

    lockCount += 1;
    if (lockCount === 1) {
      document.documentElement.style.overflow = "hidden";
      window.__lenis?.stop();
    }

    const handleKey = (event) => {
      if (event.key === "Escape") onCloseRef.current?.();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
      lockCount -= 1;
      if (lockCount === 0) {
        document.documentElement.style.overflow = "";
        window.__lenis?.start();
      }
    };
  }, [isOpen]);
}

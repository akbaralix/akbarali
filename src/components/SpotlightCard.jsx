import { useRef } from "react";
import "./SpotlightCard.css";

export default function SpotlightCard({
  children,
  color = "rgba(75, 32, 250, 0.28)",
  className = "",
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--x", `${e.clientX - rect.left}px`);
    card.style.setProperty("--y", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      className={`spotlight-card ${className}`}
      onMouseMove={handleMouseMove}
      style={{ "--spotlight-color": color }}
    >
      <div className="spotlight-content">{children}</div>
    </div>
  );
}

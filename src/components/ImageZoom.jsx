import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { CloseButton } from "./Button";
import { useModal } from "../hooks/useModal";
import "./ImageZoom.css";

const ImageZoom = ({ src, alt, isOpen, onClose }) => {
  const [translateY, setTranslateY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);

  const handleClose = () => {
    setTranslateY(0);
    setIsDragging(false);
    onClose();
  };

  useModal(isOpen, handleClose);

  if (!isOpen) return null;

  const getY = (e) => (e.touches ? e.touches[0].clientY : e.clientY);

  const handleStart = (e) => {
    setIsDragging(true);
    startY.current = getY(e);
  };

  const handleMove = (e) => {
    if (!isDragging) return;
    setTranslateY(getY(e) - startY.current);
  };

  const handleEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (Math.abs(translateY) > 120) handleClose();
    else setTranslateY(0);
  };

  const opacity = Math.max(0.3, 1 - Math.abs(translateY) / 400);

  return createPortal(
    <div
      className="image-zoom-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={alt || "Rasm"}
      style={{
        backgroundColor: `rgba(0, 0, 0, ${opacity * 0.85})`,
        backdropFilter: `blur(${opacity * 20}px)`,
        WebkitBackdropFilter: `blur(${opacity * 20}px)`,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && translateY === 0) handleClose();
      }}
      onMouseMove={handleMove}
      onMouseUp={handleEnd}
      onMouseLeave={handleEnd}
      onTouchMove={handleMove}
      onTouchEnd={handleEnd}
    >
      <CloseButton className="zoom-close-btn" onClick={handleClose} />

      <div
        className="zoom-image-wrapper"
        style={{
          transform: `translateY(${translateY}px)`,
          transition: isDragging ? "none" : "transform 0.3s var(--ease-out)",
        }}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
      >
        <img src={src} alt={alt || "Kattalashtirilgan rasm"} draggable="false" />
      </div>
    </div>,
    document.body,
  );
};

export default ImageZoom;

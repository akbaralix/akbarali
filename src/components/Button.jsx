import { IoClose } from "react-icons/io5";

export function Button({ children, onClick, className, disabled, type = "button" }) {
  return (
    <button type={type} onClick={onClick} className={className} disabled={disabled}>
      {children}
    </button>
  );
}

export function CloseButton({ onClick, className = "", label = "Yopish", ...props }) {
  return (
    <button
      type="button"
      className={`icon-btn ${className}`}
      onClick={onClick}
      aria-label={label}
      {...props}
    >
      <IoClose aria-hidden="true" />
    </button>
  );
}

export default Button;

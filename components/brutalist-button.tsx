import React from "react";

interface BrutalistButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "success" | "cyan";
  isLoading?: boolean;
  fullWidth?: boolean;
}

export const BrutalistButton: React.FC<BrutalistButtonProps> = ({
  children,
  variant = "primary",
  isLoading = false,
  fullWidth = false,
  className = "",
  style,
  disabled,
  ...props
}) => {
  const getBackground = () => {
    if (disabled) return "#e5e7eb";
    switch (variant) {
      case "secondary":
        return "rgba(109, 40, 217, 0.05)";
      case "danger":
        return "linear-gradient(135deg, #ef4444, #dc2626)";
      case "success":
        return "linear-gradient(135deg, #10b981, #059669)";
      case "cyan":
        return "linear-gradient(135deg, #3b82f6, #2563eb)";
      case "primary":
      default:
        return "linear-gradient(135deg, #8b5cf6, #6d28d9)";
    }
  };

  const getTextColor = () => {
    if (disabled) return "#9ca3af";
    if (variant === "secondary") return "var(--primary-purple)";
    return "#ffffff";
  };

  const getBorder = () => {
    if (variant === "secondary") return "1px solid rgba(109, 40, 217, 0.12)";
    return "none";
  };

  const buttonStyle: React.CSSProperties = {
    background: getBackground(),
    color: getTextColor(),
    border: getBorder(),
    borderRadius: "10px",
    padding: "0.6rem 1.25rem",
    fontWeight: 700,
    fontSize: "0.9rem",
    cursor: disabled || isLoading ? "not-allowed" : "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: fullWidth ? "100%" : "auto",
    transition: "transform 0.15s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.15s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.15s ease",
    boxShadow: disabled ? "none" : "0 4px 12px -2px rgba(109, 40, 217, 0.08)",
    opacity: isLoading ? 0.8 : 1,
    outline: "none",
    ...style,
  };

  return (
    <button
      className={`premium-btn ${className}`}
      style={buttonStyle}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span
          className="brutal-spinner"
          style={{
            width: "14px",
            height: "14px",
            marginRight: "8px",
            borderTopColor: variant === "secondary" ? "var(--accent-neon)" : "#fff",
          }}
        ></span>
      ) : null}
      {children}
    </button>
  );
};

export default BrutalistButton;

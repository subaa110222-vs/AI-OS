import React from "react";

interface BrutalistCardProps extends React.HTMLAttributes<HTMLDivElement> {
  accentColor?: "violet" | "cyan" | "green" | "yellow" | "default";
}

export const BrutalistCard: React.FC<BrutalistCardProps> = ({
  children,
  accentColor = "default",
  className = "",
  style,
  ...props
}) => {
  const getAccentBorder = () => {
    switch (accentColor) {
      case "violet":
        return "1px solid rgba(139, 92, 246, 0.25)";
      case "cyan":
        return "1px solid rgba(37, 99, 235, 0.25)";
      case "green":
        return "1px solid rgba(5, 150, 105, 0.25)";
      default:
        return "1px solid rgba(109, 40, 217, 0.08)";
    }
  };

  const getAccentBackground = () => {
    switch (accentColor) {
      case "violet":
        return "linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(139, 92, 246, 0.04))";
      case "cyan":
        return "linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(37, 99, 235, 0.04))";
      case "green":
        return "linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(5, 150, 105, 0.04))";
      default:
        return "linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(255, 255, 255, 0.85))";
    }
  };

  const cardStyle: React.CSSProperties = {
    background: getAccentBackground(),
    border: getAccentBorder(),
    borderRadius: "16px",
    padding: "1.5rem",
    boxShadow: "0 10px 30px -10px rgba(109, 40, 217, 0.04), 0 1px 3px rgba(109, 40, 217, 0.02)",
    transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
    ...style,
  };

  return (
    <div
      className={`premium-card ${className}`}
      style={cardStyle}
      {...props}
    >
      {children}
    </div>
  );
};

export default BrutalistCard;

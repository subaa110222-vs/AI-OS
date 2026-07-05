import React from "react";

interface BrutalistInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const BrutalistInput: React.FC<BrutalistInputProps> = ({
  label,
  error,
  className = "",
  style,
  id,
  ...props
}) => {
  const inputId = id || (label ? `input-${label.toLowerCase().replace(/\s+/g, "-")}` : undefined);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
      {label && (
        <label
          htmlFor={inputId}
          style={{
            fontSize: "0.8rem",
            fontWeight: 700,
            color: "var(--fg-secondary)",
            letterSpacing: "-0.01em",
          }}
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`brutal-input ${className}`}
        style={style}
        {...props}
      />
      {error && (
        <span
          style={{
            fontSize: "0.75rem",
            fontWeight: 700,
            color: "var(--accent-error)",
            textTransform: "uppercase",
            marginTop: "2px",
          }}
        >
          {error}
        </span>
      )}
    </div>
  );
};

export default BrutalistInput;

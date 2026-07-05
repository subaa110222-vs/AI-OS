import React from "react";
import BrutalistCard from "./brutalist-card";

interface MessageBubbleProps {
  role: "user" | "model";
  content: string;
  createdAt?: string;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ role, content, createdAt }) => {
  const isUser = role === "user";

  const formatTime = (isoString?: string) => {
    if (!isoString) return "";
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  // Helper to parse content into inline items (bold, inline code)
  const parseInlineMarkdown = (text: string): React.ReactNode[] => {
    const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, index) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={index}
            style={{
              backgroundColor: "var(--bg-primary)",
              color: "var(--accent-neon)",
              padding: "2px 6px",
              borderRadius: "4px",
              border: "1px solid var(--border-subtle)",
              fontFamily: "monospace",
              fontSize: "0.9em",
            }}
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  // Helper to parse and render paragraphs & block code
  const renderMessageContent = (text: string) => {
    const blocks = text.split(/(```[\s\S]*?```)/g);

    return blocks.map((block, index) => {
      if (block.startsWith("```") && block.endsWith("```")) {
        // Extract language and code content
        const match = block.match(/```(\w*)\n([\s\S]*?)```/);
        const language = match ? match[1] : "code";
        const codeContent = match ? match[2].trim() : block.slice(3, -3).trim();

        return (
          <div
            key={index}
            style={{
              margin: "12px 0",
              border: "2px solid #000000",
              borderRadius: "8px",
              overflow: "hidden",
              boxShadow: "2px 2px 0px 0px #000000",
            }}
          >
            {/* Code block header */}
            <div
              style={{
                backgroundColor: "#000",
                padding: "6px 12px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "2px solid #000000",
              }}
            >
              <span
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  color: "var(--accent-neon)",
                }}
              >
                {language || "code"}
              </span>
              <button
                onClick={() => navigator.clipboard.writeText(codeContent)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--fg-secondary)",
                  cursor: "pointer",
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--fg-primary)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--fg-secondary)")}
              >
                Copy
              </button>
            </div>
            {/* Code block body */}
            <pre
              style={{
                backgroundColor: "rgba(0, 0, 0, 0.4)",
                padding: "12px",
                margin: 0,
                overflowX: "auto",
                fontFamily: "var(--font-geist-mono), monospace",
                fontSize: "0.9rem",
                color: "#e4e4e7",
                lineHeight: "1.5",
              }}
            >
              <code>{codeContent}</code>
            </pre>
          </div>
        );
      }

      // Render standard paragraph with inline parsing
      return (
        <p
          key={index}
          style={{
            whiteSpace: "pre-wrap",
            lineHeight: "1.6",
            marginBottom: index === blocks.length - 1 ? 0 : "10px",
          }}
        >
          {parseInlineMarkdown(block)}
        </p>
      );
    });
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isUser ? "flex-end" : "flex-start",
        marginBottom: "16px",
        width: "100%",
      }}
    >
      <div style={{ maxWidth: "80%", width: "auto" }}>
        <BrutalistCard
          accentColor={isUser ? "violet" : "default"}
          style={{
            backgroundColor: isUser ? "var(--bg-secondary)" : "var(--bg-card)",
            padding: "16px",
            border: "2px solid #000000",
            borderRadius: "12px",
          }}
        >
          {/* Header metadata */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "8px",
            }}
          >
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: 800,
                textTransform: "uppercase",
                color: isUser ? "var(--accent-neon)" : "var(--accent-cyan)",
              }}
            >
              {isUser ? "User" : "AI OS"}
            </span>
            {createdAt && (
              <span style={{ fontSize: "0.7rem", color: "var(--fg-secondary)" }}>
                {formatTime(createdAt)}
              </span>
            )}
          </div>
          {/* Body content */}
          <div style={{ color: "var(--fg-primary)" }}>{renderMessageContent(content)}</div>
        </BrutalistCard>
      </div>
    </div>
  );
};
export default MessageBubble;

"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import styles from "../../styles/chat.module.css";
import BrutalistCard from "../../components/brutalist-card";
import BrutalistButton from "../../components/brutalist-button";
import BrutalistInput from "../../components/brutalist-input";

interface Chat {
  id: string;
  title: string;
  updatedAt: string;
}

interface Message {
  id: string;
  role: "user" | "model";
  content: string;
}

function ChatContent() {
  const searchParams = useSearchParams();
  const initialChatId = searchParams.get("chatId");

  const [chats, setChats] = useState<Chat[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChatId, setActiveChatId] = useState<string | null>(initialChatId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputVal, setInputVal] = useState("");

  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarLoading, setIsSidebarLoading] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // 1. Load threads list on mount
  const fetchChats = async () => {
    try {
      const res = await fetch("/api/chat/list");
      if (res.ok) {
        const data = await res.json();
        setChats(data.chats || []);
      }
    } catch (e) {
      console.error("Failed to load threads list", e);
    } finally {
      setIsSidebarLoading(false);
    }
  };

  useEffect(() => {
    fetchChats();
  }, []);

  // 2. Sync activeChatId if URL search query changes
  useEffect(() => {
    if (initialChatId) {
      setActiveChatId(initialChatId);
    }
  }, [initialChatId]);

  // 3. Load active thread history
  useEffect(() => {
    if (activeChatId) {
      setMessages([]);
      setIsTyping(true);
      fetch(`/api/chat/history?chatId=${activeChatId}`)
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error();
        })
        .then((data) => {
          setMessages(data.messages || []);
        })
        .catch(() => {
          setActiveChatId(null);
        })
        .finally(() => {
          setIsTyping(false);
        });
    } else {
      setMessages([]);
    }
  }, [activeChatId]);

  // 4. Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // 5. Send message and handle streaming updates
  const handleSend = async (messageText: string) => {
    if (!messageText.trim() || isTyping) return;

    const currentMsg = messageText.trim();
    setInputVal("");

    // A. Optimistically add user message
    const tempUserMsgId = `temp-user-${Date.now()}`;
    const userMsg: Message = { id: tempUserMsgId, role: "user", content: currentMsg };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: activeChatId, message: currentMsg }),
      });

      if (!res.ok) throw new Error("Connection failed");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let streamText = "";
      const tempModelMsgId = `temp-model-${Date.now()}`;

      // Insert blank AI model bubble
      setMessages((prev) => [...prev, { id: tempModelMsgId, role: "model", content: "" }]);
      setIsTyping(false);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunkStr = decoder.decode(value);
          const lines = chunkStr.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.substring(6).trim();
              if (dataStr === "[DONE]") continue;

              try {
                const parsed = JSON.parse(dataStr);
                
                // Keep track of resolved chatId to persist in state
                if (parsed.chatId && !activeChatId) {
                  setActiveChatId(parsed.chatId);
                  // Push state history dynamically
                  window.history.replaceState(null, "", `/chat?chatId=${parsed.chatId}`);
                  fetchChats();
                }

                if (parsed.chunk) {
                  streamText += parsed.chunk;
                  setMessages((prev) => {
                    const newMsgs = [...prev];
                    const lastIdx = newMsgs.length - 1;
                    if (newMsgs[lastIdx]?.role === "model") {
                      newMsgs[lastIdx] = { ...newMsgs[lastIdx], content: streamText };
                    }
                    return newMsgs;
                  });
                }
              } catch {
                // Ignore parse errors on split stream chunks
              }
            }
          }
        }
      }
      // Re-fetch threads list to refresh dynamic titles
      fetchChats();
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, role: "model", content: "Apologies, the streaming terminal pipeline disconnected. Please try again." },
      ]);
      setIsTyping(false);
    }
  };

  // 6. Regenerate response logic
  const handleRegenerate = async () => {
    if (messages.length < 2 || isTyping) return;

    // Find last user prompt
    const historyCopy = [...messages];
    const lastUserIdx = historyCopy.reverse().findIndex((m) => m.role === "user");
    if (lastUserIdx === -1) return;

    const actualIdx = messages.length - 1 - lastUserIdx;
    const userPromptText = messages[actualIdx].content;

    // Slice message history to truncate previous answer
    const truncated = messages.slice(0, actualIdx + 1);
    setMessages(truncated);

    // Resend user prompt
    setIsTyping(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: activeChatId, message: userPromptText }),
      });

      if (!res.ok) throw new Error("Connection failed");

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let streamText = "";
      const tempModelMsgId = `temp-model-regen-${Date.now()}`;

      setMessages((prev) => [...prev, { id: tempModelMsgId, role: "model", content: "" }]);
      setIsTyping(false);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunkStr = decoder.decode(value);
          const lines = chunkStr.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.substring(6).trim();
              if (dataStr === "[DONE]") continue;

              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.chunk) {
                  streamText += parsed.chunk;
                  setMessages((prev) => {
                    const newMsgs = [...prev];
                    const lastIdx = newMsgs.length - 1;
                    if (newMsgs[lastIdx]?.role === "model") {
                      newMsgs[lastIdx] = { ...newMsgs[lastIdx], content: streamText };
                    }
                    return newMsgs;
                  });
                }
              } catch {}
            }
          }
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, role: "model", content: "Apologies, the streaming terminal pipeline disconnected. Please try again." },
      ]);
      setIsTyping(false);
    }
  };

  // 7. Delete chat thread
  const handleDeleteChat = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!confirm("Are you sure you want to delete this conversation thread?")) return;

    try {
      const res = await fetch(`/api/chat?chatId=${id}`, { method: "DELETE" });
      if (res.ok) {
        if (activeChatId === id) {
          setActiveChatId(null);
          window.history.replaceState(null, "", "/chat");
        }
        fetchChats();
      }
    } catch {
      alert("Delete failed.");
    }
  };

  // 8. Custom Regex Markdown and Code block formatter
  const renderFormattedMarkdown = (content: string) => {
    if (!content) return null;
    const parts = content.split(/(```[\s\S]*?```)/g);

    return parts.map((part, idx) => {
      if (part.startsWith("```")) {
        const matches = part.match(/```(\w*)\n([\s\S]*?)```/);
        const lang = matches ? matches[1] : "code";
        const code = matches ? matches[2] : part.substring(3, part.length - 3);

        return (
          <div key={idx} className={styles.codeBlockContainer}>
            <div className={styles.codeBlockHeader}>
              <span>{lang.toUpperCase()}</span>
              <button
                className={styles.copyBtn}
                onClick={(e) => {
                  navigator.clipboard.writeText(code);
                  const btn = e.currentTarget;
                  btn.innerText = "Copied!";
                  setTimeout(() => {
                    btn.innerText = "Copy";
                  }, 2000);
                }}
              >
                Copy
              </button>
            </div>
            <pre className={styles.preBlock}>
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // Format headers, list tags, bold tags, inline code highlights
      let cleanText = part
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.*?)\*/g, "<em>$1</em>")
        .replace(/`([^`]+)`/g, "<code style='background-color: var(--bg-primary); padding: 2px 6px; border-radius: 4px; font-family: monospace; font-weight: 700;'>$1</code>")
        .replace(/^### (.*?)$/gm, "<h3 style='margin: 12px 0 6px 0; font-size: 1.1rem; text-transform: uppercase;'>$1</h3>")
        .replace(/^## (.*?)$/gm, "<h2 style='margin: 16px 0 8px 0; font-size: 1.25rem; text-transform: uppercase;'>$1</h2>")
        .replace(/^# (.*?)$/gm, "<h1 style='margin: 20px 0 10px 0; font-size: 1.4rem; text-transform: uppercase;'>$1</h1>")
        .replace(/^\- (.*?)$/gm, "<li style='margin-left: 12px; list-style-type: square;'>$1</li>");

      return (
        <div
          key={idx}
          dangerouslySetInnerHTML={{ __html: cleanText.replace(/\n/g, "<br/>") }}
          style={{ lineHeight: "1.6", fontWeight: "600" }}
        />
      );
    });
  };

  // Filter threads based on Search Input (Client side)
  const filteredChats = chats.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startNewChat = () => {
    setActiveChatId(null);
    window.history.replaceState(null, "", "/chat");
    setMessages([]);
  };

  const starterSuggestions = [
    "Suggest a study timeline for healthtech AI.",
    "Write a sophomore year computer science roadmap.",
    "Draft a startup pitch outline.",
    "Help me design a React brutalist component library."
  ];

  return (
    <div className={styles.container}>
      {/* 1. Sidebar list of threads */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <Link href="/dashboard" style={{ textDecoration: "none", color: "inherit", display: "flex", gap: "8px", alignItems: "center" }}>
            <span style={{ fontWeight: 900, textTransform: "uppercase", fontSize: "0.8rem", color: "var(--accent-cyan)" }}>
              ◄ Dashboard
            </span>
          </Link>
          <BrutalistButton variant="primary" className={styles.newChatBtn} fullWidth onClick={startNewChat}>
            + New Thread
          </BrutalistButton>
          <input
            type="text"
            placeholder="Search threads..."
            className={styles.searchBox}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className={styles.threadsList}>
          {isSidebarLoading ? (
            <div className="brutal-spinner" style={{ width: "20px", height: "20px", alignSelf: "center", marginTop: "20px" }}></div>
          ) : filteredChats.length > 0 ? (
            filteredChats.map((c) => {
              const isActive = activeChatId === c.id;
              return (
                <div
                  key={c.id}
                  onClick={() => {
                    setActiveChatId(c.id);
                    window.history.replaceState(null, "", `/chat?chatId=${c.id}`);
                  }}
                  className={`${styles.threadTab} ${isActive ? styles.threadTabActive : ""}`}
                >
                  <span className={styles.threadTitle}>{c.title}</span>
                  <button className={styles.threadDelete} onClick={(e) => handleDeleteChat(c.id, e)}>
                    ×
                  </button>
                </div>
              );
            })
          ) : (
            <div style={{ fontSize: "0.75rem", color: "var(--fg-secondary)", textAlign: "center", marginTop: "20px", fontWeight: 700 }}>
              No threads found.
            </div>
          )}
        </div>
      </aside>

      {/* 2. Main Window */}
      <main className={styles.chatWindow}>
        <header className={styles.chatHeader}>
          <span className={styles.chatTitle}>
            {activeChatId
              ? chats.find((c) => c.id === activeChatId)?.title || "Active Console"
              : "Calibrating Console"}
          </span>
          <span style={{ fontSize: "0.85rem", fontWeight: 900, textTransform: "uppercase", color: "var(--accent-neon)" }}>
            Gemini 2.5 Flash
          </span>
        </header>

        {/* Messages list */}
        <div className={styles.chatMessages}>
          {messages.length > 0 ? (
            messages.map((msg, index) => (
              <div
                key={msg.id}
                className={`${styles.messageRow} ${
                  msg.role === "model" ? styles.msgSystem : styles.msgUser
                }`}
              >
                {msg.role === "model" && <div className={styles.avatar}>AI</div>}
                <BrutalistCard
                  accentColor={msg.role === "user" ? "cyan" : "default"}
                  className={`${styles.bubble} ${
                    msg.role === "model" ? styles.bubbleSystem : styles.bubbleUser
                  }`}
                  style={{ borderRadius: "12px" }}
                >
                  <div style={{ fontWeight: 800, fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "4px", color: msg.role === "user" ? "#000" : "var(--accent-cyan)" }}>
                    {msg.role === "user" ? "USER" : "AI OS"}
                  </div>
                  <div>{renderFormattedMarkdown(msg.content)}</div>

                  {/* Bubble action tags (Regenerate, Copy) */}
                  {msg.role === "model" && index === messages.length - 1 && (
                    <div className={styles.bubbleMeta}>
                      <button className={styles.metaBtn} onClick={handleRegenerate}>
                        Regenerate
                      </button>
                      <button
                        className={styles.metaBtn}
                        onClick={() => {
                          navigator.clipboard.writeText(msg.content);
                          alert("Response text copied to clipboard!");
                        }}
                      >
                        Copy
                      </button>
                    </div>
                  )}
                </BrutalistCard>
              </div>
            ))
          ) : (
            /* 3. Empty State suggested targets */
            <div className={styles.emptyState}>
              <div className={styles.emptyTitle}>AI OS Terminal Chat</div>
              <p className={styles.emptyText}>
                I am connected to your structured memories. Ask me questions, request custom roadmaps, or let's outline your next project.
              </p>
              <div className={styles.suggestionsGrid}>
                {starterSuggestions.map((sug, idx) => (
                  <div key={idx} className={styles.suggestionCard} onClick={() => handleSend(sug)}>
                    {sug}
                  </div>
                ))}
              </div>
            </div>
          )}

          {isTyping && (
            <div className={`${styles.messageRow} ${styles.msgSystem}`}>
              <div className={styles.avatar}>AI</div>
              <BrutalistCard className={styles.bubble} style={{ borderRadius: "12px", width: "80px" }}>
                <div style={{ display: "flex", gap: "4px", padding: "4px 8px" }}>
                  <span className="brutal-spinner" style={{ width: "12px", height: "12px" }}></span>
                </div>
              </BrutalistCard>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <footer className={styles.inputPanel}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputVal);
            }}
            className={styles.inputWrapper}
          >
            <textarea
              className={styles.chatTextarea}
              placeholder="Query the AI OS memory system..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(inputVal);
                }
              }}
            />
            <BrutalistButton
              type="submit"
              variant="primary"
              className={styles.sendBtn}
              disabled={isTyping || !inputVal.trim()}
            >
              Send
            </BrutalistButton>
          </form>
        </footer>
      </main>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={
      <div style={{ display: "flex", height: "100vh", backgroundColor: "var(--bg-primary)", alignItems: "center", justifyContent: "center" }}>
        <span className="brutal-spinner" style={{ width: "32px", height: "32px" }}></span>
      </div>
    }>
      <ChatContent />
    </Suspense>
  );
}

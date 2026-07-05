"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import styles from "../../styles/dashboard.module.css";
import { LoadingState } from "../../components/loading-state";
import BrutalistCard from "../../components/brutalist-card";
import BrutalistButton from "../../components/brutalist-button";
import BrutalistInput from "../../components/brutalist-input";

interface Profile {
  personal: { name: string; country: string; timezone: string };
  education: { school: string; degree: string; currentYear: string };
  career: { dreamUniversity: string; dreamCompany: string; longTermGoal: string; desiredCareer: string };
  goalStage: string;
}

interface Chat {
  id: string;
  title: string;
  updatedAt: string;
}

export default function DashboardPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [showLoading, setShowLoading] = useState(true);
  const [userName, setUserName] = useState("User");

  // Dashboard Data
  const [profile, setProfile] = useState<Profile | null>(null);
  const [observation, setObservation] = useState("");
  const [focusSuggestions, setFocusSuggestions] = useState<string[]>([]);
  const [recentChats, setRecentChats] = useState<Chat[]>([]);
  const [profileCompletion, setProfileCompletion] = useState(0);

  // Time clock state
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");

  // Goal Editing States
  const [isEditing, setIsEditing] = useState(false);
  const [editCompany, setEditCompany] = useState("");
  const [editGoal, setEditGoal] = useState("");
  const [editStage, setEditStage] = useState("");
  const [editUni, setEditUni] = useState("");
  const [isSavingGoals, setIsSavingGoals] = useState(false);

  // Quick Chat States
  const [quickInput, setQuickInput] = useState("");
  const [quickLog, setQuickLog] = useState<{ role: "system" | "user"; content: string }[]>([
    { role: "system", content: "Hi! How can I assist you with your goals today?" }
  ]);
  const [isQuickTyping, setIsQuickTyping] = useState(false);

  // 1. Authenticate & load dashboard details
  useEffect(() => {
    async function checkAuthAndLoad() {
      try {
        const authRes = await fetch("/api/auth/me");
        if (authRes.ok) {
          const authData = await authRes.json();
          if (authData.authenticated) {
            if (!authData.onboardingCompleted) {
              window.location.href = "/onboarding";
              return;
            }
            setUserName(authData.user.name);
            setIsAuthenticated(true);

            // Fetch dashboard data
            const dashboardRes = await fetch("/api/dashboard");
            if (dashboardRes.ok) {
              const data = await dashboardRes.json();
              setProfile(data.profile);
              setObservation(data.observation);
              setFocusSuggestions(data.focusSuggestions);
              setRecentChats(data.recentChats);
              setProfileCompletion(data.profileCompletion);

              // Pre-fill goal edits
              setEditCompany(data.profile.career.dreamCompany || "");
              setEditGoal(data.profile.career.longTermGoal || "");
              setEditStage(data.profile.goalStage || "");
              setEditUni(data.profile.career.dreamUniversity || "");
            }
            return;
          }
        }
        window.location.href = "/";
      } catch {
        window.location.href = "/";
      }
    }
    checkAuthAndLoad();
  }, []);

  // 2. Real-time Clock
  useEffect(() => {
    function updateClock() {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })
      );
      setCurrentDate(
        now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" })
      );
    }
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // 3. Save Goal Edits
  const handleSaveGoals = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingGoals(true);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dreamCompany: editCompany,
          longTermGoal: editGoal,
          goalStage: editStage,
          dreamUniversity: editUni,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        setIsEditing(false);

        // Re-fetch dashboard observation to sync
        const dashboardRes = await fetch("/api/dashboard");
        if (dashboardRes.ok) {
          const freshData = await dashboardRes.json();
          setObservation(freshData.observation);
          setFocusSuggestions(freshData.focusSuggestions);
        }
      } else {
        alert("Failed to update goals.");
      }
    } catch {
      alert("Error saving goals.");
    } finally {
      setIsSavingGoals(false);
    }
  };

  // 4. Quick Chat submission
  const handleQuickSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;

    const userMsg = quickInput.trim();
    setQuickInput("");
    setQuickLog((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsQuickTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId: null, message: userMsg }),
      });

      if (!res.ok) {
        throw new Error("Chat call failed");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let streamText = "";

      // Add a placeholder message for the system stream
      setQuickLog((prev) => [...prev, { role: "system", content: "" }]);

      if (reader) {
        setIsQuickTyping(false);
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
                  setQuickLog((prev) => {
                    const newLog = [...prev];
                    newLog[newLog.length - 1] = { role: "system", content: streamText };
                    return newLog;
                  });
                }
              } catch {
                // Ignore parse errors on partial stream splits
              }
            }
          }
        }
      }
    } catch {
      setQuickLog((prev) => [
        ...prev,
        { role: "system", content: "Something went wrong. Let's try again." }
      ]);
      setIsQuickTyping(false);
    }
  };

  // Determine Greeting Message
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good Morning";
    if (hours < 18) return "Good Afternoon";
    return "Good Evening";
  };

  // Render startup experience first
  if (showLoading) {
    return (
      <LoadingState
        userName={userName}
        onComplete={() => setShowLoading(false)}
      />
    );
  }

  return (
    <div className={styles.container}>
      {/* Header Panel */}
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.logo}>AI OS</Link>
        <nav className={styles.navLinks}>
          <Link href="/dashboard" className={`${styles.navLink} ${styles.navLinkActive}`}>
            Dashboard
          </Link>
          <Link href="/chat" className={styles.navLink}>
            Terminal Chat
          </Link>
          <BrutalistButton
            variant="secondary"
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST" });
              window.location.href = "/";
            }}
          >
            Logout
          </BrutalistButton>
        </nav>
      </header>

      {/* Main Grid View */}
      <main className={styles.mainContent}>
        <div className={styles.bentoGrid}>
          {/* 1. Greeting Box */}
          <BrutalistCard className={styles.cardGreeting}>
            <div>
              <div
                style={{
                  fontSize: "3rem",
                  fontWeight: 900,
                  textTransform: "uppercase",
                  color: "var(--accent-neon)",
                  textShadow: "2px 2px 0px #000",
                  lineHeight: "1.1",
                }}
              >
                {getGreeting()}
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: 800, marginTop: "8px" }}>
                {profile?.personal.name || userName}
              </div>
            </div>
            <p style={{ fontSize: "0.9rem", color: "var(--fg-secondary)", fontWeight: 700, marginTop: "24px" }}>
              Welcome back to your cognitive workspace. I have indexed your goals and loaded your memory cache.
            </p>
          </BrutalistCard>

          {/* 2. System Clock */}
          <BrutalistCard className={styles.cardTime}>
            <span style={{ fontSize: "0.85rem", fontWeight: 800, textTransform: "uppercase", color: "var(--accent-cyan)", marginBottom: "12px" }}>
              System Clock
            </span>
            <div className={styles.timeDisplay}>{currentTime || "00:00:00"}</div>
            <div className={styles.dateDisplay}>{currentDate || "JUL 4"}</div>
          </BrutalistCard>

          {/* 3. Goals Calibration Box */}
          <BrutalistCard className={styles.cardGoal}>
            <div className={styles.bentoTitle}>
              🎯 Goals Calibration
            </div>

            {!isEditing ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div className={styles.goalRow}>
                  <span className={styles.goalLabel}>Roadmap Stage:</span>{" "}
                  <span className={`${styles.goalVal} brutalist-badge`} style={{ backgroundColor: "var(--accent-cyan)", color: "#000" }}>
                    {profile?.goalStage} Stage
                  </span>
                </div>
                <div className={styles.goalRow}>
                  <span className={styles.goalLabel}>Dream Company:</span>{" "}
                  <span className={styles.goalVal}>{profile?.career.dreamCompany}</span>
                </div>
                <div className={styles.goalRow}>
                  <span className={styles.goalLabel}>Target Major/Role:</span>{" "}
                  <span className={styles.goalVal}>{profile?.career.desiredCareer}</span>
                </div>
                {profile?.career.dreamUniversity && (
                  <div className={styles.goalRow}>
                    <span className={styles.goalLabel}>Dream University:</span>{" "}
                    <span className={styles.goalVal}>{profile?.career.dreamUniversity}</span>
                  </div>
                )}
                <div className={styles.goalRow}>
                  <span className={styles.goalLabel}>Long-term Goal:</span>{" "}
                  <span className={styles.goalVal} style={{ fontStyle: "italic" }}>
                    "{profile?.career.longTermGoal}"
                  </span>
                </div>
                <BrutalistButton variant="primary" style={{ marginTop: "12px" }} onClick={() => setIsEditing(true)}>
                  Edit Goals
                </BrutalistButton>
              </div>
            ) : (
              <form onSubmit={handleSaveGoals} className={styles.editForm}>
                <BrutalistInput
                  label="Dream Company"
                  value={editCompany}
                  onChange={(e) => setEditCompany(e.target.value)}
                />
                <BrutalistInput
                  label="Dream University (Optional)"
                  value={editUni}
                  onChange={(e) => setEditUni(e.target.value)}
                />
                <BrutalistInput
                  label="Long-Term Goal Statement"
                  value={editGoal}
                  onChange={(e) => setEditGoal(e.target.value)}
                />
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 800, textTransform: "uppercase", color: "var(--fg-secondary)" }}>
                    Roadmap Goal Stage
                  </label>
                  <select
                    className="brutal-input"
                    value={editStage}
                    onChange={(e) => setEditStage(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      backgroundColor: "var(--bg-primary)",
                      color: "var(--fg-primary)",
                      border: "3px solid #000",
                      borderRadius: "8px",
                      fontWeight: 700,
                    }}
                  >
                    <option value="Dream">Dream Stage</option>
                    <option value="Planning">Planning Stage</option>
                    <option value="Learning">Learning Stage</option>
                    <option value="Building">Building Stage</option>
                    <option value="Applying">Applying Stage</option>
                    <option value="Interviewing">Interviewing Stage</option>
                    <option value="Achieved">Achieved Stage</option>
                  </select>
                </div>

                <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                  <BrutalistButton type="submit" variant="primary" isLoading={isSavingGoals}>
                    Save Edits
                  </BrutalistButton>
                  <BrutalistButton type="button" variant="secondary" onClick={() => setIsEditing(false)}>
                    Cancel
                  </BrutalistButton>
                </div>
              </form>
            )}
          </BrutalistCard>

          {/* 4. AI Observation (The most important card!) */}
          <BrutalistCard className={styles.cardInsight}>
            <div className={styles.bentoTitle} style={{ color: "var(--accent-neon)" }}>
              ⭐ AI OS Cognitive Insight
            </div>
            <p className={styles.insightText}>
              {observation || "Analyzing profile facts and calibrating custom recommendations..."}
            </p>
          </BrutalistCard>

          {/* 5. Today's Focus List */}
          <BrutalistCard className={styles.cardFocus}>
            <div className={styles.bentoTitle}>
              ⚡ Action Focus suggestions
            </div>
            <div className={styles.focusList}>
              {focusSuggestions.map((item, idx) => (
                <div key={idx} className={styles.focusItem}>
                  <div className={styles.focusDot}></div>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </BrutalistCard>

          {/* 6. Profile Completion Progress */}
          <BrutalistCard className={styles.cardProgress}>
            <div className={styles.bentoTitle}>
              📈 System Context Status
            </div>
            <div style={{ textAlign: "center", margin: "16px 0" }}>
              <div
                style={{
                  fontSize: "3.5rem",
                  fontWeight: 900,
                  fontFamily: "monospace",
                  color: "var(--accent-cyan)",
                  textShadow: "2px 2px 0px #000",
                }}
              >
                {profileCompletion}%
              </div>
              <div style={{ fontSize: "0.85rem", fontWeight: 800, textTransform: "uppercase", color: "var(--fg-secondary)", marginTop: "4px" }}>
                Profile Context Calibrated
              </div>
            </div>
            <div style={{ height: "12px", border: "2px solid #000", backgroundColor: "var(--bg-primary)", borderRadius: "4px", overflow: "hidden" }}>
              <div style={{ height: "100%", backgroundColor: "var(--accent-cyan)", width: `${profileCompletion}%` }}></div>
            </div>
            {profileCompletion < 100 && (
              <p style={{ fontSize: "0.80rem", color: "var(--fg-secondary)", fontWeight: 700, marginTop: "12px", textAlign: "center" }}>
                Update your goals or chat more to help AI OS gather deeper reflections.
              </p>
            )}
          </BrutalistCard>

          {/* 7. Recent Conversations list */}
          <BrutalistCard className={styles.cardRecentChats}>
            <div className={styles.bentoTitle}>
              💬 Recent Goals Threads
            </div>
            <div className={styles.chatsList}>
              {recentChats.length > 0 ? (
                recentChats.map((chat) => (
                  <Link href={`/chat?chatId=${chat.id}`} key={chat.id} className={styles.chatItem}>
                    <span className={styles.threadTitle}>{chat.title}</span>
                    <span className={styles.chatDate}>
                      {new Date(chat.updatedAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                    </span>
                  </Link>
                ))
              ) : (
                <div style={{ fontSize: "0.85rem", color: "var(--fg-secondary)", fontWeight: 700, padding: "16px", textAlign: "center" }}>
                  No active threads found. Open the terminal chat to start recording.
                </div>
              )}
            </div>
          </BrutalistCard>

          {/* 8. Quick Embedded Chat */}
          <BrutalistCard className={styles.cardQuickChat}>
            <div className={styles.bentoTitle}>
              💻 Embedded Terminal Console
            </div>

            <div className={styles.quickChatArea}>
              {quickLog.map((msg, idx) => (
                <div
                  key={idx}
                  className={`${styles.quickMessage} ${
                    msg.role === "system" ? styles.quickMessageSystem : styles.quickMessageUser
                  }`}
                >
                  <div style={{ fontWeight: 800, fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "4px", color: msg.role === "user" ? "#000" : "var(--accent-cyan)" }}>
                    {msg.role === "user" ? "USER" : "AI OS"}
                  </div>
                  <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
                </div>
              ))}
              {isQuickTyping && (
                <div className={`${styles.quickMessage} ${styles.quickMessageSystem}`}>
                  <span className="brutal-spinner" style={{ width: "12px", height: "12px" }}></span>
                </div>
              )}
            </div>

            <form onSubmit={handleQuickSubmit} className={styles.quickInputRow}>
              <BrutalistInput
                placeholder="Ask me a question or update a roadmap goal..."
                value={quickInput}
                onChange={(e) => setQuickInput(e.target.value)}
                style={{ flex: 1 }}
              />
              <BrutalistButton type="submit" variant="primary" disabled={isQuickTyping || !quickInput.trim()}>
                Send
              </BrutalistButton>
            </form>
          </BrutalistCard>
        </div>
      </main>
    </div>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import styles from "../styles/landing.module.css";
import BrutalistCard from "../components/brutalist-card";
import BrutalistButton from "../components/brutalist-button";
import BrutalistInput from "../components/brutalist-input";
import LoadingState from "../components/loading-state";

export default function Home() {
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isAuthBooting, setIsAuthBooting] = useState(false);
  const [bootUserName, setBootUserName] = useState("Developer");
  const [bootRedirectPath, setBootRedirectPath] = useState("/onboarding");

  // Auth Form State
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Session check on mount
  useEffect(() => {
    async function verifySession() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            setBootUserName(data.user.name);
            setBootRedirectPath(data.onboardingCompleted ? "/dashboard" : "/onboarding");
            setIsAuthBooting(true);
          }
        }
      } catch (err) {
        console.error("Session verification failed", err);
      } finally {
        setIsLoadingSession(false);
      }
    }
    verifySession();
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    // Basic Validations
    if (!email || !password || (isSignUp && !name)) {
      setError("Please fill out all fields.");
      setIsSubmitting(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      setIsSubmitting(false);
      return;
    }

    try {
      const endpoint = isSignUp ? "/api/auth/signup" : "/api/auth/login";
      const payload = isSignUp ? { email, password, name } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "An error occurred. Please try again.");
        setIsSubmitting(false);
        return;
      }

      // Success - Trigger Boot Experience
      setBootUserName(isSignUp ? name : data.user.name);
      setBootRedirectPath(isSignUp || !data.onboardingCompleted ? "/onboarding" : "/dashboard");
      setIsAuthBooting(true);
    } catch (err: any) {
      setError("Failed to connect to the server. Please check your connection.");
      setIsSubmitting(false);
    }
  };

  // Complete boot loading screen and redirect
  const handleBootComplete = () => {
    window.location.href = bootRedirectPath;
  };

  // Render initial loading blank screen during initial session verification
  if (isLoadingSession) {
    return (
      <div
        style={{
          display: "flex",
          height: "100vh",
          backgroundColor: "var(--bg-primary)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span className="brutal-spinner" style={{ width: "32px", height: "32px", borderWidth: "3px" }}></span>
      </div>
    );
  }

  // Render operating system startup screen
  if (isAuthBooting) {
    return <LoadingState userName={bootUserName} onComplete={handleBootComplete} />;
  }

  return (
    <div className={styles.container}>
      {/* Left Column: Vision Branding */}
      <section className={styles.heroSection}>
        <div>
          <span className={styles.logo}>AI OS</span>
        </div>

        <div className={styles.heroContent}>
          <h1 className={styles.title}>
            An intelligent <br />
            <span className={styles.accentText}>Operating System</span> <br />
            for builders.
          </h1>
          <p className={styles.description}>
            AI OS acts as a companion that understands your long-term goals,
            compounds learnings over time, and provides personalized directions.
          </p>

          <div className={styles.principlesList}>
            <div className={styles.principleItem}>
              <div className={styles.principleDot}></div>
              <span>Structured long-term memory</span>
            </div>
            <div className={styles.principleItem}>
              <div className={styles.principleDot}></div>
              <span>Explainable AI rationale</span>
            </div>
            <div className={styles.principleItem}>
              <div className={styles.principleDot}></div>
              <span>Low-noise distraction-free UX</span>
            </div>
          </div>
        </div>

        <div className={styles.heroFooter}>
          <span>Version 0.1 MVP</span>
          <span>© 2026 AI OS Corporation</span>
        </div>
      </section>

      {/* Right Column: Credentials Forms */}
      <section className={styles.formSection}>
        <div className={styles.authBox}>
          <h2 className={styles.authTitle}>
            {isSignUp ? "Initialize Account" : "Access System"}
          </h2>
          <p className={styles.authSubtitle}>
            {isSignUp ? "Create credentials to start" : "Enter credentials to boot"}
          </p>

          <BrutalistCard accentColor="default" style={{ padding: "2rem" }}>
            <form className={styles.form} onSubmit={handleFormSubmit}>
              {error && (
                <div className={`${styles.alert} ${styles.errorAlert}`}>
                  <span>⚠️</span> {error}
                </div>
              )}

              {isSignUp && (
                <BrutalistInput
                  label="Name"
                  type="text"
                  placeholder="VELMURUGAN C"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              )}

              <BrutalistInput
                label="Email"
                type="email"
                placeholder="developer@ai-os.dev"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                required
              />

              <BrutalistInput
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                required
              />

              <BrutalistButton
                variant={isSignUp ? "cyan" : "primary"}
                type="submit"
                isLoading={isSubmitting}
                fullWidth
                style={{ marginTop: "1rem" }}
              >
                {isSignUp ? "Create Account" : "Boot AI OS"}
              </BrutalistButton>
            </form>
          </BrutalistCard>

          <div className={styles.toggleContainer}>
            <span className={styles.toggleText}>
              {isSignUp ? "Already registered?" : "New to the system?"}
              <button
                className={styles.toggleBtn}
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError("");
                }}
                disabled={isSubmitting}
              >
                {isSignUp ? "Boot instead" : "Create identity"}
              </button>
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

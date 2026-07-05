import React, { useState, useEffect } from "react";

interface LoadingStateProps {
  onComplete?: () => void;
  userName?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ onComplete, userName = "Developer" }) => {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const loadingSteps = [
    "Initializing Memory...",
    "Loading Profile...",
    "Preparing Dashboard...",
    "Checking Goals...",
    "Building Context...",
    `Welcome back, ${userName}.`,
  ];

  useEffect(() => {
    // Increment steps
    const stepInterval = setInterval(() => {
      setStep((prev) => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        clearInterval(stepInterval);
        return prev;
      });
    }, 900);

    // Smooth progress bar update
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 100) {
          return prev + 1;
        }
        clearInterval(progressInterval);
        return 100;
      });
    }, 40);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
    };
  }, [loadingSteps.length]);

  useEffect(() => {
    if (progress === 100 && step === loadingSteps.length - 1) {
      const timeout = setTimeout(() => {
        if (onComplete) onComplete();
      }, 800);
      return () => clearTimeout(timeout);
    }
  }, [progress, step, loadingSteps.length, onComplete]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        backgroundColor: "var(--bg-primary)",
        color: "var(--fg-primary)",
        padding: "20px",
        textAlign: "center",
      }}
    >
      {/* Massive Bold Logo */}
      <div
        style={{
          fontSize: "4.5rem",
          fontWeight: 900,
          textTransform: "uppercase",
          letterSpacing: "-0.05em",
          color: "var(--accent-neon)",
          textShadow: "4px 4px 0px #000000",
          marginBottom: "30px",
          transform: "skew(-5deg)",
        }}
      >
        AI OS
      </div>

      {/* Loading Container */}
      <div
        style={{
          width: "100%",
          maxWidth: "400px",
          border: "3px solid #000000",
          backgroundColor: "var(--bg-secondary)",
          padding: "20px",
          boxShadow: "4px 4px 0px 0px #000000",
          borderRadius: "12px",
        }}
      >
        {/* Animated Step Messages */}
        <div
          style={{
            fontSize: "0.95rem",
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "var(--accent-cyan)",
            height: "24px",
            marginBottom: "16px",
          }}
        >
          {loadingSteps[step]}
        </div>

        {/* Brutalist Progress Bar */}
        <div
          style={{
            width: "100%",
            height: "20px",
            border: "2px solid #000000",
            backgroundColor: "var(--bg-primary)",
            borderRadius: "4px",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              backgroundColor: "var(--accent-neon)",
              transition: "width 0.1s linear",
            }}
          ></div>
        </div>

        {/* Progress Percentage */}
        <div
          style={{
            marginTop: "12px",
            fontSize: "0.8rem",
            fontWeight: 700,
            color: "var(--fg-secondary)",
            textTransform: "uppercase",
          }}
        >
          System Init: {progress}%
        </div>
      </div>
    </div>
  );
};
export default LoadingState;

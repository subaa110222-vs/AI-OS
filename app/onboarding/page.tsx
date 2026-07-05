"use client";

import React, { useState, useEffect, useRef } from "react";
import styles from "../../styles/onboarding.module.css";
import BrutalistCard from "../../components/brutalist-card";
import BrutalistButton from "../../components/brutalist-button";
import BrutalistInput from "../../components/brutalist-input";
import {
  validateSchool,
  validateDegree,
  validateCurrentYear,
  validateStudyHours,
  validateGoals,
  validateInterests,
} from "../../lib/validation";

interface ChatMessage {
  id: string;
  role: "system" | "user";
  content: string;
  isReflectionCard?: boolean;
}

const WarningIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "4px", display: "inline-block", verticalAlign: "middle" }}>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const SuccessIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: "6px", display: "inline-block", verticalAlign: "middle" }}>
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

export default function OnboardingPage() {
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  // Conversational step counter
  const [step, setStep] = useState(0);
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Form Fields State
  const [personalName, setPersonalName] = useState("");
  const [personalCountry, setPersonalCountry] = useState("");
  const [personalTimezone, setPersonalTimezone] = useState("UTC");
  
  const [eduSchool, setEduSchool] = useState("");
  const [eduDegree, setEduDegree] = useState("");
  const [eduYear, setEduYear] = useState("Freshman");

  const [careerUni, setCareerUni] = useState("");
  const [careerCompany, setCareerCompany] = useState("");
  const [careerGoal, setCareerGoal] = useState("");
  const [careerRole, setCareerRole] = useState("");
  const [careerStage, setCareerStage] = useState("Dream");

  const [skillsLanguages, setSkillsLanguages] = useState("");
  const [skillsTech, setSkillsTech] = useState("");
  const [skillsSoft, setSkillsSoft] = useState("");

  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [studyHours, setStudyHours] = useState("4");
  const [workingHours, setWorkingHours] = useState("Night Owl");
  const [learningStyle, setLearningStyle] = useState("Hands-on / Building");

  const [challengeWeakness, setChallengeWeakness] = useState("");
  const [challengeFear, setChallengeFear] = useState("");
  const [challengeObstacle, setChallengeObstacle] = useState("");

  const [reflectDream, setReflectDream] = useState("");
  const [reflectMotivate, setReflectMotivate] = useState("");
  const [reflectProud, setReflectProud] = useState("");
  const [reflectHoldsBack, setReflectHoldsBack] = useState("");
  const [reflectLife, setReflectLife] = useState("");

  // Touch & Validation States
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shakingField, setShakingField] = useState<string | null>(null);

  const timezoneOptions = [
    "UTC", "GMT", "EST (UTC-5)", "CST (UTC-6)", "PST (UTC-8)", 
    "IST (UTC+5:30)", "BST (UTC+1)", "CEST (UTC+2)", "JST (UTC+9)", "AEST (UTC+10)"
  ];

  const goalStageOptions = [
    "Dream", "Planning", "Learning", "Building", "Applying", "Interviewing", "Achieved"
  ];

  const interestOptions = [
    "AI", "Startups", "Healthcare", "Research", "Robotics", "Design", "Finance", "Web Development", "Cybersecurity"
  ];

  const workingHoursOptions = [
    "Early Bird (Morning Peak)", "9-to-5 Regular", "Afternoon Peak", "Night Owl (Late Work)"
  ];

  const learningStyleOptions = [
    "Visual / Diagrams", "Hands-on / Building", "Text-heavy / Reading documentation", "Audio / Lectures"
  ];

  // 1. Authenticate user on mount
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = await res.json();
          if (data.authenticated) {
            if (data.onboardingCompleted) {
              window.location.href = "/dashboard";
              return;
            }
            setUserId(data.user.id);
            setUserName(data.user.name);
            setPersonalName(data.user.name);
            setIsAuthenticated(true);
            
            // Trigger first AI OS greeting
            triggerSystemGreeting(data.user.name);
            return;
          }
        }
        window.location.href = "/";
      } catch {
        window.location.href = "/";
      }
    }
    checkSession();
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog, isTyping]);

  const triggerSystemGreeting = (name: string) => {
    setIsTyping(true);
    setTimeout(() => {
      setChatLog([
        {
          id: "greeting",
          role: "system",
          content: `Hi, ${name}. 👋
 
I'm AI OS.
 
Before I become your personal AI companion, I'd like to understand you a little better.
 
This will only take about 4–5 minutes.
 
Everything you share helps me give you more personalized guidance in the future.`,
        },
      ]);
      setIsTyping(false);
    }, 800);
  };

  // Step-based validation logic
  const getStepValidation = (stepNum: number) => {
    const errs: Record<string, string> = {};

    if (stepNum === 1) {
      if (!personalName || personalName.trim().length < 2) {
        errs.personalName = "Preferred name is required.";
      }
      if (!personalCountry || personalCountry.trim().length < 2) {
        errs.personalCountry = "Country name is required.";
      }
    }

    if (stepNum === 2) {
      const schoolCheck = validateSchool(eduSchool);
      if (!schoolCheck.isValid) {
        errs.eduSchool = schoolCheck.error || "Please enter your actual school or college name.";
      }
      const degreeCheck = validateDegree(eduDegree);
      if (!degreeCheck.isValid) {
        errs.eduDegree = degreeCheck.error || "Please enter your degree or major.";
      }
      const yearCheck = validateCurrentYear(eduYear);
      if (!yearCheck.isValid) {
        errs.eduYear = yearCheck.error || "Please select your current year.";
      }
    }

    if (stepNum === 3) {
      if (!careerCompany || careerCompany.trim().length < 2) {
        errs.careerCompany = "Please enter your dream company.";
      }
      if (!careerRole || careerRole.trim().length < 2) {
        errs.careerRole = "Please enter your desired career/role.";
      }
      const goalsCheck = validateGoals(careerGoal);
      if (!goalsCheck.isValid) {
        errs.careerGoal = "Please select at least one goal.";
      }
    }

    if (stepNum === 4) {
      if (!skillsLanguages || skillsLanguages.trim().length < 2) {
        errs.skillsLanguages = "Please enter at least one programming language.";
      }
      if (!skillsTech || skillsTech.trim().length < 2) {
        errs.skillsTech = "Please enter at least one technical skill/framework.";
      }
    }

    if (stepNum === 5) {
      const interestsCheck = validateInterests(selectedInterests);
      if (!interestsCheck.isValid) {
        errs.interests = interestsCheck.error || "Please select at least one interest.";
      }
    }

    if (stepNum === 6) {
      const hoursCheck = validateStudyHours(studyHours);
      if (!hoursCheck.isValid) {
        errs.studyHours = hoursCheck.error || "Please enter a valid number between 1 and 12.";
      }
    }

    if (stepNum === 7) {
      if (!challengeWeakness || challengeWeakness.trim().length < 3) {
        errs.challengeWeakness = "Please enter your biggest weakness.";
      }
      if (!challengeFear || challengeFear.trim().length < 3) {
        errs.challengeFear = "Please enter your biggest fear.";
      }
      if (!challengeObstacle || challengeObstacle.trim().length < 3) {
        errs.challengeObstacle = "Please enter your biggest obstacle.";
      }
    }

    return errs;
  };

  const isStepValid = Object.keys(getStepValidation(step)).length === 0;

  const triggerShake = (fieldName: string) => {
    setShakingField(fieldName);
    setTimeout(() => setShakingField(null), 350);
  };

  const advanceStep = (userResponseText: string) => {
    // Add user answer to chat log
    setChatLog((prev) => [
      ...prev,
      {
        id: `user-step-${step}`,
        role: "user",
        content: userResponseText,
      },
    ]);

    const nextStep = step + 1;
    setStep(nextStep);
    setTouched({});
    setErrors({});
    setIsTyping(true);

    // Simulate AI thinking and output the next step question
    setTimeout(() => {
      let nextContent = "";
      let isReflectionCard = false;

      switch (nextStep) {
        case 1:
          nextContent = `Let's start with your location so I can calibrate your timezone and local context. 
 
What should I call you, what country do you live in, and what is your timezone?`;
          break;
        case 2:
          nextContent = `Tell me about your academic base. This helps me tailor project suggestions, resources, and timelines.
 
Which School/College do you attend, what is your Major/Degree, and what year of study are you currently in?`;
          break;
        case 3:
          nextContent = `Where are you heading? Knowing your target destinations helps me keep you aligned.
 
What is your dream company? Desired career role? And what is your long-term goal? Select where you are in this journey.`;
          break;
        case 4:
          nextContent = `Let's document your technical base so I can customize code samples and library choices for you.
 
What programming languages, frameworks, or soft skills do you currently have?`;
          break;
        case 5:
          nextContent = `Which fields of builders fire you up? Select all that apply so I can prioritize updates in these domains.`;
          break;
        case 6:
          nextContent = `Let's calibrate your productivity style so I can advise you when you are most productive.
 
How many study hours do you commit daily? When do you work best, and what is your preferred learning style?`;
          break;
        case 7:
          nextContent = `Growth comes from facing barriers. Knowing what blocks you helps me nudge you when you get stuck.
 
What is your biggest weakness, your biggest fear, and the biggest obstacle you face?`;
          break;
        case 8:
          nextContent = `This is the most critical step. To genuinely understand you, I need to know the drive behind your statistics. 
 
Please fill out this personal reflection card. Take your time.`;
          isReflectionCard = true;
          break;
        default:
          break;
      }

      setChatLog((prev) => [
        ...prev,
        {
          id: `system-step-${nextStep}`,
          role: "system",
          content: nextContent,
          isReflectionCard,
        },
      ]);
      setIsTyping(false);
    }, 900);
  };

  const handleNext = () => {
    // Run validation checks for current step
    const stepErrors = getStepValidation(step);
    
    // Set all step fields as touched
    const fieldsToTouch: Record<string, boolean> = {};
    if (step === 1) {
      fieldsToTouch.personalName = true;
      fieldsToTouch.personalCountry = true;
    } else if (step === 2) {
      fieldsToTouch.eduSchool = true;
      fieldsToTouch.eduDegree = true;
      fieldsToTouch.eduYear = true;
    } else if (step === 3) {
      fieldsToTouch.careerCompany = true;
      fieldsToTouch.careerRole = true;
      fieldsToTouch.careerGoal = true;
    } else if (step === 4) {
      fieldsToTouch.skillsLanguages = true;
      fieldsToTouch.skillsTech = true;
    } else if (step === 5) {
      fieldsToTouch.interests = true;
    } else if (step === 6) {
      fieldsToTouch.studyHours = true;
    } else if (step === 7) {
      fieldsToTouch.challengeWeakness = true;
      fieldsToTouch.challengeFear = true;
      fieldsToTouch.challengeObstacle = true;
    }
    
    setTouched((prev) => ({ ...prev, ...fieldsToTouch }));

    const errorKeys = Object.keys(stepErrors);
    if (errorKeys.length > 0) {
      setErrors(stepErrors);
      
      // Select first invalid field and shake it
      const firstInvalidField = errorKeys[0];
      triggerShake(firstInvalidField);

      // Auto-focus and scroll input element
      setTimeout(() => {
        let inputEl: HTMLElement | null = null;
        if (firstInvalidField === "personalName") inputEl = document.getElementById("input-preferred-name");
        else if (firstInvalidField === "personalCountry") inputEl = document.getElementById("input-country");
        else if (firstInvalidField === "eduSchool") inputEl = document.getElementById("input-school---college");
        else if (firstInvalidField === "eduDegree") inputEl = document.getElementById("input-degree---major");
        else if (firstInvalidField === "careerCompany") inputEl = document.getElementById("input-dream-company");
        else if (firstInvalidField === "careerRole") inputEl = document.getElementById("input-desired-career---role");
        else if (firstInvalidField === "careerGoal") inputEl = document.getElementById("input-long-term-dream-goal-statement");
        else if (firstInvalidField === "skillsLanguages") inputEl = document.getElementById("input-programming-languages");
        else if (firstInvalidField === "skillsTech") inputEl = document.getElementById("input-technical-skills---frameworks");
        else if (firstInvalidField === "challengeWeakness") inputEl = document.getElementById("input-biggest-weakness");
        else if (firstInvalidField === "challengeFear") inputEl = document.getElementById("input-biggest-fear");
        else if (firstInvalidField === "challengeObstacle") inputEl = document.getElementById("input-biggest-obstacle");

        if (inputEl) {
          inputEl.focus();
          inputEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 50);
      return;
    }

    let summaryText = "";
    switch (step) {
      case 0:
        summaryText = "I'm ready, let's begin.";
        advanceStep(summaryText);
        break;
      case 1:
        summaryText = `Call me: ${personalName} | Location: ${personalCountry} | Timezone: ${personalTimezone}`;
        advanceStep(summaryText);
        break;
      case 2:
        summaryText = `School: ${eduSchool} | Degree: ${eduDegree} | Year: ${eduYear}`;
        advanceStep(summaryText);
        break;
      case 3:
        summaryText = `Dream Company: ${careerCompany} | Desired Role: ${careerRole} | Goal: ${careerGoal} | Stage: ${careerStage}`;
        advanceStep(summaryText);
        break;
      case 4:
        summaryText = `Languages: ${skillsLanguages} | Tech: ${skillsTech} | Soft Skills: ${skillsSoft}`;
        advanceStep(summaryText);
        break;
      case 5:
        summaryText = `Interests: ${selectedInterests.join(", ")}`;
        advanceStep(summaryText);
        break;
      case 6:
        summaryText = `Study: ${studyHours}h/day | Working: ${workingHours} | Style: ${learningStyle}`;
        advanceStep(summaryText);
        break;
      case 7:
        summaryText = `Weakness: ${challengeWeakness} | Fear: ${challengeFear} | Obstacle: ${challengeObstacle}`;
        advanceStep(summaryText);
        break;
      default:
        break;
    }
  };

  const toggleInterest = (interest: string) => {
    setTouched((prev) => ({ ...prev, interests: true }));
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reflectDream || !reflectMotivate || !reflectProud || !reflectHoldsBack || !reflectLife) {
      return;
    }
    setIsSubmitting(true);

    const profileData = {
      goalStage: careerStage,
      personal: {
        name: personalName,
        country: personalCountry,
        timezone: personalTimezone,
      },
      education: {
        school: eduSchool,
        degree: eduDegree,
        currentYear: eduYear,
      },
      career: {
        dreamUniversity: careerUni,
        dreamCompany: careerCompany,
        longTermGoal: careerGoal,
        desiredCareer: careerRole,
      },
      skills: {
        languages: skillsLanguages.split(",").map((s) => s.trim()).filter(Boolean),
        technical: skillsTech.split(",").map((s) => s.trim()).filter(Boolean),
        soft: skillsSoft.split(",").map((s) => s.trim()).filter(Boolean),
      },
      interests: selectedInterests,
      learningStyle: {
        studyHours,
        workingHours,
        learningStyle,
      },
      challenges: {
        biggestWeakness: challengeWeakness,
        biggestFear: challengeFear,
        biggestChallenge: challengeObstacle,
      },
      reflection: {
        whyDream: reflectDream,
        whatMotivates: reflectMotivate,
        whatProudOf: reflectProud,
        whatHoldsBack: reflectHoldsBack,
        desiredLife: reflectLife,
      },
    };

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileData }),
      });

      if (res.ok) {
        // Increment step to final boot loader
        setStep(9);
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 3600); // Allow time for loading animation
      } else {
        const errorData = await res.json();
        setErrors({ submit: errorData.error || "Failed to save profile. Please check that all fields are filled." });
        setIsSubmitting(false);
      }
    } catch {
      setErrors({ submit: "Network error occurred. Please verify connectivity and try again." });
      setIsSubmitting(false);
    }
  };

  // Input styling logic helper
  const getFieldClass = (fieldName: string, value: string, validator: (v: string) => { isValid: boolean }) => {
    if (!touched[fieldName]) return "";
    const check = validator(value);
    if (!check.isValid) {
      return `${styles.inputInvalid} ${shakingField === fieldName ? styles.shake : ""}`;
    }
    return styles.inputValid;
  };

  const isFieldValid = (fieldName: string, value: string, validator: (v: string) => { isValid: boolean }) => {
    return touched[fieldName] && validator(value).isValid;
  };

  if (isAuthenticated === null) {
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

  // Final OS Setup Loading Screen Sequence
  if (step === 9) {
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
        <div
          style={{
            fontSize: "2.5rem",
            fontWeight: 800,
            color: "var(--primary-purple)",
            marginBottom: "16px",
            animation: "pulse 2s infinite"
          }}
        >
          Calibration Complete.
        </div>
        <p style={{ color: "var(--fg-secondary)", fontWeight: 700, marginBottom: "32px", maxWidth: "500px", lineHeight: "1.5" }}>
          I now understand your goals much better. I'm ready to become your AI Operating System.
        </p>

        {/* Boot Loader Panel */}
        <div
          style={{
            width: "100%",
            maxWidth: "380px",
            border: "1px solid rgba(109, 40, 217, 0.12)",
            backgroundColor: "#ffffff",
            padding: "28px",
            boxShadow: "0 20px 40px -10px rgba(109, 40, 217, 0.08)",
            borderRadius: "16px",
          }}
        >
          {/* Sequential items lighting up */}
          <div style={{ display: "flex", flexDirection: "column", gap: "14px", textAlign: "left", marginBottom: "24px" }}>
            <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#10b981", display: "flex", alignItems: "center", gap: "6px" }}>
              ✓ Initializing Memory...
            </div>
            <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#10b981", display: "flex", alignItems: "center", gap: "6px" }}>
              ✓ Building Your Profile...
            </div>
            <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--primary-lavender)", display: "flex", alignItems: "center", gap: "6px" }}>
              ⏳ Preparing Dashboard...
            </div>
          </div>
          <div className="brutal-spinner" style={{ width: "24px", height: "24px", borderWidth: "3px", borderTopColor: "var(--primary-purple)" }}></div>
        </div>
      </div>
    );
  }

  // Calculate Progress Percent
  const progressPercent = Math.min((step / 8) * 100, 100);

  return (
    <div className={styles.container}>
      {/* Onboarding Header */}
      <header className={styles.header}>
        <div className={styles.logo}>AI OS Setup</div>
        <div className={styles.progressContainer}>
          <span>Progress</span>
          <div className={styles.progressBarOuter}>
            <div className={styles.progressBarInner} style={{ width: `${progressPercent}%` }}></div>
          </div>
          <span>{Math.round(progressPercent)}%</span>
        </div>
      </header>

      {/* Chat Area displaying conversational log */}
      <section className={styles.chatArea}>
        {chatLog.map((msg) => (
          <div
            key={msg.id}
            className={`${styles.bubbleRow} ${
              msg.role === "system" ? styles.systemRow : styles.userRow
            }`}
          >
            {msg.role === "system" && <div className={styles.avatar}>AI</div>}
            <BrutalistCard
              accentColor={msg.role === "user" ? "violet" : "default"}
              className={`${styles.bubble} ${
                msg.role === "system" ? styles.systemBubble : styles.userBubble
              }`}
              style={{ borderRadius: "16px", whiteSpace: "pre-wrap" }}
            >
              {msg.content}

              {/* Reflection Card embedded directly in the message flow */}
              {msg.isReflectionCard && (
                <form
                  onSubmit={handleOnboardingSubmit}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "1.25rem",
                    marginTop: "1.5rem",
                    textAlign: "left",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--primary-purple)" }}>
                      Why is this your dream?
                    </label>
                    <textarea
                      rows={2}
                      className="brutal-input"
                      style={{ resize: "none", backgroundColor: "var(--bg-primary)" }}
                      value={reflectDream}
                      onChange={(e) => setReflectDream(e.target.value)}
                      placeholder="I want to build software that impacts millions..."
                      required
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--primary-purple)" }}>
                      What motivates you every day?
                    </label>
                    <textarea
                      rows={2}
                      className="brutal-input"
                      style={{ resize: "none", backgroundColor: "var(--bg-primary)" }}
                      value={reflectMotivate}
                      onChange={(e) => setReflectMotivate(e.target.value)}
                      placeholder="Learning new systems and solving complex bugs..."
                      required
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--primary-purple)" }}>
                      What achievement are you most proud of?
                    </label>
                    <textarea
                      rows={2}
                      className="brutal-input"
                      style={{ resize: "none", backgroundColor: "var(--bg-primary)" }}
                      value={reflectProud}
                      onChange={(e) => setReflectProud(e.target.value)}
                      placeholder="Building a custom interpreter from scratch..."
                      required
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--primary-purple)" }}>
                      What do you think is holding you back?
                    </label>
                    <textarea
                      rows={2}
                      className="brutal-input"
                      style={{ resize: "none", backgroundColor: "var(--bg-primary)" }}
                      value={reflectHoldsBack}
                      onChange={(e) => setReflectHoldsBack(e.target.value)}
                      placeholder="Imposter syndrome and procrastination..."
                      required
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--primary-purple)" }}>
                      What kind of life do you want to build?
                    </label>
                    <textarea
                      rows={2}
                      className="brutal-input"
                      style={{ resize: "none", backgroundColor: "var(--bg-primary)" }}
                      value={reflectLife}
                      onChange={(e) => setReflectLife(e.target.value)}
                      placeholder="A life of remote building, continuous learning, and startup freedom..."
                      required
                    />
                  </div>

                  {errors.submit && (
                    <span className={styles.errorLabel} style={{ marginBottom: "8px" }}>
                      <WarningIcon /> {errors.submit}
                    </span>
                  )}

                  <BrutalistButton
                    type="submit"
                    variant="primary"
                    isLoading={isSubmitting}
                    fullWidth
                    style={{ marginTop: "1rem" }}
                    disabled={!reflectDream || !reflectMotivate || !reflectProud || !reflectHoldsBack || !reflectLife}
                  >
                    Complete AI OS Calibration
                  </BrutalistButton>
                </form>
              )}
            </BrutalistCard>
          </div>
        ))}

        {isTyping && (
          <div className={`${styles.bubbleRow} ${styles.systemRow}`}>
            <div className={styles.avatar}>AI</div>
            <BrutalistCard className={styles.bubble} style={{ borderRadius: "16px", width: "80px" }}>
              <div className={styles.typingIndicator}>
                <div className={styles.typingDot}></div>
                <div className={styles.typingDot}></div>
                <div className={styles.typingDot}></div>
              </div>
            </BrutalistCard>
          </div>
        )}
        <div ref={chatEndRef} />
      </section>

      {/* Bottom Interactive Panel */}
      <footer className={styles.inputPanel}>
        <div className={styles.inputPanelInner}>
          {step === 0 && (
            <div style={{ textAlign: "center" }}>
              <BrutalistButton variant="primary" onClick={handleNext} style={{ minWidth: "200px" }}>
                I'm Ready, Let's Begin
              </BrutalistButton>
            </div>
          )}

          {step === 1 && (
            <div>
              <span className={styles.fieldLabel}>Local calibration</span>
              <p className={styles.fieldExplain}>
                Calibrating your location helps me adjust greeting contexts and timezone reminders.
              </p>
              <div className={styles.multiInputGrid}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Preferred Name
                    {touched.personalName && personalName.trim().length >= 2 && <SuccessIcon />}
                  </label>
                  <input
                    id="input-preferred-name"
                    type="text"
                    placeholder="VELMURUGAN"
                    value={personalName}
                    onChange={(e) => setPersonalName(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, personalName: true }))}
                    className={`brutal-input ${touched.personalName ? (personalName.trim().length >= 2 ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "personalName" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.personalName && personalName.trim().length < 2 && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> Preferred name is required.
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Country
                    {touched.personalCountry && personalCountry.trim().length >= 2 && <SuccessIcon />}
                  </label>
                  <input
                    id="input-country"
                    type="text"
                    placeholder="India"
                    value={personalCountry}
                    onChange={(e) => setPersonalCountry(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, personalCountry: true }))}
                    className={`brutal-input ${touched.personalCountry ? (personalCountry.trim().length >= 2 ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "personalCountry" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.personalCountry && personalCountry.trim().length < 2 && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> Country name is required.
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)" }}>
                    Timezone
                  </label>
                  <select
                    className={styles.selectInput}
                    value={personalTimezone}
                    onChange={(e) => setPersonalTimezone(e.target.value)}
                  >
                    {timezoneOptions.map((tz) => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
              </div>
              <BrutalistButton 
                variant="primary" 
                onClick={handleNext} 
                disabled={!isStepValid}
                style={{ transition: "all 0.3s ease" }}
              >
                Confirm Location
              </BrutalistButton>
            </div>
          )}

          {step === 2 && (
            <div>
              <span className={styles.fieldLabel}>Academic Calibration</span>
              <p className={styles.fieldExplain}>
                Your academic timeline defines whether I highlight midterms, internship seasons, or project templates.
              </p>
              <div className={styles.multiInputGrid}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    School / College
                    {isFieldValid("eduSchool", eduSchool, validateSchool) && <SuccessIcon />}
                  </label>
                  <input
                    id="input-school---college"
                    type="text"
                    placeholder="Stanford University"
                    value={eduSchool}
                    onChange={(e) => setEduSchool(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, eduSchool: true }))}
                    className={`brutal-input ${touched.eduSchool ? (validateSchool(eduSchool).isValid ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "eduSchool" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.eduSchool && !validateSchool(eduSchool).isValid && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> {validateSchool(eduSchool).error}
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Degree / Major
                    {isFieldValid("eduDegree", eduDegree, validateDegree) && <SuccessIcon />}
                  </label>
                  <input
                    id="input-degree---major"
                    type="text"
                    placeholder="Computer Science"
                    value={eduDegree}
                    onChange={(e) => setEduDegree(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, eduDegree: true }))}
                    className={`brutal-input ${touched.eduDegree ? (validateDegree(eduDegree).isValid ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "eduDegree" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.eduDegree && !validateDegree(eduDegree).isValid && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> {validateDegree(eduDegree).error}
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)" }}>
                    Current Year
                  </label>
                  <select
                    className={styles.selectInput}
                    value={eduYear}
                    onChange={(e) => setEduYear(e.target.value)}
                  >
                    <option value="Freshman">Freshman (1st Year)</option>
                    <option value="Sophomore">Sophomore (2nd Year)</option>
                    <option value="Junior">Junior (3rd Year)</option>
                    <option value="Senior">Senior (4th Year)</option>
                    <option value="Masters">Masters Student</option>
                    <option value="PhD">PhD Candidate</option>
                  </select>
                </div>
              </div>
              <BrutalistButton 
                variant="primary" 
                onClick={handleNext} 
                disabled={!isStepValid}
                style={{ transition: "all 0.3s ease" }}
              >
                Confirm Education
              </BrutalistButton>
            </div>
          )}

          {step === 3 && (
            <div>
              <span className={styles.fieldLabel}>Career Calibration</span>
              <p className={styles.fieldExplain}>
                Setting career destinations allows me to evaluate the gap between your current stack and your goals.
              </p>
              <div className={styles.multiInputGrid}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Dream Company
                    {touched.careerCompany && careerCompany.trim().length >= 2 && <SuccessIcon />}
                  </label>
                  <input
                    id="input-dream-company"
                    type="text"
                    placeholder="Google"
                    value={careerCompany}
                    onChange={(e) => setCareerCompany(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, careerCompany: true }))}
                    className={`brutal-input ${touched.careerCompany ? (careerCompany.trim().length >= 2 ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "careerCompany" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.careerCompany && careerCompany.trim().length < 2 && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> Dream company is required.
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Desired Career / Role
                    {touched.careerRole && careerRole.trim().length >= 2 && <SuccessIcon />}
                  </label>
                  <input
                    id="input-desired-career---role"
                    type="text"
                    placeholder="Full-Stack Engineer"
                    value={careerRole}
                    onChange={(e) => setCareerRole(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, careerRole: true }))}
                    className={`brutal-input ${touched.careerRole ? (careerRole.trim().length >= 2 ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "careerRole" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.careerRole && careerRole.trim().length < 2 && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> Desired career / role is required.
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)" }}>
                    Dream University (Optional)
                  </label>
                  <input
                    id="input-dream-university"
                    type="text"
                    placeholder="Princeton University"
                    value={careerUni}
                    onChange={(e) => setCareerUni(e.target.value)}
                    className="brutal-input"
                  />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)" }}>
                    Roadmap Goal Stage
                  </label>
                  <select
                    className={styles.selectInput}
                    value={careerStage}
                    onChange={(e) => setCareerStage(e.target.value)}
                  >
                    {goalStageOptions.map((stg) => (
                      <option key={stg} value={stg}>{stg} Stage</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: "16px", display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                  Long-Term Dream Goal Statement
                  {isFieldValid("careerGoal", careerGoal, validateGoals) && <SuccessIcon />}
                </label>
                <input
                  id="input-long-term-dream-goal-statement"
                  type="text"
                  placeholder="Build a venture-backed generative AI healthcare startup..."
                  value={careerGoal}
                  onChange={(e) => setCareerGoal(e.target.value)}
                  onBlur={() => setTouched(prev => ({ ...prev, careerGoal: true }))}
                  className={`brutal-input ${touched.careerGoal ? (validateGoals(careerGoal).isValid ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "careerGoal" ? styles.shake : ""}`) : ""}`}
                />
                {touched.careerGoal && !validateGoals(careerGoal).isValid && (
                  <span className={styles.errorLabel}>
                    <WarningIcon /> {validateGoals(careerGoal).error}
                  </span>
                )}
              </div>
              <BrutalistButton 
                variant="primary" 
                onClick={handleNext} 
                disabled={!isStepValid}
                style={{ transition: "all 0.3s ease" }}
              >
                Confirm Career Focus
              </BrutalistButton>
            </div>
          )}

          {step === 4 && (
            <div>
              <span className={styles.fieldLabel}>Skills Inventory</span>
              <p className={styles.fieldExplain}>
                List your technical tools and programming languages (separated by commas). This helps me adjust compiler support.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Programming Languages
                    {touched.skillsLanguages && skillsLanguages.trim().length >= 2 && <SuccessIcon />}
                  </label>
                  <input
                    id="input-programming-languages"
                    type="text"
                    placeholder="TypeScript, Python, C++, Go"
                    value={skillsLanguages}
                    onChange={(e) => setSkillsLanguages(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, skillsLanguages: true }))}
                    className={`brutal-input ${touched.skillsLanguages ? (skillsLanguages.trim().length >= 2 ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "skillsLanguages" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.skillsLanguages && skillsLanguages.trim().length < 2 && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> Please enter at least one programming language.
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Technical Skills / Frameworks
                    {touched.skillsTech && skillsTech.trim().length >= 2 && <SuccessIcon />}
                  </label>
                  <input
                    id="input-technical-skills---frameworks"
                    type="text"
                    placeholder="Next.js, PyTorch, Docker, PostgreSQL"
                    value={skillsTech}
                    onChange={(e) => setSkillsTech(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, skillsTech: true }))}
                    className={`brutal-input ${touched.skillsTech ? (skillsTech.trim().length >= 2 ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "skillsTech" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.skillsTech && skillsTech.trim().length < 2 && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> Please enter at least one technical skill/framework.
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)" }}>
                    Soft Skills / Practices
                  </label>
                  <input
                    id="input-soft-skills"
                    type="text"
                    placeholder="Public Speaking, Technical Writing, Team Leadership"
                    value={skillsSoft}
                    onChange={(e) => setSkillsSoft(e.target.value)}
                    className="brutal-input"
                  />
                </div>
              </div>
              <BrutalistButton 
                variant="primary" 
                onClick={handleNext} 
                disabled={!isStepValid}
                style={{ transition: "all 0.3s ease" }}
              >
                Confirm Skills
              </BrutalistButton>
            </div>
          )}

          {step === 5 && (
            <div>
              <span className={styles.fieldLabel}>Interests Mapping</span>
              <p className={styles.fieldExplain}>
                Select the domains that interest you. Click to toggle. You must select at least one.
              </p>
              <div className={styles.tagsGrid}>
                {interestOptions.map((opt) => {
                  const isActive = selectedInterests.includes(opt);
                  return (
                    <button
                      key={opt}
                      onClick={() => toggleInterest(opt)}
                      className={`${styles.tagButton} ${isActive ? styles.tagActive : ""}`}
                    >
                      {opt} {isActive ? "✓" : "+"}
                    </button>
                  );
                })}
              </div>
              {touched.interests && selectedInterests.length === 0 && (
                <span className={styles.errorLabel} style={{ marginBottom: "12px", display: "block" }}>
                  <WarningIcon /> Please select at least one interest.
                </span>
              )}
              <BrutalistButton 
                variant="primary" 
                onClick={handleNext} 
                disabled={!isStepValid}
                style={{ transition: "all 0.3s ease" }}
              >
                Confirm Interests ({selectedInterests.length} Selected)
              </BrutalistButton>
            </div>
          )}

          {step === 6 && (
            <div>
              <span className={styles.fieldLabel}>Productivity Tuning</span>
              <p className={styles.fieldExplain}>
                Adjust study allocations and active hours. I will calibrate my chat notifications and response styles to match.
              </p>

              {/* range slider */}
              <div className={styles.sliderContainer} style={{ marginBottom: "16px" }}>
                <label className={styles.sliderLabel}>Daily Study Allocation: {studyHours} Hours</label>
                <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <input
                    type="range"
                    min="1"
                    max="12"
                    className={styles.rangeInput}
                    style={{ flex: 1 }}
                    value={studyHours}
                    onChange={(e) => setStudyHours(e.target.value)}
                  />
                  <input
                    id="input-study-hours"
                    type="number"
                    min="1"
                    max="12"
                    value={studyHours}
                    onChange={(e) => setStudyHours(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, studyHours: true }))}
                    className={`brutal-input ${touched.studyHours ? (validateStudyHours(studyHours).isValid ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "studyHours" ? styles.shake : ""}`) : ""}`}
                    style={{ width: "65px", padding: "6px", textAlign: "center", borderRadius: "8px" }}
                  />
                </div>
                {touched.studyHours && !validateStudyHours(studyHours).isValid && (
                  <span className={styles.errorLabel}>
                    <WarningIcon /> {validateStudyHours(studyHours).error}
                  </span>
                )}
              </div>

              <div className={styles.multiInputGrid}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)" }}>
                    Preferred Work Hours
                  </label>
                  <select
                    className={styles.selectInput}
                    value={workingHours}
                    onChange={(e) => setWorkingHours(e.target.value)}
                  >
                    {workingHoursOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)" }}>
                    Learning Style
                  </label>
                  <select
                    className={styles.selectInput}
                    value={learningStyle}
                    onChange={(e) => setLearningStyle(e.target.value)}
                  >
                    {learningStyleOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>
              </div>

              <BrutalistButton 
                variant="primary" 
                onClick={handleNext}
                disabled={!isStepValid}
                style={{ transition: "all 0.3s ease" }}
              >
                Confirm Productivity
              </BrutalistButton>
            </div>
          )}

          {step === 7 && (
            <div>
              <span className={styles.fieldLabel}>Obstacles Inventory</span>
              <p className={styles.fieldExplain}>
                Calibrating obstacles gives me context to encourage you during setbacks. Be honest.
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Biggest Weakness
                    {touched.challengeWeakness && challengeWeakness.trim().length >= 3 && <SuccessIcon />}
                  </label>
                  <input
                    id="input-biggest-weakness"
                    type="text"
                    placeholder="Procrastination on design layouts"
                    value={challengeWeakness}
                    onChange={(e) => setChallengeWeakness(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, challengeWeakness: true }))}
                    className={`brutal-input ${touched.challengeWeakness ? (challengeWeakness.trim().length >= 3 ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "challengeWeakness" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.challengeWeakness && challengeWeakness.trim().length < 3 && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> Please enter your biggest weakness.
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Biggest Fear
                    {touched.challengeFear && challengeFear.trim().length >= 3 && <SuccessIcon />}
                  </label>
                  <input
                    id="input-biggest-fear"
                    type="text"
                    placeholder="Failing my algorithms finals"
                    value={challengeFear}
                    onChange={(e) => setChallengeFear(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, challengeFear: true }))}
                    className={`brutal-input ${touched.challengeFear ? (challengeFear.trim().length >= 3 ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "challengeFear" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.challengeFear && challengeFear.trim().length < 3 && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> Please enter your biggest fear.
                    </span>
                  )}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                  <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--fg-secondary)", display: "flex", alignItems: "center" }}>
                    Biggest Obstacle
                    {touched.challengeObstacle && challengeObstacle.trim().length >= 3 && <SuccessIcon />}
                  </label>
                  <input
                    id="input-biggest-obstacle"
                    type="text"
                    placeholder="Lack of structured mentorship in AI research"
                    value={challengeObstacle}
                    onChange={(e) => setChallengeObstacle(e.target.value)}
                    onBlur={() => setTouched(prev => ({ ...prev, challengeObstacle: true }))}
                    className={`brutal-input ${touched.challengeObstacle ? (challengeObstacle.trim().length >= 3 ? styles.inputValid : `${styles.inputInvalid} ${shakingField === "challengeObstacle" ? styles.shake : ""}`) : ""}`}
                  />
                  {touched.challengeObstacle && challengeObstacle.trim().length < 3 && (
                    <span className={styles.errorLabel}>
                      <WarningIcon /> Please enter your biggest obstacle.
                    </span>
                  )}
                </div>
              </div>
              <BrutalistButton 
                variant="primary" 
                onClick={handleNext} 
                disabled={!isStepValid}
                style={{ transition: "all 0.3s ease" }}
              >
                Confirm Obstacles
              </BrutalistButton>
            </div>
          )}

          {step === 8 && (
            <div style={{ textAlign: "center", color: "var(--fg-secondary)", fontSize: "0.85rem", fontWeight: 700 }}>
              ⏳ Please complete the reflection form inside the chat bubble above.
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export type GoalStage =
  | "Dream"
  | "Planning"
  | "Learning"
  | "Building"
  | "Applying"
  | "Interviewing"
  | "Achieved";

export interface Profile {
  id: string;
  userId: string;
  onboardingCompleted: boolean;
  onboardingVersion: string;
  goalStage: GoalStage;
  personal: {
    name: string;
    country: string;
    timezone: string;
  };
  education: {
    school: string;
    degree: string;
    currentYear: string;
  };
  career: {
    dreamUniversity: string;
    dreamCompany: string;
    longTermGoal: string;
    desiredCareer: string;
  };
  skills: {
    languages: string[];
    technical: string[];
    soft: string[];
  };
  interests: string[];
  learningStyle: {
    studyHours: string;
    workingHours: string;
  };
  challenges: {
    biggestWeakness: string;
    biggestFear: string;
    biggestChallenge: string;
  };
  reflection: {
    whyDream: string;
    whatMotivates: string;
    whatProudOf: string;
    whatHoldsBack: string;
    desiredLife: string;
  };
  updatedAt: string;
}

export interface Chat {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  chatId: string;
  role: "user" | "model";
  content: string;
  createdAt: string;
}

export type MemoryCategory =
  | "core_fact"
  | "career_goal"
  | "skill_profile"
  | "preference"
  | "challenge"
  | "achievement";

export interface Memory {
  id: string;
  userId: string;
  category: MemoryCategory;
  content: string;
  source: "onboarding" | "chat_extraction";
  createdAt: string;
  updatedAt: string;
}

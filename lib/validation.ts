export const BLACKLIST_SCHOOLS = ["aaa", "bbb", "ccc", "hhh", "hj", "abc", "123", "test", "qwerty", "asdf", "zxc"];
export const BLACKLIST_DEGREES = ["hj", "abc", "aaa", "123", "test"];

export function validateSchool(val: string): { isValid: boolean; error?: string } {
  if (!val || val.trim().length === 0) {
    return { isValid: false, error: "Please enter your actual school or college name." };
  }
  const clean = val.trim().toLowerCase();
  if (clean.length < 3) {
    return { isValid: false, error: "Please enter your actual school or college name." };
  }
  if (BLACKLIST_SCHOOLS.includes(clean)) {
    return { isValid: false, error: "Please enter your actual school or college name." };
  }
  // Must contain alphabetic words (at least some alphabetic characters)
  if (!/[a-zA-Z]/.test(clean)) {
    return { isValid: false, error: "Please enter your actual school or college name." };
  }
  return { isValid: true };
}

export function validateDegree(val: string): { isValid: boolean; error?: string } {
  if (!val || val.trim().length === 0) {
    return { isValid: false, error: "Please enter your degree or major." };
  }
  const clean = val.trim().toLowerCase();
  if (clean.length < 3) {
    return { isValid: false, error: "Please enter your degree or major." };
  }
  if (BLACKLIST_DEGREES.includes(clean)) {
    return { isValid: false, error: "Please enter your degree or major." };
  }
  return { isValid: true };
}

export function validateCurrentYear(val: string): { isValid: boolean; error?: string } {
  if (!val || val.trim() === "") {
    return { isValid: false, error: "Please select your current year." };
  }
  return { isValid: true };
}

export function validateStudyHours(val: string | number): { isValid: boolean; error?: string } {
  const num = Number(val);
  if (isNaN(num) || num < 1 || num > 12) {
    return { isValid: false, error: "Please enter a valid number between 1 and 12." };
  }
  return { isValid: true };
}

export function validateGoals(val: string): { isValid: boolean; error?: string } {
  if (!val || val.trim().length === 0) {
    return { isValid: false, error: "Please select at least one goal." };
  }
  const clean = val.trim().toLowerCase();
  if (clean.length < 3 || BLACKLIST_DEGREES.includes(clean)) {
    return { isValid: false, error: "Please select at least one goal." };
  }
  return { isValid: true };
}

export function validateInterests(interests: string[]): { isValid: boolean; error?: string } {
  if (!interests || interests.length === 0) {
    return { isValid: false, error: "Please select at least one interest." };
  }
  return { isValid: true };
}

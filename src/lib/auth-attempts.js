// lib/auth-attempts.js
// Utility to track failed authentication attempts and manage logout logic

const FAILED_ATTEMPTS_KEY = 'auth_failed_attempts';
const MAX_ATTEMPTS = 3;
const ATTEMPT_RESET_TIME = 5 * 60 * 1000; // 5 minutes

/**
 * Get failed attempts for a specific user
 * @param {string} uid - User ID
 * @returns {Object} - Failed attempts data
 */
export const getFailedAttempts = (uid) => {
  if (typeof window === 'undefined') return { count: 0, lastAttempt: null };
  
  try {
    const stored = localStorage.getItem(`${FAILED_ATTEMPTS_KEY}_${uid}`);
    if (!stored) return { count: 0, lastAttempt: null };
    
    const data = JSON.parse(stored);
    const now = Date.now();
    
    // Reset attempts if enough time has passed
    if (data.lastAttempt && (now - data.lastAttempt) > ATTEMPT_RESET_TIME) {
      clearFailedAttempts(uid);
      return { count: 0, lastAttempt: null };
    }
    
    return data;
  } catch (error) {
    console.error('Error reading failed attempts:', error);
    return { count: 0, lastAttempt: null };
  }
};

/**
 * Increment failed attempts for a user
 * @param {string} uid - User ID
 * @returns {Object} - Updated failed attempts data
 */
export const incrementFailedAttempts = (uid) => {
  if (typeof window === 'undefined') return { count: 1, lastAttempt: Date.now() };
  
  try {
    const current = getFailedAttempts(uid);
    const updated = {
      count: current.count + 1,
      lastAttempt: Date.now()
    };
    
    localStorage.setItem(`${FAILED_ATTEMPTS_KEY}_${uid}`, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error incrementing failed attempts:', error);
    return { count: 1, lastAttempt: Date.now() };
  }
};

/**
 * Clear failed attempts for a user
 * @param {string} uid - User ID
 */
export const clearFailedAttempts = (uid) => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.removeItem(`${FAILED_ATTEMPTS_KEY}_${uid}`);
  } catch (error) {
    console.error('Error clearing failed attempts:', error);
  }
};

/**
 * Check if user should be logged out due to too many failed attempts
 * @param {string} uid - User ID
 * @returns {boolean} - True if user should be logged out
 */
export const shouldLogoutUser = (uid) => {
  const attempts = getFailedAttempts(uid);
  return attempts.count >= MAX_ATTEMPTS;
};

/**
 * Get remaining attempts before logout
 * @param {string} uid - User ID
 * @returns {number} - Remaining attempts
 */
export const getRemainingAttempts = (uid) => {
  const attempts = getFailedAttempts(uid);
  return Math.max(0, MAX_ATTEMPTS - attempts.count);
};

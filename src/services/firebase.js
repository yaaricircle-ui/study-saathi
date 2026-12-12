import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider, 
  FacebookAuthProvider,
  sendPasswordResetEmail, 
  sendEmailVerification,
  signOut,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';

// 1. Retrieve Firebase Configuration from localStorage, .env, or Studysaathi Production Defaults
export const getDefaultFirebaseConfig = () => {
  try {
    const saved = localStorage.getItem('studysaathi_firebase_config');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.apiKey) return parsed;
    }
  } catch (e) {
    console.warn('Could not read firebase config from storage:', e);
  }

  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBmc_EXxm2WAwMoxA-wu4Jx2s3KGjtjoGs",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "studysaathi-52937.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "studysaathi-52937",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "studysaathi-52937.firebasestorage.app",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "378734785710",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:378734785710:web:3d149f544dd652e80c693f",
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-7TSPJE2FH6"
  };
};

let app = null;
let auth = null;
let googleProvider = null;
let analytics = null;

export const initFirebase = (customConfig = null) => {
  const config = customConfig || getDefaultFirebaseConfig();
  try {
    if (!getApps().length) {
      app = initializeApp(config);
    } else {
      app = getApp();
    }
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: 'select_account' });
    if (typeof window !== 'undefined' && config.measurementId) {
      try {
        analytics = getAnalytics(app);
      } catch (analyticsErr) {
        // Ignore analytics init errors in headless/adblock environments
      }
    }
    return { app, auth, googleProvider, analytics, success: true };
  } catch (err) {
    console.error('Firebase initialization error:', err);
    return { app: null, auth: null, googleProvider: null, analytics: null, success: false, error: err.message };
  }
};

// Initialize only when valid Firebase config is supplied
if (getDefaultFirebaseConfig().apiKey) {
  initFirebase();
}

export const isFirebaseConfigured = () => {
  const config = getDefaultFirebaseConfig();
  return Boolean(config.apiKey && config.projectId && !config.apiKey.includes('Placeholder'));
};

export const saveFirebaseConfig = (config) => {
  try {
    localStorage.setItem('studysaathi_firebase_config', JSON.stringify(config));
    // Reinitialize with new credentials
    initFirebase(config);
    return true;
  } catch (e) {
    console.error('Failed to save Firebase config:', e);
    return false;
  }
};

export const fetchServerFirebaseConfig = async () => {
  try {
    const res = await fetch('/api/config/firebase');
    if (res.ok) {
      const data = await res.json();
      if (data && data.apiKey) {
        saveFirebaseConfig(data);
        return data;
      }
    }
  } catch (e) {
    // offline or backend not ready yet
  }
  return getDefaultFirebaseConfig();
};

// ========================================================
// FIREBASE AUTHENTICATION FUNCTIONS
// ========================================================

/**
 * Sign in with email and password via Firebase Auth
 */
export const firebaseSignIn = async (email, password) => {
  try {
    if (!auth) initFirebase();
    const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password.trim());
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.warn('Firebase signIn warning:', error.code, error.message);
    return { 
      success: false, 
      code: error.code, 
      message: mapFirebaseAuthError(error) 
    };
  }
};

/**
 * Sign up with email, password, and display name
 */
export const firebaseSignUp = async (email, password, displayName) => {
  try {
    if (!auth) initFirebase();
    const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password.trim());
    if (displayName && userCredential.user) {
      await updateProfile(userCredential.user, { displayName: displayName.trim() });
    }
    return { success: true, user: userCredential.user };
  } catch (error) {
    console.warn('Firebase signUp warning:', error.code, error.message);
    return { 
      success: false, 
      code: error.code, 
      message: mapFirebaseAuthError(error) 
    };
  }
};

/**
 * Google Sign In popup via Firebase Auth (with redirect fallback if popup blocked)
 */
export const firebaseSignInWithGoogle = async () => {
  try {
    if (!auth || !googleProvider) initFirebase();
    const result = await signInWithPopup(auth, googleProvider);
    return { success: true, user: result.user };
  } catch (error) {
    if (error.code === 'auth/popup-blocked') {
      try {
        await signInWithRedirect(auth, googleProvider);
        return { success: false, redirecting: true, code: error.code, message: 'Redirecting to Google Sign-In...' };
      } catch (redirErr) {
        return { success: false, code: redirErr.code, message: mapFirebaseAuthError(redirErr) };
      }
    }
    console.warn('Firebase Google Auth error:', error.code, error.message);
    return { 
      success: false, 
      code: error.code, 
      message: mapFirebaseAuthError(error) 
    };
  }
};

export const firebaseSignInWithFacebook = async () => {
  try {
    if (!auth) initFirebase();
    const provider = new FacebookAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return { success: true, user: result.user };
  } catch (error) {
    if (error.code === 'auth/popup-blocked') {
      try {
        const provider = new FacebookAuthProvider();
        await signInWithRedirect(auth, provider);
        return { success: false, redirecting: true, code: error.code, message: 'Redirecting to Facebook Sign-In...' };
      } catch (redirErr) {
        return { success: false, code: redirErr.code, message: mapFirebaseAuthError(redirErr) };
      }
    }
    return {
      success: false,
      code: error.code,
      message: mapFirebaseAuthError(error)
    };
  }
};

export const firebaseCheckEmailVerified = async () => {
  try {
    if (!auth) initFirebase();
    if (auth && auth.currentUser) {
      await auth.currentUser.reload();
      return Boolean(auth.currentUser.emailVerified);
    }
  } catch {}
  return false;
};

export const firebaseSendVerificationEmail = async () => {
  try {
    if (!auth) initFirebase();
    if (auth && auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
      return { success: true, message: `Firebase verification link sent to ${auth.currentUser.email}` };
    }
    return { success: false, message: 'No unverified Firebase session active' };
  } catch (error) {
    return { success: false, code: error.code, message: mapFirebaseAuthError(error) };
  }
};

export const firebaseCheckGoogleRedirect = async () => {
  try {
    if (!auth) initFirebase();
    const result = await getRedirectResult(auth);
    if (result && result.user) {
      return { success: true, user: result.user };
    }
  } catch (e) {
    // ignore if no redirect result
  }
  return { success: false };
};

/**
 * Send password reset email via Firebase Auth
 */
export const firebaseResetPassword = async (email) => {
  try {
    if (!auth) initFirebase();
    await sendPasswordResetEmail(auth, email.trim());
    return { success: true, message: `Password reset link sent to ${email}. Check your inbox.` };
  } catch (error) {
    return { 
      success: false, 
      code: error.code, 
      message: mapFirebaseAuthError(error) 
    };
  }
};

/**
 * Sign out from Firebase Auth
 */
export const firebaseSignOut = async () => {
  try {
    if (auth) {
      await signOut(auth);
    }
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

/**
 * Listen to live Firebase Auth state changes
 */
export const subscribeToAuthChanges = (callback) => {
  if (!auth) initFirebase();
  if (!auth) return () => {};
  return onAuthStateChanged(auth, callback);
};

// Helper: Translate Firebase Error Codes into Clear Human English
function mapFirebaseAuthError(error) {
  switch (error.code) {
    case 'auth/user-not-found':
      return 'No account registered with this email. Please check or sign up.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password. Please verify your credentials.';
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was cancelled.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in your Firebase Console.';
    case 'auth/network-request-failed':
      return 'Network connection error. Please check your internet connectivity.';
    case 'auth/too-many-requests':
      return 'Access temporarily disabled due to many failed attempts. Try again later or reset password.';
    default:
      return error.message || 'Authentication failed. Please verify your credentials.';
  }
}

export { auth, googleProvider };

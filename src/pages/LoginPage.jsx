import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import logoImg from '../assets/logo.png';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  ArrowLeft,
  ShieldCheck, 
  CheckCircle2, 
  KeyRound,
  X,
  Shield,
  Smartphone
} from 'lucide-react';
import { isFirebaseConfigured, firebaseSignInWithGoogle, firebaseSignInWithGitHub, firebaseCheckGoogleRedirect } from '../services/firebase';
import { getAdminPortalUrl } from '../config/portals';

export default function LoginPage() {
  const { navigate, goBack, setAuthSession, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loginMode, setLoginMode] = useState('password'); // 'password' | 'email_otp' | 'phone_otp'

  // Passwordless Email OTP / Mobile Phone OTP State
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpCodeInput, setOtpCodeInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpHint, setOtpHint] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    firebaseCheckGoogleRedirect().then(async (fb) => {
      if (fb.success && fb.user) {
        setLoading(true);
        try {
          const res = await fetch('/api/auth/firebase-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              uid: fb.user.uid,
              email: fb.user.email,
              displayName: fb.user.displayName,
              photoURL: fb.user.photoURL
            })
          });
          const data = await res.json();
          if (res.ok && data.success) {
            handleRouteRole(data.user, data.token || '', data.message);
          }
        } catch {}
        setLoading(false);
      }
    });
  }, []);

  // Google OAuth Dialog Modal State
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  // Password Reset Modal State
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [issuedCodeHint, setIssuedCodeHint] = useState('');
  const [resetNewPass, setResetNewPass] = useState('');
  const [resetStep, setResetStep] = useState(1); // 1 = request email, 2 = verify code + new pass
  const [resetLoading, setResetLoading] = useState(false);

  const handleRouteRole = (userData, token = '', welcomeMsg = '') => {
    setAuthSession(userData, token);
    showToast(welcomeMsg || `Welcome back, ${userData.name}!`);

    if (userData.role === 'admin') {
      const adminUrl = getAdminPortalUrl();
      if (window.location.origin !== new URL(adminUrl).origin) {
        window.open(adminUrl, '_blank', 'noopener');
        navigate('admin');
      } else {
        navigate('admin');
      }
    } else if (userData.role === 'mentor') {
      navigate('mentor-dashboard');
    } else {
      navigate('home');
    }
  };

  // Unified Single-Credential Auto-Detection Login (Admin, Mentor, or Student)
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!email.trim() || !password) {
      setAuthError('Please enter both your email address and password.');
      return;
    }

    setLoading(true);
    setAuthError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: email.trim(), 
          password
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        handleRouteRole(data.user, data.token || '', data.message);
      } else {
        setAuthError(data.error || 'Invalid email or password. Please verify your credentials.');
        showToast(data.error || 'Authentication failed', 'error');
      }
    } catch (err) {
      console.error(err);
      setAuthError('Unable to connect to authentication server. Please verify the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  // Google Sign-In: uses Firebase Popup when configured, otherwise clean Google Account link dialog
  const handleGoogleButtonClick = async () => {
    setAuthError('');
    if (isFirebaseConfigured()) {
      setLoading(true);
      const fb = await firebaseSignInWithGoogle();
      if (fb.success && fb.user) {
        try {
          const res = await fetch('/api/auth/firebase-sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              uid: fb.user.uid,
              email: fb.user.email,
              displayName: fb.user.displayName,
              photoURL: fb.user.photoURL
            })
          });
          const data = await res.json();
          if (res.ok && data.success) {
            handleRouteRole(data.user, data.token || '', data.message);
            setLoading(false);
            return;
          }
        } catch (err) {
          console.error(err);
        }
      }
      setLoading(false);
      if (!fb.success) {
        if (fb.redirecting) return;
        if (fb.code === 'auth/popup-closed-by-user') {
          showToast('Google Sign-In was cancelled', 'info');
          return;
        }
        showToast(fb.message || 'Google Sign-In failed — use quick Google sync below', 'error');
      }
    }
    setShowGoogleModal(true);
  };

  const handleGitHubLogin = async () => {
    setAuthError('');
    setLoading(true);
    const fb = await firebaseSignInWithGitHub();
    if (fb.success && fb.user) {
      try {
        const res = await fetch('/api/auth/firebase-sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uid: fb.user.uid,
            email: fb.user.email || `${fb.user.uid}@github.studysaathi.in`,
            displayName: fb.user.displayName || 'GitHub Learner',
            photoURL: fb.user.photoURL
          })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          handleRouteRole(data.user, data.token || '', data.message);
          setLoading(false);
          return;
        }
      } catch {}
    }
    setLoading(false);
    if (!fb.success && !fb.redirecting) {
      setAuthError(fb.message || 'GitHub sign-in requires GitHub provider enabled in Firebase Console.');
      showToast(fb.message || 'GitHub sign-in unavailable', 'error');
    }
  };

  const handleRequestOtpLogin = async (e) => {
    e.preventDefault();
    if (!otpIdentifier.trim()) {
      setAuthError(loginMode === 'phone_otp' ? 'Please enter your mobile phone number.' : 'Please enter your email address.');
      return;
    }
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/otp-login/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: otpIdentifier.trim(),
          mode: loginMode === 'phone_otp' ? 'phone' : 'email'
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setOtpSent(true);
        setOtpHint(data.otpHint || '');
        showToast(data.message);
      } else {
        setAuthError(data.error || 'Could not send OTP');
      }
    } catch {
      setAuthError('Network error sending OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpLogin = async (e) => {
    e.preventDefault();
    if (!otpCodeInput.trim()) return;
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/otp-login/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: otpIdentifier.trim(),
          otp: otpCodeInput.trim(),
          mode: loginMode === 'phone_otp' ? 'phone' : 'email'
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        handleRouteRole(data.user, data.token || '', data.message);
      } else {
        setAuthError(data.error || 'Invalid or expired OTP');
      }
    } catch {
      setAuthError('Network error verifying OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteGoogleSync = async (googleUser) => {
    setShowGoogleModal(false);
    setLoading(true);
    setAuthError('');

    try {
      const res = await fetch('/api/auth/google-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: 'google-' + Date.now(),
          email: googleUser.email,
          displayName: googleUser.name,
          photoURL: googleUser.avatar
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        handleRouteRole(data.user, data.token || '', data.message);
      } else {
        setAuthError(data.error || 'Could not authenticate with Google.');
      }
    } catch (err) {
      console.error(err);
      setAuthError('Network error during Google authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestResetCode = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetLoading(true);
    try {
      const res = await fetch('/api/auth/request-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIssuedCodeHint(data.verificationCode);
        setResetStep(2);
        showToast('Recovery code generated');
      } else {
        showToast(data.error || 'Account not found', 'error');
      }
    } catch (err) {
      showToast('Network error requesting recovery', 'error');
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmPasswordReset = async (e) => {
    e.preventDefault();
    if (resetNewPass.length < 6) {
      showToast('New password must be at least 6 characters', 'error');
      return;
    }
    setResetLoading(true);
    try {
      const res = await fetch('/api/auth/confirm-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: resetEmail.trim(),
          code: resetCode.trim(),
          newPassword: resetNewPass
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(data.message);
        setEmail(resetEmail.trim());
        setShowResetModal(false);
        setResetStep(1);
        setResetCode('');
        setResetNewPass('');
        setIssuedCodeHint('');
      } else {
        showToast(data.error || 'Invalid or expired code', 'error');
      }
    } catch (err) {
      showToast('Could not reset password', 'error');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-zinc-100 bg-arch-grid-light">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl border border-zinc-300 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        
        {/* Left Side: Crisp Charcoal-Indigo Brand Panel (5 cols) */}
        <div className="md:col-span-5 bg-[#1B2124] text-white p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800 relative">
          
          <div>
            {/* Logo & Back button */}
            <div className="flex items-center justify-between mb-8">
              <div 
                onClick={() => navigate('home')}
                className="inline-flex items-center bg-white rounded-xl px-3 py-1.5 shadow-sm cursor-pointer"
              >
                <img
                  src={logoImg}
                  alt="StudySaathi"
                  className="h-9 w-auto object-contain"
                />
              </div>

              <button 
                onClick={() => goBack()}
                className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 px-2.5 py-1 rounded-lg transition"
                title="Go Back"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 text-zinc-200 text-xs font-bold border border-zinc-700">
                <ShieldCheck className="w-3.5 h-3.5 text-zinc-300" />
                <span>Unified Security Gateway</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Empowering India's <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-500">
                  Future Leaders
                </span>
              </h2>

              <p className="text-xs text-zinc-400 leading-relaxed">
                Connect seamlessly with verified toppers, handwritten ranker notes, and live 1-on-1 faculty mentorship across UPSC CSE, JEE Main, NEET UG, and competitive examinations.
              </p>

              {/* Supported Exams Pill Cluster */}
              <div className="pt-2">
                <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2">Academic Programs:</div>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold">UPSC CSE</span>
                  <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold">JEE Main & Adv</span>
                  <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold">NEET UG</span>
                  <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold">SSC CGL</span>
                  <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold">Banking</span>
                  <span className="bg-zinc-900 text-zinc-300 px-2 py-0.5 rounded border border-zinc-800 font-semibold">Defense</span>
                </div>
              </div>

              {/* Feature Highlights */}
              <div className="space-y-2 pt-4 text-xs text-zinc-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                  <span>Real 1-on-1 Faculty Mentorship (Zero Bots)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                  <span>Verified Ranker Handwritten Notes & Solved PYQs</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                  <span>Single Credential Auto-Detection (Admin/Mentor/Student)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Unified Security Status Box */}
          <div className="pt-6 border-t border-zinc-800">
            <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-zinc-200 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Single-Credential Gateway</span>
                </span>
                <span className="text-[9px] bg-zinc-800 text-zinc-200 border border-zinc-700 px-2 py-0.5 rounded font-mono font-bold">
                  SCRYPT HASHED
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                No separate portals needed. Your registered credentials automatically identify Student, Verified Mentor, or Super Admin access.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Google & Email Authentication (7 cols) */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-black text-zinc-950">Welcome to StudySaathi</h3>
                <p className="text-xs text-zinc-500 mt-1">
                  Continue with Google or enter your registered email and password.
                </p>
              </div>
              <button
                onClick={() => goBack()}
                className="text-xs text-zinc-600 hover:text-zinc-950 flex items-center gap-1 border border-zinc-200 px-3 py-1.5 rounded-lg hover:bg-zinc-50 transition font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            </div>

            {/* Error Notification */}
            {authError && (
              <div className="mb-5 p-3.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs flex items-start gap-2.5 animate-in fade-in">
                <div className="font-bold">{authError}</div>
              </div>
            )}

            {/* Social OAuth Authentication (Google + GitHub) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
              <button
                type="button"
                onClick={handleGoogleButtonClick}
                disabled={loading}
                className="w-full py-3 px-4 bg-white hover:bg-zinc-50 border-2 border-zinc-200 hover:border-zinc-400 rounded-xl font-bold text-xs text-zinc-900 shadow-xs transition flex items-center justify-center gap-2.5 disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>Google</span>
              </button>
              <button
                type="button"
                onClick={handleGitHubLogin}
                disabled={loading}
                className="w-full py-3 px-4 bg-zinc-950 hover:bg-black border-2 border-zinc-950 rounded-xl font-bold text-xs text-white shadow-xs transition flex items-center justify-center gap-2.5 disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>
                <span>GitHub</span>
              </button>
            </div>

            {/* Auth Method Switcher Tabs */}
            <div className="grid grid-cols-3 gap-1 bg-zinc-100 p-1 rounded-xl text-[11px] font-bold mb-5">
              {[
                { id: 'password', label: 'Password' },
                { id: 'email_otp', label: 'Email OTP' },
                { id: 'phone_otp', label: 'Phone OTP' }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setLoginMode(tab.id);
                    setAuthError('');
                    setOtpSent(false);
                    setOtpCodeInput('');
                  }}
                  className={`py-2 rounded-lg transition ${
                    loginMode === tab.id ? 'bg-white text-zinc-950 shadow-xs' : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Passwordless Email OTP / Mobile Phone OTP Form */}
            {loginMode !== 'password' ? (
              <form onSubmit={otpSent ? handleVerifyOtpLogin : handleRequestOtpLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    {loginMode === 'phone_otp' ? 'Mobile Phone Number' : 'Email Address'}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                      {loginMode === 'phone_otp' ? <Smartphone className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                    </div>
                    <input
                      type={loginMode === 'phone_otp' ? 'tel' : 'email'}
                      required
                      value={otpIdentifier}
                      onChange={(e) => setOtpIdentifier(e.target.value)}
                      placeholder={loginMode === 'phone_otp' ? '+91 98765 43210' : 'name@example.com'}
                      className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none text-zinc-950 font-medium"
                    />
                  </div>
                </div>

                {otpSent && (
                  <div className="space-y-2">
                    {otpHint && (
                      <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900 font-semibold">
                        Verification OTP Code: <span className="font-mono font-black">{otpHint}</span>
                      </div>
                    )}
                    <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider">
                      Enter 6-Digit OTP
                    </label>
                    <input
                      type="text"
                      required
                      maxLength="6"
                      value={otpCodeInput}
                      onChange={(e) => setOtpCodeInput(e.target.value)}
                      placeholder="123456"
                      className="w-full px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-mono tracking-widest focus:bg-white focus:border-zinc-900 focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>{loading ? 'Please wait...' : otpSent ? 'Verify OTP & Sign In' : 'Send 6-Digit OTP'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 transition text-zinc-950 font-medium"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmail(email || '');
                      setResetStep(1);
                      setShowResetModal(true);
                    }}
                    className="text-[11px] font-bold text-zinc-900 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 transition text-zinc-950 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-zinc-900 rounded border-zinc-300 focus:ring-zinc-500"
                  />
                  <span className="text-xs text-zinc-600">Keep me logged in</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl font-bold text-sm shadow-sm hover:shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Authenticating & Routing...
                  </span>
                ) : (
                  <>
                    <span>Sign In to StudySaathi</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
            )}

            {/* Portals Access Indicator */}
            <div className="mt-5 p-3 rounded-xl bg-zinc-50 border border-zinc-200 text-[11px] text-zinc-600 leading-relaxed">
              <span className="font-bold text-zinc-900">Role Auto-Resolution:</span> Signing in automatically connects you to your authorized dashboard (Aspirant Library, Mentor Studio, or Super Admin Console).
            </div>

          </div>

          <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
            <div>
              Don't have an account?{' '}
              <button
                onClick={() => navigate('signup')}
                className="text-zinc-950 font-bold hover:underline"
              >
                Sign Up as Aspirant
              </button>
            </div>
            <div>
              Want to mentor?{' '}
              <button
                onClick={() => navigate('become-mentor')}
                className="text-zinc-900 font-bold hover:underline"
              >
                Apply as Mentor
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Google Authentication Dialog Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <h3 className="font-bold text-zinc-900 text-sm">Sign in with Google</h3>
              </div>
              <button 
                onClick={() => setShowGoogleModal(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-500">
              Enter your Google name and Gmail address to sign in or register on StudySaathi:
            </p>

            {/* Google Account Entry */}
            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-zinc-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={customGoogleName}
                  onChange={(e) => setCustomGoogleName(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-zinc-700 block mb-1">Google Email</label>
                <input
                  type="email"
                  placeholder="your.email@gmail.com"
                  value={customGoogleEmail}
                  onChange={(e) => setCustomGoogleEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:bg-white focus:border-zinc-900 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!customGoogleEmail.trim()) {
                    showToast('Please enter your Google Email', 'error');
                    return;
                  }
                  handleExecuteGoogleSync({
                    name: customGoogleName.trim() || customGoogleEmail.split('@')[0],
                    email: customGoogleEmail.trim(),
                    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(customGoogleEmail)}`
                  });
                }}
                className="w-full py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition shadow-xs"
              >
                Continue with Google Account
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Forgot / Reset Password Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-zinc-900" />
                <h3 className="font-bold text-zinc-900 text-sm">Reset Account Password</h3>
              </div>
              <button onClick={() => setShowResetModal(false)} className="text-zinc-400 hover:text-zinc-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {resetStep === 1 ? (
              <form onSubmit={handleRequestResetCode} className="space-y-3 text-xs">
                <p className="text-zinc-500">
                  Enter the email address associated with your StudySaathi account to generate a 6-digit verification code.
                </p>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className="w-full px-3 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-900"
                />
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl transition disabled:opacity-50"
                >
                  {resetLoading ? 'Generating Code...' : 'Generate Verification Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmPasswordReset} className="space-y-3 text-xs">
                {issuedCodeHint && (
                  <div className="p-3 rounded-xl bg-zinc-100 border border-zinc-300 text-zinc-900">
                    Your verification code: <span className="font-mono font-black tracking-widest ml-1">{issuedCodeHint}</span>
                  </div>
                )}
                <div>
                  <label className="font-bold text-zinc-700 block mb-1">Verification Code</label>
                  <input
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl font-mono focus:outline-none focus:border-zinc-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-700 block mb-1">New Password (min 6 chars)</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={resetNewPass}
                    onChange={(e) => setResetNewPass(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:outline-none focus:border-zinc-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white font-bold rounded-xl transition disabled:opacity-50"
                >
                  {resetLoading ? 'Updating Password...' : 'Update Password & Return to Login'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

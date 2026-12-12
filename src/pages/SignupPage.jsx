import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import logoImg from '../assets/logo.png';
import { 
  User, 
  Mail, 
  Lock, 
  Eye,
  EyeOff,
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  ShieldCheck, 
  Users, 
  Award,
  X
} from 'lucide-react';
import { isFirebaseConfigured, firebaseSignInWithGoogle, firebaseSignInWithFacebook, firebaseCheckGoogleRedirect, firebaseSignUp, firebaseSendVerificationEmail, firebaseCheckEmailVerified } from '../services/firebase';

export default function SignupPage() {
  const { navigate, goBack, setAuthSession, showToast } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Email Verification Step State
  const [pendingVerification, setPendingVerification] = useState(null); // { user, token, email, otpHint }
  const [verifyOtpInput, setVerifyOtpInput] = useState('');
  const [verifyingEmail, setVerifyingEmail] = useState(false);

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
            handleRouteRole(data.user, data.token || '');
          }
        } catch {}
        setLoading(false);
      }
    });
  }, []);

  // Google Modal State
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  const handleRouteRole = (userData, token = '') => {
    setAuthSession(userData, token);
    showToast(`Welcome to StudySaathi, ${userData.name}!`);
    if (userData.role === 'admin') navigate('admin');
    else if (userData.role === 'mentor') navigate('mentor-dashboard');
    else navigate('home');
  };

  const passwordStrength = password.length === 0 ? 0 : (password.length >= 8 && /[A-Z0-9!@#$%^&*]/.test(password) ? 3 : password.length >= 6 ? 2 : 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match! Please check your input.');
      showToast('Passwords do not match!', 'error');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      showToast('Password is too short', 'error');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          fullName: fullName.trim(), 
          email: email.trim(), 
          password: password.trim() 
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        // Also register in Firebase & trigger Firebase email verification link if configured
        if (isFirebaseConfigured()) {
          firebaseSignUp(email.trim(), password.trim(), fullName.trim()).then((fbRes) => {
            if (fbRes.success) firebaseSendVerificationEmail().catch(() => {});
          }).catch(() => {});
        }
        setPendingVerification({
          user: data.user,
          token: data.token || '',
          email: data.user.email,
          otpHint: data.verificationCodeHint || ''
        });
        showToast('Account created! Enter the 6-digit email verification code.');
      } else {
        setErrorMsg(data.error || 'Registration failed');
        showToast(data.error || 'Registration failed', 'error');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Connection error. Please check if server is running.');
      showToast('Connection error. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignupClick = async () => {
    setErrorMsg('');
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
            handleRouteRole(data.user, data.token || '');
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
          showToast('Google Sign-Up was cancelled', 'info');
          return;
        }
        showToast(fb.message || 'Google Sign-Up failed — use quick Google sync below', 'error');
      }
    }
    setShowGoogleModal(true);
  };

  const handleFacebookSignupClick = async () => {
    setErrorMsg('');
    setLoading(true);
    const fb = await firebaseSignInWithFacebook();
    if (fb.success && fb.user) {
      try {
        const res = await fetch('/api/auth/firebase-sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uid: fb.user.uid,
            email: fb.user.email || `${fb.user.uid}@facebook.studysaathi.in`,
            displayName: fb.user.displayName || 'Facebook Learner',
            photoURL: fb.user.photoURL
          })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          handleRouteRole(data.user, data.token || '');
          setLoading(false);
          return;
        }
      } catch {}
    }
    setLoading(false);
    if (!fb.success && !fb.redirecting) {
      setErrorMsg(fb.message || 'Facebook sign-up requires Facebook provider enabled in Firebase Console.');
    }
  };

  const handleCheckFirebaseLinkVerified = async () => {
    if (!pendingVerification) return;
    setVerifyingEmail(true);
    const isVerified = await firebaseCheckEmailVerified();
    if (isVerified) {
      await fetch('/api/auth/verify-email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingVerification.email, firebaseVerified: true })
      });
      showToast('Google / Firebase email link verified!');
      handleRouteRole({ ...pendingVerification.user, emailVerified: true }, pendingVerification.token);
    } else {
      showToast('Email link not clicked yet — click the link in your inbox or enter the 6-digit code below.', 'info');
    }
    setVerifyingEmail(false);
  };

  const handleVerifySignupOtp = async (e) => {
    e.preventDefault();
    if (!pendingVerification || !verifyOtpInput.trim()) return;
    setVerifyingEmail(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/verify-email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingVerification.email, otp: verifyOtpInput.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Email verified successfully!');
        handleRouteRole({ ...pendingVerification.user, emailVerified: true }, pendingVerification.token);
      } else {
        setErrorMsg(data.error || 'Invalid verification code');
      }
    } catch {
      setErrorMsg('Network error verifying email');
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleResendSignupOtp = async () => {
    if (!pendingVerification) return;
    try {
      const res = await fetch('/api/auth/send-verification-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingVerification.email })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setPendingVerification(prev => ({ ...prev, otpHint: data.verificationCodeHint || prev.otpHint }));
        showToast('New verification code sent!');
      }
    } catch {}
  };

  const handleExecuteGoogleSync = async (googleUser) => {
    setShowGoogleModal(false);
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/auth/google-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: 'google-' + Date.now(),
          email: googleUser.email,
          displayName: googleUser.name,
          photoURL: googleUser.avatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80`
        })
      });
      const data = await res.json();

      if (res.ok && data.success) {
        // Also register in Firebase & trigger Firebase email verification link if configured
        if (isFirebaseConfigured()) {
          firebaseSignUp(email.trim(), password.trim(), fullName.trim()).then((fbRes) => {
            if (fbRes.success) firebaseSendVerificationEmail().catch(() => {});
          }).catch(() => {});
        }
        setPendingVerification({
          user: data.user,
          token: data.token || '',
          email: data.user.email,
          otpHint: data.verificationCodeHint || ''
        });
        showToast('Account created! Enter the 6-digit email verification code.');
      } else {
        setErrorMsg(data.error || 'Could not register with Google.');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Google sign-up failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-zinc-100 bg-arch-grid-light">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl border border-zinc-300 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        
        {/* Left Side: Crisp Charcoal-Indigo Brand Panel (5 cols) */}
        <div className="md:col-span-5 bg-[#1B2124] text-white p-8 flex flex-col justify-between relative overflow-hidden border-b md:border-b-0 md:border-r border-slate-800">
          
          <div>
            {/* Logo */}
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
              <span className="inline-block px-2.5 py-0.5 rounded bg-[#5A4BDA]/20 border border-indigo-400/30 text-indigo-300 text-[10px] font-black uppercase tracking-wider">
                StudySaathi Advantage
              </span>

              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Start Learning Smarter with <span className="text-indigo-400">StudySaathi</span>
              </h2>

              <p className="text-xs text-zinc-300 leading-relaxed">
                Everything you need for UPSC, JEE, NEET, SSC, Banking &amp; Board Exams in one verified ecosystem.
              </p>

              {/* Self-Branding Ad Showcase */}
              <div className="space-y-2.5 pt-2">
                <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-1">
                  <div className="text-xs font-extrabold text-amber-300">1-on-1 Live Mentorship (Starts at ₹0)</div>
                  <p className="text-[11px] text-zinc-400">Connect with rankers via live video, audio &amp; interactive whiteboard.</p>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-1">
                  <div className="text-xs font-extrabold text-teal-300">Saathi Store • New &amp; Used Stationery</div>
                  <p className="text-[11px] text-zinc-400">Exclusive student marketplace for stationery, books &amp; study gear.</p>
                </div>
                <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-1">
                  <div className="text-xs font-extrabold text-indigo-300">Free Chapter Tests &amp; Progress Reports</div>
                  <p className="text-[11px] text-zinc-400">Practice Easy, Medium &amp; Hard NCERT tests with instant analytics.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => navigate('mentors')}
              className="w-full py-2.5 px-4 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2"
            >
              <span>Browse Free &amp; Verified Mentors</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Side: Form (7 cols) */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-2xl font-black text-zinc-950">Create Account</h3>
                <p className="text-xs text-zinc-500 mt-1">
                  Start your exam preparation journey with StudySaathi.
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

            {/* Social OAuth Buttons (Google + Facebook) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
              <button
                type="button"
                onClick={handleGoogleSignupClick}
                disabled={loading}
                className="w-full py-2.5 px-4 bg-white hover:bg-zinc-50 border-2 border-zinc-200 hover:border-zinc-400 rounded-xl font-bold text-xs text-zinc-800 shadow-xs transition flex items-center justify-center gap-2.5 disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>Google</span>
              </button>
              <button
                type="button"
                onClick={handleFacebookSignupClick}
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#1877F2] hover:bg-[#166FE5] border-2 border-[#1877F2] rounded-xl font-bold text-xs text-white shadow-xs transition flex items-center justify-center gap-2.5 disabled:opacity-50"
              >
                <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                <span>Facebook</span>
              </button>
            </div>

            {pendingVerification ? (
              <form onSubmit={handleVerifySignupOtp} className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-4">
                <div>
                  <h4 className="text-base font-black text-zinc-950">Verify Your Email Address</h4>
                  <p className="text-xs text-zinc-600 mt-1">
                    Enter the 6-digit verification code for <strong>{pendingVerification.email}</strong> (we also triggered a Firebase verification email if enabled).
                  </p>
                </div>
                {pendingVerification.otpHint && (
                  <div className="p-2.5 rounded-xl bg-white border border-indigo-200 text-xs font-semibold text-indigo-950">
                    Your 6-Digit Verification Code: <span className="font-mono font-black">{pendingVerification.otpHint}</span>
                  </div>
                )}
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-zinc-900 text-white text-xs font-bold">{errorMsg}</div>
                )}
                <input
                  type="text"
                  required
                  maxLength="6"
                  value={verifyOtpInput}
                  onChange={(e) => setVerifyOtpInput(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full px-4 py-3 bg-white border border-indigo-200 rounded-xl text-sm font-mono tracking-widest focus:outline-none focus:border-[#5A4BDA]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleResendSignupOtp}
                      className="text-xs font-bold text-[#5A4BDA] hover:underline"
                    >
                      Resend Code
                    </button>
                    <button
                      type="button"
                      onClick={handleCheckFirebaseLinkVerified}
                      className="text-xs font-bold text-[#0F766E] hover:underline"
                    >
                      I Clicked Verification Link ✓
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={verifyingEmail}
                    className="px-5 py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold"
                  >
                    {verifyingEmail ? 'Verifying...' : 'Verify & Enter StudySaathi →'}
                  </button>
                </div>
              </form>
            ) : (
            <>

            <div className="relative flex items-center justify-center mb-5">
              <div className="border-t border-zinc-200 w-full"></div>
              <span className="bg-white px-3 text-[11px] text-zinc-400 font-bold uppercase tracking-wider shrink-0">
                Or register with email
              </span>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs font-bold animate-in fade-in">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 transition text-zinc-950 font-medium"
                  />
                </div>
              </div>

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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    Password
                  </label>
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
                      className="w-full pl-10 pr-9 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 transition text-zinc-950 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-zinc-700 uppercase tracking-wider mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-9 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:bg-white focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 transition text-zinc-950 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-700"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {password && (
                <div className="space-y-1">
                  <div className="flex gap-1.5">
                    {[1, 2, 3].map(level => (
                      <div
                        key={level}
                        className={`h-1 flex-1 rounded-full transition ${
                          passwordStrength >= level
                            ? (passwordStrength === 3 ? 'bg-black' : passwordStrength === 2 ? 'bg-zinc-700' : 'bg-zinc-400')
                            : 'bg-zinc-200'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-semibold text-zinc-500">
                    <span>
                      Password Strength: {passwordStrength === 3 ? 'Strong' : passwordStrength === 2 ? 'Good' : 'Too short (min 6 chars)'}
                    </span>
                    {confirmPassword && (
                      <span className={password === confirmPassword ? 'text-zinc-950 font-bold' : 'text-zinc-500'}>
                        {password === confirmPassword ? 'Passwords match ✓' : 'Passwords do not match'}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl font-bold text-sm shadow-sm hover:shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Creating Account...
                  </span>
                ) : (
                  <>
                    <span>Complete Registration</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
            </>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-zinc-100 text-center text-xs text-zinc-500">
            Already have an account?{' '}
            <button
              onClick={() => navigate('login')}
              className="text-zinc-950 font-bold hover:underline"
            >
              Sign In
            </button>
          </div>
        </div>

      </div>

      {/* Google OAuth Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <h3 className="font-bold text-zinc-900 text-sm">Sign up with Google</h3>
              </div>
              <button 
                onClick={() => setShowGoogleModal(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-500">
              Enter your Google account details to register on StudySaathi:
            </p>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="Full Name"
                value={customGoogleName}
                onChange={(e) => setCustomGoogleName(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:bg-white focus:border-zinc-900 focus:outline-none"
              />
              <input
                type="email"
                placeholder="Gmail Address"
                value={customGoogleEmail}
                onChange={(e) => setCustomGoogleEmail(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-xs focus:bg-white focus:border-zinc-900 focus:outline-none"
              />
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
                className="w-full py-2.5 bg-[#5A4BDA] hover:bg-[#4938C7] text-white rounded-xl text-xs font-bold transition"
              >
                Sign up with Google Account
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

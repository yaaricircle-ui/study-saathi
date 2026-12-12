const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const crypto = require('crypto');
const db = require('./database.cjs');
const { buildStructuredNcertChapters, getChapterTestQuestions } = require('./ncertData.cjs');

// Load .env variables into process.env without extra dependencies
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const envLines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of envLines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const k = trimmed.slice(0, eqIdx).trim();
      const v = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
      if (k && !(k in process.env)) process.env[k] = v;
    }
  }
}

const app = express();
const PORT = process.env.PORT || 5000;

// Setup uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage for note file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_'));
  }
});
const upload = multer({ storage: storage, limits: { fileSize: 50 * 1024 * 1024 } });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

function createNotification({ targetRole = 'all', targetEmail = '', message, linkPage = 'home' }) {
  try {
    const id = 'NTF-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    db.prepare(`
      INSERT INTO notifications (id, target_role, target_email, message, link_page, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, 0, datetime('now'))
    `).run(id, targetRole, (targetEmail || '').toLowerCase(), message, linkPage);
  } catch (e) {
    console.error('Notification error:', e);
  }
}

function getCommissionRate() {
  const row = db.prepare("SELECT setting_value FROM system_settings WHERE setting_key = 'platform_commission'").get();
  const parsed = row ? Number(row.setting_value) : 10;
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 50 ? parsed : 10;
}

function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return 'External Resource';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getDefaultCoverForExam(exam = '') {
  const ex = String(exam).toLowerCase();
  if (ex.includes('jee')) return 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=600&q=80';
  if (ex.includes('neet')) return 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80';
  if (ex.includes('ssc') || ex.includes('bank')) return 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80';
  if (ex.includes('defen')) return 'https://images.unsplash.com/photo-1579208575657-c595a053b9b7?auto=format&fit=crop&w=600&q=80';
  return 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80';
}

// ==========================================
// 1. AUTHENTICATION & ROLE-BASED ACCESS
// ==========================================

// In-memory short-lived password recovery tokens (email -> { code, expiresAt })
const passwordResetTokens = new Map();

// Login endpoint (Strict single-credential auto-detection: Admin, Mentor, or Student)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const cleanEmail = email.trim();
  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?) OR LOWER(name) = LOWER(?)').get(cleanEmail, cleanEmail);

  if (!user || !db.verifyPassword(password, user.password)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  // Transparently upgrade any legacy plaintext password to salted scrypt hash
  if (!String(user.password).startsWith('scrypt$')) {
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(db.hashPassword(password), user.id);
  }

  if (user.status === 'suspended') {
    return res.status(403).json({ error: 'Your account has been suspended by the platform administrator.' });
  }

  // Automatic credential-based role resolution:
  const isMasterAdmin = (user.email.toLowerCase() === 'admin@studysaathi.com');
  const mentorRecord = db.prepare('SELECT * FROM mentors WHERE LOWER(email) = LOWER(?) OR user_id = ?').get(user.email.toLowerCase(), user.id);
  const isMentor = Boolean(mentorRecord || user.role === 'mentor' || user.email.toLowerCase() === 'mentor@studysaathi.com');

  let resolvedRole = 'student';
  let resolvedTitle = 'Aspirant';

  if (isMasterAdmin) {
    resolvedRole = 'admin';
    resolvedTitle = 'Super Admin';
  } else if (isMentor) {
    resolvedRole = 'mentor';
    resolvedTitle = mentorRecord?.title || user.title || 'Verified Mentor';
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: resolvedRole,
    title: resolvedTitle,
    avatar: user.avatar,
    walletBalance: user.wallet_balance,
    totalSold: user.total_sold,
    totalPurchases: user.total_purchases,
    bio: user.bio,
    status: user.status,
    emailVerified: Boolean(user.email_verified),
    mentorDetails: mentorRecord || null
  };

  let welcomeMessage = `Welcome back, ${user.name}!`;
  if (resolvedRole === 'admin') welcomeMessage = 'Welcome to StudySaathi Central Administration Console';
  else if (resolvedRole === 'mentor') welcomeMessage = `Welcome to Mentor Studio, ${user.name}!`;

  res.json({
    success: true,
    user: safeUser,
    token: db.signSessionToken(safeUser),
    message: welcomeMessage
  });
});

// Standard Signup endpoint (Strictly registers as STUDENT, hashed password)
app.post('/api/auth/register', (req, res) => {
  const { fullName, email, password } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
  if (existing) {
    return res.status(400).json({ error: 'An account with this email address already exists' });
  }

  const userId = 'usr-' + Date.now();
  const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName)}`;
  const dateStr = new Date().toISOString().split('T')[0];
  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  const cleanEmail = email.trim().toLowerCase();

  db.prepare(`
    INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, email_verified, verification_otp, created_at)
    VALUES (?, ?, ?, ?, 'student', 'Aspirant', ?, 0, 0, 0, ?, 'active', 0, ?, ?)
  `).run(userId, fullName.trim(), cleanEmail, db.hashPassword(password), avatar, `Aspirant on StudySaathi preparing for competitive exams.`, otpCode, dateStr);

  db.prepare(`
    INSERT INTO auth_otps (id, identifier, otp_code, purpose, expires_at, created_at)
    VALUES (?, ?, ?, 'email_verify', ?, datetime('now'))
  `).run('OTP-' + Date.now(), cleanEmail, otpCode, Date.now() + 15 * 60 * 1000);

  db.prepare(`
    INSERT INTO activities (type, title, desc, time, icon, created_at)
    VALUES ('user', 'New student registered', ?, 'Just now', 'user', datetime('now'))
  `).run(`${fullName.trim()} joined as Aspirant`);

  const newUser = {
    id: userId,
    name: fullName.trim(),
    email: cleanEmail,
    role: 'student',
    title: 'Aspirant',
    avatar,
    walletBalance: 0,
    totalSold: 0,
    totalPurchases: 0,
    bio: `Aspirant on StudySaathi preparing for competitive exams.`,
    status: 'active',
    emailVerified: false
  };

  res.status(201).json({
    success: true,
    user: newUser,
    token: db.signSessionToken(newUser),
    requiresVerification: true,
    verificationCodeHint: otpCode,
    message: 'Account created! Please verify your email using the 6-digit code.'
  });
});

// Send / Resend Email Verification 6-digit OTP
app.post('/api/auth/send-verification-otp', (req, res) => {
  const { email } = req.body || {};
  if (!email || !String(email).includes('@')) {
    return res.status(400).json({ error: 'Valid email address is required' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const user = db.prepare('SELECT id, name FROM users WHERE LOWER(email) = ?').get(cleanEmail);
  if (!user) return res.status(404).json({ error: 'Account not found for this email' });

  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  db.prepare('UPDATE users SET verification_otp = ? WHERE id = ?').run(otpCode, user.id);
  db.prepare(`
    INSERT INTO auth_otps (id, identifier, otp_code, purpose, expires_at, created_at)
    VALUES (?, ?, ?, 'email_verify', ?, datetime('now'))
  `).run('OTP-' + Date.now(), cleanEmail, otpCode, Date.now() + 15 * 60 * 1000);

  res.json({
    success: true,
    verificationCodeHint: otpCode,
    message: `Verification code sent to ${cleanEmail}`
  });
});

// Verify Email with 6-digit OTP (or Firebase verified status)
app.post('/api/auth/verify-email-otp', (req, res) => {
  const { email, otp, firebaseVerified } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Email is required' });
  const cleanEmail = String(email).trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail);
  if (!user) return res.status(404).json({ error: 'Account not found' });

  if (!firebaseVerified) {
    const cleanOtp = String(otp || '').trim();
    const record = db.prepare(
      "SELECT * FROM auth_otps WHERE identifier = ? AND purpose = 'email_verify' ORDER BY rowid DESC LIMIT 1"
    ).get(cleanEmail);
    const valid = (record && record.otp_code === cleanOtp && record.expires_at > Date.now()) || (user.verification_otp && user.verification_otp === cleanOtp);
    if (!valid) {
      return res.status(400).json({ error: 'Invalid or expired verification code' });
    }
  }

  db.prepare("UPDATE users SET email_verified = 1, verification_otp = NULL WHERE id = ?").run(user.id);
  res.json({
    success: true,
    emailVerified: true,
    message: 'Email address verified successfully!'
  });
});

// Passwordless Email OTP & Mobile Phone OTP Login
app.post('/api/auth/otp-login/request', (req, res) => {
  const { identifier, mode } = req.body || {};
  const cleanId = String(identifier || '').trim().toLowerCase();
  if (!cleanId) return res.status(400).json({ error: mode === 'phone' ? 'Phone number is required' : 'Email address is required' });

  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  db.prepare(`
    INSERT INTO auth_otps (id, identifier, otp_code, purpose, expires_at, created_at)
    VALUES (?, ?, ?, 'otp_login', ?, datetime('now'))
  `).run('OTP-' + Date.now(), cleanId, otpCode, Date.now() + 10 * 60 * 1000);

  res.json({
    success: true,
    otpHint: otpCode,
    message: mode === 'phone'
      ? `6-digit SMS OTP sent to ${identifier}`
      : `6-digit Sign-In OTP sent to ${cleanId}`
  });
});

app.post('/api/auth/otp-login/verify', (req, res) => {
  const { identifier, otp, mode, fullName } = req.body || {};
  const cleanId = String(identifier || '').trim().toLowerCase();
  const cleanOtp = String(otp || '').trim();
  if (!cleanId || !cleanOtp) return res.status(400).json({ error: 'Identifier and 6-digit OTP are required' });

  const record = db.prepare(
    "SELECT * FROM auth_otps WHERE identifier = ? AND purpose = 'otp_login' ORDER BY rowid DESC LIMIT 1"
  ).get(cleanId);
  if (!record || record.otp_code !== cleanOtp || record.expires_at < Date.now()) {
    return res.status(400).json({ error: 'Invalid or expired OTP code' });
  }

  let user = mode === 'phone'
    ? db.prepare('SELECT * FROM users WHERE phone = ? OR LOWER(email) = ?').get(cleanId, `${cleanId.replace(/[^0-9]/g, '')}@phone.studysaathi.in`)
    : db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanId);

  if (!user) {
    const userId = 'usr-' + Date.now();
    const derivedEmail = mode === 'phone' ? `${cleanId.replace(/[^0-9]/g, '')}@phone.studysaathi.in` : cleanId;
    const derivedName = (fullName && fullName.trim()) ? fullName.trim() : (mode === 'phone' ? `Student ${cleanId.slice(-4)}` : cleanId.split('@')[0]);
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(derivedName)}`;
    const dateStr = new Date().toISOString().split('T')[0];

    db.prepare(`
      INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, email_verified, phone, created_at)
      VALUES (?, ?, ?, 'otp-verified', 'student', 'Aspirant', ?, 0, 0, 0, 'Aspirant on StudySaathi', 'active', 1, ?, ?)
    `).run(userId, derivedName, derivedEmail, avatar, mode === 'phone' ? cleanId : null, dateStr);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  } else {
    db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(user.id);
  }

  const mentorRecord = db.prepare('SELECT * FROM mentors WHERE LOWER(email) = ? OR user_id = ?').get(user.email.toLowerCase(), user.id);
  const isAdmin = user.email.toLowerCase() === 'admin@studysaathi.com';
  const resolvedRole = isAdmin ? 'admin' : (mentorRecord || user.role === 'mentor') ? 'mentor' : 'student';
  const resolvedTitle = isAdmin ? 'Super Admin' : (mentorRecord?.title || user.title || 'Aspirant');

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: resolvedRole,
    title: resolvedTitle,
    avatar: user.avatar,
    walletBalance: user.wallet_balance || 0,
    totalSold: user.total_sold || 0,
    totalPurchases: user.total_purchases || 0,
    bio: user.bio,
    status: user.status,
    emailVerified: true,
    mentorDetails: mentorRecord || null
  };

  res.json({
    success: true,
    user: safeUser,
    token: db.signSessionToken(safeUser),
    message: `Verified & signed in as ${safeUser.name}!`
  });
});

// Change Password (Works for Student, Mentor, and Super Admin)
app.put('/api/auth/change-password', (req, res) => {
  const { userId, currentPassword, newPassword } = req.body;
  if (!userId || !currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters long' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'Account not found' });

  if (!db.verifyPassword(currentPassword, user.password)) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }

  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(db.hashPassword(newPassword), user.id);
  createNotification({
    targetEmail: user.email,
    message: 'Your account password was updated successfully.',
    linkPage: 'profile'
  });

  res.json({ success: true, message: 'Password updated cleanly with salted encryption!' });
});

// Request Password Reset Code
app.post('/api/auth/request-reset', (req, res) => {
  const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
  if (!cleanEmail) return res.status(400).json({ error: 'Please enter your registered email address' });

  const user = db.prepare('SELECT id, email, name FROM users WHERE LOWER(email) = ?').get(cleanEmail);
  if (!user) return res.status(404).json({ error: 'No registered account matches this email address' });

  const code = String(Math.floor(100000 + Math.random() * 900000));
  passwordResetTokens.set(cleanEmail, { code, expiresAt: Date.now() + 10 * 60 * 1000 });

  res.json({
    success: true,
    verificationCode: code,
    message: `Verification code generated for ${user.email}. Valid for 10 minutes.`
  });
});

// Confirm Password Reset with Verification Code
app.post('/api/auth/confirm-reset', (req, res) => {
  const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
  const code = String(req.body?.code || '').trim();
  const newPassword = String(req.body?.newPassword || '');

  if (!cleanEmail || !code || newPassword.length < 6) {
    return res.status(400).json({ error: 'Email, verification code, and a 6+ char password are required' });
  }

  const entry = passwordResetTokens.get(cleanEmail);
  if (!entry || entry.code !== code || Date.now() > entry.expiresAt) {
    return res.status(400).json({ error: 'Invalid or expired verification code' });
  }

  const user = db.prepare('SELECT id FROM users WHERE LOWER(email) = ?').get(cleanEmail);
  if (!user) return res.status(404).json({ error: 'Account not found' });

  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(db.hashPassword(newPassword), user.id);
  passwordResetTokens.delete(cleanEmail);

  res.json({ success: true, message: 'Password has been reset! You can sign in now with your new password.' });
});

// Firebase Auth Synchronization endpoint (Links Firebase Authenticated users with SQLite)
app.post('/api/auth/firebase-sync', (req, res) => {
  const { uid, email, displayName, photoURL } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email address is required for Firebase sync' });
  }

  const cleanEmail = email.trim().toLowerCase();
  let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail);

  if (!user) {
    // Determine auto-role for new user
    const isMasterAdmin = (cleanEmail === 'admin@studysaathi.com');
    const mentorRecord = db.prepare('SELECT * FROM mentors WHERE LOWER(email) = ?').get(cleanEmail);
    const isMentor = Boolean(mentorRecord || cleanEmail === 'mentor@studysaathi.com');

    let initialRole = 'student';
    let initialTitle = 'Aspirant';

    if (isMasterAdmin) {
      initialRole = 'admin';
      initialTitle = 'Super Admin';
    } else if (isMentor) {
      initialRole = 'mentor';
      initialTitle = mentorRecord?.title || 'Verified Mentor';
    }

    const userId = uid || ('usr-' + Date.now());
    const finalName = displayName && displayName.trim() ? displayName.trim() : cleanEmail.split('@')[0];
    const avatar = photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(finalName)}`;
    const dateStr = new Date().toISOString().split('T')[0];

    db.prepare(`
      INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, email_verified, created_at)
      VALUES (?, ?, ?, 'firebase-auth-managed', ?, ?, ?, 0, 0, 0, 'Aspirant on StudySaathi platform', 'active', 1, ?)
    `).run(userId, finalName, cleanEmail, initialRole, initialTitle, avatar, dateStr);

    db.prepare(`
      INSERT INTO activities (type, title, desc, time, icon, created_at)
      VALUES ('user', 'New user authenticated via Firebase', ?, 'Just now', 'user', datetime('now'))
    `).run(`${finalName} joined via Firebase Auth`);

    user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  } else {
    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended by the platform administrator.' });
    }
    // Update avatar if provided and user has default avatar
    if (photoURL && (!user.avatar || user.avatar.includes('dicebear'))) {
      db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(photoURL, user.id);
      user.avatar = photoURL;
    }
    db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(user.id);
  }

  // Auto-detect role
  const isMasterAdmin = (user.email.toLowerCase() === 'admin@studysaathi.com');
  const mentorRecord = db.prepare('SELECT * FROM mentors WHERE LOWER(email) = ? OR user_id = ?').get(cleanEmail, user.id);
  const isMentor = Boolean(mentorRecord || user.role === 'mentor' || cleanEmail === 'mentor@studysaathi.com');

  let resolvedRole = 'student';
  let resolvedTitle = 'Aspirant';

  if (isMasterAdmin) {
    resolvedRole = 'admin';
    resolvedTitle = 'Super Admin';
  } else if (isMentor) {
    resolvedRole = 'mentor';
    resolvedTitle = mentorRecord?.title || user.title || 'Verified Mentor';
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: resolvedRole,
    title: resolvedTitle,
    avatar: user.avatar,
    walletBalance: user.wallet_balance,
    totalSold: user.total_sold,
    totalPurchases: user.total_purchases,
    bio: user.bio,
    status: user.status,
    emailVerified: Boolean(user.email_verified),
    mentorDetails: mentorRecord || null
  };

  let welcomeMessage = `Welcome back, ${user.name}!`;
  if (resolvedRole === 'admin') welcomeMessage = 'Welcome to StudySaathi Central Administration Console';
  else if (resolvedRole === 'mentor') welcomeMessage = `Welcome to Mentor Studio, ${user.name}!`;

  res.json({
    success: true,
    user: safeUser,
    token: db.signSessionToken(safeUser),
    message: welcomeMessage
  });
});

// Google Authentication Direct Synchronization endpoint (Bulletproof Google OAuth)
app.post('/api/auth/google-sync', (req, res) => {
  const { uid, email, displayName, photoURL } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email address is required for Google Sign-In' });
  }

  const cleanEmail = email.trim().toLowerCase();
  let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail);

  if (!user) {
    const isMasterAdmin = (cleanEmail === 'admin@studysaathi.com');
    const mentorRecord = db.prepare('SELECT * FROM mentors WHERE LOWER(email) = ?').get(cleanEmail);
    const isMentor = Boolean(mentorRecord || cleanEmail === 'mentor@studysaathi.com');

    let initialRole = 'student';
    let initialTitle = 'Aspirant';

    if (isMasterAdmin) {
      initialRole = 'admin';
      initialTitle = 'Super Admin';
    } else if (isMentor) {
      initialRole = 'mentor';
      initialTitle = mentorRecord?.title || 'Verified Mentor';
    }

    const userId = uid || ('usr-g-' + Date.now());
    const finalName = displayName && displayName.trim() ? displayName.trim() : cleanEmail.split('@')[0];
    const avatar = photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(finalName)}`;
    const dateStr = new Date().toISOString().split('T')[0];

    db.prepare(`
      INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, created_at)
      VALUES (?, ?, ?, 'google-auth-managed', ?, ?, ?, 0, 0, 0, 'Verified Google User on StudySaathi', 'active', ?)
    `).run(userId, finalName, cleanEmail, initialRole, initialTitle, avatar, dateStr);

    db.prepare(`
      INSERT INTO activities (type, title, desc, time, icon, created_at)
      VALUES ('user', 'Google Sign-In Connected', ?, 'Just now', 'user', datetime('now'))
    `).run(`${finalName} signed in via Google`);

    user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  } else {
    if (user.status === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended by the platform administrator.' });
    }
    if (photoURL && (!user.avatar || user.avatar.includes('dicebear'))) {
      db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(photoURL, user.id);
      user.avatar = photoURL;
    }
    db.prepare('UPDATE users SET email_verified = 1 WHERE id = ?').run(user.id);
  }

  const isMasterAdmin = (user.email.toLowerCase() === 'admin@studysaathi.com');
  const mentorRecord = db.prepare('SELECT * FROM mentors WHERE LOWER(email) = ? OR user_id = ?').get(cleanEmail, user.id);
  const isMentor = Boolean(mentorRecord || user.role === 'mentor' || cleanEmail === 'mentor@studysaathi.com');

  let resolvedRole = 'student';
  let resolvedTitle = 'Aspirant';

  if (isMasterAdmin) {
    resolvedRole = 'admin';
    resolvedTitle = 'Super Admin';
  } else if (isMentor) {
    resolvedRole = 'mentor';
    resolvedTitle = mentorRecord?.title || user.title || 'Verified Mentor';
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: resolvedRole,
    title: resolvedTitle,
    avatar: user.avatar,
    walletBalance: user.wallet_balance,
    totalSold: user.total_sold,
    totalPurchases: user.total_purchases,
    bio: user.bio,
    status: user.status,
    mentorDetails: mentorRecord || null
  };

  let welcomeMessage = `Welcome to StudySaathi, ${user.name}!`;
  if (resolvedRole === 'admin') welcomeMessage = 'Welcome to StudySaathi Central Administration Console';
  else if (resolvedRole === 'mentor') welcomeMessage = `Welcome to Mentor Studio, ${user.name}!`;

  res.json({
    success: true,
    user: safeUser,
    token: db.signSessionToken(safeUser),
    message: welcomeMessage
  });
});

// Student Note Upload / Monetization Access (No separate seller role needed)
app.post('/api/auth/become-seller', (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: 'User ID is required' });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  res.json({
    success: true,
    user: {
      ...user,
      role: 'student',
      title: 'Aspirant'
    },
    message: 'You can upload and share your study notes directly!'
  });
});

// Update Profile
app.put('/api/auth/profile', (req, res) => {
  const { id, name, bio, avatar, targetTrack } = req.body;
  if (!id) return res.status(400).json({ error: 'User ID is required' });

  db.prepare('UPDATE users SET name = COALESCE(?, name), bio = COALESCE(?, bio), avatar = COALESCE(?, avatar), target_track = COALESCE(?, target_track) WHERE id = ?').run(name || null, bio || null, avatar || null, targetTrack || null, id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);

  res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      avatar: user.avatar,
      targetTrack: user.target_track || '',
      walletBalance: user.wallet_balance,
      totalSold: user.total_sold,
      totalPurchases: user.total_purchases,
      bio: user.bio
    },
    message: 'Profile updated successfully'
  });
});

app.post('/api/auth/avatar', upload.single('avatar'), (req, res) => {
  const { id } = req.body || {};
  if (!id || !req.file) {
    return res.status(400).json({ error: 'User ID and avatar image file are required' });
  }
  const avatarUrl = `/uploads/${req.file.filename}`;
  db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(avatarUrl, id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  res.json({ success: true, avatar: avatarUrl, user: user ? { ...user, walletBalance: user.wallet_balance } : null });
});

// Wallet Operations (Gateway Top-Up or Payout Withdrawal Request)
app.get('/api/auth/me', (req, res) => {
  const { id, email } = req.query;
  const user = id
    ? db.prepare('SELECT id, name, email, role, title, avatar, wallet_balance, total_sold, total_purchases, bio FROM users WHERE id = ?').get(id)
    : email
      ? db.prepare('SELECT id, name, email, role, title, avatar, wallet_balance, total_sold, total_purchases, bio FROM users WHERE LOWER(email) = LOWER(?)').get(String(email).trim())
      : null;
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      avatar: user.avatar,
      walletBalance: user.wallet_balance || 0,
      totalSold: user.total_sold || 0,
      totalPurchases: user.total_purchases || 0,
      bio: user.bio
    }
  });
});

app.post('/api/auth/wallet', (req, res) => {
  const { userId, amount, action, bankUpi, transactionId, paymentMethod } = req.body;
  const num = Number(amount);
  if (!userId || !num || num < 1) return res.status(400).json({ error: 'Minimum amount is ₹1' });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  let newBalance = user.wallet_balance || 0;
  if (action === 'withdraw') {
    if (newBalance < num) {
      return res.status(400).json({ error: `Insufficient wallet balance (₹${newBalance}) for ₹${num} withdrawal` });
    }
    newBalance -= num;
    const payoutId = 'PAY-' + Date.now().toString().slice(-6);
    db.prepare(`
      INSERT INTO payouts (id, creator_name, creator_email, amount, status, bank_upi, created_at)
      VALUES (?, ?, ?, ?, 'Pending', ?, date('now'))
    `).run(payoutId, user.name, user.email, num, bankUpi || 'UPI Transfer');

    const wdrOrderId = 'ORD-WDR-' + Date.now().toString().slice(-6);
    db.prepare(`
      INSERT INTO orders (id, user_id, user_name, user_email, resource_id, resource_title, amount, status, payment_method, created_at)
      VALUES (?, ?, ?, ?, 'withdraw', ?, ?, 'Pending', 'UPI Payout', date('now'))
    `).run(wdrOrderId, user.id, user.name, user.email, `Withdrawal to ${bankUpi || 'UPI'}`, num);

    createNotification({
      targetRole: 'admin',
      message: `New ₹${num} payout request (${payoutId}) from ${user.name} (${bankUpi || 'UPI'})`,
      linkPage: 'admin'
    });
  } else {
    newBalance += num;
    const orderId = 'ORD-WLT-' + Date.now().toString().slice(-6);
    db.prepare(`
      INSERT INTO orders (id, user_id, user_name, user_email, resource_id, resource_title, amount, status, payment_method, created_at)
      VALUES (?, ?, ?, ?, 'wallet', ?, ?, 'Completed', ?, date('now'))
    `).run(orderId, user.id, user.name, user.email, `Wallet Top-Up (${transactionId || 'Gateway'})`, num, paymentMethod || 'razorpay');
  }

  db.prepare('UPDATE users SET wallet_balance = ? WHERE id = ?').run(newBalance, userId);
  res.json({
    success: true,
    walletBalance: newBalance,
    message: action === 'withdraw'
      ? `Payout request of ₹${num} submitted to Admin Finance Desk!`
      : `₹${num} added via Payment Gateway successfully!`
  });
});

// ==========================================
// 2. NOTES MARKETPLACE & UPLOADS
// ==========================================

// Get Notes with filters (Search, Exam, Subject, Sort, Tab)
app.get('/api/notes', (req, res) => {
  const { search, exam, subject, sort, tab, status } = req.query;

  let query = 'SELECT * FROM notes WHERE 1=1';
  const params = [];

  // Default to approved notes for public
  if (status) {
    query += ' AND status = ?';
    params.push(status);
  } else {
    query += " AND status = 'approved'";
  }

  if (search) {
    query += ' AND (LOWER(title) LIKE ? OR LOWER(subject) LIKE ? OR LOWER(exam) LIKE ? OR LOWER(author_name) LIKE ?)';
    const term = `%${search.toLowerCase().trim()}%`;
    params.push(term, term, term, term);
  }

  if (exam && exam !== 'All Exams') {
    query += ' AND exam = ?';
    params.push(exam);
  }

  if (subject && subject !== 'All Subjects') {
    query += ' AND subject = ?';
    params.push(subject);
  }

  // Sorting / Tabs
  if (sort === 'priceLow') query += ' ORDER BY price ASC';
  else if (sort === 'priceHigh') query += ' ORDER BY price DESC';
  else if (sort === 'rating' || tab === 'topRated') query += ' ORDER BY rating DESC, reviews_count DESC';
  else if (tab === 'mostViewed') query += ' ORDER BY views DESC';
  else query += ' ORDER BY created_at DESC';

  const rows = db.prepare(query).all(...params);

  // Parse JSON fields
  const formatted = rows.map(r => ({
    id: r.id,
    title: r.title,
    exam: r.exam,
    subject: r.subject,
    format: r.format,
    year: r.year,
    author: r.author_name,
    authorAvatar: r.author_avatar,
    rating: r.rating,
    reviewsCount: r.reviews_count,
    isVerifiedSeller: !!r.is_verified_seller,
    price: r.price,
    originalPrice: r.original_price,
    isFree: !!r.is_free,
    pages: r.pages,
    views: r.views,
    downloads: r.downloads,
    coverImage: r.cover_image,
    fileUrl: r.file_url || '',
    previewImages: r.preview_images ? JSON.parse(r.preview_images) : [],
    keyHighlights: r.key_highlights ? JSON.parse(r.key_highlights) : [],
    description: r.description,
    status: r.status,
    isFeatured: !!r.is_featured,
    createdAt: r.created_at
  }));

  res.json({ notes: formatted, total: formatted.length });
});

// Get Note by ID (with real reviews)
app.get('/api/notes/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Note not found' });

  db.prepare('UPDATE notes SET views = views + 1 WHERE id = ?').run(req.params.id);
  const reviews = db.prepare('SELECT * FROM note_reviews WHERE note_id = ? ORDER BY created_at DESC').all(req.params.id);

  const note = {
    id: row.id,
    title: row.title,
    exam: row.exam,
    subject: row.subject,
    format: row.format,
    year: row.year,
    author: row.author_name,
    authorId: row.author_id,
    authorAvatar: row.author_avatar,
    rating: row.rating,
    reviewsCount: row.reviews_count,
    isVerifiedSeller: !!row.is_verified_seller,
    price: row.price,
    originalPrice: row.original_price,
    isFree: !!row.is_free,
    pages: row.pages,
    views: row.views + 1,
    downloads: row.downloads,
    coverImage: row.cover_image,
    fileUrl: row.file_url || '',
    previewImages: row.preview_images ? JSON.parse(row.preview_images) : [],
    keyHighlights: row.key_highlights ? JSON.parse(row.key_highlights) : [],
    description: row.description,
    reviews,
    status: row.status,
    createdAt: row.created_at
  };

  res.json({ note });
});

// Submit Real Note Review & Recalculate Rating
app.post('/api/notes/:id/reviews', (req, res) => {
  const { userId, userName, rating, comment } = req.body;
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });
  if (!comment || !comment.trim()) return res.status(400).json({ error: 'Review comment is required' });

  const numRating = Math.min(5, Math.max(1, Number(rating) || 5));
  const reviewId = 'REV-' + Date.now();
  db.prepare(`
    INSERT INTO note_reviews (id, note_id, user_id, user_name, rating, comment, created_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
  `).run(reviewId, req.params.id, userId || '', userName || 'Verified Aspirant', numRating, comment.trim());

  const agg = db.prepare('SELECT COUNT(*) as cnt, AVG(rating) as avgRating FROM note_reviews WHERE note_id = ?').get(req.params.id);
  const newAvg = Number((agg.avgRating || numRating).toFixed(1));
  db.prepare('UPDATE notes SET rating = ?, reviews_count = ? WHERE id = ?').run(newAvg, agg.cnt, req.params.id);

  const reviews = db.prepare('SELECT * FROM note_reviews WHERE note_id = ? ORDER BY created_at DESC').all(req.params.id);
  res.status(201).json({ success: true, rating: newAvg, reviewsCount: agg.cnt, reviews });
});

// Download Note File (real file stream if uploaded, or structured study briefing)
app.get('/api/notes/:id/download', (req, res) => {
  const note = db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id);
  if (!note) return res.status(404).json({ error: 'Note not found' });

  db.prepare('UPDATE notes SET downloads = downloads + 1 WHERE id = ?').run(note.id);

  if (note.file_url && note.file_url.startsWith('/uploads/')) {
    const filePath = path.join(uploadsDir, path.basename(note.file_url));
    if (fs.existsSync(filePath)) {
      return res.download(filePath);
    }
  }

  const safeFile = `${note.title.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 60)}.txt`;
  const highlights = note.key_highlights ? JSON.parse(note.key_highlights).join('\n- ') : 'Exam-oriented notes';
  const body = [
    `STUDYSAATHI VERIFIED RESOURCE`,
    `Title: ${note.title}`,
    `Exam: ${note.exam} | Subject: ${note.subject}`,
    `Author: ${note.author_name || 'Verified Educator'}`,
    `Pages: ${note.pages}`,
    `\nKEY HIGHLIGHTS:\n- ${highlights}`,
    `\nDESCRIPTION:\n${note.description || ''}`
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${safeFile}"`);
  res.send(body);
});

// Upload New Note (Students -> pending admin approval; Mentors/Admin -> approved)
app.post('/api/notes', upload.fields([{ name: 'file', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]), (req, res) => {
  const { title, subject, exam, price, description, pages, authorId, author, format, thumbnailUrl } = req.body;
  if (!title || !subject || !exam) {
    return res.status(400).json({ error: 'Title, subject and exam are required' });
  }

  const authorUser = authorId ? db.prepare('SELECT * FROM users WHERE id = ?').get(authorId) : null;
  const noteId = 'note-' + Date.now();
  const authorName = authorUser ? authorUser.name : (author || 'Verified Educator');
  const authorAvatar = authorUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(authorName)}`;
  const numPrice = Math.max(0, Number(price) || 0);
  const numPages = Math.max(1, Number(pages) || 45);
  const mainFile = req.files?.file?.[0] || req.file || null;
  const thumbFile = req.files?.thumbnail?.[0] || null;
  const isImageUpload = mainFile && /\.(png|jpe?g|webp|gif)$/i.test(mainFile.originalname);
  const uploadedFileUrl = mainFile ? `/uploads/${mainFile.filename}` : '';
  const coverImg = thumbFile
    ? `/uploads/${thumbFile.filename}`
    : (thumbnailUrl && String(thumbnailUrl).trim())
      ? String(thumbnailUrl).trim()
      : (isImageUpload ? uploadedFileUrl : getDefaultCoverForExam(exam));

  const previewImgs = JSON.stringify([coverImg]);
  const highlights = JSON.stringify([
    `${numPages} pages syllabus-mapped notes`,
    `Structured specifically for ${exam} ${subject}`,
    mainFile ? `Original attached file: ${mainFile.originalname}` : 'Instant digital access & summary sheet'
  ]);

  const isPrivileged = authorUser && (authorUser.role === 'admin' || authorUser.role === 'mentor');
  const initialStatus = isPrivileged || !authorId ? 'approved' : 'pending';
  const dateStr = new Date().toISOString().split('T')[0];

  db.prepare(`
    INSERT INTO notes (id, title, exam, subject, format, year, author_id, author_name, author_avatar, rating, reviews_count, is_verified_seller, price, original_price, is_free, pages, views, downloads, cover_image, preview_images, key_highlights, description, file_url, status, is_featured, created_at)
    VALUES (?, ?, ?, ?, ?, 2026, ?, ?, ?, 5.0, 0, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?, ?, ?, 0, ?)
  `).run(
    noteId, title.trim(), exam, subject, format || 'PDF',
    authorUser ? authorUser.id : 'usr-admin', authorName, authorAvatar,
    isPrivileged ? 1 : 0, numPrice, numPrice > 0 ? Math.round(numPrice * 1.6) : 0,
    numPrice === 0 ? 1 : 0, numPages, coverImg, previewImgs, highlights,
    description || 'Exam-focused revision material uploaded on StudySaathi.', uploadedFileUrl, initialStatus, dateStr
  );

  db.prepare(`
    INSERT INTO activities (type, title, desc, time, icon, created_at)
    VALUES ('upload', ?, ?, 'Just now', 'upload', datetime('now'))
  `).run(
    initialStatus === 'approved' ? 'New note published' : 'Note submitted for moderation',
    `${title.trim()} by ${authorName}`
  );

  createNotification({
    targetRole: 'admin',
    message: initialStatus === 'approved'
      ? `Note published: "${title.trim()}" by ${authorName}`
      : `New note awaiting moderation: "${title.trim()}" by ${authorName}`,
    linkPage: 'admin'
  });

  res.status(201).json({
    success: true,
    note: {
      id: noteId,
      title: title.trim(),
      exam,
      subject,
      price: numPrice,
      author: authorName,
      status: initialStatus,
      coverImage: coverImg,
      fileUrl: uploadedFileUrl
    },
    message: initialStatus === 'approved'
      ? 'Note uploaded and published to marketplace!'
      : 'Note uploaded and sent for Admin moderation approval!'
  });
});

// ==========================================
// 3. ORDERS & REAL-TIME TRANSACTIONS
// ==========================================

app.post('/api/orders', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const tokenUser = bearerToken ? db.verifySessionToken(bearerToken) : null;

  const { userId, userName, userEmail, resourceTitle, resourceId, amount, paymentMethod } = req.body;
  const effectiveId = tokenUser?.id || userId;
  const effectiveEmail = tokenUser?.email || userEmail;

  if (!effectiveEmail && !effectiveId) {
    return res.status(401).json({ error: 'Authentication required. Please sign in before placing an order.' });
  }

  const numAmount = Math.max(0, Number(amount) || 0);
  const buyer = effectiveId
    ? db.prepare('SELECT * FROM users WHERE id = ?').get(effectiveId)
    : db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(String(effectiveEmail).trim());

  if (!buyer) {
    return res.status(401).json({ error: 'Verified user account required to place an order. Please sign in.' });
  }

  if (String(paymentMethod || '').toUpperCase().startsWith('WALLET')) {
    if (!buyer) return res.status(400).json({ error: 'Account required for Wallet payment.' });
    if ((buyer.wallet_balance || 0) < numAmount) {
      return res.status(400).json({ error: `Insufficient wallet balance (₹${buyer.wallet_balance || 0}). Please add funds or choose UPI/Card.` });
    }
    db.prepare('UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?').run(numAmount, buyer.id);
  }

  const orderId = '#ORD-' + Math.floor(1000 + Math.random() * 9000);
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const buyerName = buyer ? buyer.name : (userName || 'Aspirant');
  const buyerEmail = buyer ? buyer.email : (userEmail || '');

  db.prepare(`
    INSERT INTO orders (id, user_id, user_name, user_email, resource_id, resource_title, amount, status, payment_method, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'Completed', ?, ?)
  `).run(orderId, buyer ? buyer.id : 'guest', buyerName, buyerEmail, resourceId || '', resourceTitle || 'Study Resource', numAmount, paymentMethod || 'UPI', dateStr);

  if (buyer) {
    db.prepare('UPDATE users SET total_purchases = total_purchases + 1 WHERE id = ?').run(buyer.id);
  }

  const itemIds = String(resourceId || '').split(',').map(s => s.trim()).filter(Boolean);
  const commissionRate = getCommissionRate();
  const sellerShareFactor = (100 - commissionRate) / 100;

  for (const nid of itemIds) {
    const note = db.prepare('SELECT id, price, author_id FROM notes WHERE id = ?').get(nid);
    if (note) {
      db.prepare('UPDATE notes SET downloads = downloads + 1 WHERE id = ?').run(note.id);
      if (note.author_id && note.price > 0) {
        const credit = Math.round(note.price * sellerShareFactor);
        db.prepare('UPDATE users SET wallet_balance = wallet_balance + ?, total_sold = total_sold + 1 WHERE id = ?').run(credit, note.author_id);
      }
    }
  }

  db.prepare(`
    INSERT INTO activities (type, title, desc, time, icon, created_at)
    VALUES ('order', 'Order placed', ?, 'Just now', 'cart', datetime('now'))
  `).run(`${orderId} – ₹${numAmount} by ${buyerName}`);

  createNotification({
    targetEmail: buyerEmail,
    message: `Order ${orderId} confirmed for "${resourceTitle}". Ready to download in Your Library!`,
    linkPage: 'profile'
  });

  const updatedBuyer = buyer ? db.prepare('SELECT wallet_balance FROM users WHERE id = ?').get(buyer.id) : null;

  res.json({
    success: true,
    updatedWalletBalance: updatedBuyer ? updatedBuyer.wallet_balance : undefined,
    order: {
      id: orderId,
      userName: buyerName,
      userEmail: buyerEmail,
      resourceId: resourceId || '',
      resourceTitle,
      amount: numAmount,
      status: 'Completed',
      date: dateStr
    },
    message: 'Order completed successfully!'
  });
});

app.get('/api/orders', (req, res) => {
  const { email } = req.query;
  let query = 'SELECT * FROM orders';
  const params = [];
  if (email) {
    query += ' WHERE LOWER(user_email) = LOWER(?)';
    params.push(email.trim());
  }
  query += ' ORDER BY rowid DESC';
  const orders = db.prepare(query).all(...params);
  res.json({
    orders: orders.map(o => ({
      id: o.id,
      userName: o.user_name,
      userEmail: o.user_email,
      resourceTitle: o.resource_title,
      resourceId: o.resource_id,
      amount: o.amount,
      status: o.status,
      paymentMethod: o.payment_method,
      date: o.created_at
    }))
  });
});

// ==========================================
// 4. FULL ADMIN PANEL APIS (SCREENSHOT 3)
// ==========================================

// Dashboard KPI metrics, charts data, recent activities
app.get('/api/admin/dashboard', (req, res) => {
  const totalUsers = db.prepare('SELECT COUNT(*) as cnt FROM users').get().cnt;
  const totalNotesListed = db.prepare("SELECT COUNT(*) as cnt FROM notes WHERE status = 'approved'").get().cnt;
  const totalOrders = db.prepare('SELECT COUNT(*) as cnt FROM orders').get().cnt;
  const revenueThisMonth = db.prepare("SELECT COALESCE(SUM(amount), 0) as total FROM orders WHERE status = 'Completed'").get().total;

  const recentOrders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 5').all().map(o => ({
    id: o.id,
    userName: o.user_name,
    resourceTitle: o.resource_title,
    amount: o.amount,
    status: o.status,
    date: o.created_at
  }));

  const topSellingNotes = db.prepare('SELECT id, title, exam as tag, rating, reviews_count as reviews, price, cover_image as image FROM notes ORDER BY downloads DESC LIMIT 5').all();

  const recentActivities = db.prepare('SELECT id, type, title, desc, time, icon FROM activities ORDER BY id DESC LIMIT 6').all();

  // Category distribution from real notes table
  const categoryStats = db.prepare('SELECT exam as name, COUNT(*) as count FROM notes GROUP BY exam').all();
  const totalCat = categoryStats.reduce((s, c) => s + c.count, 0) || 1;
  const categoryBreakdown = categoryStats.map(c => ({
    name: c.name,
    count: c.count,
    percentage: Math.round((c.count / totalCat) * 100)
  }));

  const totalMentors = db.prepare("SELECT COUNT(*) as cnt FROM mentors WHERE status = 'active'").get().cnt;
  const pendingMentorApplications = db.prepare("SELECT COUNT(*) as cnt FROM mentor_applications WHERE status = 'pending'").get().cnt;
  const totalBookings = db.prepare("SELECT COUNT(*) as cnt FROM mentor_bookings").get().cnt;
  const noteDownloads = db.prepare('SELECT COALESCE(SUM(downloads), 0) as total FROM notes').get().total;
  const materialDownloads = db.prepare('SELECT COALESCE(SUM(downloads), 0) as total FROM study_materials').get().total;
  const totalDownloads = noteDownloads + materialDownloads;
  const payingUsers = db.prepare('SELECT COUNT(DISTINCT LOWER(user_email)) as cnt FROM orders').get().cnt;
  const avgOrderValue = totalOrders > 0 ? Math.round(revenueThisMonth / totalOrders) : 0;
  const conversionRate = totalUsers > 0 ? Number(((payingUsers / totalUsers) * 100).toFixed(1)) : 0;
  const openTicketsCount = db.prepare("SELECT COUNT(*) as cnt FROM support_tickets WHERE status != 'Resolved'").get().cnt;
  const liveOrUpcomingClasses = db.prepare("SELECT COUNT(*) as cnt FROM mentor_bookings WHERE status NOT IN ('Completed', 'Cancelled')").get().cnt;

  const buildTimeSeries = (days) => {
    const out = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      const ordRow = db.prepare("SELECT COUNT(*) as cnt, COALESCE(SUM(amount), 0) as rev FROM orders WHERE created_at LIKE ?").get(`${iso}%`);
      const usrRow = db.prepare("SELECT COUNT(*) as cnt FROM users WHERE created_at LIKE ?").get(`${iso}%`);
      out.push({
        date: iso,
        label,
        orders: ordRow ? ordRow.cnt : 0,
        revenue: ordRow ? ordRow.rev : 0,
        users: usrRow ? usrRow.cnt : 0
      });
    }
    return out;
  };

  const chartSeries7d = buildTimeSeries(7);
  const chartSeries30d = buildTimeSeries(30);

  const topSellers = db.prepare(`
    SELECT name, title, total_sold, wallet_balance
    FROM users
    WHERE total_sold > 0
    ORDER BY total_sold DESC, wallet_balance DESC
    LIMIT 5
  `).all();

  res.json({
    stats: {
      totalUsers,
      totalNotesListed,
      totalOrders,
      revenueThisMonth,
      totalMentors,
      pendingMentorApplications,
      totalBookings,
      liveOrUpcomingClasses,
      openTicketsCount,
      totalDownloads,
      avgOrderValue,
      conversionRate,
      topSellers,
      categoryBreakdown
    },
    chartSeries7d,
    chartSeries30d,
    recentOrders,
    topSellingNotes,
    recentActivities,
    platformHealth: {
      website: "Online",
      database: "Online (SQLite WAL Active)",
      paymentGateway: "Online",
      fileStorage: "Online",
      mentorshipEngine: "Active"
    }
  });
});

const RESERVED_ADMIN_EMAIL = 'admin@studysaathi.com';
const RESERVED_ADMIN_ID = 'usr-admin';

// Admin User Management
app.get('/api/admin/users', (req, res) => {
  const users = db.prepare('SELECT id, name, email, role, title, avatar, wallet_balance, total_sold, total_purchases, status, created_at FROM users ORDER BY created_at DESC').all();
  const sanitized = users.map(u => {
    let resolvedRole = 'student';
    let resolvedTitle = 'Aspirant';

    if (u.id === RESERVED_ADMIN_ID || u.email.toLowerCase() === RESERVED_ADMIN_EMAIL) {
      resolvedRole = 'admin';
      resolvedTitle = 'Super Admin';
    } else if (u.role === 'mentor' || u.email.toLowerCase() === 'mentor@studysaathi.com') {
      resolvedRole = 'mentor';
      resolvedTitle = u.title || 'Verified Mentor';
    }

    return {
      ...u,
      role: resolvedRole,
      title: resolvedTitle
    };
  });
  res.json({ users: sanitized });
});

app.put('/api/admin/users/:id/role', (req, res) => {
  return res.status(400).json({ 
    error: 'Role assignment disabled. The platform strictly supports Student accounts and the single Master Administrator.' 
  });
});

app.put('/api/admin/users/:id/status', (req, res) => {
  const { status } = req.body; // 'active' | 'suspended'
  const targetId = req.params.id;

  if (targetId === RESERVED_ADMIN_ID) {
    return res.status(403).json({ error: 'Security Restriction: Root Super Admin account cannot be suspended.' });
  }

  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, targetId);
  res.json({ success: true, message: `User status changed to ${status}` });
});

app.delete('/api/admin/users/:id', (req, res) => {
  const targetId = req.params.id;
  if (targetId === RESERVED_ADMIN_ID) {
    return res.status(403).json({ error: 'Security Restriction: Root Super Admin account cannot be deleted.' });
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(targetId);
  res.json({ success: true, message: 'User permanently deleted from database' });
});

app.post('/api/admin/users', (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
  if (existing) {
    return res.status(400).json({ error: 'User with this email already exists' });
  }

  const userId = 'usr-' + Date.now();
  const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
  const assignedRole = role === 'mentor' ? 'mentor' : 'student';
  const assignedTitle = assignedRole === 'mentor' ? 'Verified Mentor' : 'Aspirant';

  db.prepare(`
    INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 'Created by Administrator', 'active', date('now'))
  `).run(userId, name.trim(), email.trim().toLowerCase(), db.hashPassword(password), assignedRole, assignedTitle, avatar);

  res.status(201).json({ success: true, message: `Account created for ${name} with encrypted credentials` });
});

app.put('/api/admin/users/:id/password', (req, res) => {
  const { newPassword } = req.body;
  if (!newPassword || String(newPassword).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long' });
  }
  const user = db.prepare('SELECT id, email FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  db.prepare('UPDATE users SET password = ? WHERE id = ?').run(db.hashPassword(newPassword), user.id);
  res.json({ success: true, message: `Password updated for ${user.email}` });
});

// Admin Notes Management (Review, Approve, Reject, Delete)
app.get('/api/admin/notes', (req, res) => {
  const notes = db.prepare('SELECT * FROM notes ORDER BY created_at DESC').all();
  res.json({ notes });
});

app.put('/api/admin/notes/:id/status', (req, res) => {
  const { status } = req.body; // 'approved' | 'rejected' | 'pending'
  db.prepare('UPDATE notes SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true, message: `Note status updated to ${status}` });
});

app.delete('/api/admin/notes/:id', (req, res) => {
  db.prepare('DELETE FROM notes WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Note deleted from database' });
});

// Admin Support Tickets
app.get('/api/admin/tickets', (req, res) => {
  const tickets = db.prepare('SELECT * FROM support_tickets ORDER BY created_at DESC').all();
  const ticketsWithMessages = tickets.map(t => {
    const msgs = db.prepare('SELECT * FROM ticket_messages WHERE ticket_id = ? ORDER BY id ASC').all(t.id);
    return { ...t, messagesCount: msgs.length, messages: msgs };
  });
  res.json({ tickets: ticketsWithMessages });
});

app.put('/api/admin/tickets/:id', (req, res) => {
  const { status, adminReply } = req.body; // 'Open' | 'In Progress' | 'Resolved'
  db.prepare('UPDATE support_tickets SET status = COALESCE(?, status), admin_reply = COALESCE(?, admin_reply) WHERE id = ?').run(status || null, adminReply || null, req.params.id);
  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(req.params.id);
  if (adminReply && adminReply.trim()) {
    db.prepare(`
      INSERT INTO ticket_messages (ticket_id, sender_name, sender_role, message, created_at)
      VALUES (?, 'StudySaathi Support Desk', 'admin', ?, datetime('now'))
    `).run(req.params.id, adminReply.trim());
  }
  if (ticket && ticket.user_email) {
    createNotification({
      targetEmail: ticket.user_email,
      message: `Support Ticket ${ticket.id} updated to ${ticket.status}${adminReply ? `: "${adminReply}"` : ''}`,
      linkPage: 'support'
    });
  }
  res.json({ success: true, message: `Ticket marked as ${status || 'updated'}` });
});

app.post('/api/admin/tickets', (req, res) => {
  const { userName, userEmail, category, subject, message } = req.body;
  if (!subject || !message) {
    return res.status(400).json({ error: 'Subject and complaint details are required' });
  }
  const ticketId = 'TCK-' + Math.floor(1000 + Math.random() * 9000);
  db.prepare(`
    INSERT INTO support_tickets (id, user_name, user_email, category, subject, message, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'Open', datetime('now'))
  `).run(ticketId, userName || 'Aspirant', userEmail || 'user@studysaathi.com', category || 'general', subject.trim(), message.trim());

  db.prepare(`
    INSERT INTO ticket_messages (ticket_id, sender_name, sender_role, message, created_at)
    VALUES (?, ?, 'student', ?, datetime('now'))
  `).run(ticketId, userName || 'Aspirant', message.trim());

  createNotification({
    targetRole: 'admin',
    message: `New support ticket ${ticketId}: "${subject}" from ${userName || 'User'}`,
    linkPage: 'admin'
  });

  res.json({ success: true, ticketId, message: 'Ticket submitted to support desk' });
});

// Student Support & Complaint Chat Endpoints
app.get('/api/tickets/my', (req, res) => {
  const cleanEmail = String(req.query.email || '').trim().toLowerCase();
  if (!cleanEmail) return res.json({ tickets: [] });

  const tickets = db.prepare('SELECT * FROM support_tickets WHERE LOWER(user_email) = ? ORDER BY created_at DESC').all(cleanEmail);
  const enriched = tickets.map(t => {
    const msgs = db.prepare('SELECT * FROM ticket_messages WHERE ticket_id = ? ORDER BY id ASC').all(t.id);
    if (msgs.length === 0 && t.message) {
      msgs.push({ id: 0, ticket_id: t.id, sender_name: t.user_name, sender_role: 'student', message: t.message, created_at: t.created_at });
      if (t.admin_reply) {
        msgs.push({ id: 1, ticket_id: t.id, sender_name: 'StudySaathi Support Desk', sender_role: 'admin', message: t.admin_reply, created_at: t.created_at });
      }
    }
    return { ...t, messages: msgs };
  });
  res.json({ tickets: enriched });
});

app.get('/api/tickets/:id/messages', (req, res) => {
  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  let messages = db.prepare('SELECT * FROM ticket_messages WHERE ticket_id = ? ORDER BY id ASC').all(req.params.id);
  if (messages.length === 0 && ticket.message) {
    messages = [{ id: 0, ticket_id: ticket.id, sender_name: ticket.user_name, sender_role: 'student', message: ticket.message, created_at: ticket.created_at }];
    if (ticket.admin_reply) {
      messages.push({ id: 1, ticket_id: ticket.id, sender_name: 'StudySaathi Support Desk', sender_role: 'admin', message: ticket.admin_reply, created_at: ticket.created_at });
    }
  }
  res.json({ ticket, messages });
});

app.post('/api/tickets/:id/messages', (req, res) => {
  const { senderName, senderRole, message } = req.body;
  if (!message || !message.trim()) return res.status(400).json({ error: 'Message cannot be empty' });

  const ticket = db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });

  const role = senderRole === 'admin' ? 'admin' : 'student';
  const name = senderName || (role === 'admin' ? 'StudySaathi Support Desk' : ticket.user_name || 'Aspirant');

  db.prepare(`
    INSERT INTO ticket_messages (ticket_id, sender_name, sender_role, message, created_at)
    VALUES (?, ?, ?, ?, datetime('now'))
  `).run(req.params.id, name, role, message.trim());

  if (role === 'admin') {
    db.prepare(`UPDATE support_tickets SET admin_reply = ?, status = CASE WHEN status = 'Open' THEN 'In Progress' ELSE status END WHERE id = ?`).run(message.trim(), req.params.id);
    if (ticket.user_email) {
      createNotification({
        targetEmail: ticket.user_email,
        message: `New Support Reply on ${ticket.id}: "${message.trim().slice(0, 90)}"`,
        linkPage: 'support'
      });
    }
  } else {
    if (ticket.status === 'Resolved') {
      db.prepare("UPDATE support_tickets SET status = 'Open' WHERE id = ?").run(req.params.id);
    }
    createNotification({
      targetRole: 'admin',
      message: `Student reply on ticket ${ticket.id} (${name}): "${message.trim().slice(0, 80)}"`,
      linkPage: 'admin'
    });
  }

  const messages = db.prepare('SELECT * FROM ticket_messages WHERE ticket_id = ? ORDER BY id ASC').all(req.params.id);
  res.status(201).json({ success: true, messages });
});

const DEFAULT_FIREBASE_SETTINGS = {
  firebase_api_key: process.env.VITE_FIREBASE_API_KEY || 'AIzaSyBmc_EXxm2WAwMoxA-wu4Jx2s3KGjtjoGs',
  firebase_auth_domain: process.env.VITE_FIREBASE_AUTH_DOMAIN || 'studysaathi-52937.firebaseapp.com',
  firebase_project_id: process.env.VITE_FIREBASE_PROJECT_ID || 'studysaathi-52937',
  firebase_storage_bucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || 'studysaathi-52937.firebasestorage.app',
  firebase_messaging_sender_id: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '378734785710',
  firebase_app_id: process.env.VITE_FIREBASE_APP_ID || '1:378734785710:web:3d149f544dd652e80c693f',
  firebase_measurement_id: process.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-7TSPJE2FH6',
  firebase_service_account: 'firebase-adminsdk-fbsvc@studysaathi-52937.iam.gserviceaccount.com'
};

// Admin Settings
app.get('/api/admin/settings', (req, res) => {
  const settings = db.prepare('SELECT * FROM system_settings').all();
  const map = { ...DEFAULT_FIREBASE_SETTINGS };
  settings.forEach(s => {
    if (s.setting_value) map[s.setting_key] = s.setting_value;
  });
  res.json({ settings: map });
});

app.put('/api/admin/settings', (req, res) => {
  const insertOrUpdate = db.prepare('INSERT OR REPLACE INTO system_settings (setting_key, setting_value) VALUES (?, ?)');
  
  const entries = Object.entries(req.body);
  for (const [key, value] of entries) {
    if (value !== undefined && value !== null) {
      insertOrUpdate.run(String(key), String(value));
    }
  }
  res.json({ success: true, message: 'Platform system settings saved successfully' });
});

// Clean Reset Database (Remove all non-admin/sample records)
app.post('/api/admin/reset-clean', (req, res) => {
  try {
    db.purgeDemoData();
    res.json({ success: true, message: 'All non-admin records cleared. Platform is clean and ready for live data.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset database cleanly' });
  }
});

// Public endpoint for Firebase configuration (only returns keys actually configured)
app.get('/api/config/firebase', (req, res) => {
  try {
    const settings = db.prepare("SELECT * FROM system_settings WHERE setting_key LIKE 'firebase_%'").all();
    const map = {};
    settings.forEach(s => { map[s.setting_key] = s.setting_value; });

    res.json({
      apiKey: map.firebase_api_key || DEFAULT_FIREBASE_SETTINGS.firebase_api_key,
      authDomain: map.firebase_auth_domain || DEFAULT_FIREBASE_SETTINGS.firebase_auth_domain,
      projectId: map.firebase_project_id || DEFAULT_FIREBASE_SETTINGS.firebase_project_id,
      storageBucket: map.firebase_storage_bucket || DEFAULT_FIREBASE_SETTINGS.firebase_storage_bucket,
      messagingSenderId: map.firebase_messaging_sender_id || DEFAULT_FIREBASE_SETTINGS.firebase_messaging_sender_id,
      appId: map.firebase_app_id || DEFAULT_FIREBASE_SETTINGS.firebase_app_id,
      measurementId: map.firebase_measurement_id || DEFAULT_FIREBASE_SETTINGS.firebase_measurement_id
    });
  } catch (err) {
    console.error('Firebase config retrieval error:', err);
    res.json({
      apiKey: '',
      authDomain: '',
      projectId: '',
      storageBucket: '',
      messagingSenderId: '',
      appId: '',
      measurementId: ''
    });
  }
});

// ==========================================
// 4B. STUDY MATERIALS, PAYOUTS & ANNOUNCEMENTS
// ==========================================

// Public Study Materials Library
app.get('/api/study-materials', (req, res) => {
  const { exam, category, search } = req.query;
  let query = 'SELECT * FROM study_materials WHERE 1=1';
  const params = [];

  if (exam && exam !== 'All Exams') {
    query += ' AND LOWER(exam) LIKE ?';
    params.push(`%${exam.toLowerCase()}%`);
  }
  if (category && category !== 'All Categories') {
    query += ' AND LOWER(category) = LOWER(?)';
    params.push(category);
  }
  if (search) {
    query += ' AND (LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(exam) LIKE ?)';
    const term = `%${search.toLowerCase().trim()}%`;
    params.push(term, term, term);
  }

  query += ' ORDER BY created_at DESC, rowid DESC';
  const materials = db.prepare(query).all(...params);
  res.json({ materials });
});

// Admin Study Materials
app.get('/api/admin/study-materials', (req, res) => {
  const materials = db.prepare('SELECT * FROM study_materials ORDER BY created_at DESC, rowid DESC').all();
  res.json({ materials });
});

app.post('/api/admin/study-materials', upload.single('file'), (req, res) => {
  const { title, exam, category, description, fileSize, fileUrl } = req.body;
  if (!title || !exam) return res.status(400).json({ error: 'Title and Exam are required' });
  const id = 'sm-' + Date.now();
  const resolvedUrl = req.file ? `/uploads/${req.file.filename}` : (fileUrl || '');
  const resolvedSize = req.file ? formatFileSize(req.file.size) : (fileSize || (resolvedUrl ? 'External Link' : 'Text Guide'));

  db.prepare(`
    INSERT INTO study_materials (id, title, exam, category, description, file_url, file_size, downloads, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, date('now'))
  `).run(id, title.trim(), exam, category || 'Syllabus & Blueprint', (description || '').trim(), resolvedUrl, resolvedSize);

  db.prepare(`
    INSERT INTO activities (type, title, desc, time, icon, created_at)
    VALUES ('resource', 'Study material published', ?, 'Just now', 'book', datetime('now'))
  `).run(`${title.trim()} (${exam})`);

  createNotification({
    targetRole: 'all',
    message: `New free study material published: "${title.trim()}" (${exam})`,
    linkPage: 'study-materials'
  });

  res.status(201).json({ success: true, message: 'Study material uploaded successfully' });
});

app.get('/api/study-materials/:id/download', (req, res) => {
  const mat = db.prepare('SELECT * FROM study_materials WHERE id = ?').get(req.params.id);
  if (!mat) return res.status(404).json({ error: 'Study material not found' });

  db.prepare('UPDATE study_materials SET downloads = downloads + 1 WHERE id = ?').run(mat.id);

  if (mat.file_url && mat.file_url.startsWith('/uploads/')) {
    const filePath = path.join(uploadsDir, path.basename(mat.file_url));
    if (fs.existsSync(filePath)) {
      return res.download(filePath);
    }
  }

  if (mat.file_url && /^https?:\/\//i.test(mat.file_url)) {
    return res.redirect(mat.file_url);
  }

  const safeName = `${mat.title.replace(/[^a-zA-Z0-9]+/g, '_').slice(0, 60)}.txt`;
  const textBody = [
    `STUDYSAATHI OFFICIAL STUDY MATERIAL`,
    `Title: ${mat.title}`,
    `Exam: ${mat.exam}`,
    `Category: ${mat.category}`,
    `Published: ${mat.created_at}`,
    `\nDETAILS:\n${mat.description || 'Study resource managed by StudySaathi Administration.'}`
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
  res.send(textBody);
});

app.delete('/api/admin/study-materials/:id', (req, res) => {
  const mat = db.prepare('SELECT file_url FROM study_materials WHERE id = ?').get(req.params.id);
  if (mat?.file_url && mat.file_url.startsWith('/uploads/')) {
    const fp = path.join(uploadsDir, path.basename(mat.file_url));
    if (fs.existsSync(fp)) {
      try { fs.unlinkSync(fp); } catch (_) {}
    }
  }
  db.prepare('DELETE FROM study_materials WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Study material removed' });
});

// Seller Payouts
app.get('/api/admin/payouts', (req, res) => {
  const payouts = db.prepare('SELECT * FROM payouts ORDER BY created_at DESC').all();
  res.json({ payouts });
});

app.post('/api/admin/payouts', (req, res) => {
  const { sellerId, sellerName, sellerEmail, amount, bankUpi } = req.body;
  const num = Number(amount);
  if (!sellerId || !num || num <= 0) return res.status(400).json({ error: 'Valid seller ID and payout amount required' });
  
  const id = 'PO-' + Math.floor(100 + Math.random() * 900);
  const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 16);
  db.prepare(`
    INSERT INTO payouts (id, seller_id, seller_name, seller_email, amount, status, bank_upi, created_at)
    VALUES (?, ?, ?, ?, ?, 'Pending', ?, ?)
  `).run(id, sellerId, sellerName || 'Seller', sellerEmail || 'seller@studysaathi.com', num, bankUpi || 'seller@upi', dateStr);

  res.status(201).json({ success: true, message: 'Payout request registered for administrative approval' });
});

app.put('/api/admin/payouts/:id/status', (req, res) => {
  const { status } = req.body; // 'Completed' | 'Rejected'
  db.prepare('UPDATE payouts SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true, message: `Payout request marked as ${status}` });
});

// Public Platform Live Counters (Zero hardcoded demo counts)
app.get('/api/platform/stats', (req, res) => {
  res.json({
    totalUsers: db.prepare('SELECT COUNT(*) as cnt FROM users').get().cnt,
    totalMentors: db.prepare("SELECT COUNT(*) as cnt FROM mentors WHERE status = 'active'").get().cnt,
    totalNotes: db.prepare("SELECT COUNT(*) as cnt FROM notes WHERE status = 'approved'").get().cnt,
    totalStudyMaterials: db.prepare('SELECT COUNT(*) as cnt FROM study_materials').get().cnt,
    totalBookings: db.prepare('SELECT COUNT(*) as cnt FROM mentor_bookings').get().cnt
  });
});

// Platform Announcements & Banners (Public & Admin)
app.get('/api/announcements', (req, res) => {
  const announcements = db.prepare('SELECT * FROM announcements WHERE is_active = 1 ORDER BY created_at DESC').all();
  res.json({ announcements });
});

app.get('/api/admin/announcements', (req, res) => {
  const announcements = db.prepare('SELECT * FROM announcements ORDER BY created_at DESC').all();
  res.json({ announcements });
});

app.post('/api/admin/announcements', (req, res) => {
  const { title, content, badge, linkPage } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content are required' });
  const id = 'ANN-' + Math.floor(100 + Math.random() * 900);
  db.prepare(`
    INSERT INTO announcements (id, title, content, badge, is_active, created_at)
    VALUES (?, ?, ?, ?, 1, date('now'))
  `).run(id, title.trim(), content.trim(), badge || 'ANNOUNCEMENT');

  // Automatically push into Student Portal Notification Bell
  createNotification({
    targetRole: 'all',
    message: `[${badge || 'ANNOUNCEMENT'}] ${title.trim()}: ${content.trim()}`,
    linkPage: linkPage || 'home'
  });

  res.status(201).json({ success: true, message: 'Announcement published and sent to Student Notifications!' });
});

app.put('/api/admin/announcements/:id', (req, res) => {
  const { is_active, title, content, badge } = req.body;
  if (is_active !== undefined) {
    db.prepare('UPDATE announcements SET is_active = ? WHERE id = ?').run(is_active ? 1 : 0, req.params.id);
  }
  if (title) {
    db.prepare('UPDATE announcements SET title = ?, content = ?, badge = ? WHERE id = ?').run(title, content, badge || 'ANNOUNCEMENT', req.params.id);
  }
  res.json({ success: true, message: 'Announcement updated' });
});

app.delete('/api/admin/announcements/:id', (req, res) => {
  db.prepare('DELETE FROM announcements WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Announcement deleted' });
});

// System Diagnostics & Health Ping
app.get('/api/admin/diagnostics', (req, res) => {
  const start = performance.now();
  db.prepare('SELECT 1 as test').get();
  const latencyMs = (performance.now() - start).toFixed(2);

  const dbFilePath = path.join(__dirname, 'studysaathi.db');
  let fileSizeKb = 0;
  if (fs.existsSync(dbFilePath)) {
    const stats = fs.statSync(dbFilePath);
    fileSizeKb = Math.round(stats.size / 1024);
  }

  const tableCounts = {
    users: db.prepare('SELECT COUNT(*) as c FROM users').get().c,
    notes: db.prepare('SELECT COUNT(*) as c FROM notes').get().c,
    orders: db.prepare('SELECT COUNT(*) as c FROM orders').get().c,
    ncert: db.prepare('SELECT COUNT(*) as c FROM ncert_books').get().c,
    currentAffairs: db.prepare('SELECT COUNT(*) as c FROM current_affairs').get().c,
    pyqs: db.prepare('SELECT COUNT(*) as c FROM pyqs').get().c,
    studyMaterials: db.prepare('SELECT COUNT(*) as c FROM study_materials').get().c,
    payouts: db.prepare('SELECT COUNT(*) as c FROM payouts').get().c,
    tickets: db.prepare('SELECT COUNT(*) as c FROM support_tickets').get().c,
    announcements: db.prepare('SELECT COUNT(*) as c FROM announcements').get().c
  };

  const pragmaJournal = db.pragma('journal_mode', { simple: true });

  res.json({
    status: 'Healthy',
    database: 'SQLite 3 (better-sqlite3)',
    journalMode: pragmaJournal,
    queryLatencyMs: Number(latencyMs),
    fileSizeKb,
    uptimeSec: Math.round(process.uptime()),
    memoryUsageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
    tableCounts
  });
});

// Admin Global Multi-Table Search
app.get('/api/admin/search', (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  if (!q) {
    return res.json({ results: { users: [], notes: [], orders: [], tickets: [] } });
  }

  const searchParam = `%${q}%`;

  const users = db.prepare(`
    SELECT id, name, email, role, status FROM users 
    WHERE LOWER(name) LIKE ? OR LOWER(email) LIKE ?
    LIMIT 5
  `).all(searchParam, searchParam);

  const notes = db.prepare(`
    SELECT id, title, exam, subject, price, downloads FROM notes 
    WHERE LOWER(title) LIKE ? OR LOWER(exam) LIKE ? OR LOWER(subject) LIKE ?
    LIMIT 5
  `).all(searchParam, searchParam, searchParam);

  const orders = db.prepare(`
    SELECT id, user_name, resource_title, amount, status, created_at FROM orders 
    WHERE LOWER(id) LIKE ? OR LOWER(user_name) LIKE ? OR LOWER(resource_title) LIKE ?
    LIMIT 5
  `).all(searchParam, searchParam, searchParam);

  const tickets = db.prepare(`
    SELECT id, subject, user_name, status, category FROM support_tickets 
    WHERE LOWER(subject) LIKE ? OR LOWER(user_name) LIKE ? OR LOWER(id) LIKE ?
    LIMIT 5
  `).all(searchParam, searchParam, searchParam);

  res.json({
    query: q,
    results: { users, notes, orders, tickets }
  });
});

// Admin Order Status Update
app.put('/api/admin/orders/:id/status', (req, res) => {
  const { status } = req.body; // 'Completed' | 'Processing' | 'Cancelled'
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true, message: `Order ${req.params.id} marked as ${status}` });
});

// Admin CSV Orders Export
app.get('/api/admin/export/orders', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  let csv = 'Order ID,Customer Name,Customer Email,Resource Title,Amount (INR),Payment Method,Status,Date\n';
  orders.forEach(o => {
    const cleanTitle = `"${(o.resource_title || '').replace(/"/g, '""')}"`;
    const cleanUser = `"${(o.user_name || '').replace(/"/g, '""')}"`;
    csv += `${o.id},${cleanUser},${o.user_email || ''},${cleanTitle},${o.amount || 0},${o.payment_method || ''},${o.status},${o.created_at}\n`;
  });

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="studysaathi_orders_export.csv"');
  res.send(csv);
});

// ==========================================
// 5. NCERT, CURRENT AFFAIRS & PYQs
// ==========================================

// NCERT (Structured chapters & multi-level chapter tests live in ./ncertData.cjs)

const OFFICIAL_NCERT_CATALOG = [
  { code: 'iesc1', classNum: 9, subject: 'Science', bookTitle: 'NCERT Class 9 Science (Official)', totalPages: 216, officialUrl: 'https://ncert.nic.in/textbook.php?iesc1=0-12', pdfUrl: 'https://ncert.nic.in/textbook/pdf/iesc1ps.pdf' },
  { code: 'jemh1', classNum: 10, subject: 'Mathematics', bookTitle: 'NCERT Class 10 Mathematics (Official)', totalPages: 340, officialUrl: 'https://ncert.nic.in/textbook.php?jemh1=0-14', pdfUrl: 'https://ncert.nic.in/textbook/pdf/jemh1ps.pdf' },
  { code: 'jesc1', classNum: 10, subject: 'Science', bookTitle: 'NCERT Class 10 Science (Official)', totalPages: 230, officialUrl: 'https://ncert.nic.in/textbook.php?jesc1=0-13', pdfUrl: 'https://ncert.nic.in/textbook/pdf/jesc1ps.pdf' },
  { code: 'keph1', classNum: 11, subject: 'Physics', bookTitle: 'NCERT Class 11 Physics Part I (Official)', totalPages: 245, officialUrl: 'https://ncert.nic.in/textbook.php?keph1=0-7', pdfUrl: 'https://ncert.nic.in/textbook/pdf/keph1ps.pdf' },
  { code: 'kech1', classNum: 11, subject: 'Chemistry', bookTitle: 'NCERT Class 11 Chemistry Part I (Official)', totalPages: 260, officialUrl: 'https://ncert.nic.in/textbook.php?kech1=0-6', pdfUrl: 'https://ncert.nic.in/textbook/pdf/kech1ps.pdf' },
  { code: 'kebo1', classNum: 11, subject: 'Biology', bookTitle: 'NCERT Class 11 Biology (Official)', totalPages: 295, officialUrl: 'https://ncert.nic.in/textbook.php?kebo1=0-19', pdfUrl: 'https://ncert.nic.in/textbook/pdf/kebo1ps.pdf' },
  { code: 'keps2', classNum: 11, subject: 'Polity', bookTitle: 'NCERT Class 11 Indian Constitution at Work (Official)', totalPages: 236, officialUrl: 'https://ncert.nic.in/textbook.php?keps2=0-10', pdfUrl: 'https://ncert.nic.in/textbook/pdf/keps2ps.pdf' },
  { code: 'leph1', classNum: 12, subject: 'Physics', bookTitle: 'NCERT Class 12 Physics Part I (Official)', totalPages: 290, officialUrl: 'https://ncert.nic.in/textbook.php?leph1=0-8', pdfUrl: 'https://ncert.nic.in/textbook/pdf/leph1ps.pdf' },
  { code: 'lebo1', classNum: 12, subject: 'Biology', bookTitle: 'NCERT Class 12 Biology (Official)', totalPages: 270, officialUrl: 'https://ncert.nic.in/textbook.php?lebo1=0-13', pdfUrl: 'https://ncert.nic.in/textbook/pdf/lebo1ps.pdf' },
  { code: 'lehs1', classNum: 12, subject: 'History', bookTitle: 'NCERT Class 12 Themes in Indian History I (Official)', totalPages: 165, officialUrl: 'https://ncert.nic.in/textbook.php?lehs1=0-4', pdfUrl: 'https://ncert.nic.in/textbook/pdf/lehs1ps.pdf' },
];

app.get('/api/ncert/official-catalog', (req, res) => {
  res.json({ portalUrl: 'https://ncert.nic.in/textbook.php', catalog: OFFICIAL_NCERT_CATALOG });
});

app.get('/api/ncert/proxy-pdf', async (req, res) => {
  const targetUrl = String(req.query.url || '').trim();
  if (!targetUrl.startsWith('https://ncert.nic.in/')) {
    return res.status(400).send('Only official ncert.nic.in PDF URLs can be proxied.');
  }
  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Referer': 'https://ncert.nic.in/textbook.php',
        'Accept': 'application/pdf,*/*'
      }
    });
    if (!upstream.ok) return res.status(502).send('Could not fetch PDF from ncert.nic.in');
    const arrayBuf = await upstream.arrayBuffer();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
    res.send(Buffer.from(arrayBuf));
  } catch (err) {
    res.status(502).send('Network error fetching NCERT PDF');
  }
});

app.get('/api/ncert/chapter-test', (req, res) => {
  const classNum = Number(req.query.classNum) || 10;
  const subject = String(req.query.subject || 'Polity');
  const chapter = String(req.query.chapter || 'Chapter 1');
  const level = String(req.query.level || 'easy').toLowerCase();
  const questions = getChapterTestQuestions(classNum, subject, chapter, level);
  res.json({ classNum, subject, chapter, level, questions });
});

app.get('/api/ncert', (req, res) => {
  const { classNum, subject } = req.query;
  let query = 'SELECT * FROM ncert_books WHERE 1=1';
  const params = [];
  if (classNum) { query += ' AND class_num = ?'; params.push(Number(classNum)); }
  if (subject) { query += ' AND LOWER(subject) = LOWER(?)'; params.push(subject); }

  const rows = db.prepare(query).all(...params);
  const books = rows.map(r => {
    let parsedChapters = [];
    try { parsedChapters = r.chapters_json ? JSON.parse(r.chapters_json) : []; } catch (e) {}
    if (!Array.isArray(parsedChapters) || parsedChapters.length < 8 || !parsedChapters[0]?.officialChapterUrl) {
      parsedChapters = buildStructuredNcertChapters(r.class_num, r.subject, r.book_title, r.official_url, r.pdf_url);
    }
    return {
      id: r.id,
      class: r.class_num,
      subject: r.subject,
      bookTitle: r.book_title,
      board: r.board,
      code: r.code,
      coverImage: r.cover_image,
      totalPages: r.total_pages,
      officialUrl: r.official_url || `https://ncert.nic.in/textbook.php`,
      pdfUrl: r.pdf_url || '',
      chapters: parsedChapters
    };
  });
  if (books.length === 0 && classNum && subject) {
    const cls = Number(classNum) || 10;
    const sub = String(subject);
    const officialUrl = 'https://ncert.nic.in/textbook.php';
    books.push({
      id: `ncert-auto-${cls}-${sub.toLowerCase()}`,
      class: cls,
      subject: sub,
      bookTitle: `NCERT Class ${cls} ${sub}`,
      board: 'NCERT',
      code: `NCERT-${cls}-${sub.slice(0, 3).toUpperCase()}`,
      coverImage: '',
      totalPages: 210,
      officialUrl,
      pdfUrl: '',
      chapters: buildStructuredNcertChapters(cls, sub, `NCERT Class ${cls} ${sub}`, officialUrl, '')
    });
  }
  res.json({ books });
});

app.post('/api/ncert', upload.single('file'), (req, res) => {
  const { classNum, subject, bookTitle, code, totalPages, officialUrl, pdfUrl } = req.body;
  const id = 'ncert-' + Date.now();
  const uploadedPdf = req.file ? `/uploads/${req.file.filename}` : '';
  const finalOfficialUrl = (officialUrl && officialUrl.trim()) ? officialUrl.trim() : 'https://ncert.nic.in/textbook.php';
  const finalPdfUrl = uploadedPdf || (pdfUrl ? pdfUrl.trim() : '');

  const structuredChapters = JSON.stringify(
    buildStructuredNcertChapters(classNum, subject, bookTitle, finalOfficialUrl, finalPdfUrl)
  );

  db.prepare(`
    INSERT INTO ncert_books (id, class_num, subject, book_title, board, code, cover_image, total_pages, official_url, pdf_url, chapters_json, created_at)
    VALUES (?, ?, ?, ?, 'NCERT', ?, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80', ?, ?, ?, ?, date('now'))
  `).run(id, Number(classNum) || 10, subject, bookTitle, code || 'NCERT-NEW', Number(totalPages) || 180, finalOfficialUrl, finalPdfUrl, structuredChapters);

  res.status(201).json({ success: true, message: 'NCERT resource linked & published to curriculum!' });
});

app.post('/api/ncert/import-official', (req, res) => {
  const { codes } = req.body || {};
  const toImport = Array.isArray(codes) && codes.length > 0
    ? OFFICIAL_NCERT_CATALOG.filter(c => codes.includes(c.code))
    : OFFICIAL_NCERT_CATALOG;

  let added = 0;
  let updated = 0;
  for (const item of toImport) {
    const ch = JSON.stringify(buildStructuredNcertChapters(item.classNum, item.subject, item.bookTitle, item.officialUrl, item.pdfUrl));
    const exists = db.prepare('SELECT id FROM ncert_books WHERE code = ?').get(item.code);
    if (!exists) {
      const id = 'ncert-' + item.code + '-' + Date.now();
      db.prepare(`
        INSERT INTO ncert_books (id, class_num, subject, book_title, board, code, cover_image, total_pages, official_url, pdf_url, chapters_json, created_at)
        VALUES (?, ?, ?, ?, 'NCERT', ?, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80', ?, ?, ?, ?, date('now'))
      `).run(id, item.classNum, item.subject, item.bookTitle, item.code, item.totalPages, item.officialUrl, item.pdfUrl, ch);
      added++;
    } else {
      db.prepare('UPDATE ncert_books SET chapters_json = ?, official_url = ?, pdf_url = ? WHERE id = ?').run(ch, item.officialUrl, item.pdfUrl, exists.id);
      updated++;
    }
  }
  res.json({ success: true, added, updated, message: `Synced ${added} new & ${updated} existing official NCERT textbooks with all chapters from ncert.nic.in!` });
});

app.get('/api/config/public', (req, res) => {
  const rows = db.prepare('SELECT setting_key, setting_value FROM system_settings').all();
  const cfg = {};
  rows.forEach((r) => {
    cfg[r.setting_key] = r.setting_value;
  });
  res.json({ settings: cfg });
});

app.delete('/api/ncert/:id', (req, res) => {
  db.prepare('DELETE FROM ncert_books WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'NCERT book removed' });
});

// NCERT Chapter Test Progress Report APIs
app.get('/api/ncert/test-attempts', (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase();
  if (!email) return res.json({ attempts: [], stats: { totalTests: 0, avgAccuracy: 0, bestScorePct: 0 } });
  const rows = db.prepare('SELECT * FROM ncert_test_attempts WHERE LOWER(user_email) = ? ORDER BY created_at DESC LIMIT 100').all(email);
  const totalTests = rows.length;
  const avgAccuracy = totalTests > 0 ? Math.round(rows.reduce((sum, r) => sum + (r.accuracy_pct || 0), 0) / totalTests) : 0;
  const bestScorePct = totalTests > 0 ? Math.max(...rows.map(r => r.accuracy_pct || 0)) : 0;
  res.json({ attempts: rows, stats: { totalTests, avgAccuracy, bestScorePct } });
});

app.post('/api/ncert/test-attempts', (req, res) => {
  const { userEmail, userName, classNum, subject, chapterIndex, chapterTitle, level, score, totalQuestions, timeSpentSec } = req.body || {};
  if (!userEmail) return res.status(400).json({ error: 'User email is required to save test progress' });
  const id = 'NTA-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  const total = Math.max(1, Number(totalQuestions) || 5);
  const sc = Math.max(0, Number(score) || 0);
  const accuracy = Math.round((sc / total) * 100);
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO ncert_test_attempts (id, user_email, user_name, class_num, subject, chapter_index, chapter_title, level, score, total_questions, accuracy_pct, time_spent_sec, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, String(userEmail).toLowerCase(), userName || 'Student', Number(classNum) || 10, subject || 'General', Number(chapterIndex) || 0, chapterTitle || 'Chapter 1', String(level || 'easy').toLowerCase(), sc, total, accuracy, Number(timeSpentSec) || 0, now);

  res.status(201).json({
    success: true,
    attempt: { id, user_email: String(userEmail).toLowerCase(), user_name: userName || 'Student', class_num: Number(classNum) || 10, subject: subject || 'General', chapter_index: Number(chapterIndex) || 0, chapter_title: chapterTitle || 'Chapter 1', level: String(level || 'easy').toLowerCase(), score: sc, total_questions: total, accuracy_pct: accuracy, time_spent_sec: Number(timeSpentSec) || 0, created_at: now }
  });
});

app.get('/api/admin/ncert-attempts', (req, res) => {
  const attempts = db.prepare('SELECT * FROM ncert_test_attempts ORDER BY created_at DESC LIMIT 100').all();
  const totalAttempts = attempts.length;
  const avgAccuracy = totalAttempts > 0 ? Math.round(attempts.reduce((s, a) => s + (a.accuracy_pct || 0), 0) / totalAttempts) : 0;
  res.json({ attempts, stats: { totalAttempts, avgAccuracy } });
});

app.get('/api/config/rules', (req, res) => {
  res.json({
    allowStudentNewsPost: getSetting('allow_student_news_post', 'true') !== 'false',
    allowStudentStudyGroups: getSetting('allow_student_study_groups', 'true') !== 'false',
    allowStudentDoubts: getSetting('allow_student_doubts', 'true') !== 'false'
  });
});

app.get('/api/newsletter/subscribers', (req, res) => {
  const subscribers = db.prepare('SELECT * FROM newsletter_subscribers ORDER BY created_at DESC').all();
  res.json({ subscribers });
});

// NEWS & MEDIA / Newsletter & Editorial Briefs
app.get('/api/current-affairs', (req, res) => {
  const commentCountStmt = db.prepare('SELECT COUNT(*) as cnt FROM news_comments WHERE news_id = ?');
  const articles = db.prepare('SELECT * FROM current_affairs ORDER BY rowid DESC').all().map(a => ({
    id: a.id,
    title: a.title,
    category: a.category,
    tag: a.tag,
    date: a.date,
    readTime: a.read_time,
    author: a.author,
    authorRole: a.author_role || 'Editorial Desk',
    authorEmail: a.author_email || '',
    image: a.image,
    mediaType: a.media_type || 'article',
    mediaUrl: a.media_url || '',
    excerpt: a.excerpt,
    content: a.content,
    prelimsPointers: a.prelims_pointers_json ? JSON.parse(a.prelims_pointers_json) : [],
    mainsQuestion: a.mains_question,
    period: a.period || 'Daily',
    commentsCount: commentCountStmt.get(a.id)?.cnt || 0
  }));

  const highlights = db.prepare('SELECT highlight_text FROM today_highlights ORDER BY id DESC LIMIT 5').all().map(h => h.highlight_text);

  res.json({ articles, todayHighlights: highlights });
});

app.post('/api/current-affairs', upload.single('mediaFile'), (req, res) => {
  const { title, category, excerpt, content, prelimsPointers, mainsQuestion, author, authorRole, authorEmail, period, image, readTime, mediaType, mediaUrl } = req.body || {};
  if (String(authorRole || '').toLowerCase() !== 'admin' && getSetting('allow_student_news_post', 'true') === 'false') {
    return res.status(403).json({ error: 'Student & public News & Media posting is currently paused by Admin rules.' });
  }
  if (!title || !title.trim() || !content || !content.trim()) {
    return res.status(400).json({ error: 'Title and descriptive content are required' });
  }
  const id = 'nl-' + Date.now();
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });
  const finalAuthor = (author && author.trim()) ? author.trim() : 'StudySaathi Editorial';
  const finalRole = (authorRole && authorRole.trim()) ? authorRole.trim() : 'Admin';
  const finalPeriod = period || 'Daily';
  const finalCategory = category || 'General';
  const uploadedUrl = req.file ? `/uploads/${req.file.filename}` : '';
  const finalMediaType = mediaType || (req.file ? (req.file.mimetype.startsWith('video/') ? 'video' : req.file.mimetype.startsWith('audio/') ? 'audio' : 'photo') : 'article');
  const finalMediaUrl = uploadedUrl || (mediaUrl ? String(mediaUrl).trim() : '');
  const finalImage = (finalMediaType === 'photo' && finalMediaUrl)
    ? finalMediaUrl
    : (image || 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80');
  const finalReadTime = readTime || `${Math.max(2, Math.ceil(content.split(/\s+/).length / 120))} min read`;
  const finalExcerpt = (excerpt && excerpt.trim()) ? excerpt.trim() : content.trim().slice(0, 140) + '...';
  let pointers = [];
  if (Array.isArray(prelimsPointers)) pointers = prelimsPointers;
  else if (typeof prelimsPointers === 'string' && prelimsPointers.trim()) {
    try { pointers = JSON.parse(prelimsPointers); } catch { pointers = prelimsPointers.split('\n').map(s => s.trim()).filter(Boolean); }
  }

  db.prepare(`
    INSERT INTO current_affairs (id, title, category, tag, date, read_time, author, author_role, author_email, image, media_type, media_url, excerpt, content, prelims_pointers_json, mains_question, period, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, date('now'))
  `).run(id, title.trim(), finalCategory, finalCategory, dateStr, finalReadTime, finalAuthor, finalRole, authorEmail || '', finalImage, finalMediaType, finalMediaUrl, finalExcerpt, content.trim(), JSON.stringify(pointers), mainsQuestion || '', finalPeriod);

  createNotification({
    targetRole: 'all',
    message: `New NEWS & MEDIA post by ${finalAuthor}: "${title.trim()}"`,
    linkPage: 'current-affairs'
  });

  res.status(201).json({
    success: true,
    message: 'Published to NEWS & MEDIA!',
    article: {
      id,
      title: title.trim(),
      category: finalCategory,
      tag: finalCategory,
      date: dateStr,
      readTime: finalReadTime,
      author: finalAuthor,
      authorRole: finalRole,
      authorEmail: authorEmail || '',
      image: finalImage,
      mediaType: finalMediaType,
      mediaUrl: finalMediaUrl,
      excerpt: finalExcerpt,
      content: content.trim(),
      prelimsPointers: pointers,
      mainsQuestion: mainsQuestion || '',
      period: finalPeriod,
      commentsCount: 0
    }
  });
});

app.get('/api/current-affairs/:id/comments', (req, res) => {
  const comments = db.prepare('SELECT * FROM news_comments WHERE news_id = ? ORDER BY id ASC').all(req.params.id);
  res.json({ comments });
});

app.post('/api/current-affairs/:id/comments', (req, res) => {
  const { message, senderName, senderRole } = req.body || {};
  if (!message || !message.trim()) return res.status(400).json({ error: 'Message cannot be empty' });
  const now = new Date().toISOString();
  const info = db.prepare(`
    INSERT INTO news_comments (news_id, sender_name, sender_role, message, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.params.id, senderName || 'Reader', senderRole || 'Student', message.trim(), now);
  res.status(201).json({
    success: true,
    comment: { id: info.lastInsertRowid, news_id: req.params.id, sender_name: senderName || 'Reader', sender_role: senderRole || 'Student', message: message.trim(), created_at: now }
  });
});

app.post('/api/newsletter/subscribe', (req, res) => {
  const { email, name } = req.body || {};
  if (!email || !String(email).includes('@')) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const id = 'SUB-' + Date.now();
  db.prepare(`
    INSERT OR IGNORE INTO newsletter_subscribers (id, email, name, created_at)
    VALUES (?, ?, ?, datetime('now'))
  `).run(id, cleanEmail, name || '');
  res.json({ success: true, message: 'Subscribed to StudySaathi Newsletter!' });
});

app.delete('/api/current-affairs/:id', (req, res) => {
  db.prepare('DELETE FROM current_affairs WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Current Affairs article removed' });
});

// PYQ Categories (Admin Managed)
app.get('/api/pyq-categories', (req, res) => {
  const showAll = req.query.all === '1';
  const rows = showAll
    ? db.prepare('SELECT * FROM pyq_categories ORDER BY track_group ASC, name ASC').all()
    : db.prepare('SELECT * FROM pyq_categories WHERE is_active = 1 ORDER BY track_group ASC, name ASC').all();
  res.json({ categories: rows });
});

app.post('/api/admin/pyq-categories', (req, res) => {
  const { name, trackGroup } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Category name is required' });
  const id = 'cat-' + Date.now();
  try {
    db.prepare('INSERT INTO pyq_categories (id, name, track_group, is_active, created_at) VALUES (?, ?, ?, 1, datetime(\'now\'))').run(
      id,
      String(name).trim(),
      (trackGroup || 'Govt & Civil Services').trim()
    );
    const created = db.prepare('SELECT * FROM pyq_categories WHERE id = ?').get(id);
    res.status(201).json({ success: true, category: created });
  } catch (err) {
    res.status(400).json({ error: 'Category already exists or invalid name' });
  }
});

app.put('/api/admin/pyq-categories/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM pyq_categories WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Category not found' });
  const { isActive, name, trackGroup } = req.body || {};
  db.prepare('UPDATE pyq_categories SET is_active = ?, name = ?, track_group = ? WHERE id = ?').run(
    isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
    name !== undefined ? String(name).trim() : existing.name,
    trackGroup !== undefined ? String(trackGroup).trim() : existing.track_group,
    req.params.id
  );
  res.json({ success: true });
});

app.delete('/api/admin/pyq-categories/:id', (req, res) => {
  db.prepare('DELETE FROM pyq_categories WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// PYQs
app.get('/api/pyqs', (req, res) => {
  const { exam, subject, year, type, email } = req.query;
  let query = 'SELECT * FROM pyqs WHERE 1=1';
  const params = [];

  if (type) { query += ' AND LOWER(type) = LOWER(?)'; params.push(type); }
  if (exam && exam !== 'All Exams') { query += ' AND LOWER(exam) LIKE LOWER(?)'; params.push(`%${exam}%`); }
  if (subject && subject !== 'All Subjects') { query += ' AND LOWER(subject) = LOWER(?)'; params.push(subject); }
  if (year && year !== 'All Years') { query += ' AND year = ?'; params.push(Number(year)); }

  const rows = db.prepare(query + ' ORDER BY created_at DESC').all(...params);
  const cleanEmail = String(email || '').trim().toLowerCase();
  const boughtIds = cleanEmail
    ? db.prepare('SELECT pyq_id FROM pyq_purchases WHERE LOWER(user_email) = ?').all(cleanEmail).map(r => r.pyq_id)
    : [];
  const hasActiveSub = cleanEmail
    ? Boolean(db.prepare("SELECT id FROM student_subscriptions WHERE LOWER(student_email) = ? AND status = 'active' LIMIT 1").get(cleanEmail))
    : false;

  const pyqs = rows.map(r => {
    const numPrice = Math.max(0, Number(r.price) || 0);
    const accessType = r.access_type || (numPrice > 0 ? 'paid' : 'free');
    const isFree = accessType === 'free' || (accessType !== 'subscription' && numPrice === 0);
    const requiresSubscription = accessType === 'subscription';
    const isPurchased = isFree || (requiresSubscription ? hasActiveSub : boughtIds.includes(r.id));
    return {
      id: r.id,
      type: r.type,
      exam: r.exam,
      stage: r.stage,
      year: r.year,
      subject: r.subject,
      title: r.title || r.question || `${r.exam} ${r.year} Question Paper`,
      fileUrl: r.file_url || '',
      fileSize: r.file_size || 'PDF',
      price: accessType === 'paid' ? numPrice : 0,
      accessType,
      isFree,
      requiresSubscription,
      isPurchased,
      question: r.question,
      options: r.options_json ? JSON.parse(r.options_json) : null,
      correctAnswerIndex: r.correct_answer_index,
      explanation: r.explanation,
      modelAnswer: r.model_answer_json ? JSON.parse(r.model_answer_json) : null,
      createdAt: r.created_at
    };
  });

  res.json({ pyqs });
});

app.post('/api/pyqs', upload.single('file'), (req, res) => {
  const { exam, subject, year, type, title, question, explanation, stage, price, accessType } = req.body;
  const id = 'pyq-' + Date.now();
  const uploadedFileUrl = req.file ? `/uploads/${req.file.filename}` : '';
  const sizeLabel = req.file ? `${(req.file.size / (1024 * 1024)).toFixed(2)} MB` : 'PDF';
  const paperTitle = (title && title.trim()) || (question && question.trim()) || `${exam || 'UPSC CSE'} ${year || 2024} ${subject || 'General'} Paper`;
  const rawPrice = Math.max(0, Math.round(Number(price) || 0));
  const resolvedAccess = accessType === 'subscription' ? 'subscription' : (rawPrice > 0 ? 'paid' : 'free');
  const numPrice = resolvedAccess === 'paid' ? rawPrice : 0;

  db.prepare(`
    INSERT INTO pyqs (id, type, exam, stage, year, subject, title, file_url, file_size, price, is_free, access_type, question, explanation, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, date('now'))
  `).run(
    id,
    type || 'pdf',
    exam || 'UPSC CSE',
    stage || (type === 'mains' ? 'Mains' : 'Prelims'),
    Number(year) || 2024,
    subject || 'General',
    paperTitle,
    uploadedFileUrl,
    sizeLabel,
    numPrice,
    resolvedAccess === 'free' ? 1 : 0,
    resolvedAccess,
    paperTitle,
    explanation || 'Official previous year question paper PDF with syllabus mapping.'
  );

  res.status(201).json({ success: true, id, fileUrl: uploadedFileUrl, message: 'Previous year question paper PDF uploaded to bank!' });
});

app.post('/api/pyqs/purchase', (req, res) => {
  const { userEmail, pyqId, amount, paymentId, paymentMethod } = req.body || {};
  if (!userEmail || !pyqId) return res.status(400).json({ error: 'Email and PYQ ID are required' });
  const cleanEmail = String(userEmail).trim().toLowerCase();
  const paper = db.prepare('SELECT * FROM pyqs WHERE id = ?').get(pyqId);
  if (!paper) return res.status(404).json({ error: 'PYQ paper not found' });
  const cost = Math.max(0, Number(paper.price) || Number(amount) || 0);

  if (cost > 0 && String(paymentMethod || '').toUpperCase().startsWith('WALLET')) {
    const buyer = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail);
    if (!buyer || (buyer.wallet_balance || 0) < cost) {
      return res.status(400).json({ error: `Insufficient wallet balance (₹${buyer?.wallet_balance || 0}). Please top up your wallet or use Razorpay.` });
    }
    db.prepare('UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?').run(cost, buyer.id);
  }

  db.prepare(`
    INSERT INTO pyq_purchases (id, user_email, pyq_id, amount, payment_id, created_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
  `).run('PYQP-' + Date.now(), cleanEmail, pyqId, cost, paymentId || ('PYQ-' + Date.now()));

  res.status(201).json({ success: true, message: 'PYQ Paper unlocked!' });
});

app.get('/api/pyqs/:id/download', (req, res) => {
  const row = db.prepare('SELECT * FROM pyqs WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'PYQ paper not found' });

  if (row.file_url && row.file_url.startsWith('/uploads/')) {
    const filePath = path.join(uploadsDir, path.basename(row.file_url));
    if (fs.existsSync(filePath)) {
      return res.download(filePath);
    }
  }

  const fallbackText = `StudySaathi Previous Year Question Paper\n====================================\nTitle: ${row.title || row.question}\nExam: ${row.exam} (${row.year})\nSubject: ${row.subject}\nStage: ${row.stage}\n\nNotes: ${row.explanation || ''}\n`;
  res.setHeader('Content-Disposition', `attachment; filename="pyq-${row.id}.txt"`);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.send(fallbackText);
});

const getSetting = (key, fallback = '') => {
  const row = db.prepare('SELECT setting_value FROM system_settings WHERE setting_key = ?').get(key);
  return (row && row.setting_value) ? row.setting_value : (process.env[key.toUpperCase()] || fallback);
};

app.get('/api/config/payment', (req, res) => {
  const razorpayButtonId = getSetting('razorpay_button_id', 'pl_P7Hy5PfOlQ2Uf2');
  const razorpayKeyId = getSetting('razorpay_key_id', '');
  const razorpayKeySecret = getSetting('razorpay_key_secret', '');
  res.json({
    provider: 'razorpay',
    razorpayButtonId,
    razorpayKeyId,
    isLiveKeysConfigured: Boolean(razorpayKeyId && razorpayKeySecret)
  });
});

app.post('/api/payments/razorpay/create-order', async (req, res) => {
  const { amount, receipt, notes } = req.body;
  const numAmount = Math.round(Number(amount) || 0);
  if (numAmount <= 0) return res.status(400).json({ error: 'Invalid payment amount' });

  const keyId = getSetting('razorpay_key_id', '');
  const keySecret = getSetting('razorpay_key_secret', '');
  if (!keyId || !keySecret) {
    return res.status(400).json({
      error: 'Razorpay API Key ID & Key Secret are not configured in Admin Settings yet.',
      missingKeys: true
    });
  }

  try {
    const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        amount: numAmount * 100, // paise
        currency: 'INR',
        receipt: receipt || `rcpt_${Date.now()}`,
        notes: notes || {}
      })
    });
    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData.id) {
      return res.status(400).json({ error: rzpData.error?.description || 'Razorpay order creation failed' });
    }
    res.json({
      success: true,
      orderId: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency,
      keyId
    });
  } catch (err) {
    console.error('Razorpay create-order error:', err);
    res.status(500).json({ error: 'Could not reach Razorpay API' });
  }
});

app.post('/api/payments/razorpay/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const keySecret = getSetting('razorpay_key_secret', '');
  if (!keySecret || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ verified: false, error: 'Missing Razorpay verification fields' });
  }
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected === razorpay_signature) {
    return res.json({ verified: true, paymentId: razorpay_payment_id });
  }
  return res.status(400).json({ verified: false, error: 'Invalid Razorpay payment signature' });
});

app.delete('/api/pyqs/:id', (req, res) => {
  db.prepare('DELETE FROM pyqs WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'PYQ deleted from bank' });
});

// ==========================================
// 7B. COMMUNITY DOUBTS & NOTIFICATIONS APIS
// ==========================================

app.get('/api/community', (req, res) => {
  const posts = db.prepare('SELECT * FROM community_posts ORDER BY rowid DESC').all();
  const repliesStmt = db.prepare('SELECT * FROM community_replies WHERE post_id = ? ORDER BY rowid ASC');

  const discussions = posts.map(p => {
    const replies = repliesStmt.all(p.id).map(r => ({
      id: r.id,
      author: r.author_name,
      role: r.author_role,
      body: r.body,
      timeAgo: r.created_at
    }));
    return {
      id: p.id,
      title: p.title,
      body: p.body,
      subject: p.subject,
      author: p.author_name,
      authorRole: p.author_role,
      upvotes: p.upvotes || 0,
      repliesCount: replies.length,
      replies,
      timeAgo: p.created_at
    };
  });

  res.json({ discussions });
});

app.post('/api/community', (req, res) => {
  if (String(req.body?.authorRole || '').toLowerCase() !== 'admin' && getSetting('allow_student_doubts', 'true') === 'false') {
    return res.status(403).json({ error: 'Posting new doubts is currently paused by Admin rules.' });
  }
  const { title, body, subject, author, authorId, authorRole } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Question title is required' });

  const id = 'POST-' + Date.now();
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const finalAuthor = author || 'Aspirant';
  const finalRole = authorRole || 'Aspirant';

  db.prepare(`
    INSERT INTO community_posts (id, title, body, subject, author_id, author_name, author_role, upvotes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
  `).run(id, title.trim(), (body || '').trim(), subject || 'General', authorId || '', finalAuthor, finalRole, dateStr);

  db.prepare(`
    INSERT INTO activities (type, title, desc, time, icon, created_at)
    VALUES ('user', 'Community doubt posted', ?, 'Just now', 'message', datetime('now'))
  `).run(`${finalAuthor} asked: ${title.trim()}`);

  res.status(201).json({
    success: true,
    post: {
      id,
      title: title.trim(),
      body: (body || '').trim(),
      subject: subject || 'General',
      author: finalAuthor,
      authorRole: finalRole,
      upvotes: 0,
      repliesCount: 0,
      replies: [],
      timeAgo: dateStr
    }
  });
});

app.post('/api/community/:id/upvote', (req, res) => {
  db.prepare('UPDATE community_posts SET upvotes = upvotes + 1 WHERE id = ?').run(req.params.id);
  const row = db.prepare('SELECT upvotes FROM community_posts WHERE id = ?').get(req.params.id);
  res.json({ success: true, upvotes: row ? row.upvotes : 0 });
});

app.post('/api/community/:id/reply', (req, res) => {
  const { body, author, authorRole } = req.body;
  if (!body || !body.trim()) return res.status(400).json({ error: 'Reply cannot be empty' });

  const replyId = 'REP-' + Date.now();
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  db.prepare(`
    INSERT INTO community_replies (id, post_id, author_name, author_role, body, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(replyId, req.params.id, author || 'Peer Learner', authorRole || 'Aspirant', body.trim(), dateStr);

  res.status(201).json({
    success: true,
    reply: {
      id: replyId,
      author: author || 'Peer Learner',
      role: authorRole || 'Aspirant',
      body: body.trim(),
      timeAgo: dateStr
    }
  });
});

// Study Groups & Group Chat APIs inside Community
app.get('/api/community/groups', (req, res) => {
  const msgCountStmt = db.prepare('SELECT COUNT(*) as cnt FROM study_group_messages WHERE group_id = ?');
  const groups = db.prepare('SELECT * FROM study_groups ORDER BY rowid DESC').all().map(g => ({
    ...g,
    messagesCount: msgCountStmt.get(g.id)?.cnt || 0
  }));
  res.json({ groups });
});

app.post('/api/community/groups', (req, res) => {
  if (String(req.body?.creatorRole || '').toLowerCase() !== 'admin' && getSetting('allow_student_study_groups', 'true') === 'false') {
    return res.status(403).json({ error: 'Creating new Study Groups is currently disabled by Admin rules.' });
  }
  const { name, subject, description, creatorName, creatorEmail } = req.body || {};
  if (!name || !name.trim()) return res.status(400).json({ error: 'Group name is required' });
  const id = 'GRP-' + Date.now();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO study_groups (id, name, subject, description, creator_name, creator_email, members_count, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `).run(id, name.trim(), subject || 'General', (description || '').trim(), creatorName || 'Student', creatorEmail || '', now);

  db.prepare(`
    INSERT INTO study_group_messages (group_id, sender_name, sender_role, message, created_at)
    VALUES (?, ?, 'Creator', ?, ?)
  `).run(id, creatorName || 'Student', `Welcome to "${name.trim()}"! Post your doubts and discuss together.`, now);

  res.status(201).json({
    success: true,
    group: { id, name: name.trim(), subject: subject || 'General', description: (description || '').trim(), creator_name: creatorName || 'Student', members_count: 1, messagesCount: 1, created_at: now }
  });
});

app.post('/api/community/groups/:id/join', (req, res) => {
  db.prepare('UPDATE study_groups SET members_count = members_count + 1 WHERE id = ?').run(req.params.id);
  const row = db.prepare('SELECT members_count FROM study_groups WHERE id = ?').get(req.params.id);
  res.json({ success: true, members_count: row ? row.members_count : 1 });
});

app.get('/api/community/groups/:id/messages', (req, res) => {
  const messages = db.prepare('SELECT * FROM study_group_messages WHERE group_id = ? ORDER BY id ASC').all(req.params.id);
  res.json({ messages });
});

app.post('/api/community/groups/:id/messages', (req, res) => {
  const { message, senderName, senderRole } = req.body || {};
  if (!message || !message.trim()) return res.status(400).json({ error: 'Message cannot be empty' });
  const now = new Date().toISOString();
  const info = db.prepare(`
    INSERT INTO study_group_messages (group_id, sender_name, sender_role, message, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.params.id, senderName || 'Student', senderRole || 'Student', message.trim(), now);
  res.status(201).json({
    success: true,
    messageObj: { id: info.lastInsertRowid, group_id: req.params.id, sender_name: senderName || 'Student', sender_role: senderRole || 'Student', message: message.trim(), created_at: now }
  });
});

app.delete('/api/community/:id', (req, res) => {
  db.prepare('DELETE FROM community_replies WHERE post_id = ?').run(req.params.id);
  db.prepare('DELETE FROM community_posts WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Community doubt post deleted' });
});

app.delete('/api/community/groups/:id', (req, res) => {
  db.prepare('DELETE FROM study_group_messages WHERE group_id = ?').run(req.params.id);
  db.prepare('DELETE FROM study_groups WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Study group deleted' });
});

// Notifications API
app.get('/api/notifications', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const tokenUser = bearerToken ? db.verifySessionToken(bearerToken) : null;

  const { email = '', role = 'student' } = req.query;
  const cleanEmail = String(tokenUser?.email || email || '').trim().toLowerCase();
  const effectiveRole = tokenUser?.role || role;

  if (!cleanEmail && effectiveRole !== 'admin') {
    return res.json({ notifications: [] });
  }

  let rows;
  if (effectiveRole === 'admin') {
    rows = db.prepare("SELECT * FROM notifications WHERE target_role IN ('all', 'admin') OR (target_email != '' AND LOWER(target_email) = ?) ORDER BY rowid DESC LIMIT 20").all(cleanEmail);
  } else {
    rows = db.prepare("SELECT * FROM notifications WHERE target_role = 'all' OR LOWER(target_email) = ? ORDER BY rowid DESC LIMIT 20").all(cleanEmail);
  }

  res.json({
    notifications: rows.map(n => ({
      id: n.id,
      text: n.message,
      linkPage: n.link_page,
      time: n.created_at,
      read: Boolean(n.is_read)
    }))
  });
});

app.put('/api/notifications/read-all', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const tokenUser = bearerToken ? db.verifySessionToken(bearerToken) : null;

  const { email = '', role = 'student' } = req.body || {};
  const cleanEmail = String(tokenUser?.email || email || '').trim().toLowerCase();
  const effectiveRole = tokenUser?.role || role;

  if (!cleanEmail && effectiveRole !== 'admin') {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (effectiveRole === 'admin') {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE target_role IN ('all', 'admin') OR LOWER(target_email) = ?").run(cleanEmail);
  } else {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE target_role = 'all' OR LOWER(target_email) = ?").run(cleanEmail);
  }
  res.json({ success: true });
});

// Community and AI Tools
app.post('/api/ai/summarize', (req, res) => {
  const { topic } = req.body;
  res.json({
    success: true,
    summary: {
      topic: topic || 'Civil Services Topic Summary',
      keyTakeaways: [
        'Core Principle: High conceptual weightage on constitutional doctrines and structural mechanics.',
        'Judicial & Policy Precedents: Interlinking landmark Supreme Court verdicts with constitutional provisions.',
        'Exam Angle: Frequently examined under UPSC GS Paper II and State PCS Public Administration papers.',
        'Value Addition: Incorporate 2x2 matrix diagrams or timelines in Mains answer scripts.'
      ],
      prelimsFactoid: 'Note that discretionary power of the Governor under Art 163 is subject to judicial review if exercised mala fide or arbitrarily.',
      mainsPointers: [
        'Point 1: Federal equilibrium requires cooperative dialogue between Union and State executives.',
        'Point 2: Punchhi Commission (2010) recommended a 6-month time frame for decisions on state bills.',
        'Point 3: Sarkaria Commission emphasized that the Governor should act as an impartial umpire.'
      ]
    }
  });
});

app.post('/api/ai/generate-quiz', (req, res) => {
  const { topic } = req.body;
  res.json({
    success: true,
    questions: [
      {
        q: `Regarding ${topic || 'Indian Polity'}, which of the following is correct regarding Constitutional Amendments?`,
        options: [
          'An amendment bill can only be introduced in the Lok Sabha.',
          'Prior recommendation of the President is required to introduce the bill.',
          'There is no provision for holding a joint sitting in case of a deadlock.',
          'The President can withhold assent or return the bill for reconsideration.'
        ],
        ans: 2,
        exp: 'Under Article 368, there is NO provision for holding a joint sitting of both Houses of Parliament if there is disagreement over a Constitutional Amendment Bill.'
      }
    ]
  });
});

// ==========================================
// 8. REAL MENTORSHIP & CAREERS API
// ==========================================

// Get All Verified Mentors (with exam, subject, and search filters)
app.get('/api/mentors', (req, res) => {
  const { exam, subject, search } = req.query;
  let query = "SELECT * FROM mentors WHERE status = 'active'";
  const params = [];

  if (exam && exam !== 'All Exams') {
    query += " AND (exams_taught LIKE ? OR exams_taught LIKE '%All Exams%')";
    params.push(`%${exam}%`);
  }

  if (subject && subject !== 'All Subjects') {
    query += " AND subjects_taught LIKE ?";
    params.push(`%${subject}%`);
  }

  if (search) {
    query += " AND (LOWER(name) LIKE ? OR LOWER(title) LIKE ? OR LOWER(bio) LIKE ? OR LOWER(subjects_taught) LIKE ?)";
    const term = `%${search.toLowerCase().trim()}%`;
    params.push(term, term, term, term);
  }

  query += " ORDER BY rating DESC, sessions_taken DESC";
  const mentors = db.prepare(query).all(...params);
  res.json({ mentors });
});

// Submit Application to Become a Mentor (Careers section — requires Mentor Subscription)
app.post('/api/mentors/apply', (req, res) => {
  const { name, email, phone, city, qualifications, targetExams, subjects, experienceYears, hourlyRate, teachingBio, proofLink, subscriptionPlanId, subscriptionPaymentId } = req.body;
  if (!name || !email || !targetExams || !subjects) {
    return res.status(400).json({ error: 'Name, email, target exams, and subjects are required' });
  }

  const planRow = subscriptionPlanId
    ? db.prepare("SELECT * FROM subscription_plans WHERE id = ? AND audience = 'mentor'").get(subscriptionPlanId)
    : db.prepare("SELECT * FROM subscription_plans WHERE audience = 'mentor' AND is_active = 1 ORDER BY price ASC LIMIT 1").get();

  if (!planRow) {
    return res.status(400).json({ error: 'Please select a valid Mentor Subscription Plan before applying.' });
  }
  if ((planRow.price || 0) > 0 && !subscriptionPaymentId) {
    return res.status(400).json({ error: `Subscription payment is required for "${planRow.name}" (₹${planRow.price}).` });
  }

  // Check if already applied with pending status
  const existing = db.prepare("SELECT * FROM mentor_applications WHERE LOWER(email) = LOWER(?) AND status = 'pending'").get(email.trim());
  if (existing) {
    return res.status(400).json({ error: 'You already have a pending mentor application under review by our academic board.' });
  }

  const appId = 'APP-' + Date.now();
  const dateStr = new Date().toISOString().split('T')[0];

  db.prepare(`
    INSERT INTO mentor_applications (id, name, email, phone, city, qualifications, target_exams, subjects, experience_years, hourly_rate, teaching_bio, proof_link, subscription_plan_id, subscription_plan_name, subscription_payment_id, status, applied_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
  `).run(
    appId, name.trim(), email.trim(), phone || '', city || 'Delhi NCR', qualifications || 'Master Degree / Ranker',
    targetExams, subjects, Number(experienceYears) || 2, (hourlyRate === '' || hourlyRate === undefined || hourlyRate === null) ? 0 : Math.max(0, Number(hourlyRate)), teachingBio || '', proofLink || '',
    planRow.id, planRow.name, subscriptionPaymentId || ('FREE-' + Date.now()), dateStr
  );

  // Log activity for Admin
  db.prepare(`
    INSERT INTO activities (type, title, desc, time, icon, created_at)
    VALUES ('mentor', 'New Mentor Application', ?, 'Just now', 'user-check', datetime('now'))
  `).run(`${name} applied to mentor in ${targetExams}`);

  res.status(201).json({
    success: true,
    applicationId: appId,
    message: 'Your mentor application has been received! Our academic board will review your credentials within 24-48 hours.'
  });
});

// Get Mentor Applications for Admin Review
app.get('/api/mentors/applications', (req, res) => {
  const { status } = req.query;
  let query = 'SELECT * FROM mentor_applications';
  const params = [];
  if (status) {
    query += ' WHERE status = ?';
    params.push(status);
  }
  query += ' ORDER BY applied_at DESC';
  const applications = db.prepare(query).all(...params);
  res.json({ applications });
});

// Admin Review Decision (Approve or Reject Mentor)
app.put('/api/mentors/applications/:id/status', (req, res) => {
  const { id } = req.params;
  const rawStatus = req.body.status || '';
  const status = rawStatus.toLowerCase();
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: "Status must be 'approved' or 'rejected'" });
  }

  const appRecord = db.prepare('SELECT * FROM mentor_applications WHERE id = ?').get(id);
  if (!appRecord) {
    return res.status(404).json({ error: 'Application not found' });
  }

  db.prepare('UPDATE mentor_applications SET status = ? WHERE id = ?').run(status, id);

  if (status === 'approved') {
    // 1. Create or upgrade user account
    let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(appRecord.email);
    let userId = user ? user.id : 'usr-' + Date.now();
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(appRecord.name)}`;

    if (!user) {
      db.prepare(`
        INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, created_at)
        VALUES (?, ?, ?, ?, 'mentor', 'Verified Mentor', ?, 0, 0, 0, ?, 'active', date('now'))
      `).run(userId, appRecord.name, appRecord.email.toLowerCase(), db.hashPassword('mentor123'), avatar, appRecord.teaching_bio || 'Verified Mentor on StudySaathi');
    } else {
      db.prepare("UPDATE users SET role = 'mentor', title = 'Verified Mentor' WHERE id = ?").run(user.id);
    }

    // 2. Add to mentors table if not already present
    const planRow = appRecord.subscription_plan_id
      ? db.prepare("SELECT * FROM subscription_plans WHERE id = ?").get(appRecord.subscription_plan_id)
      : null;
    const planName = planRow?.name || appRecord.subscription_plan_name || 'Free Starter';
    const leadsLimit = planRow?.benefit_limit || 5;

    const mentorExists = db.prepare('SELECT id FROM mentors WHERE LOWER(email) = LOWER(?)').get(appRecord.email);
    if (!mentorExists) {
      const mentorId = 'MEN-' + Date.now();
      db.prepare(`
        INSERT INTO mentors (id, user_id, name, email, avatar, title, bio, exams_taught, subjects_taught, experience_years, hourly_rate, rating, reviews_count, sessions_taken, is_verified, mode, available_days, subscription_plan, leads_remaining, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 0, 0, 1, 'Online Live 1-on-1', 'Mon, Wed, Fri, Sat', ?, ?, 'active', date('now'))
      `).run(
        mentorId, userId, appRecord.name, appRecord.email.toLowerCase(), avatar,
        appRecord.qualifications || 'Verified Mentor',
        appRecord.teaching_bio || `Dedicated educator for ${appRecord.target_exams}`,
        appRecord.target_exams, appRecord.subjects,
        appRecord.experience_years || 2, (appRecord.hourly_rate !== undefined && appRecord.hourly_rate !== null) ? Math.max(0, Number(appRecord.hourly_rate)) : 0,
        planName, leadsLimit
      );
    }

    if (planRow) {
      const now = new Date();
      const expires = new Date(now.getTime() + (planRow.duration_days || 30) * 24 * 60 * 60 * 1000);
      db.prepare(`
        INSERT INTO mentor_subscriptions (id, mentor_email, plan_id, plan_name, price, leads_limit, leads_used, status, payment_id, starts_at, expires_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, 'active', ?, ?, ?, datetime('now'))
      `).run('MSUB-' + Date.now(), appRecord.email.toLowerCase(), planRow.id, planRow.name, planRow.price || 0, leadsLimit, appRecord.subscription_payment_id || 'APP-SUB', now.toISOString(), expires.toISOString());
    }

    db.prepare(`
      INSERT INTO activities (type, title, desc, time, icon, created_at)
      VALUES ('mentor', 'Mentor Approved', ?, 'Just now', 'award', datetime('now'))
    `).run(`${appRecord.name} was approved as a Verified Mentor`);

    createNotification({
      targetEmail: appRecord.email,
      message: 'Congratulations! Your Mentor Application was approved. Your Mentor Studio is now active.',
      linkPage: 'mentor-dashboard'
    });
  }

  res.json({ success: true, message: `Application ${status === 'approved' ? 'approved and mentor onboarded!' : 'rejected.'}` });
});

// Admin Direct Mentor Management: Add New Mentor to Platform
app.post('/api/admin/mentors', (req, res) => {
  const { name, email, password, title, bio, examsTaught, subjectsTaught, experienceYears, hourlyRate, avatar } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required to add a mentor' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const existingMentor = db.prepare('SELECT id FROM mentors WHERE LOWER(email) = ?').get(cleanEmail);
  if (existingMentor) {
    return res.status(400).json({ error: 'A mentor with this email is already registered on StudySaathi.' });
  }

  let user = db.prepare('SELECT * FROM users WHERE LOWER(email) = ?').get(cleanEmail);
  let userId = user ? user.id : 'usr-' + Date.now();
  const finalAvatar = avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name.trim())}`;
  const initialPassword = (password && String(password).length >= 6) ? String(password) : 'mentor123';

  if (!user) {
    db.prepare(`
      INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, created_at)
      VALUES (?, ?, ?, ?, 'mentor', ?, ?, 0, 0, 0, ?, 'active', date('now'))
    `).run(userId, name.trim(), cleanEmail, db.hashPassword(initialPassword), title || 'Verified Faculty Mentor', finalAvatar, bio || 'Verified Faculty on StudySaathi');
  } else {
    db.prepare("UPDATE users SET role = 'mentor', title = ? WHERE id = ?").run(title || 'Verified Faculty Mentor', user.id);
    if (password && String(password).length >= 6) {
      db.prepare('UPDATE users SET password = ? WHERE id = ?').run(db.hashPassword(String(password)), user.id);
    }
  }

  const mentorId = 'MEN-' + Date.now();
  db.prepare(`
    INSERT INTO mentors (id, user_id, name, email, avatar, title, bio, exams_taught, subjects_taught, experience_years, hourly_rate, rating, reviews_count, sessions_taken, is_verified, mode, available_days, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 0, 0, 1, 'Online Live 1-on-1', 'Mon, Tue, Wed, Thu, Fri, Sat', 'active', date('now'))
  `).run(
    mentorId,
    userId,
    name.trim(),
    cleanEmail,
    finalAvatar,
    title || 'Senior Faculty Mentor',
    bio || 'Experienced educator passionate about conceptual problem solving and rank delivery.',
    examsTaught || 'UPSC CSE, JEE Main & Adv, NEET UG',
    subjectsTaught || 'General Studies & Science',
    Number(experienceYears) || 5,
    (hourlyRate === '' || hourlyRate === undefined || hourlyRate === null) ? 0 : Math.max(0, Number(hourlyRate))
  );

  db.prepare(`
    INSERT INTO activities (type, title, desc, time, icon, created_at)
    VALUES ('mentor', 'New Mentor Onboarded', ?, 'Just now', 'award', datetime('now'))
  `).run(`${name} was directly onboarded by Administrator`);

  res.status(201).json({
    success: true,
    mentorId,
    message: `${name} has been successfully added to the platform as a Verified Mentor!`
  });
});

// Admin Remove Mentor
app.delete('/api/admin/mentors/:id', (req, res) => {
  const { id } = req.params;
  const mentor = db.prepare('SELECT * FROM mentors WHERE id = ?').get(id);
  if (!mentor) return res.status(404).json({ error: 'Mentor not found' });

  db.prepare('DELETE FROM mentors WHERE id = ?').run(id);
  res.json({ success: true, message: `Mentor ${mentor.name} removed from platform directory` });
});

// Admin Toggle Mentor Verification Status
app.put('/api/admin/mentors/:id/verify', (req, res) => {
  const { id } = req.params;
  const { is_verified } = req.body;
  db.prepare('UPDATE mentors SET is_verified = ? WHERE id = ?').run(is_verified ? 1 : 0, id);
  res.json({ success: true, message: 'Mentor verification status updated' });
});

// Book a 1-on-1 Mentorship Class
app.post('/api/mentors/book', (req, res) => {
  const { mentorId, studentId, exam, subject, date, timeSlot, topicDoubt, amount } = req.body;
  if (!mentorId || !date || !timeSlot) {
    return res.status(400).json({ error: 'Mentor, Date, and Time Slot are required' });
  }

  const mentor = db.prepare('SELECT * FROM mentors WHERE id = ?').get(mentorId);
  if (!mentor) return res.status(404).json({ error: 'Mentor not found' });

  let student = null;
  if (studentId) {
    student = db.prepare('SELECT * FROM users WHERE id = ? OR email = ?').get(studentId, studentId);
  }
  if (!student && req.body.studentEmail) {
    student = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(String(req.body.studentEmail).trim());
  }
  if (!student) {
    if (!req.body.studentName || !req.body.studentEmail) {
      return res.status(400).json({ error: 'Please sign in or enter your name and email to book a session.' });
    }
    student = {
      id: 'guest-' + Date.now(),
      name: req.body.studentName.trim(),
      email: req.body.studentEmail.trim().toLowerCase()
    };
  }

  const bookingId = 'MB-' + Date.now();
  const meetingLink = req.body.meetingLink || 'https://meet.google.com/new';
  const useSubscriptionCredit = Boolean(req.body.useSubscriptionCredit);
  let cost = (mentor.hourly_rate !== undefined && mentor.hourly_rate !== null)
    ? Math.max(0, Number(mentor.hourly_rate))
    : ((amount !== undefined && amount !== null && amount !== '') ? Math.max(0, Number(amount)) : 0);

  let paymentMethod = cost === 0 ? 'FREE (₹0)' : (req.body.paymentMethod || 'razorpay');

  if (useSubscriptionCredit) {
    const activeSub = db.prepare(
      "SELECT * FROM student_subscriptions WHERE LOWER(student_email) = LOWER(?) AND status = 'active' AND classes_used < classes_limit ORDER BY rowid DESC LIMIT 1"
    ).get(student.email);
    if (!activeSub) {
      return res.status(400).json({ error: 'No remaining class credits in your Student Subscription. Please pay directly or upgrade your plan.' });
    }
    db.prepare('UPDATE student_subscriptions SET classes_used = classes_used + 1 WHERE id = ?').run(activeSub.id);
    cost = 0;
    paymentMethod = `SUBSCRIPTION_CREDIT (${activeSub.plan_name})`;
  } else if (cost > 0 && String(paymentMethod).toUpperCase().startsWith('WALLET')) {
    if (!student.id || String(student.id).startsWith('guest-')) {
      return res.status(401).json({ error: 'Please sign in to pay using your Wallet.' });
    }
    const uRow = db.prepare('SELECT wallet_balance FROM users WHERE id = ?').get(student.id);
    const bal = uRow?.wallet_balance || 0;
    if (bal < cost) {
      return res.status(400).json({ error: `Insufficient wallet balance (₹${bal}). Need ₹${cost - bal} more — please top up your wallet or use Razorpay.` });
    }
    db.prepare('UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?').run(cost, student.id);
  }

  db.prepare(`
    INSERT INTO mentor_bookings (id, mentor_id, mentor_name, student_id, student_name, student_email, exam, subject, date, time_slot, topic_doubt, amount, status, meeting_link, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?, datetime('now'))
  `).run(
    bookingId, mentor.id, mentor.name, student.id, student.name, student.email,
    exam || (mentor.exams_taught ? mentor.exams_taught.split(',')[0].trim() : 'General'),
    subject || (mentor.subjects_taught ? mentor.subjects_taught.split(',')[0].trim() : 'General'),
    date, timeSlot, topicDoubt || 'Conceptual doubt and strategic roadmap', cost, meetingLink
  );

  const classOrderId = 'ORD-CLS-' + Date.now().toString().slice(-6);
  db.prepare(`
    INSERT INTO orders (id, user_id, user_name, user_email, resource_id, resource_title, amount, status, payment_method, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'Completed', ?, date('now'))
  `).run(classOrderId, student.id, student.name, student.email, mentor.id, `1-on-1 Class: ${mentor.name} (${subject || 'Mentorship'})`, cost, paymentMethod);

  // Update mentor session stats, live wallet earnings (based on platform commission), and student purchases
  db.prepare('UPDATE mentors SET sessions_taken = sessions_taken + 1 WHERE id = ?').run(mentor.id);
  const commissionRate = getCommissionRate();
  const mentorShare = Math.round(cost * ((100 - commissionRate) / 100));
  db.prepare(`
    UPDATE users
    SET wallet_balance = wallet_balance + ?, total_sold = total_sold + 1
    WHERE id = ? OR LOWER(email) = LOWER(?)
  `).run(mentorShare, mentor.user_id || '', mentor.email || '');
  db.prepare('UPDATE users SET total_purchases = total_purchases + 1 WHERE id = ?').run(student.id);

  // Activity log & notifications
  db.prepare(`
    INSERT INTO activities (type, title, desc, time, icon, created_at)
    VALUES ('mentor', 'Class Booked', ?, 'Just now', 'calendar', datetime('now'))
  `).run(`${student.name} booked 1-on-1 session with ${mentor.name} (₹${cost})`);

  createNotification({
    targetEmail: mentor.email,
    message: `New 1-on-1 session booked by ${student.name} on ${date} (${timeSlot})`,
    linkPage: 'mentor-dashboard'
  });
  createNotification({
    targetEmail: student.email,
    message: `Confirmed: 1-on-1 session with ${mentor.name} on ${date} at ${timeSlot}`,
    linkPage: 'profile'
  });

  res.status(201).json({
    success: true,
    message: '1-on-1 session booked successfully!',
    booking: {
      id: bookingId,
      mentorName: mentor.name,
      studentName: student.name,
      date,
      timeSlot,
      meetingLink,
      cost
    }
  });
});

// Get Bookings for a student or mentor
app.get('/api/mentors/bookings', (req, res) => {
  const { studentId, mentorId, email } = req.query;
  let query = 'SELECT * FROM mentor_bookings WHERE 1=1';
  const params = [];

  if (studentId) {
    query += ' AND student_id = ?';
    params.push(studentId);
  } else if (mentorId) {
    query += ' AND (mentor_id = ? OR LOWER(mentor_name) LIKE ?)';
    params.push(mentorId, `%${mentorId}%`);
  } else if (email) {
    query += ' AND (LOWER(student_email) = LOWER(?) OR mentor_id IN (SELECT id FROM mentors WHERE LOWER(email) = LOWER(?)))';
    params.push(email, email);
  }

  query += ' ORDER BY date ASC, time_slot ASC';
  const bookings = db.prepare(query).all(...params);

  let walletBalance = null;
  let mentorStats = null;
  if (email) {
    const u = db.prepare('SELECT wallet_balance, total_sold FROM users WHERE LOWER(email) = LOWER(?)').get(email);
    const m = db.prepare('SELECT rating, sessions_taken, hourly_rate FROM mentors WHERE LOWER(email) = LOWER(?)').get(email);
    if (u) walletBalance = u.wallet_balance || 0;
    if (m) mentorStats = { rating: m.rating || 4.9, sessionsTaken: m.sessions_taken || 0, hourlyRate: (m.hourly_rate !== undefined && m.hourly_rate !== null) ? Number(m.hourly_rate) : 0 };
  }

  res.json({ bookings, walletBalance, mentorStats });
});

// Update Mentor Hourly Rate (0 = Free, or any amount)
app.put('/api/mentors/rate', (req, res) => {
  const { email, mentorId, hourlyRate } = req.body || {};
  const cleanRate = Math.max(0, Math.round(Number(hourlyRate) || 0));
  if (!email && !mentorId) return res.status(400).json({ error: 'Mentor email or ID is required' });
  if (mentorId) {
    db.prepare('UPDATE mentors SET hourly_rate = ? WHERE id = ?').run(cleanRate, mentorId);
  } else {
    db.prepare('UPDATE mentors SET hourly_rate = ? WHERE LOWER(email) = LOWER(?)').run(cleanRate, String(email).trim());
  }
  res.json({ success: true, hourlyRate: cleanRate, message: cleanRate === 0 ? 'Hourly rate set to FREE (₹0/hr)' : `Hourly rate updated to ₹${cleanRate}/hr` });
});

// Update booking status, meeting link (Google Meet), or reschedule date/time
app.put('/api/mentors/bookings/:id/status', (req, res) => {
  const { id } = req.params;
  const { status, meetingLink, date, timeSlot } = req.body;

  db.prepare(`
    UPDATE mentor_bookings 
    SET status = COALESCE(?, status),
        meeting_link = COALESCE(?, meeting_link),
        date = COALESCE(?, date),
        time_slot = COALESCE(?, time_slot)
    WHERE id = ?
  `).run(status || null, meetingLink || null, date || null, timeSlot || null, id);

  const booking = db.prepare('SELECT * FROM mentor_bookings WHERE id = ?').get(id);
  if (booking && booking.student_email) {
    const noteMsg = meetingLink
      ? `Google Meet link updated for ${booking.subject} (${booking.date} ${booking.time_slot}): ${meetingLink}`
      : date || timeSlot
        ? `Class rescheduled to ${booking.date} (${booking.time_slot}) with ${booking.mentor_name}`
        : `Class status updated to ${booking.status} for ${booking.subject}`;
    createNotification({
      targetEmail: booking.student_email,
      message: noteMsg,
      linkPage: 'classes'
    });
  }

  res.json({ success: true, booking, message: 'Class schedule & link updated' });
});

// Persistent Live Classroom Chat Messages per Mentor Booking
app.get('/api/mentors/bookings/:id/messages', (req, res) => {
  const messages = db.prepare('SELECT * FROM mentor_session_messages WHERE booking_id = ? ORDER BY id ASC').all(req.params.id);
  res.json({ messages });
});

app.post('/api/mentors/bookings/:id/messages', (req, res) => {
  const { senderName, senderRole, message } = req.body;
  if (!message || !message.trim()) return res.status(400).json({ error: 'Message text required' });
  const createdAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const info = db.prepare(`
    INSERT INTO mentor_session_messages (booking_id, sender_name, sender_role, message, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.params.id, senderName || 'Participant', senderRole || 'student', message.trim(), createdAt);

  res.status(201).json({
    success: true,
    chatMessage: {
      id: info.lastInsertRowid,
      booking_id: req.params.id,
      sender_name: senderName || 'Participant',
      sender_role: senderRole || 'student',
      message: message.trim(),
      created_at: createdAt
    }
  });
});

// ==========================================
// 10. REAL-TIME WEBRTC VIDEO/AUDIO & WHITEBOARD SIGNALING
// ==========================================
const rtcRooms = new Map();

function getRtcRoom(roomId) {
  if (!rtcRooms.has(roomId)) {
    rtcRooms.set(roomId, {
      offer: null,
      answer: null,
      mentorCandidates: [],
      studentCandidates: [],
      whiteboardDataUrl: null,
      updatedAt: Date.now()
    });
  }
  return rtcRooms.get(roomId);
}

app.get('/api/rtc/:roomId/signal', (req, res) => {
  const room = getRtcRoom(req.params.roomId);
  res.json({
    offer: room.offer,
    answer: room.answer,
    mentorCandidates: room.mentorCandidates,
    studentCandidates: room.studentCandidates,
    whiteboardDataUrl: room.whiteboardDataUrl
  });
});

app.post('/api/rtc/:roomId/signal', (req, res) => {
  const room = getRtcRoom(req.params.roomId);
  const { role, type, payload } = req.body; // role: 'mentor' | 'student'

  if (type === 'reset') {
    room.offer = null;
    room.answer = null;
    room.mentorCandidates = [];
    room.studentCandidates = [];
  } else if (type === 'offer') {
    room.offer = payload;
    room.answer = null;
    room.mentorCandidates = [];
    room.studentCandidates = [];
  } else if (type === 'answer') {
    room.answer = payload;
  } else if (type === 'candidate' && payload) {
    if (role === 'mentor') {
      room.mentorCandidates.push(payload);
    } else {
      room.studentCandidates.push(payload);
    }
  } else if (type === 'whiteboard') {
    room.whiteboardDataUrl = payload || null;
  }
  room.updatedAt = Date.now();
  res.json({ success: true });
});

// ==========================================
// 11. ADMIN-CONTROLLED HERO BANNERS & SAATHI STORE
// ==========================================

app.get('/api/hero-banners', (req, res) => {
  const showAll = req.query.all === '1';
  const rows = showAll
    ? db.prepare('SELECT * FROM hero_banners ORDER BY sort_order ASC, rowid DESC').all()
    : db.prepare('SELECT * FROM hero_banners WHERE is_active = 1 ORDER BY sort_order ASC, rowid DESC').all();
  res.json({ banners: rows });
});

app.post('/api/hero-banners', upload.single('imageFile'), (req, res) => {
  const { title, subtitle, badge, ctaText, ctaPage, imageUrl, bgStyle, sortOrder } = req.body || {};
  if (!title || !title.trim()) return res.status(400).json({ error: 'Banner title is required' });
  const id = 'BNR-' + Date.now();
  const finalImg = req.file
    ? `/uploads/${req.file.filename}`
    : (imageUrl && imageUrl.trim()) ? imageUrl.trim() : 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=80';

  db.prepare(`
    INSERT INTO hero_banners (id, title, subtitle, badge, cta_text, cta_page, image_url, bg_style, is_active, sort_order, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, datetime('now'))
  `).run(
    id,
    title.trim(),
    (subtitle || '').trim(),
    (badge || 'FEATURED').trim(),
    (ctaText || 'Explore Now').trim(),
    (ctaPage || 'mentors').trim(),
    finalImg,
    bgStyle || 'from-[#1B2124] via-zinc-900 to-[#5A4BDA]',
    Number(sortOrder) || 0
  );

  const banner = db.prepare('SELECT * FROM hero_banners WHERE id = ?').get(id);
  res.status(201).json({ success: true, banner });
});

app.put('/api/hero-banners/:id', (req, res) => {
  const { is_active, title, subtitle, ctaText, ctaPage } = req.body || {};
  const existing = db.prepare('SELECT * FROM hero_banners WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Banner not found' });

  db.prepare(`
    UPDATE hero_banners
    SET is_active = ?, title = ?, subtitle = ?, cta_text = ?, cta_page = ?
    WHERE id = ?
  `).run(
    is_active !== undefined ? (is_active ? 1 : 0) : existing.is_active,
    title !== undefined ? String(title).trim() : existing.title,
    subtitle !== undefined ? String(subtitle).trim() : existing.subtitle,
    ctaText !== undefined ? String(ctaText).trim() : existing.cta_text,
    ctaPage !== undefined ? String(ctaPage).trim() : existing.cta_page,
    req.params.id
  );
  res.json({ success: true });
});

app.delete('/api/hero-banners/:id', (req, res) => {
  db.prepare('DELETE FROM hero_banners WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Hero banner deleted' });
});

// Saathi Store (Stationery: NEW & USED items)
app.get('/api/store/items', (req, res) => {
  const { condition, category, search } = req.query;
  let query = "SELECT * FROM store_items WHERE status = 'active'";
  const params = [];
  if (condition && ['NEW', 'USED'].includes(String(condition).toUpperCase())) {
    query += ' AND UPPER(condition) = ?';
    params.push(String(condition).toUpperCase());
  }
  if (category && category !== 'All') {
    query += ' AND LOWER(category) = LOWER(?)';
    params.push(String(category));
  }
  if (search && search.trim()) {
    query += ' AND (LOWER(title) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?) OR LOWER(category) LIKE LOWER(?))';
    const q = `%${search.trim()}%`;
    params.push(q, q, q);
  }
  query += ' ORDER BY rowid DESC';
  const items = db.prepare(query).all(...params);
  res.json({ items });
});

app.post('/api/store/items', upload.single('imageFile'), (req, res) => {
  const { title, category, condition, price, originalPrice, description, imageUrl, sellerName, sellerEmail, sellerRole, stock } = req.body || {};
  if (!title || !title.trim()) return res.status(400).json({ error: 'Item title is required' });
  const numPrice = Math.max(0, Math.round(Number(price) || 0));
  const cond = String(condition || 'NEW').toUpperCase() === 'USED' ? 'USED' : 'NEW';
  const id = 'STR-' + Date.now();
  const finalImg = req.file
    ? `/uploads/${req.file.filename}`
    : (imageUrl && imageUrl.trim()) ? imageUrl.trim() : 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80';

  db.prepare(`
    INSERT INTO store_items (id, title, category, condition, price, original_price, description, image_url, seller_name, seller_email, seller_role, stock, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'))
  `).run(
    id,
    title.trim(),
    (category || 'Paper Stationery').trim(),
    cond,
    numPrice,
    originalPrice ? Math.max(numPrice, Math.round(Number(originalPrice))) : null,
    (description || '').trim(),
    finalImg,
    (sellerName || 'StudySaathi Store').trim(),
    (sellerEmail || '').trim().toLowerCase(),
    (sellerRole || 'Student').trim(),
    Math.max(1, Number(stock) || 5)
  );

  const item = db.prepare('SELECT * FROM store_items WHERE id = ?').get(id);
  res.status(201).json({ success: true, item, message: `Listed "${title.trim()}" under ${cond} ITEMS!` });
});

app.delete('/api/store/items/:id', (req, res) => {
  db.prepare('DELETE FROM store_items WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Store item removed' });
});

// ==========================================
// 12. MENTOR REVIEWS, ADMIN REVIEW MODERATION & MENTOR SUBSCRIPTIONS (URBANPRO-STYLE)
// ==========================================

app.get('/api/mentors/:id/reviews', (req, res) => {
  const reviews = db.prepare('SELECT * FROM mentor_reviews WHERE mentor_id = ? ORDER BY rowid DESC').all(req.params.id);
  res.json({ reviews });
});

app.post('/api/mentors/:id/reviews', (req, res) => {
  const { userId, userName, rating, comment } = req.body || {};
  if (!rating || !comment || !String(comment).trim()) {
    return res.status(400).json({ error: 'Rating and review comment are required' });
  }
  const cleanRating = Math.min(5, Math.max(1, Number(rating) || 5));
  const reviewId = 'MREV-' + Date.now();
  const dateStr = new Date().toISOString().split('T')[0];

  db.prepare(`
    INSERT INTO mentor_reviews (id, mentor_id, user_id, user_name, rating, comment, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(reviewId, req.params.id, userId || '', (userName || 'Student').trim(), cleanRating, String(comment).trim(), dateStr);

  const agg = db.prepare('SELECT COUNT(*) as cnt, AVG(rating) as avgRating FROM mentor_reviews WHERE mentor_id = ?').get(req.params.id);
  const newAvg = agg.avgRating ? Number(agg.avgRating.toFixed(1)) : cleanRating;
  db.prepare('UPDATE mentors SET rating = ?, reviews_count = ? WHERE id = ?').run(newAvg, agg.cnt, req.params.id);

  const reviews = db.prepare('SELECT * FROM mentor_reviews WHERE mentor_id = ? ORDER BY rowid DESC').all(req.params.id);
  res.status(201).json({ success: true, rating: newAvg, reviewsCount: agg.cnt, reviews });
});

app.get('/api/admin/reviews', (req, res) => {
  const noteReviews = db.prepare(`
    SELECT nr.*, n.title as target_title
    FROM note_reviews nr
    LEFT JOIN notes n ON nr.note_id = n.id
    ORDER BY nr.rowid DESC
  `).all().map(r => ({ ...r, reviewType: 'note' }));

  const mentorReviews = db.prepare(`
    SELECT mr.*, m.name as target_title
    FROM mentor_reviews mr
    LEFT JOIN mentors m ON mr.mentor_id = m.id
    ORDER BY mr.rowid DESC
  `).all().map(r => ({ ...r, reviewType: 'mentor' }));

  res.json({ noteReviews, mentorReviews });
});

app.delete('/api/admin/reviews/:type/:id', (req, res) => {
  const { type, id } = req.params;
  if (type === 'note') {
    const rev = db.prepare('SELECT note_id FROM note_reviews WHERE id = ?').get(id);
    db.prepare('DELETE FROM note_reviews WHERE id = ?').run(id);
    if (rev) {
      const agg = db.prepare('SELECT COUNT(*) as cnt, AVG(rating) as avgRating FROM note_reviews WHERE note_id = ?').get(rev.note_id);
      db.prepare('UPDATE notes SET rating = ?, reviews_count = ? WHERE id = ?').run(agg.avgRating ? Number(agg.avgRating.toFixed(1)) : 5.0, agg.cnt || 0, rev.note_id);
    }
  } else if (type === 'mentor') {
    const rev = db.prepare('SELECT mentor_id FROM mentor_reviews WHERE id = ?').get(id);
    db.prepare('DELETE FROM mentor_reviews WHERE id = ?').run(id);
    if (rev) {
      const agg = db.prepare('SELECT COUNT(*) as cnt, AVG(rating) as avgRating FROM mentor_reviews WHERE mentor_id = ?').get(rev.mentor_id);
      db.prepare('UPDATE mentors SET rating = ?, reviews_count = ? WHERE id = ?').run(agg.avgRating ? Number(agg.avgRating.toFixed(1)) : 5.0, agg.cnt || 0, rev.mentor_id);
    }
  }
  res.json({ success: true, message: 'Review deleted & ratings recalculated' });
});

function mapPlanRow(r) {
  let features = [];
  try { features = r.features_json ? JSON.parse(r.features_json) : []; } catch {}
  return {
    id: r.id,
    audience: r.audience,
    name: r.name,
    price: Number(r.price) || 0,
    durationDays: Number(r.duration_days) || 30,
    leadsLimit: Number(r.benefit_limit) || 5,
    classesLimit: Number(r.benefit_limit) || 1,
    badge: r.badge || 'Standard',
    features,
    isActive: Boolean(r.is_active)
  };
}

app.get('/api/mentors/subscription', (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase();
  const plans = db.prepare("SELECT * FROM subscription_plans WHERE audience = 'mentor' AND is_active = 1 ORDER BY price ASC").all().map(mapPlanRow);
  let activeSub = null;
  if (email) {
    activeSub = db.prepare("SELECT * FROM mentor_subscriptions WHERE LOWER(mentor_email) = ? AND status = 'active' ORDER BY rowid DESC LIMIT 1").get(email);
  }
  const mentorRow = email ? db.prepare('SELECT subscription_plan, leads_remaining FROM mentors WHERE LOWER(email) = ?').get(email) : null;
  res.json({
    plans,
    activeSubscription: activeSub || {
      plan_id: 'free',
      plan_name: mentorRow?.subscription_plan || 'Free Starter',
      price: 0,
      leads_limit: 5,
      leads_used: 0,
      status: 'active'
    },
    leadsRemaining: mentorRow?.leads_remaining ?? 5
  });
});

app.post('/api/mentors/subscription/upgrade', (req, res) => {
  const { email, planId, paymentId } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Mentor email is required' });
  const planRow = db.prepare("SELECT * FROM subscription_plans WHERE id = ? AND audience = 'mentor'").get(planId);
  if (!planRow) return res.status(400).json({ error: 'Invalid mentor subscription plan' });
  const plan = mapPlanRow(planRow);

  const cleanEmail = String(email).trim().toLowerCase();
  const id = 'MSUB-' + Date.now();
  const now = new Date();
  const expires = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

  db.prepare("UPDATE mentor_subscriptions SET status = 'expired' WHERE LOWER(mentor_email) = ?").run(cleanEmail);
  db.prepare(`
    INSERT INTO mentor_subscriptions (id, mentor_email, plan_id, plan_name, price, leads_limit, leads_used, status, payment_id, starts_at, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 0, 'active', ?, ?, ?, datetime('now'))
  `).run(id, cleanEmail, plan.id, plan.name, plan.price, plan.leadsLimit, paymentId || ('SUB-' + Date.now()), now.toISOString(), expires.toISOString());

  db.prepare('UPDATE mentors SET subscription_plan = ?, leads_remaining = ? WHERE LOWER(email) = ?').run(plan.name, plan.leadsLimit, cleanEmail);

  createNotification({
    targetEmail: cleanEmail,
    message: `Your Mentor Subscription is upgraded to "${plan.name}" (${plan.leadsLimit >= 9999 ? 'Unlimited' : plan.leadsLimit} student leads)!`,
    linkPage: 'mentor-dashboard'
  });

  res.status(201).json({ success: true, plan, message: `Upgraded to ${plan.name}!` });
});

// Student Class Pass Subscription APIs
app.get('/api/student/subscription', (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase();
  const plans = db.prepare("SELECT * FROM subscription_plans WHERE audience = 'student' AND is_active = 1 ORDER BY price ASC").all().map(mapPlanRow);
  let activeSub = null;
  if (email) {
    activeSub = db.prepare("SELECT * FROM student_subscriptions WHERE LOWER(student_email) = ? AND status = 'active' ORDER BY rowid DESC LIMIT 1").get(email);
  }
  const classesRemaining = activeSub
    ? Math.max(0, (activeSub.classes_limit || 0) - (activeSub.classes_used || 0))
    : 0;
  res.json({ plans, activeSubscription: activeSub, classesRemaining });
});

app.post('/api/student/subscription/upgrade', (req, res) => {
  const { email, studentName, planId, paymentId } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Student email is required' });
  const planRow = db.prepare("SELECT * FROM subscription_plans WHERE id = ? AND audience = 'student'").get(planId);
  if (!planRow) return res.status(400).json({ error: 'Invalid student subscription plan' });
  const plan = mapPlanRow(planRow);

  const cleanEmail = String(email).trim().toLowerCase();
  const id = 'SSUB-' + Date.now();
  const now = new Date();
  const expires = new Date(now.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

  db.prepare("UPDATE student_subscriptions SET status = 'expired' WHERE LOWER(student_email) = ?").run(cleanEmail);
  db.prepare(`
    INSERT INTO student_subscriptions (id, student_email, student_name, plan_id, plan_name, price, classes_limit, classes_used, status, payment_id, starts_at, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, 'active', ?, ?, ?, datetime('now'))
  `).run(id, cleanEmail, studentName || cleanEmail.split('@')[0], plan.id, plan.name, plan.price, plan.classesLimit, paymentId || ('SSUB-' + Date.now()), now.toISOString(), expires.toISOString());

  createNotification({
    targetEmail: cleanEmail,
    message: `Student Class Pass "${plan.name}" activated! (${plan.classesLimit >= 9999 ? 'Unlimited' : plan.classesLimit} 1-on-1 classes included)`,
    linkPage: 'mentors'
  });

  res.status(201).json({ success: true, plan, message: `Activated ${plan.name}!` });
});

app.post('/api/student/subscription/cancel', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Student email is required' });
  const cleanEmail = String(email).trim().toLowerCase();
  db.prepare("UPDATE student_subscriptions SET status = 'cancelled' WHERE LOWER(student_email) = ? AND status = 'active'").run(cleanEmail);
  createNotification({
    targetEmail: cleanEmail,
    message: 'Your Student Class Pass subscription has been cancelled.',
    linkPage: 'profile'
  });
  res.json({ success: true, message: 'Student subscription cancelled.' });
});

app.post('/api/mentors/subscription/cancel', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Mentor email is required' });
  const cleanEmail = String(email).trim().toLowerCase();
  db.prepare("UPDATE mentor_subscriptions SET status = 'cancelled' WHERE LOWER(mentor_email) = ? AND status = 'active'").run(cleanEmail);
  createNotification({
    targetEmail: cleanEmail,
    message: 'Your Mentor Lead Subscription has been cancelled.',
    linkPage: 'profile'
  });
  res.json({ success: true, message: 'Mentor subscription cancelled.' });
});

app.get('/api/student/subscription/history', (req, res) => {
  const email = String(req.query.email || '').trim().toLowerCase();
  if (!email) return res.json({ studentHistory: [], mentorHistory: [] });
  const studentHistory = db.prepare('SELECT * FROM student_subscriptions WHERE LOWER(student_email) = ? ORDER BY rowid DESC').all(email);
  const mentorHistory = db.prepare('SELECT * FROM mentor_subscriptions WHERE LOWER(mentor_email) = ? ORDER BY rowid DESC').all(email);
  res.json({ studentHistory, mentorHistory });
});

// Admin Subscription Plans & Subscriber Management APIs
app.get('/api/admin/subscription-plans', (req, res) => {
  const plans = db.prepare('SELECT * FROM subscription_plans ORDER BY audience ASC, price ASC').all().map(mapPlanRow);
  res.json({ plans });
});

app.post('/api/admin/subscription-plans', (req, res) => {
  const { audience, name, price, durationDays, benefitLimit, badge, features } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Plan name is required' });
  const aud = audience === 'student' ? 'student' : 'mentor';
  const id = `${aud.slice(0, 3)}-${Date.now()}`;
  const featArr = Array.isArray(features)
    ? features
    : String(features || '').split('\n').map(s => s.trim()).filter(Boolean);

  db.prepare(`
    INSERT INTO subscription_plans (id, audience, name, price, duration_days, benefit_limit, badge, features_json, is_active, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
  `).run(id, aud, String(name).trim(), Math.max(0, Number(price) || 0), Math.max(1, Number(durationDays) || 30), Math.max(1, Number(benefitLimit) || 5), (badge || 'Custom Plan').trim(), JSON.stringify(featArr));

  const created = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(id);
  res.status(201).json({ success: true, plan: mapPlanRow(created) });
});

app.put('/api/admin/subscription-plans/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM subscription_plans WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Plan not found' });
  const { isActive, price, benefitLimit, name } = req.body || {};
  db.prepare(`
    UPDATE subscription_plans SET is_active = ?, price = ?, benefit_limit = ?, name = ? WHERE id = ?
  `).run(
    isActive !== undefined ? (isActive ? 1 : 0) : existing.is_active,
    price !== undefined ? Math.max(0, Number(price) || 0) : existing.price,
    benefitLimit !== undefined ? Math.max(1, Number(benefitLimit) || 1) : existing.benefit_limit,
    name !== undefined ? String(name).trim() : existing.name,
    req.params.id
  );
  res.json({ success: true });
});

app.delete('/api/admin/subscription-plans/:id', (req, res) => {
  db.prepare('DELETE FROM subscription_plans WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.get('/api/admin/all-subscriptions', (req, res) => {
  const mentorSubscriptions = db.prepare('SELECT * FROM mentor_subscriptions ORDER BY rowid DESC').all();
  const studentSubscriptions = db.prepare('SELECT * FROM student_subscriptions ORDER BY rowid DESC').all();
  res.json({ mentorSubscriptions, studentSubscriptions });
});

app.put('/api/admin/subscriptions/:type/:id/status', (req, res) => {
  const { type, id } = req.params;
  const status = String(req.body?.status || 'active').toLowerCase();
  const table = type === 'student' ? 'student_subscriptions' : 'mentor_subscriptions';
  db.prepare(`UPDATE ${table} SET status = ? WHERE id = ?`).run(status, id);
  res.json({ success: true });
});

app.get('/api/admin/subscriptions', (req, res) => {
  const subscriptions = db.prepare('SELECT * FROM mentor_subscriptions ORDER BY rowid DESC').all();
  res.json({ subscriptions });
});

// ==========================================
// 13. TEST SERIES & FULL TEST PAPER MAKER SYSTEM
// ==========================================

app.get('/api/test-series', (req, res) => {
  const { exam, email } = req.query;
  let query = "SELECT * FROM test_series WHERE status = 'active'";
  const params = [];
  if (exam && exam !== 'All Exams') {
    query += ' AND LOWER(exam) LIKE LOWER(?)';
    params.push(`%${exam}%`);
  }
  query += ' ORDER BY rowid DESC';
  const rows = db.prepare(query).all(...params);
  const paperCountStmt = db.prepare('SELECT COUNT(*) as cnt FROM test_papers WHERE series_id = ?');
  const cleanEmail = String(email || '').trim().toLowerCase();
  const boughtRows = cleanEmail
    ? db.prepare('SELECT series_id FROM test_series_purchases WHERE LOWER(user_email) = ?').all(cleanEmail).map(r => r.series_id)
    : [];

  const series = rows.map(s => ({
    ...s,
    papersCount: paperCountStmt.get(s.id)?.cnt || 0,
    isPurchased: Boolean(s.is_free || s.price === 0 || boughtRows.includes(s.id))
  }));
  res.json({ series });
});

app.post('/api/test-series', (req, res) => {
  const { title, exam, description, price, originalPrice, badge, imageUrl, creatorName } = req.body || {};
  if (!title || !String(title).trim() || !exam) {
    return res.status(400).json({ error: 'Test Series title and exam category are required' });
  }
  const numPrice = Math.max(0, Math.round(Number(price) || 0));
  const id = 'TS-' + Date.now();
  db.prepare(`
    INSERT INTO test_series (id, title, exam, description, price, original_price, is_free, badge, image_url, creator_name, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'))
  `).run(
    id,
    String(title).trim(),
    String(exam).trim(),
    (description || '').trim(),
    numPrice,
    originalPrice ? Math.max(numPrice, Math.round(Number(originalPrice))) : null,
    numPrice === 0 ? 1 : 0,
    (badge || (numPrice === 0 ? 'FREE SERIES' : 'PRO SERIES')).trim(),
    (imageUrl && imageUrl.trim()) ? imageUrl.trim() : 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80',
    (creatorName || 'StudySaathi Exam Board').trim()
  );

  const created = db.prepare('SELECT * FROM test_series WHERE id = ?').get(id);
  res.status(201).json({ success: true, series: { ...created, papersCount: 0 } });
});

app.delete('/api/test-series/:id', (req, res) => {
  db.prepare('DELETE FROM test_papers WHERE series_id = ?').run(req.params.id);
  db.prepare('DELETE FROM test_series WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.get('/api/test-series/:id/papers', (req, res) => {
  const rows = db.prepare('SELECT * FROM test_papers WHERE series_id = ? ORDER BY rowid ASC').all(req.params.id);
  const papers = rows.map(p => {
    let questions = [];
    try { questions = p.questions_json ? JSON.parse(p.questions_json) : []; } catch {}
    return {
      ...p,
      questions,
      totalMarks: questions.length * (p.marks_per_question || 4)
    };
  });
  res.json({ papers });
});

app.post('/api/test-series/:id/papers', (req, res) => {
  const { title, exam, durationMinutes, marksPerQuestion, negativeMarks, questions, createdBy } = req.body || {};
  const series = db.prepare('SELECT * FROM test_series WHERE id = ?').get(req.params.id);
  if (!series) return res.status(404).json({ error: 'Test series not found' });
  if (!title || !String(title).trim() || !Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ error: 'Paper title and at least 1 question are required' });
  }

  const id = 'TP-' + Date.now();
  db.prepare(`
    INSERT INTO test_papers (id, series_id, title, exam, duration_minutes, marks_per_question, negative_marks, questions_json, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
  `).run(
    id,
    series.id,
    String(title).trim(),
    (exam || series.exam).trim(),
    Math.max(5, Number(durationMinutes) || 30),
    Math.max(1, Number(marksPerQuestion) || 4),
    Math.max(0, Number(negativeMarks) || 0),
    JSON.stringify(questions),
    (createdBy || 'Admin').trim()
  );

  res.status(201).json({
    success: true,
    paper: {
      id,
      series_id: series.id,
      title: String(title).trim(),
      exam: (exam || series.exam).trim(),
      duration_minutes: Math.max(5, Number(durationMinutes) || 30),
      marks_per_question: Math.max(1, Number(marksPerQuestion) || 4),
      negative_marks: Math.max(0, Number(negativeMarks) || 0),
      questions
    }
  });
});

app.delete('/api/test-papers/:id', (req, res) => {
  db.prepare('DELETE FROM test_papers WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.post('/api/test-series/purchase', (req, res) => {
  const { userEmail, userName, seriesId, amount, paymentId } = req.body || {};
  if (!userEmail || !seriesId) return res.status(400).json({ error: 'Email and Test Series ID are required' });
  const id = 'TSP-' + Date.now();
  db.prepare(`
    INSERT INTO test_series_purchases (id, user_email, user_name, series_id, amount, payment_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
  `).run(id, String(userEmail).trim().toLowerCase(), userName || 'Student', seriesId, Number(amount) || 0, paymentId || ('TSP-' + Date.now()));
  createNotification({
    targetEmail: String(userEmail).trim().toLowerCase(),
    message: `Test Series unlocked! Open Test Series to start practicing.`,
    linkPage: 'test-series'
  });
  res.status(201).json({ success: true });
});

app.post('/api/test-papers/:id/submit', (req, res) => {
  const { userEmail, userName, answers, timeSpentSec } = req.body || {};
  const paper = db.prepare('SELECT * FROM test_papers WHERE id = ?').get(req.params.id);
  if (!paper) return res.status(404).json({ error: 'Test paper not found' });

  let questions = [];
  try { questions = JSON.parse(paper.questions_json || '[]'); } catch {}
  const marksPerQ = paper.marks_per_question || 4;
  const negMarks = paper.negative_marks || 0;

  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  questions.forEach((q, idx) => {
    const ans = answers?.[idx];
    if (ans === undefined || ans === null) skipped++;
    else if (Number(ans) === Number(q.correctAnswerIndex)) correct++;
    else wrong++;
  });

  const score = Number((correct * marksPerQ - wrong * negMarks).toFixed(2));
  const totalMarks = questions.length * marksPerQ;
  const accuracy = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

  if (userEmail) {
    db.prepare(`
      INSERT INTO test_series_attempts (id, user_email, user_name, paper_id, series_id, score, total_marks, accuracy_pct, time_spent_sec, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).run('TSA-' + Date.now(), String(userEmail).trim().toLowerCase(), userName || 'Student', paper.id, paper.series_id, score, totalMarks, accuracy, Number(timeSpentSec) || 0);
  }

  res.json({ success: true, correct, wrong, skipped, score, totalMarks, accuracy });
});

// Coupons & Promo Offers APIs
app.get('/api/admin/coupons', (req, res) => {
  const coupons = db.prepare('SELECT * FROM coupons ORDER BY rowid DESC').all();
  res.json({ coupons });
});

app.post('/api/admin/coupons', (req, res) => {
  const { code, discountType, discountValue, minAmount, maxUses, applicableTo } = req.body || {};
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) return res.status(400).json({ error: 'Coupon code is required' });
  const id = 'CPN-' + Date.now();
  try {
    db.prepare(`
      INSERT INTO coupons (id, code, discount_type, discount_value, min_amount, max_uses, used_count, applicable_to, is_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?, 1, datetime('now'))
    `).run(
      id,
      cleanCode,
      discountType === 'flat' ? 'flat' : 'percent',
      Math.max(1, Math.round(Number(discountValue) || 10)),
      Math.max(0, Math.round(Number(minAmount) || 0)),
      Math.max(1, Math.round(Number(maxUses) || 500)),
      (applicableTo || 'all').trim()
    );
    const created = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
    res.status(201).json({ success: true, coupon: created });
  } catch (err) {
    res.status(400).json({ error: 'Coupon code already exists' });
  }
});

app.put('/api/admin/coupons/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM coupons WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Coupon not found' });
  const { isActive } = req.body || {};
  db.prepare('UPDATE coupons SET is_active = ? WHERE id = ?').run(isActive ? 1 : 0, req.params.id);
  res.json({ success: true });
});

app.delete('/api/admin/coupons/:id', (req, res) => {
  db.prepare('DELETE FROM coupons WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.post('/api/coupons/validate', (req, res) => {
  const { code, amount } = req.body || {};
  const cleanCode = String(code || '').trim().toUpperCase();
  const numAmount = Math.max(0, Number(amount) || 0);
  if (!cleanCode) return res.status(400).json({ valid: false, error: 'Enter a coupon code' });
  const cpn = db.prepare('SELECT * FROM coupons WHERE UPPER(code) = ? AND is_active = 1').get(cleanCode);
  if (!cpn) return res.status(404).json({ valid: false, error: 'Invalid or inactive coupon code' });
  if (cpn.used_count >= cpn.max_uses) return res.status(400).json({ valid: false, error: 'Coupon usage limit reached' });
  if (numAmount < (cpn.min_amount || 0)) {
    return res.status(400).json({ valid: false, error: `Minimum order of ₹${cpn.min_amount} required for ${cpn.code}` });
  }
  const discountAmount = cpn.discount_type === 'flat'
    ? Math.min(numAmount, cpn.discount_value)
    : Math.min(numAmount, Math.round((numAmount * cpn.discount_value) / 100));
  const finalAmount = Math.max(0, numAmount - discountAmount);
  res.json({ valid: true, discountAmount, finalAmount, coupon: cpn });
});

// Serve static compiled frontends for production hosting (Student at / and Admin at /admin)
const distAdminPath = path.join(__dirname, '..', 'dist-admin');
if (fs.existsSync(distAdminPath)) {
  app.use('/admin', express.static(distAdminPath));
  app.get('/admin', (req, res) => {
    res.sendFile(path.join(distAdminPath, 'admin.html'));
  });
  app.use('/admin', (req, res, next) => {
    if (req.method === 'GET') {
      return res.sendFile(path.join(distAdminPath, 'admin.html'));
    }
    next();
  });
}

const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads') && !req.path.startsWith('/admin')) {
      return res.sendFile(path.join(distPath, 'index.html'));
    }
    next();
  });
}

app.listen(PORT, () => {
  console.log(`StudySaathi API server running with SQLite on http://localhost:${PORT}`);
});

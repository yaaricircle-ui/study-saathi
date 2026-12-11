const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const crypto = require('crypto');
const db = require('./database.cjs');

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

  db.prepare(`
    INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, created_at)
    VALUES (?, ?, ?, ?, 'student', 'Aspirant', ?, 0, 0, 0, ?, 'active', ?)
  `).run(userId, fullName.trim(), email.trim().toLowerCase(), db.hashPassword(password), avatar, `Aspirant on StudySaathi preparing for competitive exams.`, dateStr);

  db.prepare(`
    INSERT INTO activities (type, title, desc, time, icon, created_at)
    VALUES ('user', 'New student registered', ?, 'Just now', 'user', datetime('now'))
  `).run(`${fullName.trim()} joined as Aspirant`);

  const newUser = {
    id: userId,
    name: fullName.trim(),
    email: email.trim().toLowerCase(),
    role: 'student',
    title: 'Aspirant',
    avatar,
    walletBalance: 0,
    totalSold: 0,
    totalPurchases: 0,
    bio: `Aspirant on StudySaathi preparing for competitive exams.`,
    status: 'active'
  };

  res.status(201).json({
    success: true,
    user: newUser,
    token: db.signSessionToken(newUser),
    message: 'Account created successfully! Welcome to StudySaathi.'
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
      INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, created_at)
      VALUES (?, ?, ?, 'firebase-auth-managed', ?, ?, ?, 0, 0, 0, 'Aspirant on StudySaathi platform', 'active', ?)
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
  const { id, name, bio } = req.body;
  if (!id) return res.status(400).json({ error: 'User ID is required' });

  db.prepare('UPDATE users SET name = COALESCE(?, name), bio = COALESCE(?, bio) WHERE id = ?').run(name, bio, id);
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
      walletBalance: user.wallet_balance,
      totalSold: user.total_sold,
      totalPurchases: user.total_purchases,
      bio: user.bio
    },
    message: 'Profile updated successfully'
  });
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
app.post('/api/notes', upload.single('file'), (req, res) => {
  const { title, subject, exam, price, description, pages, authorId, author, format } = req.body;
  if (!title || !subject || !exam) {
    return res.status(400).json({ error: 'Title, subject and exam are required' });
  }

  const authorUser = authorId ? db.prepare('SELECT * FROM users WHERE id = ?').get(authorId) : null;
  const noteId = 'note-' + Date.now();
  const authorName = authorUser ? authorUser.name : (author || 'Verified Educator');
  const authorAvatar = authorUser?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(authorName)}`;
  const numPrice = Math.max(0, Number(price) || 0);
  const numPages = Math.max(1, Number(pages) || 45);
  const isImageUpload = req.file && /\.(png|jpe?g|webp|gif)$/i.test(req.file.originalname);
  const uploadedFileUrl = req.file ? `/uploads/${req.file.filename}` : '';
  const coverImg = isImageUpload ? uploadedFileUrl : getDefaultCoverForExam(exam);

  const previewImgs = JSON.stringify([coverImg]);
  const highlights = JSON.stringify([
    `${numPages} pages syllabus-mapped notes`,
    `Structured specifically for ${exam} ${subject}`,
    req.file ? `Original attached file: ${req.file.originalname}` : 'Instant digital access & summary sheet'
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
  const { userId, userName, userEmail, resourceTitle, resourceId, amount, paymentMethod } = req.body;
  if (!userEmail && !userId) {
    return res.status(400).json({ error: 'Please sign in before placing an order.' });
  }

  const numAmount = Math.max(0, Number(amount) || 0);
  const buyer = userId
    ? db.prepare('SELECT * FROM users WHERE id = ?').get(userId)
    : db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(String(userEmail).trim());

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

// NCERT
function buildStructuredNcertChapters(classNum, subject, bookTitle, officialUrl = 'https://ncert.nic.in/textbook.php', pdfUrl = '') {
  const cls = Number(classNum) || 10;
  const sub = subject || 'General';
  const templates = {
    Polity: [
      { title: 'Chapter 1: Constitutional Foundations & Preamble', summary: `Core values of Sovereignty, Socialism, Secularism, Democracy, Justice, Liberty, Equality, and Fraternity in Class ${cls} Polity.`, keyPoints: ['Preamble as the philosophy and basic structure of the Constitution (Kesavananda Bharati 1973).', 'Difference between Procedural Democracy and Substantive Democracy.', 'Checks and balances across Legislature, Executive, and Judiciary.'] },
      { title: 'Chapter 2: Fundamental Rights, Duties & Directive Principles', summary: 'Articles 12–51A: Enforceable Fundamental Rights vs. Non-justiciable Directive Principles of State Policy.', keyPoints: ['Right to Equality (Arts 14–18), Freedom (Arts 19–22), Constitutional Remedies (Art 32).', '42nd Amendment (1976) added Fundamental Duties (Part IVA, Art 51A).', 'Harmonious balance between FRs and DPSPs (Minerva Mills case).'] },
      { title: 'Chapter 3: Federalism, Parliament & Local Governance', summary: 'Union-State legislative relations, Seventh Schedule lists, and 73rd/74th Panchayati Raj Constitutional Amendments.', keyPoints: ['Union List, State List, and Concurrent List distribution of powers.', 'Money Bill (Art 110) exclusive Lok Sabha powers vs. Ordinary Bill.', 'Three-tier Panchayati Raj & Municipalities (Parts IX and IXA).'] }
    ],
    History: [
      { title: 'Chapter 1: Early Civilizations, Trade & Cultural Exchange', summary: `Origins of urban settlements, agrarian surpluses, and cross-regional trade routes studied in Class ${cls} History.`, keyPoints: ['Harappan urban grid planning, drainage systems, and seals.', 'Transition from pastoral Vedic society to 16 Mahajanapadas.', 'Ashokan Dhamma inscriptions and Mauryan administrative centralization.'] },
      { title: 'Chapter 2: Medieval Polity, Bhakti-Sufi Movements & Culture', summary: 'Regional kingdoms, agrarian revenue systems (Iqtadari & Mansabdari), and syncretic social reform traditions.', keyPoints: ['Nirguna & Saguna Bhakti traditions (Kabir, Nanak, Mirabai, Chaitanya).', 'Mughal Zabti/Dahsala revenue administration under Todar Mal.', 'Indo-Islamic architectural synthesis and regional vernacular literature.'] },
      { title: 'Chapter 3: Colonialism, 1857 Uprising & National Movement', summary: 'Economic critique of British rule, social-religious reforms, and Gandhian mass Satyagraha.', keyPoints: ['Drain of Wealth theory (Dadabhai Naoroji) and deindustrialization.', 'Non-Cooperation (1920), Civil Disobedience (1930), and Quit India (1942).', 'Constituent Assembly debates and Independence (1947).'] }
    ],
    Geography: [
      { title: 'Chapter 1: Resources, Landforms & Earth Interior', summary: `Lithospheric plates, soil formation, resource conservation, and physical features of India (Class ${cls}).`, keyPoints: ['Endogenic (volcanism, earthquakes) vs. Exogenic (weathering, erosion) forces.', 'Alluvial, Black (Regur), Red, and Laterite soil profiles across India.', 'Himalayan vs. Peninsular river systems and drainage basins.'] },
      { title: 'Chapter 2: Indian Monsoon, Climate & Natural Vegetation', summary: 'ITCZ shift, El Nino/La Nina, Western Disturbances, and biome distribution.', keyPoints: ['Southwest Monsoon branches (Arabian Sea & Bay of Bengal) and Retreating Monsoon.', 'Tropical Evergreen, Deciduous, Thorn, and Montane forest zones.', 'Biosphere reserves, wetlands (Ramsar sites), and biodiversity hotspots.'] },
      { title: 'Chapter 3: Agriculture, Minerals & Human Geography', summary: 'Cropping seasons (Kharif, Rabi, Zaid), industrial corridors, and sustainable resource planning.', keyPoints: ['Green Revolution impact on cropping patterns and groundwater.', 'Iron-ore, coal, bauxite, and renewable solar/wind belts in India.', 'Demographic transition, urbanization, and transport corridors.'] }
    ],
    Physics: [
      { title: 'Chapter 1: Units, Kinematics & Laws of Motion', summary: `Dimensional analysis, vector projectile motion, Newton's laws, and conservation of momentum (Class ${cls}).`, keyPoints: ['Free-body diagrams, static vs. kinetic friction, and centripetal force.', 'Work-Energy Theorem and Conservative vs. Non-conservative forces.', 'Impulse-momentum relation and elastic/inelastic collisions.'] },
      { title: 'Chapter 2: Gravitation, Rotational Mechanics & Properties of Matter', summary: 'Moment of inertia, torque, angular momentum, Kepler laws, and fluid dynamics.', keyPoints: ['Parallel and Perpendicular Axis Theorems for rigid bodies.', 'Escape velocity and orbital energy of satellites.', 'Bernoulli principle, viscosity, and surface tension applications.'] },
      { title: 'Chapter 3: Electromagnetism, Optics & Modern Physics', summary: 'Gauss Law, Faraday induction, wave optics interference, and photoelectric effect.', keyPoints: ['Kirchhoff loop/junction rules and Wheatstone bridge balance.', 'Young Double Slit fringe width and Snell refraction law.', 'Einstein photoelectric equation, Bohr atomic levels, and nuclear binding energy.'] }
    ],
    Chemistry: [
      { title: 'Chapter 1: Atomic Structure, Periodicity & Chemical Bonding', summary: `Quantum numbers, periodic trends, VSEPR geometry, and Molecular Orbital Theory (Class ${cls}).`, keyPoints: ['Aufbau, Pauli Exclusion, and Hund rules for electronic configuration.', 'Ionization enthalpy, electronegativity, and hydration energy trends.', 'Hybridization (sp, sp2, sp3) and hydrogen bonding effects on boiling point.'] },
      { title: 'Chapter 2: Thermodynamics, Equilibrium & Electrochemistry', summary: 'Enthalpy, Gibbs free energy, Le Chatelier principle, and Nernst equation.', keyPoints: ['Spontaneity criterion: ΔG = ΔH - TΔS < 0.', 'Buffer pH (Henderson-Hasselbalch) and solubility product (Ksp).', 'Standard electrode potentials, Kohlrausch law, and Faraday electrolysis.'] },
      { title: 'Chapter 3: Organic Mechanisms, Hydrocarbons & Biomolecules', summary: 'Inductive/resonance effects, SN1/SN2 pathways, and carbonyl reactions.', keyPoints: ['Carbocation stability order (3° > 2° > 1°) and Markovnikov addition.', 'Aldol condensation, Cannizzaro, and nucleophilic acyl substitution.', 'Carbohydrates, amino acids, peptide bonds, and DNA base pairing.'] }
    ],
    Biology: [
      { title: 'Chapter 1: Cell Biology, Biomolecules & Division', summary: `Prokaryotic vs. Eukaryotic organelles, enzyme kinetics, Mitosis, and Meiosis (Class ${cls}).`, keyPoints: ['Fluid Mosaic Model of plasma membrane and active transport.', 'Prophase I crossing over (Pachytene) driving genetic variation.', 'Lock-and-key vs. induced-fit enzyme catalysis and Km factor.'] },
      { title: 'Chapter 2: Plant & Human Physiology', summary: 'Photosynthesis (C3/C4), respiration, neural impulse, cardiac cycle, and nephron filtration.', keyPoints: ['Light reaction Z-scheme vs. Calvin cycle RuBisCO fixation.', 'Counter-current mechanism in Loop of Henle for urine concentration.', 'Hormonal feedback loops (Hypothalamus–Pituitary–Target glands).'] },
      { title: 'Chapter 3: Genetics, Biotechnology & Ecology', summary: 'Mendelian inheritance, Lac Operon, PCR/recombinant DNA, and ecological pyramids.', keyPoints: ['Central Dogma: Replication, Transcription, and Translation.', 'Restriction endonucleases, pBR322 vector, and Bt-toxin biotechnology.', '10% energy transfer law and in-situ vs. ex-situ conservation.'] }
    ]
  };

  const chosen = templates[sub] || [
    { title: `Chapter 1: Core Foundations of Class ${cls} ${sub}`, summary: `NCERT syllabus overview, key definitions, and conceptual framework for Class ${cls} ${sub}.`, keyPoints: [`Complete conceptual mapping of ${bookTitle || `Class ${cls} ${sub}`}.`, 'High-yield NCERT definitions, highlighted boxes, and solved examples.', `Official NCERT Reference: ${officialUrl}`] },
    { title: `Chapter 2: Analytical Applications & Problem Solving`, summary: `Step-by-step problem solving, diagrams, and NCERT exemplar derivations for Class ${cls} ${sub}.`, keyPoints: ['NCERT Back-Exercise solved logic and common exam traps.', 'Formula / timeline quick-revision table for last-week prep.', 'Cross-chapter connections for UPSC, JEE, NEET & Board exams.'] },
    { title: `Chapter 3: Revision Capsule & Exam Takeaways`, summary: `Consolidated revision summary and practice takeaways for Class ${cls} ${sub}.`, keyPoints: ['Must-memorize NCERT facts, tables, and exceptions.', 'Recommended difficulty progression: Easy -> Medium -> Hard.', pdfUrl ? `Linked Official PDF: ${pdfUrl}` : `Official NCERT Portal: ${officialUrl}`] }
  ];

  return chosen.map((ch, idx) => ({
    number: idx + 1,
    title: ch.title,
    pages: `${idx * 18 + 1} - ${(idx + 1) * 18}`,
    summary: ch.summary,
    content: ch.keyPoints
  }));
}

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
    const upstream = await fetch(targetUrl);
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

  const subjectBank = {
    Polity: {
      easy: [
        { q: `Which part of the Indian Constitution is described as its "Identity Card" or "Philosophy" (Class ${classNum} NCERT)?`, opts: ['Fundamental Duties', 'The Preamble', 'Schedule VIII', 'Emergency Provisions'], ans: 1, exp: 'N.A. Palkhivala called the Preamble the Identity Card of the Constitution; it summarizes India as Sovereign, Socialist, Secular, Democratic Republic.' },
        { q: 'Which Article guarantees the Right to Constitutional Remedies (Heart & Soul of the Constitution)?', opts: ['Article 14', 'Article 21', 'Article 32', 'Article 44'], ans: 2, exp: 'Dr. B.R. Ambedkar called Article 32 the Heart and Soul of the Constitution because citizens can move the Supreme Court directly for Fundamental Rights.' },
        { q: 'How many lists are present in the Seventh Schedule dividing Union and State powers?', opts: ['Two Lists', 'Three Lists (Union, State, Concurrent)', 'Four Lists', 'Five Lists'], ans: 1, exp: 'The Seventh Schedule divides legislative subjects into Union List, State List, and Concurrent List.' }
      ],
      medium: [
        { q: 'Which Constitutional Amendment Act added the 10 Fundamental Duties to Part IVA of the Constitution?', opts: ['24th Amendment Act', '42nd Amendment Act (1976)', '44th Amendment Act (1978)', '73rd Amendment Act (1992)'], ans: 1, exp: 'Based on the Swaran Singh Committee, the 42nd Amendment Act 1976 added Part IVA (Article 51A) with 10 Fundamental Duties.' },
        { q: 'In case of a conflict between a Central Law and a State Law on a Concurrent List subject, which law generally prevails?', opts: ['State Law always', 'Central Law (unless State Law got Presidential assent)', 'High Court decides', 'Governor decides'], ans: 1, exp: 'Under Article 254, Parliamentary law prevails on Concurrent subjects unless the State law was reserved for and received Presidential assent.' },
        { q: 'Who certifies whether a Bill introduced in Parliament is a Money Bill under Article 110?', opts: ['President of India', 'Finance Minister', 'Speaker of the Lok Sabha', 'Chairman of Rajya Sabha'], ans: 2, exp: 'The Speaker of the Lok Sabha has final authority to certify a Money Bill under Article 110(3).' }
      ],
      hard: [
        { q: 'Consider statements on Basic Structure Doctrine: (1) It was propounded in Golaknath Case. (2) Judicial Review & Federalism are part of Basic Structure. Which is correct?', opts: ['1 only', '2 only', 'Both 1 and 2', 'Neither 1 nor 2'], ans: 1, exp: 'Basic Structure Doctrine was propounded in Kesavananda Bharati v. State of Kerala (1973), NOT Golaknath (1967). Judicial Review and Federalism are affirmed Basic Structure elements.' },
        { q: 'Which judgment established the "Golden Triangle" linking Articles 14, 19, and 21 with "Procedure Established by Law" requiring fairness?', opts: ['A.K. Gopalan (1950)', 'Maneka Gandhi v. Union of India (1978)', 'S.R. Bommai (1994)', 'Indra Sawhney (1992)'], ans: 1, exp: 'Maneka Gandhi (1978) overruled A.K. Gopalan, holding that any law depriving liberty under Art 21 must also pass Art 14 & Art 19 reasonableness tests.' },
        { q: 'Under the 73rd Amendment, which of the following is a MANDATORY provision rather than voluntary for States?', opts: ['Reservation for OBCs in Panchayats', 'One-third reservation for women & 5-year State Finance Commission', 'Giving MPs voting rights in Gram Sabha', 'Direct election of District Chairperson'], ans: 1, exp: 'One-third seats for women (Art 243D) and constitution of a State Finance Commission every 5 years (Art 243I) are compulsory provisions.' }
      ]
    },
    Physics: {
      easy: [
        { q: 'What is the SI unit of Impulse?', opts: ['kg·m/s²', 'N·s (or kg·m/s)', 'Joule', 'Watt'], ans: 1, exp: 'Impulse = Force × time = change in momentum, so its SI unit is N·s or kg·m/s.' },
        { q: 'In projectile motion (ignoring air resistance), which quantity remains constant throughout the flight?', opts: ['Vertical velocity', 'Horizontal component of velocity', 'Kinetic energy', 'Speed'], ans: 1, exp: 'Since gravitational acceleration acts strictly vertically downward (ax = 0), horizontal velocity u cosθ remains constant.' },
        { q: 'Which law explains why passengers lurch forward when a moving bus stops suddenly?', opts: ['Newton First Law (Inertia)', 'Newton Third Law', 'Pascal Law', 'Hooke Law'], ans: 0, exp: 'Inertia of motion keeps the upper body moving forward while the feet stop with the bus floor.' }
      ],
      medium: [
        { q: 'If the radius of Earth shrinks by 1% while mass stays constant, how does acceleration due to gravity g at the surface change?', opts: ['Decreases by 2%', 'Increases by 2%', 'Increases by 1%', 'Unchanged'], ans: 1, exp: 'g = GM/R². Taking fractional change: Δg/g = -2(ΔR/R) = -2(-1%) = +2% increase.' },
        { q: 'A solid sphere and a hollow sphere of identical mass & radius roll down an incline without slipping. Which reaches the bottom first?', opts: ['Hollow sphere', 'Solid sphere', 'Both together', 'Depends on mass'], ans: 1, exp: 'Solid sphere has smaller moment of inertia I = (2/5)MR² vs (2/3)MR², giving higher linear acceleration a = g sinθ / (1 + I/MR²).' },
        { q: 'In Young Double Slit Experiment, if slit separation d is halved and screen distance D is doubled, fringe width β becomes:', opts: ['2 times', '4 times', 'Half', 'Same'], ans: 1, exp: 'Fringe width β = λD/d. Doubling D and halving d multiplies β by 2 / (1/2) = 4.' }
      ],
      hard: [
        { q: 'Two identical satellites orbit Earth at radii R and 4R. What is the ratio of their orbital speeds v1 : v2?', opts: ['1 : 2', '2 : 1', '4 : 1', '1 : 4'], ans: 1, exp: 'Orbital velocity v = √(GM/r). So v1/v2 = √(4R/R) = 2 : 1.' },
        { q: 'In the photoelectric effect, doubling the frequency of incident light above threshold causes stopping potential Vs to:', opts: ['Exactly double', 'Increase by MORE than double', 'Stay same', 'Become half'], ans: 1, exp: 'eVs = hν - φ. Since Vs(2ν) = (2hν - φ)/e = 2(hν - φ)/e + φ/e > 2Vs(ν), stopping potential increases by more than double.' },
        { q: 'A soap bubble of radius R is blown from a soap solution of surface tension T. The excess pressure inside is:', opts: ['2T/R', '4T/R', 'T/R', '8T/R'], ans: 1, exp: 'A soap bubble has TWO free surfaces (inner and outer), so excess pressure ΔP = 4T/R.' }
      ]
    }
  };

  const fallbackBank = {
    easy: [
      { q: `[Easy • Class ${classNum} ${subject}] ${chapter}: Which is the best first step when mastering this NCERT chapter?`, opts: ['Read NCERT definitions, highlighted boxes & examples carefully', 'Skip diagrams and tables', 'Memorize without understanding concepts', 'Ignore NCERT back exercises'], ans: 0, exp: 'NCERT definitions, highlighted boxes, and solved in-text examples form the direct base of Easy & Direct exam questions.' },
      { q: `[Easy • ${subject}] NCERT textbooks are published officially by which national body?`, opts: ['CBSE Private Press', 'National Council of Educational Research and Training (NCERT)', 'AICTE', 'UGC'], ans: 1, exp: 'NCERT publishes official national curriculum textbooks at ncert.nic.in.' },
      { q: `[Easy • ${chapter}] What role do NCERT in-text "Activity / Think" boxes play in competitive exams?`, opts: ['No role', 'Frequently tested in UPSC, NEET & JEE conceptual questions', 'Only for teachers', 'Optional appendix'], ans: 1, exp: 'In-text activities and boxed facts are directly converted into Prelims, NEET, and Board MCQs.' }
    ],
    medium: [
      { q: `[Medium • Class ${classNum} ${subject}] While revising ${chapter}, how should two related NCERT concepts be compared?`, opts: ['Only by dates', 'Through cause-effect relationships, exceptions, and diagrams', 'By page number only', 'Avoid comparing chapters'], ans: 1, exp: 'Medium-difficulty questions test cause-and-effect, comparisons, and stated exceptions across concepts.' },
      { q: `[Medium • ${subject}] When an assertion-reason question references an NCERT law/principle from ${chapter}, what validates it?`, opts: ['Exact boundary conditions and assumptions stated in NCERT', 'Guessing extreme words', 'Ignoring units/exceptions', 'Using unrelated topics'], ans: 0, exp: 'Checking boundary conditions and exceptions distinguishes true statements from traps.' },
      { q: `[Medium • ${chapter}] Why are NCERT end-of-chapter Exemplar problems valuable?`, opts: ['They train multi-step application beyond rote recall', 'They are identical to titles', 'They have no answers', 'They skip syllabus'], ans: 0, exp: 'NCERT Exemplar bridges basic recall and competitive multi-step reasoning.' }
    ],
    hard: [
      { q: `[Hard • Class ${classNum} ${subject}] In multi-statement elimination questions from ${chapter}, which error most commonly invalidates a statement?`, opts: ['Absolute/extreme qualifiers ("only", "always", "never") ignoring NCERT exceptions', 'Using SI units', 'Citing the correct scientist/article', 'Following chronological order'], ans: 0, exp: 'Competitive exams (UPSC/JEE/NEET) frequently swap specific NCERT conditions with absolute qualifiers to create subtle false statements.' },
      { q: `[Hard • ${subject}] Integrating concepts across ${chapter} and later units primarily tests:`, opts: ['Higher-order analytical synthesis & cross-topic application', 'Handwriting speed', 'Page numbering', 'Dictionary spelling'], ans: 0, exp: 'Hard-level questions combine 2–3 concepts from different chapters into one analytical scenario.' },
      { q: `[Hard • ${chapter}] If experimental or historical evidence contradicts a naive assumption in ${chapter}, what should guide the answer?`, opts: ['Primary NCERT mechanism & empirical boundary conditions', 'Assumed shortcut formula', 'Unverified rumor', 'Skipping verification'], ans: 0, exp: 'Always trace back to first principles and empirical NCERT mechanisms.' }
    ]
  };

  const chosenBank = subjectBank[subject] || fallbackBank;
  const rawList = chosenBank[level] || chosenBank.easy;
  const questions = rawList.map((item, idx) => ({
    id: `${classNum}-${subject}-${level}-${idx + 1}`,
    question: item.q,
    options: item.opts,
    correctAnswerIndex: item.ans,
    explanation: item.exp
  }));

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
    if (!Array.isArray(parsedChapters) || parsedChapters.length < 2) {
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
  for (const item of toImport) {
    const exists = db.prepare('SELECT id FROM ncert_books WHERE code = ?').get(item.code);
    if (!exists) {
      const id = 'ncert-' + item.code + '-' + Date.now();
      const ch = JSON.stringify([
        {
          number: 1,
          title: 'Complete Official Textbook (ncert.nic.in)',
          pages: `1 - ${item.totalPages}`,
          summary: `Official NCERT textbook (${item.code}) sourced from ncert.nic.in/textbook.php`,
          content: [`Official NCERT Textbook Portal URL: ${item.officialUrl}`, `Official Prelims/Complete PDF: ${item.pdfUrl}`]
        }
      ]);
      db.prepare(`
        INSERT INTO ncert_books (id, class_num, subject, book_title, board, code, cover_image, total_pages, official_url, pdf_url, chapters_json, created_at)
        VALUES (?, ?, ?, ?, 'NCERT', ?, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80', ?, ?, ?, ?, date('now'))
      `).run(id, item.classNum, item.subject, item.bookTitle, item.code, item.totalPages, item.officialUrl, item.pdfUrl, ch);
      added++;
    }
  }
  res.json({ success: true, added, message: added > 0 ? `Imported ${added} official NCERT textbooks from ncert.nic.in!` : 'All selected official NCERT textbooks are already in your library.' });
});

app.delete('/api/ncert/:id', (req, res) => {
  db.prepare('DELETE FROM ncert_books WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'NCERT book removed' });
});

// Current Affairs
app.get('/api/current-affairs', (req, res) => {
  const articles = db.prepare('SELECT * FROM current_affairs ORDER BY date DESC').all().map(a => ({
    id: a.id,
    title: a.title,
    category: a.category,
    tag: a.tag,
    date: a.date,
    readTime: a.read_time,
    author: a.author,
    image: a.image,
    excerpt: a.excerpt,
    content: a.content,
    prelimsPointers: a.prelims_pointers_json ? JSON.parse(a.prelims_pointers_json) : [],
    mainsQuestion: a.mains_question,
    period: a.period
  }));

  const highlights = db.prepare('SELECT highlight_text FROM today_highlights ORDER BY id DESC LIMIT 5').all().map(h => h.highlight_text);

  res.json({ articles, todayHighlights: highlights });
});

app.post('/api/current-affairs', (req, res) => {
  const { title, category, excerpt, content, prelimsPointers, mainsQuestion } = req.body;
  const id = 'ca-' + Date.now();
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' });

  db.prepare(`
    INSERT INTO current_affairs (id, title, category, tag, date, read_time, author, image, excerpt, content, prelims_pointers_json, mains_question, period, created_at)
    VALUES (?, ?, ?, ?, ?, '4 min read', 'Editorial Desk', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80', ?, ?, ?, ?, 'Daily', date('now'))
  `).run(id, title, category || 'Economy', category || 'Economy', dateStr, excerpt, content, JSON.stringify(prelimsPointers || []), mainsQuestion || '');

  createNotification({
    targetRole: 'all',
    message: `New Current Affairs brief published: "${title}"`,
    linkPage: 'current-affairs'
  });

  res.status(201).json({ success: true, message: 'Current Affairs article published' });
});

app.delete('/api/current-affairs/:id', (req, res) => {
  db.prepare('DELETE FROM current_affairs WHERE id = ?').run(req.params.id);
  res.json({ success: true, message: 'Current Affairs article removed' });
});

// PYQs
app.get('/api/pyqs', (req, res) => {
  const { exam, subject, year, type } = req.query;
  let query = 'SELECT * FROM pyqs WHERE 1=1';
  const params = [];

  if (type) { query += ' AND LOWER(type) = LOWER(?)'; params.push(type); }
  if (exam && exam !== 'All Exams') { query += ' AND LOWER(exam) LIKE LOWER(?)'; params.push(`%${exam}%`); }
  if (subject && subject !== 'All Subjects') { query += ' AND LOWER(subject) = LOWER(?)'; params.push(subject); }
  if (year && year !== 'All Years') { query += ' AND year = ?'; params.push(Number(year)); }

  const rows = db.prepare(query + ' ORDER BY created_at DESC').all(...params);
  const pyqs = rows.map(r => ({
    id: r.id,
    type: r.type,
    exam: r.exam,
    stage: r.stage,
    year: r.year,
    subject: r.subject,
    title: r.title || r.question || `${r.exam} ${r.year} Question Paper`,
    fileUrl: r.file_url || '',
    fileSize: r.file_size || 'PDF',
    question: r.question,
    options: r.options_json ? JSON.parse(r.options_json) : null,
    correctAnswerIndex: r.correct_answer_index,
    explanation: r.explanation,
    modelAnswer: r.model_answer_json ? JSON.parse(r.model_answer_json) : null,
    createdAt: r.created_at
  }));

  res.json({ pyqs });
});

app.post('/api/pyqs', upload.single('file'), (req, res) => {
  const { exam, subject, year, type, title, question, explanation, stage } = req.body;
  const id = 'pyq-' + Date.now();
  const uploadedFileUrl = req.file ? `/uploads/${req.file.filename}` : '';
  const sizeLabel = req.file ? `${(req.file.size / (1024 * 1024)).toFixed(2)} MB` : 'PDF';
  const paperTitle = (title && title.trim()) || (question && question.trim()) || `${exam || 'UPSC CSE'} ${year || 2024} ${subject || 'General'} Paper`;

  db.prepare(`
    INSERT INTO pyqs (id, type, exam, stage, year, subject, title, file_url, file_size, question, explanation, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, date('now'))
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
    paperTitle,
    explanation || 'Official previous year question paper PDF with syllabus mapping.'
  );

  res.status(201).json({ success: true, id, fileUrl: uploadedFileUrl, message: 'Previous year question paper PDF uploaded to bank!' });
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

// Notifications API
app.get('/api/notifications', (req, res) => {
  const { email = '', role = 'student' } = req.query;
  const cleanEmail = String(email).trim().toLowerCase();

  let rows;
  if (role === 'admin') {
    rows = db.prepare("SELECT * FROM notifications WHERE target_role IN ('all', 'admin') OR (target_email != '' AND LOWER(target_email) = ?) ORDER BY rowid DESC LIMIT 20").all(cleanEmail);
  } else if (cleanEmail) {
    rows = db.prepare("SELECT * FROM notifications WHERE target_role = 'all' OR LOWER(target_email) = ? ORDER BY rowid DESC LIMIT 20").all(cleanEmail);
  } else {
    rows = db.prepare("SELECT * FROM notifications WHERE target_role = 'all' ORDER BY rowid DESC LIMIT 10").all();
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
  const { email = '', role = 'student' } = req.body || {};
  const cleanEmail = String(email).trim().toLowerCase();
  if (role === 'admin') {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE target_role IN ('all', 'admin') OR LOWER(target_email) = ?").run(cleanEmail);
  } else if (cleanEmail) {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE target_role = 'all' OR LOWER(target_email) = ?").run(cleanEmail);
  } else {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE target_role = 'all'").run();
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

// Submit Application to Become a Mentor (Careers section)
app.post('/api/mentors/apply', (req, res) => {
  const { name, email, phone, city, qualifications, targetExams, subjects, experienceYears, hourlyRate, teachingBio, proofLink } = req.body;
  if (!name || !email || !targetExams || !subjects) {
    return res.status(400).json({ error: 'Name, email, target exams, and subjects are required' });
  }

  // Check if already applied with pending status
  const existing = db.prepare("SELECT * FROM mentor_applications WHERE LOWER(email) = LOWER(?) AND status = 'pending'").get(email.trim());
  if (existing) {
    return res.status(400).json({ error: 'You already have a pending mentor application under review by our academic board.' });
  }

  const appId = 'APP-' + Date.now();
  const dateStr = new Date().toISOString().split('T')[0];

  db.prepare(`
    INSERT INTO mentor_applications (id, name, email, phone, city, qualifications, target_exams, subjects, experience_years, hourly_rate, teaching_bio, proof_link, status, applied_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
  `).run(
    appId, name.trim(), email.trim(), phone || '', city || 'Delhi NCR', qualifications || 'Master Degree / Ranker',
    targetExams, subjects, Number(experienceYears) || 2, Number(hourlyRate) || 499, teachingBio || '', proofLink || '', dateStr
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
    const mentorExists = db.prepare('SELECT id FROM mentors WHERE LOWER(email) = LOWER(?)').get(appRecord.email);
    if (!mentorExists) {
      const mentorId = 'MEN-' + Date.now();
      db.prepare(`
        INSERT INTO mentors (id, user_id, name, email, avatar, title, bio, exams_taught, subjects_taught, experience_years, hourly_rate, rating, reviews_count, sessions_taken, is_verified, mode, available_days, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5.0, 0, 0, 1, 'Online Live 1-on-1', 'Mon, Wed, Fri, Sat', 'active', date('now'))
      `).run(
        mentorId, userId, appRecord.name, appRecord.email.toLowerCase(), avatar,
        appRecord.qualifications || 'Verified Mentor',
        appRecord.teaching_bio || `Dedicated educator for ${appRecord.target_exams}`,
        appRecord.target_exams, appRecord.subjects,
        appRecord.experience_years || 2, appRecord.hourly_rate || 499
      );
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
    Number(hourlyRate) || 499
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
  const cost = Number(amount) || mentor.hourly_rate || 499;

  db.prepare(`
    INSERT INTO mentor_bookings (id, mentor_id, mentor_name, student_id, student_name, student_email, exam, subject, date, time_slot, topic_doubt, amount, status, meeting_link, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed', ?, datetime('now'))
  `).run(
    bookingId, mentor.id, mentor.name, student.id, student.name, student.email,
    exam || (mentor.exams_taught ? mentor.exams_taught.split(',')[0].trim() : 'General'),
    subject || (mentor.subjects_taught ? mentor.subjects_taught.split(',')[0].trim() : 'General'),
    date, timeSlot, topicDoubt || 'Conceptual doubt and strategic roadmap', cost, meetingLink
  );

  // Record real payment order for Mentor Class booking
  const paymentMethod = req.body.paymentMethod || 'razorpay';
  if (String(paymentMethod).toUpperCase().startsWith('WALLET') && student.id && !String(student.id).startsWith('guest-')) {
    const uRow = db.prepare('SELECT wallet_balance FROM users WHERE id = ?').get(student.id);
    if (!uRow || (uRow.wallet_balance || 0) < cost) {
      return res.status(400).json({ error: 'Insufficient wallet balance for this booking. Please use Razorpay, UPI, or Card.' });
    }
    db.prepare('UPDATE users SET wallet_balance = wallet_balance - ? WHERE id = ?').run(cost, student.id);
  }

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
    if (m) mentorStats = { rating: m.rating || 4.9, sessionsTaken: m.sessions_taken || 0, hourlyRate: m.hourly_rate || 499 };
  }

  res.json({ bookings, walletBalance, mentorStats });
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

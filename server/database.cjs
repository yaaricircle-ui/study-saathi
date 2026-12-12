const Database = require('better-sqlite3');
const path = require('path');
const crypto = require('crypto');

const DB_PATH = path.join(__dirname, 'studysaathi.db');
const db = new Database(DB_PATH);

// Enable WAL mode for high performance & concurrency
db.pragma('journal_mode = WAL');

const RESERVED_ADMIN_ID = 'usr-admin';
const RESERVED_ADMIN_EMAIL = 'admin@studysaathi.com';
const TOKEN_SECRET = process.env.SESSION_SECRET || 'studysaathi-hmac-secret-2026-core';

function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plainPassword), salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(plainPassword, storedPassword) {
  if (!storedPassword) return false;
  if (storedPassword.startsWith('scrypt$')) {
    const [, salt, originalHash] = storedPassword.split('$');
    if (!salt || !originalHash) return false;
    const derived = crypto.scryptSync(String(plainPassword), salt, 64);
    const originalBuf = Buffer.from(originalHash, 'hex');
    if (derived.length !== originalBuf.length) return false;
    return crypto.timingSafeEqual(derived, originalBuf);
  }
  return String(plainPassword) === String(storedPassword);
}

function signSessionToken(user) {
  const payload = Buffer.from(JSON.stringify({
    id: user.id,
    email: user.email,
    role: user.role,
    iat: Date.now()
  })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token) {
  try {
    if (!token || typeof token !== 'string' || !token.includes('.')) return null;
    const [payload, sig] = token.split('.');
    if (!payload || !sig) return null;
    const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
    if (sig.length !== expected.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function ensureColumn(tableName, columnName, columnDef) {
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all();
  if (!cols.some(c => c.name === columnName)) {
    db.exec(`ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnDef}`);
  }
}

// 1. Initialize Tables
function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      title TEXT,
      avatar TEXT,
      wallet_balance REAL DEFAULT 0,
      total_sold INTEGER DEFAULT 0,
      total_purchases INTEGER DEFAULT 0,
      bio TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      exam TEXT NOT NULL,
      subject TEXT NOT NULL,
      format TEXT DEFAULT 'PDF',
      year INTEGER,
      author_id TEXT,
      author_name TEXT,
      author_avatar TEXT,
      rating REAL DEFAULT 0,
      reviews_count INTEGER DEFAULT 0,
      is_verified_seller INTEGER DEFAULT 1,
      price REAL DEFAULT 0,
      original_price REAL DEFAULT 0,
      is_free INTEGER DEFAULT 0,
      pages INTEGER DEFAULT 45,
      views INTEGER DEFAULT 0,
      downloads INTEGER DEFAULT 0,
      cover_image TEXT,
      preview_images TEXT,
      key_highlights TEXT,
      description TEXT,
      file_url TEXT,
      status TEXT DEFAULT 'approved',
      is_featured INTEGER DEFAULT 0,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      user_name TEXT,
      user_email TEXT,
      resource_id TEXT,
      resource_title TEXT,
      amount REAL,
      status TEXT DEFAULT 'Completed',
      payment_method TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS ncert_books (
      id TEXT PRIMARY KEY,
      class_num INTEGER,
      subject TEXT,
      book_title TEXT,
      board TEXT DEFAULT 'NCERT',
      code TEXT,
      cover_image TEXT,
      total_pages INTEGER,
      chapters_json TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS current_affairs (
      id TEXT PRIMARY KEY,
      title TEXT,
      category TEXT,
      tag TEXT,
      date TEXT,
      read_time TEXT,
      author TEXT,
      image TEXT,
      excerpt TEXT,
      content TEXT,
      prelims_pointers_json TEXT,
      mains_question TEXT,
      period TEXT DEFAULT 'Daily',
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS today_highlights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      highlight_text TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS pyqs (
      id TEXT PRIMARY KEY,
      type TEXT,
      exam TEXT,
      stage TEXT,
      year INTEGER,
      subject TEXT,
      question TEXT,
      options_json TEXT,
      correct_answer_index INTEGER,
      explanation TEXT,
      model_answer_json TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS support_tickets (
      id TEXT PRIMARY KEY,
      user_name TEXT,
      user_email TEXT,
      category TEXT,
      subject TEXT,
      message TEXT,
      admin_reply TEXT,
      status TEXT DEFAULT 'Open',
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS activities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT,
      title TEXT,
      desc TEXT,
      time TEXT,
      icon TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS study_materials (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      exam TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      file_url TEXT,
      file_size TEXT,
      downloads INTEGER DEFAULT 0,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS payouts (
      id TEXT PRIMARY KEY,
      seller_id TEXT NOT NULL,
      seller_name TEXT NOT NULL,
      seller_email TEXT NOT NULL,
      amount REAL NOT NULL,
      status TEXT DEFAULT 'Pending',
      bank_upi TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      badge TEXT DEFAULT 'NEW',
      is_active INTEGER DEFAULT 1,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      setting_key TEXT PRIMARY KEY,
      setting_value TEXT
    );

    CREATE TABLE IF NOT EXISTS mentors (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      avatar TEXT,
      title TEXT,
      bio TEXT,
      exams_taught TEXT,
      subjects_taught TEXT,
      experience_years INTEGER DEFAULT 1,
      hourly_rate REAL DEFAULT 499,
      rating REAL DEFAULT 5.0,
      reviews_count INTEGER DEFAULT 0,
      sessions_taken INTEGER DEFAULT 0,
      is_verified INTEGER DEFAULT 1,
      mode TEXT DEFAULT 'Online Live 1-on-1 (Offline Hubs Coming Soon)',
      available_days TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS mentor_applications (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      city TEXT,
      qualifications TEXT,
      target_exams TEXT,
      subjects TEXT,
      experience_years INTEGER,
      hourly_rate REAL,
      teaching_bio TEXT,
      proof_link TEXT,
      status TEXT DEFAULT 'pending',
      applied_at TEXT
    );

    CREATE TABLE IF NOT EXISTS mentor_bookings (
      id TEXT PRIMARY KEY,
      mentor_id TEXT NOT NULL,
      mentor_name TEXT NOT NULL,
      student_id TEXT NOT NULL,
      student_name TEXT NOT NULL,
      student_email TEXT NOT NULL,
      exam TEXT NOT NULL,
      subject TEXT NOT NULL,
      date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      topic_doubt TEXT,
      amount REAL DEFAULT 0,
      status TEXT DEFAULT 'Confirmed',
      meeting_link TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS community_posts (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT,
      subject TEXT NOT NULL,
      author_id TEXT,
      author_name TEXT NOT NULL,
      author_role TEXT DEFAULT 'student',
      upvotes INTEGER DEFAULT 0,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS community_replies (
      id TEXT PRIMARY KEY,
      post_id TEXT NOT NULL,
      author_name TEXT NOT NULL,
      author_role TEXT DEFAULT 'student',
      body TEXT NOT NULL,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS note_reviews (
      id TEXT PRIMARY KEY,
      note_id TEXT NOT NULL,
      user_id TEXT,
      user_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      target_role TEXT DEFAULT 'all',
      target_email TEXT DEFAULT '',
      message TEXT NOT NULL,
      link_page TEXT DEFAULT 'home',
      is_read INTEGER DEFAULT 0,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS mentor_session_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS ticket_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ticket_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS ncert_test_attempts (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL,
      user_name TEXT,
      class_num INTEGER NOT NULL,
      subject TEXT NOT NULL,
      chapter_index INTEGER DEFAULT 0,
      chapter_title TEXT NOT NULL,
      level TEXT NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      accuracy_pct INTEGER NOT NULL,
      time_spent_sec INTEGER DEFAULT 0,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS study_groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subject TEXT NOT NULL,
      description TEXT,
      creator_name TEXT NOT NULL,
      creator_email TEXT DEFAULT '',
      members_count INTEGER DEFAULT 1,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS study_group_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_role TEXT DEFAULT 'Student',
      message TEXT NOT NULL,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS news_comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      news_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_role TEXT DEFAULT 'Student',
      message TEXT NOT NULL,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS hero_banners (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      subtitle TEXT,
      badge TEXT,
      cta_text TEXT DEFAULT 'Explore Now',
      cta_page TEXT DEFAULT 'mentors',
      image_url TEXT,
      bg_style TEXT DEFAULT 'from-[#1B2124] via-zinc-900 to-[#5A4BDA]',
      is_active INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS store_items (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      condition TEXT NOT NULL DEFAULT 'NEW',
      price INTEGER NOT NULL,
      original_price INTEGER,
      description TEXT,
      image_url TEXT,
      seller_name TEXT NOT NULL,
      seller_email TEXT DEFAULT '',
      seller_role TEXT DEFAULT 'Student',
      stock INTEGER DEFAULT 10,
      status TEXT DEFAULT 'active',
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS auth_otps (
      id TEXT PRIMARY KEY,
      identifier TEXT NOT NULL,
      otp_code TEXT NOT NULL,
      purpose TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS mentor_reviews (
      id TEXT PRIMARY KEY,
      mentor_id TEXT NOT NULL,
      user_id TEXT,
      user_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS mentor_subscriptions (
      id TEXT PRIMARY KEY,
      mentor_email TEXT NOT NULL,
      plan_id TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      leads_limit INTEGER NOT NULL,
      leads_used INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active',
      payment_id TEXT,
      starts_at TEXT,
      expires_at TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS subscription_plans (
      id TEXT PRIMARY KEY,
      audience TEXT NOT NULL DEFAULT 'mentor',
      name TEXT NOT NULL,
      price INTEGER NOT NULL DEFAULT 0,
      duration_days INTEGER NOT NULL DEFAULT 30,
      benefit_limit INTEGER NOT NULL DEFAULT 5,
      badge TEXT DEFAULT 'Standard',
      features_json TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS student_subscriptions (
      id TEXT PRIMARY KEY,
      student_email TEXT NOT NULL,
      student_name TEXT,
      plan_id TEXT NOT NULL,
      plan_name TEXT NOT NULL,
      price INTEGER NOT NULL,
      classes_limit INTEGER NOT NULL,
      classes_used INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active',
      payment_id TEXT,
      starts_at TEXT,
      expires_at TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS test_series (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      exam TEXT NOT NULL,
      description TEXT,
      price INTEGER NOT NULL DEFAULT 0,
      original_price INTEGER,
      is_free INTEGER DEFAULT 0,
      badge TEXT DEFAULT 'Test Series',
      image_url TEXT,
      creator_name TEXT DEFAULT 'StudySaathi Exam Board',
      status TEXT DEFAULT 'active',
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS test_papers (
      id TEXT PRIMARY KEY,
      series_id TEXT NOT NULL,
      title TEXT NOT NULL,
      exam TEXT NOT NULL,
      duration_minutes INTEGER DEFAULT 30,
      marks_per_question INTEGER DEFAULT 4,
      negative_marks REAL DEFAULT 1,
      questions_json TEXT NOT NULL,
      created_by TEXT DEFAULT 'Admin',
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS test_series_purchases (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL,
      user_name TEXT,
      series_id TEXT NOT NULL,
      amount INTEGER DEFAULT 0,
      payment_id TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS test_series_attempts (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL,
      user_name TEXT,
      paper_id TEXT NOT NULL,
      series_id TEXT NOT NULL,
      score REAL NOT NULL,
      total_marks INTEGER NOT NULL,
      accuracy_pct INTEGER NOT NULL,
      time_spent_sec INTEGER DEFAULT 0,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS pyq_purchases (
      id TEXT PRIMARY KEY,
      user_email TEXT NOT NULL,
      pyq_id TEXT NOT NULL,
      amount INTEGER NOT NULL DEFAULT 0,
      payment_id TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS pyq_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      track_group TEXT NOT NULL DEFAULT 'Govt & Civil Services',
      is_active INTEGER DEFAULT 1,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      discount_type TEXT NOT NULL DEFAULT 'percent',
      discount_value INTEGER NOT NULL DEFAULT 10,
      min_amount INTEGER DEFAULT 0,
      max_uses INTEGER DEFAULT 1000,
      used_count INTEGER DEFAULT 0,
      applicable_to TEXT DEFAULT 'all',
      is_active INTEGER DEFAULT 1,
      created_at TEXT
    );
  `);

  // Safe schema migrations for existing SQLite databases
  ensureColumn('users', 'email_verified', 'INTEGER DEFAULT 0');
  ensureColumn('users', 'verification_otp', 'TEXT');
  ensureColumn('users', 'phone', 'TEXT');
  ensureColumn('users', 'target_track', 'TEXT');
  ensureColumn('mentors', 'subscription_plan', "TEXT DEFAULT 'Free Starter'");
  ensureColumn('mentors', 'leads_remaining', 'INTEGER DEFAULT 5');
  ensureColumn('mentor_applications', 'subscription_plan_id', 'TEXT');
  ensureColumn('mentor_applications', 'subscription_plan_name', 'TEXT');
  ensureColumn('mentor_applications', 'subscription_payment_id', 'TEXT');

  // Safe schema migrations for existing SQLite databases
  ensureColumn('notes', 'file_url', 'TEXT');
  ensureColumn('study_materials', 'description', 'TEXT');
  ensureColumn('support_tickets', 'admin_reply', 'TEXT');
  ensureColumn('ncert_books', 'official_url', 'TEXT');
  ensureColumn('ncert_books', 'pdf_url', 'TEXT');
  ensureColumn('pyqs', 'title', 'TEXT');
  ensureColumn('pyqs', 'file_url', 'TEXT');
  ensureColumn('pyqs', 'file_size', 'TEXT');
  ensureColumn('pyqs', 'price', 'INTEGER DEFAULT 0');
  ensureColumn('pyqs', 'is_free', 'INTEGER DEFAULT 1');
  ensureColumn('pyqs', 'access_type', "TEXT DEFAULT 'free'");
  ensureColumn('current_affairs', 'author_role', 'TEXT');
  ensureColumn('current_affairs', 'author_email', 'TEXT');
  ensureColumn('current_affairs', 'media_type', 'TEXT');
  ensureColumn('current_affairs', 'media_url', 'TEXT');

  ensureCoreConfiguration();
}

// 2. Ensure ONLY essential Super Admin & System Settings (No Fake/Demo Records)
function ensureCoreConfiguration() {
  const adminUser = db.prepare('SELECT * FROM users WHERE email = ? OR id = ?').get(RESERVED_ADMIN_EMAIL, RESERVED_ADMIN_ID);
  if (!adminUser) {
    db.prepare(`
      INSERT INTO users (id, name, email, password, role, title, avatar, wallet_balance, total_sold, total_purchases, bio, status, created_at)
      VALUES (?, 'Ankit Kumar Yadav', ?, ?, 'admin', 'Super Admin', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80', 0, 0, 0, 'Founder & Super Admin managing the StudySaathi Multi-Exam & Mentorship Ecosystem.', 'active', date('now'))
    `).run(RESERVED_ADMIN_ID, RESERVED_ADMIN_EMAIL, hashPassword('admin123'));
  } else {
    if (!adminUser.password.startsWith('scrypt$')) {
      db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashPassword(adminUser.password), adminUser.id);
    }
    db.prepare("UPDATE users SET role = 'admin', title = 'Super Admin' WHERE id = ? OR email = ?").run(RESERVED_ADMIN_ID, RESERVED_ADMIN_EMAIL);
  }

  const insertSetting = db.prepare('INSERT OR IGNORE INTO system_settings (setting_key, setting_value) VALUES (?, ?)');
  insertSetting.run('platform_name', 'StudySaathi — Multi-Exam & Real Mentorship Network');
  insertSetting.run('platform_commission', '10');
  insertSetting.run('support_email', 'support@studysaathi.com');
  insertSetting.run('announcement_enabled', '1');

  const planCount = db.prepare('SELECT COUNT(*) as cnt FROM subscription_plans').get()?.cnt || 0;
  if (planCount === 0) {
    const insPlan = db.prepare(`
      INSERT INTO subscription_plans (id, audience, name, price, duration_days, benefit_limit, badge, features_json, is_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, datetime('now'))
    `);
    // Mentor Plans (UrbanPro-style lead & visibility tiers)
    insPlan.run('free', 'mentor', 'Free Starter', 0, 30, 5, 'Standard Listing', JSON.stringify(['5 Student Leads / month', 'Standard Search Visibility', '1-on-1 Live Video Classroom']));
    insPlan.run('pro', 'mentor', 'Pro Educator', 999, 30, 50, 'Featured Pro', JSON.stringify(['50 Student Leads / month', 'Priority Search Ranking', 'Featured Pro Badge on Profile', 'Instant Lead Alerts']));
    insPlan.run('elite', 'mentor', 'Elite Ranker', 2499, 30, 9999, 'Top Priority', JSON.stringify(['Unlimited Student Leads', 'Top Homepage & Directory Placement', 'Elite Verified Ranker Badge', 'Dedicated Growth Support']));
    // Student Class Pass Plans
    insPlan.run('stu-starter', 'student', 'Free Learner', 0, 30, 1, 'Free Tier', JSON.stringify(['Access Free (₹0) Mentor Classes', 'Free NCERT Reader & Chapter Tests', 'Study Community & Doubt Groups']));
    insPlan.run('stu-plus', 'student', 'Student Plus Pass', 499, 30, 5, 'Popular Pass', JSON.stringify(['5 Included 1-on-1 Mentor Classes / mo', 'Priority Doubt Resolution', 'Downloadable Live Class Notes']));
    insPlan.run('stu-ranker', 'student', 'Ranker Unlimited Pass', 1499, 30, 9999, 'All-Access', JSON.stringify(['Unlimited 1-on-1 Mentor Classes', 'All-Subject Exam Mentorship', 'Topper Priority Booking & Support']));
  }

  const pyqCatCount = db.prepare('SELECT COUNT(*) as cnt FROM pyq_categories').get()?.cnt || 0;
  if (pyqCatCount === 0) {
    const insCat = db.prepare('INSERT OR IGNORE INTO pyq_categories (id, name, track_group, is_active, created_at) VALUES (?, ?, ?, 1, datetime(\'now\'))');
    const defaults = [
      ['cat-boards-10', 'Class 10 Boards', 'School & Boards'],
      ['cat-boards-12', 'Class 12 Boards', 'School & Boards'],
      ['cat-boards-found', 'Boards & Foundation', 'School & Boards'],
      ['cat-jee', 'JEE Main & Adv', 'JEE & NEET'],
      ['cat-neet', 'NEET UG', 'JEE & NEET'],
      ['cat-cuet-ug', 'CUET UG', 'JEE & NEET'],
      ['cat-upsc', 'UPSC CSE', 'Govt & Civil Services'],
      ['cat-pcs', 'State PCS', 'Govt & Civil Services'],
      ['cat-ssc', 'SSC CGL', 'Govt & Civil Services'],
      ['cat-bank', 'Banking', 'Govt & Civil Services'],
      ['cat-def', 'NDA / Defense', 'Govt & Civil Services'],
      ['cat-gate', 'GATE', 'PG & Masters'],
      ['cat-jam', 'IIT JAM', 'PG & Masters'],
      ['cat-cat', 'CAT / MBA', 'PG & Masters'],
      ['cat-ugc', 'UGC NET', 'PG & Masters'],
      ['cat-pg', 'M.Tech / M.Sc / MA', 'PG & Masters']
    ];
    defaults.forEach(([id, name, grp]) => insCat.run(id, name, grp));
  }
}

// 3. Purge all seeded/sample/demo transactional data while preserving Admin & core configuration
function purgeDemoData() {
  const tablesToClear = [
    'notes',
    'orders',
    'ncert_books',
    'current_affairs',
    'today_highlights',
    'pyqs',
    'support_tickets',
    'activities',
    'study_materials',
    'payouts',
    'announcements',
    'mentors',
    'mentor_applications',
    'mentor_bookings',
    'community_posts',
    'community_replies',
    'note_reviews',
    'notifications',
    'mentor_session_messages'
  ];

  const tx = db.transaction(() => {
    for (const tbl of tablesToClear) {
      db.prepare(`DELETE FROM ${tbl}`).run();
    }
    db.prepare('DELETE FROM users WHERE id != ? AND LOWER(email) != LOWER(?)').run(RESERVED_ADMIN_ID, RESERVED_ADMIN_EMAIL);
    db.prepare('UPDATE users SET wallet_balance = 0, total_sold = 0, total_purchases = 0 WHERE id = ?').run(RESERVED_ADMIN_ID);
  });

  tx();
  ensureCoreConfiguration();
}

initDatabase();

db.purgeDemoData = purgeDemoData;
db.ensureCoreConfiguration = ensureCoreConfiguration;
db.hashPassword = hashPassword;
db.verifyPassword = verifyPassword;
db.signSessionToken = signSessionToken;
db.verifySessionToken = verifySessionToken;

module.exports = db;

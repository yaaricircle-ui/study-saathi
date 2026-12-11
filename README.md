# 📚 StudySaathi — Civil Services & Exam Prep Portal
> **Learn • Share • Grow | Full-Stack College Project**

StudySaathi is a full-stack EdTech web application backed by a persistent **SQLite Database Engine** (`server/studysaathi.db`), designed for Civil Services (UPSC, State PCS), SSC, Banking, and Railway aspirants.

---

## 🗄️ Real Database Architecture (`server/studysaathi.db`)

The backend is powered by **Node.js + Express 5** using **`better-sqlite3`** running in Write-Ahead Logging (`WAL`) mode for high concurrency and zero corruption risk.

### Tables & Schema
1. **`users`**:
   * `id`, `name`, `email`, `password`, `role` (`'admin'`, `'seller'`, `'student'`), `title`, `avatar`, `wallet_balance`, `total_sold`, `total_purchases`, `bio`, `status` (`'active'`, `'suspended'`), `created_at`.
2. **`notes`**:
   * `id`, `title`, `exam`, `subject`, `format`, `year`, `author_id`, `author_name`, `author_avatar`, `rating`, `reviews_count`, `is_verified_seller`, `price`, `original_price`, `is_free`, `pages`, `views`, `downloads`, `cover_image`, `preview_images` (JSON), `key_highlights` (JSON), `description`, `status` (`'approved'`, `'pending'`, `'rejected'`), `is_featured`, `created_at`.
3. **`orders`**:
   * `id`, `user_id`, `user_name`, `user_email`, `resource_id`, `resource_title`, `amount`, `status` (`'Completed'`, `'Processing'`, `'Cancelled'`), `payment_method`, `created_at`.
4. **`ncert_books`**:
   * `id`, `class_num`, `subject`, `book_title`, `board`, `code`, `cover_image`, `total_pages`, `chapters_json`, `created_at`.
5. **`current_affairs`**:
   * `id`, `title`, `category`, `tag`, `date`, `read_time`, `author`, `image`, `excerpt`, `content`, `prelims_pointers_json`, `mains_question`, `period`, `created_at`.
6. **`today_highlights`**:
   * `id`, `highlight_text`, `created_at`.
7. **`pyqs`**:
   * `id`, `type` (`'prelims'`, `'mains'`), `exam`, `stage`, `year`, `subject`, `question`, `options_json`, `correct_answer_index`, `explanation`, `model_answer_json`, `created_at`.
8. **`support_tickets`**:
   * `id`, `user_name`, `user_email`, `category`, `subject`, `message`, `status` (`'Open'`, `'In Progress'`, `'Resolved'`), `created_at`.
9. **`activities`**:
   * `id`, `type`, `title`, `desc`, `time`, `icon`, `created_at`.
10. **`system_settings`**:
    * `setting_key`, `setting_value` (platform commission %, approval toggle, maintenance mode).

---

## 🔐 Authentication & Role-Based Access Control (RBAC)

| Role | Access Permissions | How to Authenticate |
|---|---|---|
| **Super Admin** | Full access to Admin Console, user moderation, order ledgers, and database settings. | **Admin Portal Login** with `admin@studysaathi.com` / `admin123`. |
| **Verified Seller** | Access to student features PLUS **Seller ID**, **Notes Uploader**, and 90% wallet payouts. | Log in with `riya.seller@studysaathi.com` / `seller123` OR click **"Activate Seller ID"** from student profile. |
| **Student (Aspirant)** | Browse marketplace, add to cart, checkout, read NCERT books, practice PYQs, view library. | Standard **Sign Up** (always registers as student) OR log in with `aman.student@aspirant.org` / `student123`. |

---

## 🛠️ Complete Functional Feature Breakdown

### 1. User Authentication (`/login` & `/signup`)
* **Standard Signup**:
  * Role tabs removed: all public signups are created as Students (`role: 'student'`) with `wallet_balance = 0`.
* **Login Terminal**:
  * Mode 1: **Student / Seller Login** with quick 1-click test credentials.
  * Mode 2: **🔒 Admin Portal Login** with security gate that restricts entry strictly to users with `role === 'admin'`. Non-admin attempts receive an immediate `403 Access Denied` response.

### 2. Seller Hub & Seller ID Activation (`/sell-notes`)
* **For Students**: Displays the **"Activate Your Seller ID"** verification banner. Clicking the 1-click activation promotes the student in SQLite to `role = 'seller'`, issues a Seller ID, and reveals the upload portal.
* **For Sellers & Admins**: Unlocks the full upload form with drag-and-drop file support, PDF/image validation (up to 50MB), price settings (keeps 90% payout), page count, and instant database publishing.

### 3. Full-Featured Admin Panel (`/admin`) — Matching Screenshot 3
1. **Dashboard Overview**:
   * 4 Live KPI Cards computed dynamically via SQL `COUNT(*)` & `SUM(amount)`.
   * Real-time SVG line chart and category distribution donut chart.
   * Recent orders and live activity audit log.
2. **Users Management (`Users`)**:
   * View all registered users from SQLite.
   * Actions: **Make Seller**, **Make Student**, **Suspend/Activate**, and **Delete User**.
   * **Add User Modal** to create accounts with any role.
3. **Notes & Resources (`Notes & Resources`)**:
   * Table of all notes in database.
   * Actions: **Approve**, **Reject**, or **Delete** note submissions.
4. **NCERT Books Management (`NCERT Books`)**:
   * View official curriculum books for Classes 6 through 12.
   * **Add NCERT Link Modal** (Class, Subject, Title, Total Pages).
5. **Current Affairs Desk (`Current Affairs`)**:
   * View published articles and live ticker highlights.
   * **Publish Article Modal** (Headline, Category, Excerpt, Content, Prelims facts).
6. **PYQ Question Bank (`PYQs`)**:
   * View Prelims MCQs and Mains subjective questions.
   * **Add Question Modal** with 4 options, answer key, and explanation.
7. **Orders & Transactions (`Orders & Sales`)**:
   * Complete real-time transaction ledger.
   * **Export Orders to CSV** button for spreadsheet reporting.
8. **Payments & Commission (`Payments`)**:
   * Configurable platform commission rate (e.g. 10% platform, 90% seller).
   * Computed platform revenue vs seller payouts.
9. **Support & Complaints Desk (`Support & Complaints`)**:
   * Customer grievance tickets.
   * Actions to update ticket status (**Open** -> **In Progress** -> **Resolved**).
10. **Platform Settings (`Settings`)**:
    * Edit platform name, commission rate, and maintenance mode with persistent SQLite storage.

---

## 🚀 How to Run the Application

```powershell
# Run both Backend API (Port 5000) and Frontend Vite (Port 5173) simultaneously:
npm run dev
```

* **Frontend Client**: `http://localhost:5173/`
* **Local Network IP (Phone / Partner Access)**: `http://10.239.229.163:5173/`
* **Backend SQLite API**: `http://localhost:5000/`

---

## 🔑 Seeded Demo Credentials

| Persona | Email | Password |
|---|---|---|
| **Super Admin** | `admin@studysaathi.com` | `admin123` |
| **Verified Seller** | `riya.seller@studysaathi.com` | `seller123` |
| **Student Aspirant** | `aman.student@aspirant.org` | `student123` |

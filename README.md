# ReferralPro — Professional Enterprise Referral Management System (MERN Stack)

A modern, responsive, production-ready full-stack **Referral Management System (MERN)** built with **MongoDB, Express.js, React.js (TypeScript + Vite + Tailwind CSS), and Node.js (TypeScript)**.

> **Zero User Login Friction**: Normal visitors, employee referrers, and candidates can explore open requisitions, check live capacity quotas, and submit candidate referrals **without creating an account or logging in**. Secure tracking is protected via **Referral ID + registered contact verification**.
>
> **Separate Secure Admin Portal**: Fully protected admin authentication with JWT tokens, password hashing, and real-time dashboard analytics.

---

## 1. Key System Capabilities

- **Live Referral Capacity System**:
  - Each job opening maintains configured referral limits (`referralCapacity`, `currentReferralCount`, `remainingSlots`).
  - Dynamic visual availability states: `AVAILABLE`, `LIMITED` (≤3 slots or ≤25% remaining), `FULL`, `CLOSED`, and `EXPIRED`.
  - **Atomic Concurrency Protection**: Database updates are executed conditionally (`currentReferralCount < referralCapacity`), ensuring high-frequency concurrent submissions cannot breach the limit.
- **Duplicate Referral Prevention**:
  - Automatically identifies whether a candidate's email or phone number is already actively nominated for a job opening.
  - Rejects duplicates server-side and rolls back capacity slots gracefully.
- **Public Referral Marketplace (`/opportunities`)**:
  - Category tabs (`All Opportunities`, `High Reward`, `Remote`, `Urgent Hiring`).
  - Real-time keyword search across job titles, skills, departments, and locations.
  - Multi-attribute filter drawer (Domain, Work Mode, Referral Reward threshold, Availability, Experience).
  - 1-click **"Refer Candidate"** action directly pre-populating the target position.
  - Server-side pagination and custom sort controls.
- **Multi-Step Candidate Nomination Form (`/referral`)**:
  - Job position selector with live remaining capacity indicator.
  - Referrer identity and relationship endorsement.
  - Candidate academic credentials, professional experience, key skills, and portfolio/social links.
  - Secure resume file upload (PDF/DOC/DOCX, 5MB limit, server MIME validation).
- **Public Referral Tracking (`/track-referral`)**:
  - Prevents enumeration attacks by requiring **Referral ID + (Phone OR Email)** verification.
  - Dynamic, color-coded 5-stage status timeline: `SUBMITTED` ➔ `UNDER_REVIEW` ➔ `SHORTLISTED` ➔ `INTERVIEW` ➔ `SELECTED` / `REJECTED`.
  - Sanitized public response preserving candidate privacy.
- **Printable Acknowledgement Receipt (`/referral-confirmed`)**:
  - Instant corporate acknowledgement receipt with official letterhead, Referral ID, timestamp, and audit certification.
- **Comprehensive Admin Dashboard & Console (`/admin`)**:
  - **Dashboard Metrics**: Summary cards (Total Referrals, Today's Submissions, Pending Reviews, Shortlisted, Selected, Rejected, Active Jobs, Candidate Pool).
  - **Interactive Recharts**: Monthly Referral Trend, Status Distribution, Job Load vs. Capacity quotas.
  - **Referrals Management**: Full data table, status state machine transitions, notes, and deletion.
  - **Live Slots Manager (`/admin/slots`)**: Real-time quota gauges, instant `+1 / +5 / -1` slot increment/decrement, and pause/resume switches.
  - **Job Requisitions (`/admin/jobs`)**: Job CRUD, salary ranges, deadlines, and referral bonus controls.
  - **Candidate Pool (`/admin/candidates`)**: Searchable candidate profiles with direct resume preview.
  - **Referrer Directory (`/admin/referrers`)**: Placement conversion tracking and success rates.
  - **Reports & Export (`/admin/reports`)**: CSV / Excel-compatible export with custom date and status filters.
  - **Recruiting Inquiries (`/admin/contact`)**: Inbound support tickets with status toggle.
  - **Corporate Settings (`/admin/settings`)**: Organization identity, logo, and FAQ editor.

---

## 2. Technology Stack

### Frontend
- **Framework**: React.js 19 (TypeScript)
- **Tooling**: Vite
- **Styling**: Tailwind CSS v4
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Data Visualizations**: Recharts
- **HTTP Client**: Axios with JWT interceptors

### Backend
- **Runtime**: Node.js
- **Server Framework**: Express.js (TypeScript)
- **Database Modeling**: Mongoose
- **Database**: MongoDB / MongoDB Atlas (with automatic built-in `mongodb-memory-server` fallback for zero-setup instant local execution)
- **Authentication**: JWT (`jsonwebtoken`) + `bcryptjs`
- **File Uploads**: Multer with 5MB cap & MIME validation
- **Security**: Helmet, CORS, Express Rate Limiter
- **Notifications**: Nodemailer with graceful fallback logging

---

## 3. Project Directory Architecture

```text
referral-management-system/
├── package.json                   # Root monorepo orchestration
├── .gitignore
├── README.md
│
├── backend/                       # Express.js TypeScript API
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── .env
│   ├── uploads/
│   │   └── resumes/               # Secure resume storage
│   └── src/
│       ├── server.ts              # Server bootstrap
│       ├── app.ts                 # Express configuration & routes
│       ├── config/
│       │   ├── env.ts             # Environment parser
│       │   ├── db.ts              # MongoDB & Memory Server manager
│       │   └── upload.ts          # Multer resume upload configuration
│       ├── models/
│       │   ├── Admin.ts           # Admin accounts
│       │   ├── Job.ts             # Job openings & capacity virtuals
│       │   ├── Candidate.ts       # Candidate profiles
│       │   ├── Referrer.ts        # Referrer profiles
│       │   ├── Referral.ts        # Referral records & status history
│       │   ├── Notification.ts    # Dispatched email/WhatsApp audit
│       │   ├── ContactMessage.ts  # Public inquiry messages
│       │   ├── Settings.ts        # Corporate settings & FAQs
│       │   └── ActivityLog.ts     # Admin action audit trail
│       ├── controllers/
│       │   ├── adminAuthController.ts
│       │   ├── jobController.ts
│       │   ├── referralController.ts
│       │   ├── candidateController.ts
│       │   ├── referrerController.ts
│       │   ├── contactController.ts
│       │   ├── adminReportController.ts
│       │   └── settingsController.ts
│       ├── routes/
│       ├── middleware/
│       │   ├── authMiddleware.ts
│       │   ├── errorHandler.ts
│       │   └── rateLimiter.ts
│       ├── services/
│       │   ├── notificationService.ts
│       │   └── activityLogger.ts
│       ├── utils/
│       │   └── referralIdGenerator.ts
│       ├── seed/
│       │   └── seedData.ts        # Comprehensive realistic seed script
│       └── tests/
│           └── verifySystem.ts    # Automated end-to-end verification suite
│
└── frontend/                      # React TypeScript + Vite + Tailwind
    ├── package.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── App.tsx                # Client routes
        ├── main.tsx
        ├── index.css              # Tailwind CSS styles
        ├── types/                 # Shared TypeScript models
        ├── services/
        │   └── api.ts             # Axios API client
        ├── components/
        │   ├── LiveCapacityBadge.tsx
        │   ├── OpportunityCard.tsx
        │   ├── ReferralTimeline.tsx
        │   └── FilterDrawer.tsx
        ├── layouts/
        │   ├── PublicLayout.tsx   # Public visitor header & footer
        │   └── AdminLayout.tsx    # Admin sidebar & header
        └── pages/
            ├── Home.tsx
            ├── Opportunities.tsx
            ├── JobDetails.tsx
            ├── Referral.tsx
            ├── ReferralConfirmed.tsx
            ├── TrackReferral.tsx
            ├── About.tsx
            ├── Contact.tsx
            └── admin/
                ├── AdminLogin.tsx
                ├── Dashboard.tsx
                ├── AdminReferrals.tsx
                ├── AdminSlots.tsx
                ├── AdminJobs.tsx
                ├── AdminCandidates.tsx
                ├── AdminReferrers.tsx
                ├── AdminReports.tsx
                ├── AdminContact.tsx
                └── AdminSettings.tsx
```

---

## 4. Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher (v24 tested)
- **npm**: v9.0.0 or higher
- *(Optional)* Local MongoDB or MongoDB Atlas URI (if omitted, the backend automatically uses its built-in In-Memory MongoDB engine for seamless testing!)

### Step 1: Install Dependencies

From the project root:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Configure Environment Variables

The backend includes a pre-configured `.env` file. You can adjust it or copy from `.env.example`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Optional: External MongoDB URI. If left blank, Memory-Server runs automatically
MONGODB_URI=

JWT_SECRET=super_secret_jwt_referral_pro_key_2026_change_in_production
JWT_EXPIRES_IN=7d

# Default Admin Seed Credentials
DEFAULT_ADMIN_EMAIL=admin@referralpro.com
DEFAULT_ADMIN_PASSWORD=Admin@123456
DEFAULT_ADMIN_NAME="System Administrator"
```

### Step 3: Seed Realistic Corporate Demo Data

Run the database seed script to populate realistic jobs, referrers, candidates, and referrals:

```bash
cd backend
npm run seed
```

Output:
```text
✅ Seeded Super Admin: admin@referralpro.com (Password: Admin@123456)
✅ Seeded 8 realistic corporate job openings.
✅ Seeded 4 demo referrals across multiple statuses.
✅ Seeded Corporate Settings and FAQs.
```

### Step 4: Run Automated Verification Suite

Verify capacity limits, concurrency protection, duplicate checking, tracking security, and admin auth:

```bash
cd backend
npm run test:verify
```

---

## 5. Running the Application

### Start Backend API Server

```bash
cd backend
npm run dev
```
The backend API starts on **http://localhost:5000** (Health check: `http://localhost:5000/api/health`).

### Start Frontend Application

In a separate terminal:

```bash
cd frontend
npm run dev
```
The React frontend opens on **http://localhost:5173**.

---

## 6. Demo Admin Access

| Role | Email | Password |
|---|---|---|
| **Super Admin** | `admin@referralpro.com` | `Admin@123456` |

**Admin Portal URL**: `http://localhost:5173/admin/login`

---

## 7. Public Application Routes

| Route | Description |
|---|---|
| `/` | Corporate landing page, hero, live capacity highlights, FAQs |
| `/opportunities` | Referral marketplace with search, category tabs, filter drawer & pagination |
| `/jobs/:id` | Position details, responsibilities, requirements, live capacity gauge |
| `/referral` | Public referral submission with auto-selected role & resume upload |
| `/referral-confirmed` | Formal corporate acknowledgement receipt with print/download capability |
| `/track-referral` | Secure tracking lookup using Referral ID + registered contact |
| `/about` | Organizational referral policy, 5-stage lifecycle, candidate data privacy |
| `/contact` | Contact form saving inquiries to database |

---

## 8. REST API Reference

### Public Endpoints
- `GET /api/jobs`: Query opportunities with category, keyword search, filters, and pagination.
- `GET /api/jobs/:id`: Fetch single opening details.
- `GET /api/jobs/:id/availability`: Real-time referral capacity check.
- `POST /api/referrals`: Submit referral with resume file upload.
- `POST /api/referrals/track`: Secure tracking verification.
- `GET /api/referrals/receipt/:referralId`: Receipt data for printable acknowledgement.
- `POST /api/contact`: Submit contact inquiry.
- `GET /api/settings`: Fetch corporate information and FAQs.

### Admin Endpoints (Require Bearer Token)
- `POST /api/admin/auth/login`: Admin sign-in.
- `GET /api/admin/auth/me`: Current admin account.
- `GET /api/admin/reports/overview`: Aggregate analytics and Recharts data.
- `GET /api/admin/reports/export`: Download CSV export.
- `GET /api/referrals`: Paginated referral directory with filters.
- `PUT /api/referrals/:id/status`: Update candidate stage in hiring pipeline.
- `DELETE /api/referrals/:id`: Withdraw referral and release capacity slot.
- `POST /api/jobs`: Create new job requisition.
- `PUT /api/jobs/:id`: Update existing job requisition.
- `PUT /api/jobs/:id/capacity`: Adjust referral capacity (+1, +5, -1) and pause/resume status.
- `DELETE /api/jobs/:id`: Archive job requisition.
- `GET /api/admin/candidates`: Search candidate pool and access uploaded resumes.
- `GET /api/admin/referrers`: Referrer performance metrics and placement rates.
- `GET /api/contact`: View contact messages.
- `PUT /api/contact/:id`: Mark inquiry resolved.
- `PUT /api/settings`: Update organization settings and FAQs.

---

## 9. Security & Governance

1. **Capacity Overbooking Safeguard**: Atomic `$expr: { $lt: ['$currentReferralCount', '$referralCapacity'] }` updates prevent race conditions during high concurrent traffic.
2. **Duplicate Prevention**: Compound indices on `{ candidateEmail: 1, jobId: 1 }` and phone checks prevent duplicate nominations for the same opening.
3. **Tracking Data Sanitization**: Public tracking requires 2-factor match (ID + Contact) and strips candidate phone, private notes, and raw resume links from responses.
4. **File Upload Hardening**: Multer storage enforces 5MB size limit and strict PDF/DOC/DOCX MIME type checking.
5. **Admin Authorization**: Sensitive management APIs are guarded by `authenticateAdmin` JWT middleware.

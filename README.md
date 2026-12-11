# MoneyMint — Full-Stack Expense Tracker & Splitwise App

A full-stack personal finance and group expense-splitting platform built with the **MERN stack** (`MongoDB`, `Express 5`, `React 19`, `Node.js`) and an **Expo React Native Android app** (`Mobile/`) powered by the same REST API.

---

## Features

### Authentication & User Management
- Email/password sign-up with **6-digit email OTP verification** and password reset via **Resend**
- **Google Sign-In / Sign-Up** (FedCM-enabled on Web via `@react-oauth/google`, native sign-in on Android via `@react-native-google-signin/google-signin`, verified server-side with `google-auth-library`)
- JWT authentication (`1h` expiry) with bcryptjs password hashing and active-user verification in middleware
- Profile management (update name, email, password, and upload avatar to **Cloudinary** via Multer)

### Dashboard, Analytics & Insights
- Monthly overview with Total Income, Total Expenses, Savings/Balance, and annual financial trajectory
- Interactive **Chart.js** visualizations (bar, pie) on Web and custom SVG charts on Mobile
- Dedicated **Monthly Analytics** screen with multi-month trends and category breakdowns
- **Smart Insights**: savings rate, top spending category, daily average, month-end projection, and largest expense

### Income, Expense & Transactions
- Unified **Transactions** page combining monthly income and expenses with **Summary KPI cards** (`Total Income`, `Total Expense`, `Savings / Balance`)
- Filter by type (`All`, `Income`, `Expense`), live debounced **search**, and **sort** (`Newest first`, `Oldest first`, `Highest amount`, `Lowest amount`)
- Add, edit, and delete income or expense records directly from Transactions, Income, or Expense pages
- Export filtered monthly reports to **Excel (`.xlsx`)** via ExcelJS or **PDF** via jsPDF / Expo Print

### Budgets & Savings Goals
- **Budgets:** Category spending limits with Active / Upcoming / Ended filtering, recurring support, progress bars, and dashboard snapshot
- **Goals:** Target savings goals with Lucide icons, optional deadlines, contribution tracking, and required monthly savings calculations

### Group Split Expenses
- Group-based expense splitting (**groups of 2 or more users**) with equal, exact amount, percentage, shares, and itemized splits
- Multiple-payer support, member management, debt simplification, settlement recording & deletion, activity log, and split analytics
- Available on both Web (`SplitExpenses.jsx`) and Mobile (`SplitExpensesScreen.js`)

### UI & Cross-Platform Experience
- Dark and light theme toggle with consistent design tokens (`Inter` & `Plus Jakarta Sans`)
- Custom portaled `ModernSelect` dropdowns, `ModernDatePicker`, toast notifications, and confirmation dialogs
- Responsive sidebar + mobile bottom navigation bar (`BottomNav.jsx`) on Web, plus native tabs/screens in `Mobile/`

---

## Tech Stack

- **Frontend (`Frontend/`):** React 19, Vite, Tailwind CSS v4, React Router, Axios, Chart.js, Framer Motion, jsPDF, `@react-oauth/google`, React Icons (`react-icons/lu`)
- **Backend (`Backend/`):** Node.js, Express v5, MongoDB + Mongoose, JWT, bcryptjs, Google Auth Library, Cloudinary + Multer, Resend, ExcelJS, Helmet, `express-rate-limit`, `express-validator`, `compression`
- **Mobile (`Mobile/`):** Expo (`~58`), React Native (`0.88`), React Navigation v7, Axios, `react-native-svg`, Expo Print / Sharing / SecureStore / ImagePicker

---

## Project Structure

```text
moneymint/
├── Backend/
│   ├── api/                        # Vercel serverless entry point
│   ├── config/                     # MongoDB, CORS, Cloudinary setup
│   ├── controllers/                # auth, budget, dashboard, expense, goal, income, split, transaction
│   ├── middleware/                 # JWT Protect, DB connect, error handler, upload, validation
│   ├── models/                     # User, Otp, Income, Expense, Budget, Goal, Group, Friend, SplitExpense, Settlement, SplitActivity
│   ├── routes/                     # /api/v1/* Express routers
│   ├── utils/                      # AppError, dateRange, escapeRegex, excel, pagination, splitCalculations, splitAccess, sendEmail
│   ├── server.js
│   └── vercel.json
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/               # AuthLayout, GoogleAuthButton
│   │   │   ├── Budget/             # BudgetForm
│   │   │   ├── Cards/              # CharAvatar, InfoCard
│   │   │   ├── Charts/             # ChartJsBarChart, ChartJsPieChart, chartTheme
│   │   │   ├── Dashboard/          # BreakdownCard, BudgetSnapshot, FinanceOverview, GoalsSnapshot, InsightsCard, MonthSelector, MonthlyAnalytics, MonthlyTrendAnalysis, RecentTransactions
│   │   │   ├── Goals/              # ContributeForm, GoalForm
│   │   │   ├── Inputs/             # IconField, ModernDatePicker, ModernSelect, ProfilePhotoSelector
│   │   │   ├── Records/            # RecordForm, RecordsOverview
│   │   │   ├── Split/              # AddFriendModal, AddSplitExpenseModal, CreateGroupModal, ExpenseDetailModal, FriendDetailModal, GroupDetailView, SettleUpModal, SplitAnalyticsView
│   │   │   ├── Transactions/       # TransactionsTable
│   │   │   ├── layouts/            # AuthBranding, BottomNav, DashboardLayout, Modal, Navbar, SideMenu
│   │   │   └── ui/                 # AppIcon, EmptyState, PageHeader, Pagination, ProgressBar, ThemeToggle
│   │   ├── context/                # Confirm, Theme, Toast, User contexts
│   │   ├── hooks/                  # useCachedGet, useConfirm, usePagedList, useTheme, useToast
│   │   ├── pages/
│   │   │   ├── Auth/               # Login, SignUp, ForgotPassword, ResetPassword
│   │   │   └── Dashboard/          # Home, RecentTransactionsPage, MonthlyAnalytics, Income, Expense, RecordsPage, Budgets, Goals, SplitExpenses, Settings
│   │   └── utils/                  # apiCache, apiPath, axiosInstance, data, googleConfig, helper, pdfGenerator, recordTypes, splitHelper, uploadImage
│   ├── vite.config.js
│   └── vercel.json
│
└── Mobile/
    ├── assets/                     # App icons and splash assets
    └── src/
        ├── api/                    # Axios client and API endpoint paths
        ├── components/             # Custom SVG charts, GoogleSignInButton, TransactionRow, shared UI
        ├── context/                # AuthContext, ToastContext
        ├── navigation/             # RootNavigator
        ├── screens/                # Auth, Dashboard, Transactions, AddTransaction, Analytics, Budgets, Goals, SplitExpenses, More
        └── utils/                  # export, format
```

---

## Local Setup

### 1. Clone the Repository
```bash
git clone https://github.com/ram02krishna/moneymint.git
cd moneymint
```

### 2. Backend (`Backend/`)
```bash
cd Backend
npm install
cp .env.example .env
npm run dev
```

### 3. Frontend (`Frontend/`)
```bash
cd Frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`.

### 4. Mobile (`Mobile/`, optional)
```bash
cd Mobile
npm install
cp .env.example .env
npm start
```
Other Mobile scripts: `npm run android`, `npm run ios`, `npm run web`, `npm run build:apk`, `npm run build:production`.

---

## Environment Variables

### Backend (`Backend/.env`)
| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string (include `/expense_tracker`) |
| `JWT_SECRET` | Secret key for signing JWTs |
| `PORT` | Server port (default: `5000`) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Comma-separated allowed frontend origin(s) for CORS |
| `ALLOW_VERCEL_PREVIEWS` | Set to `false` to disable `*.vercel.app` preview CORS origins |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary image upload credentials |
| `RESEND_API_KEY`, `EMAIL_FROM` | Resend API key and sender address for OTP emails |
| `FRONTEND_URL` | Frontend URL referenced in reset emails |
| `GOOGLE_CLIENT_ID` | Google OAuth Web Client ID(s) |

### Frontend (`Frontend/.env`)
| Variable | Purpose |
|---|---|
| `VITE_BASE_URL` | Backend API base URL (e.g. `http://localhost:5000`) |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Web Client ID |

### Mobile (`Mobile/.env`)
| Variable | Purpose |
|---|---|
| `EXPO_PUBLIC_API_URL` | Backend API URL (`http://10.0.2.2:5000` for Android emulator or production URL) |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | Google OAuth Web Client ID |

---

## API Overview (`/api/v1`)

Protected routes require `Authorization: Bearer <token>`.

- **Auth (`/api/v1/auth`):** `/send-signup-otp`, `/resend-signup-otp`, `/verify-signup-otp`, `/google`, `/login`, `/getUser`, `/update`, `/change-password`, `/upload-image`, `/forgot-password`, `/reset-password`
- **Income (`/api/v1/income`):** CRUD (`GET /`, `POST /`, `PUT /:id`, `DELETE /:id`) and `GET /download-excel`
- **Expense (`/api/v1/expense`):** CRUD (`GET /`, `POST /`, `PUT /:id`, `DELETE /:id`) and `GET /download-excel`
- **Transactions (`/api/v1/transactions`):** `GET /` (supports `month`, `type`, `search`, `sort`, `page`, `limit` + monthly `summary`) and `GET /download-excel`
- **Dashboard (`/api/v1/dashboard`):** `/`, `/monthly-summary`, `/monthly-expenses`, `/monthly-income`, `/trend-summary`
- **Budgets (`/api/v1/budgets`):** CRUD (`GET /`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`) and `GET /report/actual-vs-budget`
- **Goals (`/api/v1/goals`):** CRUD (`GET /`, `POST /`, `PUT /:id`, `DELETE /:id`) and `POST /:id/contribute`
- **Split Expenses (`/api/v1/split`):** `/dashboard`, `/groups` & member management, `/friends` & `/friends/search-users`, `/expenses`, `/settlements`, `/activity`, `/analytics`

---

## Author

**Ram Krishna** — [GitHub](https://github.com/ram02krishna)

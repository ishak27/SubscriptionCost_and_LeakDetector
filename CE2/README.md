# Cove — Subscription Overlap & Cost Leak Detector

Cove helps users manage recurring subscriptions, understand monthly and annual costs, spot category overlaps, plan a budget, and review upcoming renewals. The original HTML/CSS/JavaScript interface is preserved and now uses an Express API and MongoDB through Mongoose for account, subscription, and budget data.

## Technology
- Frontend: HTML, CSS, browser JavaScript
- Backend: Node.js, Express.js, CommonJS modules
- Database: MongoDB Atlas with Mongoose schemas and validation
- Authentication: bcrypt password hashing and JWT-protected routes
- API testing: Postman

## Project structure

```text
SubscriptionCost_and_LeakDetector/
├── frontend/
│   ├── JS_Files/              # Frontend JavaScript
│   ├── Pages/                 # HTML pages
│   └── Styles/                # CSS styles
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── models/                # User, Subscription, Budget
│   ├── routes/                # Auth, subscriptions, budgets, dashboard, admin
│   ├── middleware/            # JWT and admin authorization
│   └── scripts/createAdmin.js
├── POSTMAN_GUIDE.md
└── README.md
```

## Run locally

1. Install Node.js LTS.
2. Open a terminal in `backend` and run `npm install`.
3. Copy `backend/.env.example` to `backend/.env`.
4. Add your MongoDB Atlas URI and a strong random `JWT_SECRET` to `.env`. Create an Atlas database user and allow your current IP in Network Access.
5. Run `npm run dev` from `backend`.
6. Open `http://localhost:5000/Pages/index.html`.

The backend serves the existing frontend on port 5000 so the browser can call `/api` endpoints. Do not open HTML directly using `file://`.

## Main APIs

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in and receive JWT |
| GET | `/api/auth/me` | Validate current session |
| POST | `/api/subscriptions` | Create subscription |
| GET | `/api/subscriptions` | List current user's subscriptions |
| GET | `/api/subscriptions/:id` | Read one owned subscription |
| PUT | `/api/subscriptions/:id` | Update owned subscription |
| DELETE | `/api/subscriptions/:id` | Delete owned subscription |
| GET | `/api/budget` | Read current user's budget |
| PUT | `/api/budget` | Create/update current user's budget |
| GET | `/api/dashboard` | Calculate dashboard totals from database records |
| GET | `/api/admin/overview` | Admin-only platform overview |

See `POSTMAN_GUIDE.md` for request examples and a step-by-step evaluation demo.

## Database collections

- `users`: name, unique email, bcrypt password hash, role, timestamps
- `subscriptions`: user reference, name, category, cost, billing cycle, renewal date, payment method, last four digits only, timestamps
- `budgets`: unique user reference, monthly budget, currency, timestamps

## Admin account

After configuring `.env`, create an administrator from the `backend` directory:

```bash
npm run create-admin -- "Cove Admin" admin@example.com "StrongAdminPass123"
```

Use a unique email and a strong password. Admin accounts cannot be created through public user registration.

To insert non-destructive demo data for the evaluation, run `npm run seed-demo` from `backend`. It creates `user@demo.com` with password `user123` only if needed, and only inserts sample subscriptions if that account currently has none. Use this demo password only for local evaluation.

## Important notes

- `.env` is private and must not be committed or shared.
- Existing theme and currency preferences remain in browser storage; subscription, budget, and account records are stored in MongoDB.
- The frontend's payment PIN modal is a demonstration interaction only. It does not process a real payment.
- MongoDB connectivity and browser/API integration must be verified using your own Atlas credentials. See `POSTMAN_GUIDE.md`.


## Deployment for college evaluation (Vercel frontend + hosted Express API)

The frontend is hosted on Vercel. The Express API must also be deployed to a Node.js-capable host; a local `localhost:5000` URL is reachable only from your own computer.

### Configure the frontend API URL
1. Open `frontend/JS_Files/api-config.js`.
2. After the backend is deployed, replace `http://localhost:5000/api` with the backend's public URL plus `/api`, for example `https://YOUR-BACKEND-HOST/api`.
3. Commit and push this frontend change to your existing repository; Vercel will rebuild the site.
4. Test `https://YOUR-BACKEND-HOST/api/health` in a browser and then run Postman tests against the same public base URL.

### Configure the backend host
Set these environment variables in the backend hosting dashboard (do not commit `.env`):
- `MONGODB_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: long, random secret of at least 32 characters
- `FRONTEND_ORIGIN`: exact deployed Vercel origin, e.g. `https://YOUR-PROJECT.vercel.app`
- `NODE_ENV`: `production`

Make sure MongoDB Atlas Network Access permits the backend host to connect. Do not use `0.0.0.0/0` unless your course setup explicitly requires it and you understand the security implications. Use the hosting provider's recommended network configuration.

### Postman deployment evidence
Use the public API URL for:
- `GET /api/health`
- `POST /api/auth/register` and `POST /api/auth/login`
- `POST`, `GET`, `PUT`, and `DELETE /api/subscriptions`
- `GET /api/dashboard`
- `GET` and `PUT /api/budget`

For protected endpoints, use Authorization → Bearer Token with the JWT returned from login. Capture screenshots of the response and the matching document in Atlas.

### MVC note
The backend currently separates Mongoose models (`models/`), HTTP route definitions/handlers (`routes/`), middleware, database configuration, and server setup. If your instructor specifically requires strict Model–View–Controller separation, business logic should be moved from route files into `controllers/` modules and the route files should only map URL/methods to controller functions. The static HTML/CSS/JS frontend is the View layer.


## Team handoff: 3-member file ownership

The project includes the code for all three workstreams. Use the assignments below to review and commit files separately; do not copy the same files into the project twice.

### Member 1 — Team lead: backend, MVC, integration
Owns:
- `backend/server.js`, `backend/package.json`, `backend/.env.example`
- `backend/config/`, `backend/models/`, `backend/middleware/`
- `backend/controllers/`, `backend/routes/`, `backend/scripts/`
- `JS_Files/api-config.js`, `JS_Files/utils.js`, `JS_Files/auth.js`, `JS_Files/app.js`
- `Pages/` and `vercel.json` only for final integration/deployment

The MVC request flow is: **Route → Controller → Model → MongoDB → Controller JSON response → Frontend View**. The frontend pages in `Pages/` are the View layer; controllers live in `backend/controllers/`.

### Member 2 — overlap detector and savings calculator
Owns:
- `JS_Files/overlapDetector.js`
- `JS_Files/savingsCalculator.js`

These modules are loaded by `Pages/dashboard.html` and used by `JS_Files/app.js`. They compare monthly-equivalent costs, identify multiple subscriptions in a category, and calculate selected monthly/yearly savings.

### Member 3 — renewals and spending insights
Owns:
- `JS_Files/renewalReminders.js`
- `JS_Files/spendingInsights.js`

These modules are loaded by `Pages/dashboard.html` and used by `JS_Files/app.js`. They calculate next renewal dates, list upcoming renewals, summarize category spending, and flag budget thresholds.

### Git collaboration
1. Each teammate clones the same GitHub repository into their own folder.
2. Each creates a feature branch from the latest `main`.
3. Members 2 and 3 should commit only their two assigned feature files unless the team lead explicitly asks them to change another file.
4. The team lead owns integration changes to `app.js`, `dashboard.html`, shared CSS, backend and deployment files.
5. Push the branch and open a Pull Request; review before merging to `main`.

Example commands (run from the repository root):
```bash
git switch main
git pull origin main
git switch -c feature/savings-overlap
git add JS_Files/overlapDetector.js JS_Files/savingsCalculator.js
git commit -m "Add overlap detection and savings calculator"
git push -u origin feature/savings-overlap
```

### Local backend setup
1. Open a terminal in `backend/`.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI` to your own MongoDB Atlas connection string and `JWT_SECRET` to a random secret of at least 32 characters. Do not commit `.env`.
5. Run `npm run dev`.
6. Open `http://localhost:5000/Pages/index.html`. Check `http://localhost:5000/api/health` for the health response.

For a separate Vercel frontend deployment, set `window.COVE_API_BASE_URL` in `JS_Files/api-config.js` to the deployed backend's `/api` URL only after the backend is deployed and CORS is configured. Until then, the local fallback is for local development. The API is **not deployed just because the frontend is on Vercel**.

### Postman checks
- `GET /api/health` — public health check
- `POST /api/auth/register` — JSON `{ "name": "Test User", "email": "test@example.com", "password": "test123" }`
- `POST /api/auth/login` — JSON `{ "email": "test@example.com", "password": "test123", "expectedRole": "user" }`
- `GET /api/subscriptions` — send `Authorization: Bearer <token>`
- `POST /api/subscriptions` — authenticated JSON must include `name`, `category`, `cost`, `billingCycle`, and `renewalDate` (YYYY-MM-DD)
- `GET /api/dashboard` and `GET /api/budget` — authenticated
- `PUT /api/budget` — authenticated JSON `{ "monthlyBudget": 5000, "currency": "INR" }`

The frontend code and local API structure are included here, but the backend still needs to be deployed to a hosting provider and its deployed endpoints tested before presenting deployment as complete.


## Added rule-based features (no AI)

### 1. Savings recommendations
The dashboard's **Savings recommendations** view checks category overlaps, compares recurring costs, and flags subscription spending that exceeds the saved budget. Suggestions are deterministic rules; they do not call an AI service and do not cancel subscriptions.

### 2. Automated renewal reminders
The backend checks renewal dates hourly and sends email reminders 7, 3, and 1 day before renewal. To enable delivery, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` in `backend/.env`. SMTP is optional; if it is not configured, the API still runs but reminders are paused. Use an SMTP provider or app-specific password, not your normal email account password. The backend host must remain running for scheduled checks.

### 3. Spending anomaly detection
The **Spending alerts** view flags recorded subscription price increases, likely duplicate names, and spending near or above the monthly budget. Price history is captured when the subscription cost is changed through the API after this update. Older price changes cannot be reconstructed automatically.

### 4. Financial simulation dashboard
The **Savings simulator** lets users select subscriptions for a cancellation scenario, choose a 3/6/12/24-month horizon, and model an additional monthly spending reduction. It is a projection only; it does not cancel services or alter the saved budget.

### New API
- `GET /api/subscriptions/:id/price-history` — returns the current price and recorded price changes for a subscription owned by the logged-in user.

### Setup note
After updating the project, run `npm install` inside `backend` so the new `nodemailer` dependency is installed and the lockfile is refreshed if needed. Add SMTP values only to your private `.env`; never commit credentials.

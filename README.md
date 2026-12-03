# JobTracker — Career Pipeline

**Live App:** https://job-sample-bbx4.vercel.app

A full-stack, SaaS-style web application for tracking job applications across every stage of the hiring pipeline. Built with React, Node.js serverless functions, MongoDB, JWT authentication, and automated GitHub Actions CI.

---

## Features

- **User Authentication:** Register and sign in with email and password (`scrypt` salted password hashing + HS256 JWT tokens), with strict per-user data isolation.
- **Pipeline Analytics:** Real-time KPI summary cards showing Total Applications, Active Interviews, Offers Received, and Response Rate.
- **Rich Application Tracking:** Track company, position, status (`Applied`, `Interview`, `Offer`, `Rejected`), location, compensation, applied date, job posting URL, and notes.
- **Search, Filter & Sort:** Search across company, role, location, and notes; filter by status with live counts; sort by newest, company (A–Z), or status.
- **Inline Editing & Safe Deletion:** Edit any application directly on its card and confirm before deleting.
- **CI/CD Workflow:** GitHub Actions pipeline (`.github/workflows/ci.yml`) running backend syntax checks, Node unit tests, frontend tests, and production builds on every push and pull request.

---

## Tech Stack

- **Frontend:** React 19, Axios, Create React App (`react-scripts`), CSS3
- **Backend:** Node.js (18+) Vercel Serverless Functions
- **Database:** MongoDB with Mongoose
- **Authentication:** Node `crypto` (`scrypt` password hashing + HMAC-SHA256 JWT)
- **Testing & CI:** Node built-in test runner (`node --test`), React Testing Library / Jest, GitHub Actions
- **Deployment:** Vercel (single-project frontend + `/api` serverless functions)

---

## Screenshots

### Sign In / Register
![Sign In Screen](docs/screenshots/login.png)

### Job Application Dashboard
![Dashboard Screen](docs/screenshots/dashboard.png)

---

## API Endpoints

All `/api/jobs` routes and `/api/auth/me` require an `Authorization: Bearer <token>` header returned by `/api/auth/register` or `/api/auth/login`.

### Health & Authentication
| Method | Endpoint | Description | Request Body |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Service health check | — |
| `POST` | `/api/auth/register` | Register a new user account | `{ name, email, password }` |
| `POST` | `/api/auth/login` | Sign in and receive a JWT token | `{ email, password }` |
| `GET` | `/api/auth/me` | Get current authenticated user profile | — |

### Jobs
| Method | Endpoint | Description | Request Body / Query |
| --- | --- | --- | --- |
| `GET` | `/api/jobs` | List all jobs for the authenticated user | Optional `?status=` and `?search=` |
| `POST` | `/api/jobs` | Create a new job application | `{ company, position, status?, location?, salary?, jobUrl?, appliedDate?, notes? }` |
| `GET` | `/api/jobs/:id` | Get a single job application by ID | — |
| `PUT` | `/api/jobs/:id` | Update a job application by ID | `{ company?, position?, status?, location?, salary?, jobUrl?, appliedDate?, notes? }` |
| `PATCH` | `/api/jobs/:id` | Partially update a job application by ID | `{ company?, position?, status?, location?, salary?, jobUrl?, appliedDate?, notes? }` |
| `DELETE` | `/api/jobs/:id` | Delete a job application by ID | — |

---

## Project Structure

```text
job-tracker-application/
├── .github/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       └── ci.yml            # GitHub Actions CI (backend & frontend checks)
├── api/
│   ├── _auth.js              # Password hashing (scrypt) & JWT sign/verify helpers
│   ├── _auth.test.js         # Auth unit tests (node --test)
│   ├── _db.js                # Cached Mongoose MongoDB connection
│   ├── _isolation.test.js    # Per-user data isolation tests
│   ├── _rateLimit.js         # Sliding-window rate limiter
│   ├── _security.js          # Security headers, CORS & safe error responses
│   ├── _validate.js          # Input sanitization & payload validation
│   ├── _validate.test.js     # Validation unit tests
│   ├── health.js             # GET /api/health
│   ├── auth/
│   │   ├── login.js          # POST /api/auth/login
│   │   ├── me.js             # GET /api/auth/me
│   │   └── register.js       # POST /api/auth/register
│   └── jobs/
│       ├── index.js          # GET & POST /api/jobs
│       └── [id].js           # GET, PUT, PATCH & DELETE /api/jobs/:id
├── lib/
│   └── models/
│       ├── Job.js            # Job Mongoose schema
│       └── User.js           # User Mongoose schema
├── docs/
│   └── screenshots/          # Application screenshots
├── frontend/
│   ├── package.json
│   └── src/
│       ├── api/api.js        # Axios client with auth token interceptor
│       ├── components/
│       │   ├── AuthForm.js   # Login / Register form
│       │   ├── JobCard.js    # Job card with metadata, inline edit & delete confirmation
│       │   ├── JobForm.js    # Create application form
│       │   └── JobList.js    # KPI stats, search/sort/filter toolbar & job grid
│       ├── App.js
│       ├── App.css
│       └── App.test.js
├── .env.example
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── package.json
└── vercel.json
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- A MongoDB connection string (e.g., MongoDB Atlas)

### Environment Setup
1. Copy `.env.example` to `.env` and fill in your values:
   - `MONGO_URI` (or `MONGODB_URI`) — MongoDB connection string
   - `JWT_SECRET` — Secret key used to sign authentication tokens
2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

### Running Locally & Testing
```bash
# Run full-stack app locally with Vercel CLI
npx vercel dev

# Run backend unit tests
npm test

# Run frontend unit tests and production build
cd frontend
npm test -- --watchAll=false
npm run build
```

### Deployment (Vercel)
Connect this repository to Vercel, configure `MONGO_URI` and `JWT_SECRET` in Environment Variables, and deploy. `vercel.json` automatically builds `frontend/` and routes `/api/*` to the serverless functions.

---

## Contributing & License

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request. This project is licensed under the [MIT License](LICENSE).

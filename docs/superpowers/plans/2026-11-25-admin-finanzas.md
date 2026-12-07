# Administración financiera por usuario Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let an authorized administrator search and manage users' transactions, budgets, savings goals, and contributions, with an additional server-enforced PIN gate.

**Architecture:** Keep `ADMIN_EMAILS` as the account allowlist and add a short-lived HttpOnly admin-access cookie issued only after a rate-limited PIN check against a bcrypt hash in `backend/.env`. Admin API routes will call existing owner-scoped financial models; the admin screen will show module tabs for the selected user and use the same validations as normal finance forms.

**Tech Stack:** Express, bcrypt, JWT, MySQL/mysql2, React, React Router, Vitest, Node test runner.

**Spec:** `docs/superpowers/specs/2026-11-25-admin-finanzas-design.md`

## Global Constraints

- Every admin operation requires a valid user session, an allowlisted admin email, and a valid temporary admin-access cookie.
- The PIN is never stored in source or plaintext configuration; only `ADMIN_ACCESS_PIN_HASH` is stored in the ignored `backend/.env`.
- Validate transaction, budget, goal, and contribution inputs with the existing validators.
- Scope financial reads and writes to the target user; scope contributions through that user's goal.
- Preserve current MySQL tables and data; no migration is needed.
- Never return or display passwords or password hashes.
- No deployment or external service changes.

## Review Focus

- Wrong PIN, expired cookie, revoked user session, and non-admin account must not reveal admin data; pin these in Task 1 tests.
- Malformed financial IDs and duplicate budgets must return safe client errors; pin these in Task 2 tests.
- A contribution edit or delete must change a goal's accumulated amount by exactly the amount delta; pin create/update/delete totals in Task 2 tests.
- Search text must remain parameterized and scoped to the selected owner; pin transaction, budget, goal, and contribution search in Task 2 tests.
- A normal account opening `/app/admin` must not fetch admin data; pin the unlock and denied states in Task 3 tests.

---

### Task 1: Server-enforced administrator PIN gate

**Files:**
- Modify: `backend/src/middleware/requireAdmin.js`
- Modify: `backend/src/routes/adminRoutes.js`
- Modify: `backend/src/controllers/adminController.js`
- Modify: `backend/src/middleware/authenticate.js`
- Modify: `backend/src/server.js`
- Modify: `backend/.env` (ignored local config; store only the generated bcrypt hash)
- Modify: `backend/.env.example`
- Modify: `backend/test/authorization.test.js`
- Create: `backend/test/adminAccess.test.js`

**Interfaces:**
- `requireAdminIdentity(req,res,next)` verifies the authenticated user's email against `ADMIN_EMAILS`.
- `POST /api/admin/unlock` accepts `{ pin }`, checks `ADMIN_ACCESS_PIN_HASH`, and issues a 15-minute HttpOnly `moneytrack_admin_access` cookie.
- `GET /api/admin/status` returns `{ unlocked: boolean }` for the authenticated allowlisted admin.
- `requireAdmin(req,res,next)` requires identity and a valid signed admin-access cookie bound to `req.user.id`.
- Register `/unlock` and `/status` with `authenticate` plus `requireAdminIdentity` before applying `requireAdmin` to all finance routes.

- [ ] **Step 1: Write failing tests** for a correct PIN issuing a scoped admin cookie, wrong PIN rejection, an expired or mismatched admin cookie rejection, and a non-admin identity rejection.
- [ ] **Step 2: Run the focused backend test** and confirm each fails because the PIN gate is not implemented.
- [ ] **Step 3: Implement PIN verification and cookie checks** using bcrypt compare, JWT signed with the existing secret, issuer/audience validation, HttpOnly/SameSite settings, and a 5-attempt/15-minute limiter on unlock.
- [ ] **Step 4: Clear the admin cookie on logout**, store a bcrypt hash of the PIN in local `backend/.env`, and add only the variable name and a placeholder to `.env.example`; leave local plaintext PIN out of all files.
- [ ] **Step 5: Run the focused tests** and confirm valid admin access succeeds while each denied case fails closed.

### Task 2: Owner-scoped finance CRUD and search APIs

**Files:**
- Modify: `backend/src/controllers/adminController.js`
- Modify: `backend/src/routes/adminRoutes.js`
- Modify: `backend/src/models/transactions.js`
- Modify: `backend/src/models/budgets.js`
- Modify: `backend/src/models/savings.js`
- Modify: `backend/test/authorization.test.js`
- Modify: `backend/test/validation.test.js`
- Create: `backend/test/adminFinance.test.js`

**Interfaces:**
- Transactions: existing `GET /users/:userId/transactions`; add `POST`, keep `PUT` and `DELETE`; `GET /users/:userId/categories` supplies category choices.
- Budgets: `GET|POST /users/:userId/budgets`, `PUT|DELETE /users/:userId/budgets/:budgetId`; optional `search` matches category.
- Savings goals: `GET|POST /users/:userId/savings`, `PUT|DELETE /users/:userId/savings/:goalId`; optional `search` matches name and description.
- Contributions: `GET|POST /users/:userId/savings/:goalId/contributions`, `PUT|DELETE /users/:userId/savings/:goalId/contributions/:contributionId`; optional `search` matches date or amount.
- `savings.updateContribution(userId, goalId, contributionId, { amount, contributionDate })` updates contribution and goal total atomically.

- [ ] **Step 1: Write failing model/controller tests** for owner-scoped create/update/delete, searches, duplicate budget handling, and contribution total adjustments.
- [ ] **Step 2: Run focused backend tests** and confirm failures identify missing admin CRUD/search and contribution update behavior.
- [ ] **Step 3: Implement admin controller routes** using existing `validateTransaction`, `validateBudget`, `validateSavingsGoal`, and `validateContribution` functions and existing financial models.
- [ ] **Step 4: Add parameterized search filters** to transaction, budget, goal, and contribution reads; preserve default non-admin calls when search is omitted.
- [ ] **Step 5: Implement atomic contribution update** under a transaction and row locks; adjust `current_amount` by the difference between new and old contribution amounts.
- [ ] **Step 6: Run focused backend tests** and confirm users, goals, and financial aggregates remain isolated and consistent.

### Task 3: Administrator interface for all finance modules

**Files:**
- Modify: `frontend/src/pages/Admin.jsx`
- Create: `frontend/src/pages/Admin.test.jsx`
- Modify: `frontend/src/components/PrivateLayout.jsx`
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/App.css`

**Interfaces:**
- Admin screen obtains `/api/admin/status`; if locked, it shows a PIN form and calls `/api/admin/unlock` before any admin data request.
- Selected-user sections: Movimientos, Presupuestos, Ahorro.
- Each list has its own search field and actions to create, edit, and delete records; contribution history is searchable and editable/deletable within its goal.
- New forms use categories returned for the selected user and display server validation errors in the page.

- [ ] **Step 1: Write failing frontend tests** for PIN prompt, no finance fetch before unlock, successful unlocked tabs, search, and one create/edit/delete flow in each module.
- [ ] **Step 2: Run focused frontend tests** and confirm missing PIN and module behaviors fail.
- [ ] **Step 3: Implement the PIN gate and module tabs**; do not rely on the client-side `isAdmin` flag as authorization.
- [ ] **Step 4: Add accessible forms and confirm prompts** for transactions, budgets, goals, and contributions; reload the affected list and totals after each saved change.
- [ ] **Step 5: Run focused frontend tests** and confirm locked users see no admin records while unlocked admins can manage each module.

### Task 4: Configuration and final validation

**Files:**
- Modify: `README.md`
- Modify: `docs/RUTAS_API.md`
- Modify: `backend/.env.example`

- [ ] **Step 1: Document setup** for generating a bcrypt hash for the provided PIN and setting `ADMIN_ACCESS_PIN_HASH` locally, plus the admin routes and access duration.
- [ ] **Step 2: Run backend and frontend test suites**, lint, and production build.
- [ ] **Step 3: Inspect the final diff** to confirm no plaintext PIN, database migration, or unrelated account data change was introduced.

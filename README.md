# Artificial Mufti — Admin Panel

The admin panel for the Artificial Mufti platform. Provides content management, user oversight, fatwa moderation, analytics, and configuration for the AI-powered Islamic knowledge platform.

---

# Tech Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- ESLint

---

# Branching Strategy

## Branch Environments

### `main`

Production environment.

- Mirrors the live admin panel deployment.
- Only release-ready and thoroughly tested code is allowed.
- Protected branch.

### `dev`

Development environment.

- All features and bug fixes merge into this branch first.
- Used for QA and integration testing.

---

## Branch Naming Convention

Always create branches from `dev` unless handling a production hotfix.

### Feature

```bash
feat/username-feature-name
```

Example:

```bash
feat/sakib-fatwa-moderation
```

### Bug Fix

```bash
fix/username-fix-name
```

Example:

```bash
fix/sakib-dashboard-crash
```

### Hotfix

```bash
hotfix/username-issue-name
```

Example:

```bash
hotfix/sakib-auth-bypass
```

### Release

```bash
release/vX.Y.Z
```

Example:

```bash
release/v1.2.0
```

---

# Pull Request Rules

## Mandatory Requirements

- No direct commits to `main`.
- No direct commits to `dev`.
- Every change must go through a Pull Request.
- Minimum one approval required before merge.
- CI/CD checks must pass.
- Branch must be up-to-date with target branch.

---

## PR Title Format

```bash
feat: add fatwa moderation queue
fix: resolve session expiry redirect
refactor: simplify analytics data fetching
chore: update dependencies
```

---

# Commit Message Convention

We follow Conventional Commits.

## Feature

```bash
feat: add user ban management
```

## Bug Fix

```bash
fix: resolve pagination offset error
```

## Refactor

```bash
refactor: extract shared table component
```

## Chore

```bash
chore: upgrade next to 16.2.9
```

## Documentation

```bash
docs: update environment variable reference
```

---

# Local Development Setup

## Prerequisites

- Node.js 20+
- npm

---

## Install Dependencies

```bash
npm install
```

---

## Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Build for Production

```bash
npm run build
npm start
```

---

# Environment Variables

## Rules

- Never commit `.env` files.
- Never expose secrets in source code.
- Maintain separate environments:

```bash
.env.development
.env.staging
.env.production
```

## Required Variables

```env
NEXT_PUBLIC_API_BASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
FIREBASE_API_KEY=
FIREBASE_PROJECT_ID=
SENTRY_DSN=
```

---

# Code Quality Standards

## Linting

All code must pass lint checks.

```bash
npm run lint
```

## Type Checking

```bash
npx tsc --noEmit
```

---

# Folder Structure

```text
app/
├── (auth)/
├── (dashboard)/
├── api/
├── globals.css
├── layout.tsx
└── page.tsx

src/
├── components/
├── constants/
├── hooks/
├── lib/
├── services/
├── store/
├── types/
└── utils/
```

---

# Security Guidelines

## Never Commit

- API Keys
- Access Tokens
- Service Credentials
- Firebase Admin Credentials
- NextAuth secrets

## Always

- Validate and sanitize all form inputs.
- Enforce role-based access control on every route.
- Use server-side session validation for protected pages.
- Follow least-privilege access principles.

---

# Dependency Management

Before adding a package:

- Verify maintenance status.
- Check weekly downloads.
- Check security advisories.
- Confirm Next.js / React 19 compatibility.

Install with:

```bash
npm install package-name
```

---

# Error Monitoring

Production errors should be monitored using:

- Sentry

Requirements:

- Log all critical failures.
- Track API failures.
- Monitor uncaught exceptions.

---

# Release Process

## Step 1

Create release branch:

```bash
release/vX.Y.Z
```

## Step 2

QA testing.

## Step 3

Fix release issues.

## Step 4

Merge release branch into `main`.

## Step 5

Tag release:

```bash
vX.Y.Z
```

## Step 6

Deploy to production (Vercel or self-hosted).

## Step 7

Merge back into `dev`.

---

# Hotfix Process

For critical production issues:

1. Branch from `main`.
2. Create hotfix branch.
3. Apply fix.
4. Review and test.
5. Merge into `main`.
6. Merge into `dev`.
7. Deploy immediately.

---

# Branch Cleanup

After successful merge:

- Delete feature branch.
- Delete fix branch.
- Delete release branch.
- Delete hotfix branch.

---

# Documentation Standards

Any major change must update:

- README
- API documentation
- Environment variables documentation
- Release notes

---

# Ownership

Every feature must have:

- Assigned developer
- Assigned reviewer
- Linked task/ticket
- Clear acceptance criteria

---

# Definition of Done

A task is considered complete only when:

- Code is implemented.
- Code reviewed.
- Tests pass.
- CI passes.
- Documentation updated.
- QA approved.
- Merged into target branch.
- Branch deleted.

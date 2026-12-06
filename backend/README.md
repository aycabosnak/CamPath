# CamPath API

ASP.NET Core 8 Web API that adds accounts and cross-device progress sync to the CamPath frontend.

**Stack:** C# 12 · ASP.NET Core 8 (controllers) · EF Core 8 + SQLite · JWT bearer auth · xUnit integration tests · Swagger/OpenAPI · Docker

## Run it

```bash
cd backend
dotnet tool restore                          # dotnet-ef (for migrations)
dotnet run --project src/CamPath.Api         # http://localhost:5080, Swagger at /swagger
```

Then start the frontend from the repo root (`npm run dev`). Next.js forwards `/api/*` to `http://localhost:5080` (see `next.config.js`, override with `CAMPATH_API_URL`).

The database (`campath.db`) is created and migrated automatically on startup.

## Test it

```bash
dotnet test
```

37 integration tests boot the real API in memory (`WebApplicationFactory`) against an in-memory SQLite database — real SQL, real unique indexes, real migrations. They cover registration, roles, login, token validation, rate limiting, every sync merge rule, and class access control (teacher isolation, join/leave/remove, assignment completion).

## Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account → `{ accessToken, expiresAt, user }` |
| POST | `/api/auth/login` | – | Sign in → same shape |
| GET | `/api/auth/me` | JWT | Current user |
| POST | `/api/auth/forgot-password` | – | Email a one-time reset link (always 204, rate limited) |
| POST | `/api/auth/reset-password` | – | Set a new password with the link's code (400 if used or expired) |
| PATCH / DELETE | `/api/account` | JWT | Change display name / delete the account (password required; cascades to progress, memberships and owned classes) |
| POST | `/api/account/password` | JWT | Change password (current password required, rate-limited) |
| GET | `/api/account/export` | JWT | Everything stored about the account, as a JSON download |
| GET | `/api/progress` | JWT | Full progress state |
| PUT | `/api/progress/sync` | JWT | Merge this device's state into the account, return merged state |
| GET | `/api/health` | – | Liveness + database check |
| GET / POST | `/api/teacher/classes` | Teacher | List / create classes (each gets a 6-character join code) |
| GET / PATCH / DELETE | `/api/teacher/classes/{id}` | Teacher | Roster with per-student progress + assignments with completion |
| GET / DELETE | `/api/teacher/classes/{id}/students/{studentId}` | Teacher | One student's full progress / remove from class |
| POST / DELETE | `/api/teacher/classes/{id}/assignments[/{assignmentId}]` | Teacher | Assign a lesson, Mixed Test or Progress Check to the class |
| GET | `/api/classes/mine` | JWT | Classes the caller joined, with assignments and completion |
| POST | `/api/classes/join` | JWT | Join with a code (rate limited) |
| DELETE | `/api/classes/{id}/membership` | JWT | Leave a class |

## Classes & assignments

- **Roles:** accounts are `student` (default) or `teacher`, chosen at sign-up and carried in the JWT `role` claim; teacher endpoints use an ASP.NET Core role policy.
- **Privacy:** a teacher sees a student's progress only while that student is in one of the teacher's classes, and students join only by entering the code themselves. Every teacher query is scoped to classes the caller owns — another teacher's class answers 404, so it can't even be probed.
- **Completion is derived, not stored:** an assignment's target uses the same keys the progress sync stores (lesson id, `level:test-1`, level slug), so "done" is looked up from each student's synced progress at read time and can never drift.
- **Join codes:** 6 characters from an alphabet without look-alikes (no 0/O, 1/I/L), generated with a cryptographic RNG; the join endpoint shares the auth rate limit so codes can't be brute-forced.

## How sync works

The frontend keeps working offline against `localStorage`. When signed in, it sends its **whole** progress state and writes the merged answer back. Each field has a merge rule that is order-independent and idempotent, so any number of devices converge without a change log or conflict UI:

| Data | Rule |
|---|---|
| Lesson completions | First completion wins (earliest `completedAt`) |
| Mixed Test attempts, Progress Checks | Latest attempt wins |
| Milestones | Union by level, earliest achievement wins |
| Study days | Set union |
| Skill mastery | Per skill, latest `masteryUpdatedAt` wins |
| Placement result | Latest `completedAt` wins |
| Study time | Never merged — recomputed from lesson minutes, so it can't be double-counted |

Implementation: `Services/ProgressSyncService.cs`. Unique indexes on `(UserId, key)` make repeated pushes safe; a concurrent insert race is retried once.

## Security notes

- Passwords hashed with ASP.NET Core Identity's `PasswordHasher` (PBKDF2), rehashed automatically when the algorithm is upgraded.
- Login returns the same message for "unknown email" and "wrong password".
- Login/register are rate limited per IP (`RateLimiting:AuthPermitLimit`, default 10/min).
- The JWT signing key is **not** in `appsettings.json`. Development uses a dev-only key; anywhere else set `Jwt__SigningKey` (32+ bytes) or the app refuses to start.
- Password reset links are random 32-byte codes, stored only as SHA-256 hashes, valid for 1 hour and usable once. A new request replaces older links (at most one email per minute per account). The code sits in the URL fragment (`/reset-password#token=…`), so it never reaches server logs. "Forgot password" answers the same way for unknown emails.
- Sync payloads are validated and capped (500 entries per collection, 64 KB placement result).

## Docker

```bash
docker build -t campath-api ./backend
docker run -p 5080:8080 -e Jwt__SigningKey="<32+ random bytes>" -v campath-data:/data campath-api
```

## Project layout

```
src/CamPath.Api/
  Controllers/   AuthController, ProgressController, TeacherController, ClassesController
  Services/      TokenService (JWT), ProgressSyncService (merge rules), ClassroomService
  Domain/        Entities
  Data/          AppDbContext + EF Core migrations
  Contracts/     Request/response DTOs (mirror the frontend's ProgressState)
tests/CamPath.Api.Tests/
  AuthTests, ProgressSyncTests, CamPathApiFactory
```

## Email (password reset)

Set these to send real email through any SMTP provider (Brevo, Resend, Gmail, a school mail server):

```
Email__SmtpHost=smtp.example.com
Email__SmtpPort=587
Email__SmtpUser=...
Email__SmtpPassword=...
Email__From="CamPath <no-reply@your-domain>"
Email__FrontendBaseUrl=https://your-site
```

Without `Email__SmtpHost`, emails are not sent. In Development the whole email, link included, is written to the console so the flow can be tried locally; elsewhere only a warning is logged.

## Not built yet

Refresh tokens, email verification, signing out other devices after a password change, writing review for teachers. See `docs/PROJECT_STATUS.md`.

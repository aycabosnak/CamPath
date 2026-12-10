# CamPath Handoff

Last updated: 2026-12-08

Read this first when picking the project up. Older phase notes (Credible V1 verification, 2026-08) live in `docs/PROJECT_STATUS.md`.

## What CamPath is

A free English learning site for 10–17 year olds, from A1 to C1, built around Cambridge exams. Learners take a placement test, follow a learning path per level (lessons → mixed test → progress check), practise their weakest skill and track progress in My Journey. Teachers can create classes and follow their students.

- **Audience rules:** instant clarity, short sentences, few English texts in the interface.
- **Language:** the interface is Turkish by default with a TR/EN switch. Learning content (lessons, questions, explanations) stays in English.

## Stack and layout

| Part | Where | Notes |
|---|---|---|
| Frontend | repo root (Next.js 14 App Router, React 18, Tailwind) | Route groups: `(public)`, `(auth)`, `(teacher)`, `(internal)` |
| Backend | `backend/` (ASP.NET Core, EF Core, SQLite) | Accounts, progress sync, classes, password reset. See `backend/README.md` |
| Content | `lib/mock-data/*.ts` | Lessons, tests, progress checks, placement, practice items |
| i18n | `lib/i18n/` | `getT()`/`getLang()` on the server, `useI18n()` on the client, dictionaries in `dictionaries/{tr,en}.ts` |
| CI | `.github/workflows/ci.yml` | Frontend (type-check + build) and Backend (build + tests) |

The site works without an account (progress in `localStorage`). Signing in syncs progress to the backend (`components/auth/SyncAgent.tsx`).

## Running locally

```bash
npm install
npm run dev                      # http://localhost:3000, proxies /api to the backend

cd backend && dotnet run --project src/CamPath.Api   # http://localhost:5080
```

In Development the backend does not send emails: password reset emails are written to the log (`LogEmailSender`).

## Checks before every PR

```bash
npx tsc --noEmit
npm run validate:content         # must pass; baseline is 22 warnings, don't add new ones
npm run build
cd backend && dotnet test        # 54 tests
```

`npm run lint` is not configured on purpose.

## Content status

Lessons per level (each lesson has 5 questions, except Speaking which uses spoken prompts):

| Level | Lessons | Notes |
|---|---|---|
| A1 | 12 | Two lessons per skill (grammar, vocabulary, reading, writing, listening, speaking) |
| A2 | 12 | Two lessons per skill, including A2 Key-style reading and writing |
| B1 | 6 | One per skill |
| B1+ | 6 | One per skill |
| B2 | 9 | |
| C1 | 8 | |

`validate:content` currently checks 347 questions. Each level also has a mixed test and a progress check.

### Adding lessons

- Reading, grammar, vocabulary and writing lessons go in `lib/mock-data/curriculumLessons.ts`; listening and speaking go in `lib/mock-data/audioLessons.ts`.
- Use the id pattern `<level>-<skill>-<n>` (e.g. `a2-grammar-2`).
- Give every question a specific prompt and a review explanation; generic prompts trigger warnings.
- Reading lessons can have `introText` and a `passage`. Listening lessons need an `audioScript`. Speaking lessons need `speakingPrompts` with tips.
- The level page picks up new lessons automatically.

## Recent work (Dec 2026)

| PR | What |
|---|---|
| #14–#17 | Full redesign in the kid-friendly style and Turkish translation: tests, My Journey, placement test, login/account, teacher pages, info pages (About, FAQ, Privacy, Terms), exam pages |
| #18 | Practice hub and weakest-skill practice rewritten; placeholder pages removed and redirected (see `next.config.js` → `redirects()`) |
| #19 | Forgot / reset password (backend tokens, 1-hour expiry, email via SMTP or log) |
| #20 | Six new A1 lessons |
| #21 | Six new A2 lessons |

## Before going live

- **Hosting:** frontend and backend are not deployed yet.
- **Email:** set up a real SMTP account in the `Email` section of the backend settings (`SmtpHost`, `SmtpUser`, `SmtpPassword`, `From`, `FrontendBaseUrl`).
- **Secrets:** set `Jwt:SigningKey` and `Cors:AllowedOrigins` for production, and `CAMPATH_API_URL` on the frontend if the API is not at `http://localhost:5080`.
- **Legal:** Privacy and Terms pages need a KVKK legal review.

## Known gaps

- **Placement test:** fixed 12 items with thresholds that are not empirically calibrated.
- **Audio:** listening uses the browser's voice, not recordings.
- **Missing content:** Use of English lessons, C2, and mock exams are not built yet.
- **Legacy pages:** `/learn/unit-1..3` use the same lesson design as the level lessons, but nothing links to them any more. They stay because `validate:content` and the old `completions` progress key depend on them.
- **Sessions:** after a password change, other devices stay signed in until their token expires (7 days).
- **Tests:** there are no frontend automated tests.
- **Contact:** contact is through GitHub only.

## Persistence contract (do not change without a migration)

- `campath_level_test_result`: placement result
- `campath_level_test_session`: in-progress placement `{ deadline, index, answers, listeningPlays? }`
- `campath_progress_state`: `{ completions, curriculumCompletions, testAttempts, progressChecks, milestones, studyTimeMinutes, studyDates, masteryOverrides, masteryUpdatedAt }`
- `campath_lang` cookie: interface language (`tr` default, or `en`)
- Mixed test attempts are keyed `${levelSlug}:${testId}`. Practice blends into mastery (0.35) only when there is a placement result; a progress check sets mastery.

# Project memory

## Product intent & audience

- EduLearn LMS: web app for students to track learning — courses, assignments, certificates, study schedule, settings.
- Multi-user: each student authenticates and sees only their own data.

## Brand personality & voice

- Friendly, encouraging, polished student-facing tone (e.g., gradient welcome banners with greeting copy).

## Visual design & UX direction

- Palette: teal primary with amber accent; gradient hero/welcome banners.
- Colored stat icons/cards on dashboard; hover animations and smooth page transitions.
- Every page needs loading, error, and empty states (established pattern).
- Responsive: sidebar collapses to slide-in drawer with menu button on mobile.
- Auto-issued certificates render with the user's name and a download option.

## Decisions, constraints & rationale

- Backend: Supabase (built-in) replaced an unusable MongoDB backend; old `backend/` folder is dead code, safe to delete.
- Auth: email/password via Supabase; profiles cleared on logout via the auth state listener (not effects).
- Data isolation: every table uses row-level security locking rows to the owning signed-in user — keep this invariant for new tables.
- Certificates auto-issue when a course hits 100%.
- Structure fix (deployment failure: npm ENOENT at root): app moved from `frontend/` subfolder to the project root (standard Bolt layout) so build commands find `package.json`; dependencies reinstalled, production build and lint pass clean. All imports were relative, so no path updates were needed.
- Root `main.py` is a leftover unrelated file; intentionally left untouched (don't remove user files unasked). README updated to reflect new structure.
- Deployment: via Bolt Publish → bolt.host URL.

## Open questions & assumptions

- Assume no admin/teacher roles yet; single student-user model.
- Assignment grading/notifications and schedule reminders not yet discussed.
- MongoDB backend folder and leftover `main.py` not yet confirmed removed by user.
- Deployment success after restructuring not yet confirmed by user retry.
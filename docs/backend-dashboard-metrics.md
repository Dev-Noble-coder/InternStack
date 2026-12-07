# Dashboard metrics — backend handoff

> **Superseded.** This was the original request to the backend. The endpoints are now built;
> the source of truth is [`dashboard-metrics-contract.md`](dashboard-metrics-contract.md). Key
> differences: a placement is `status: "accepted"` + `placement.confirmed === true` (there is no
> "placement confirmed" status — the frontend derives it with `app/lib/applications.ts`); the
> placement rate is placement confirmed ÷ (accepted + placement confirmed); several fields are
> nullable; the review SLA is configurable (`slaHours`, count in `awaitingReviewOverSla`); the
> profile checklist is 7 items and shares one function with `completionPercentage`; and
> `placementAnomalyIds` lists the flagged applications.

The redesigned student and admin overviews show two kinds of numbers:

1. **Live today** — built from endpoints that already exist (listed per card below).
2. **Waiting on these endpoints** — the frontend already calls them through
   `app/services/metrics.service.ts` / `app/hooks/useMetrics.ts`. Until they exist (404), each
   card shows a quiet "Awaiting data" state instead of failing. Ship them in any order; a card
   lights up as soon as its endpoint returns the shape below.

All responses use the usual envelope: `{ "success": true, "data": … }`. Dates are ISO 8601,
days are `YYYY-MM-DD` in Africa/Lagos time. `range` accepts `7d | 30d | 90d` (default `30d`).
"Delta" fields are the percentage change versus the previous period of the same length
(e.g. last 30 days vs the 30 before), rounded to one decimal; `null` when the previous period
was zero.

---

## Admin

### Live today (no work needed)

| Card | Source |
| ---- | ------ |
| Totals: users, students, listings, companies, active applications, placements | `GET /api/admin/dashboard` → `stats` |
| Pending submissions callout | `GET /api/admin/dashboard` → `pendingSubmissions` |
| Recent applications / recent sign-ups | `GET /api/admin/dashboard` |
| Application pipeline (count per status) | `GET /api/admin/applications?status=…&limit=1` → `pagination.total`, one call per status |
| Submission queue by status | `GET /api/admin/submissions?status=…&limit=1`, one call per status |
| Listings by status | `GET /api/admin/listings?status=…&limit=1`, one call per status |
| Activity feed | `GET /api/admin/audit-logs?limit=8` |
| Placement rate | `placementsConfirmed ÷ (all applications)` — computed on the client |

The per-status calls are 15 small requests. `GET /api/admin/metrics/pipeline` below replaces
them with one.

### 1. `GET /api/admin/metrics/overview?range=30d`

Headline numbers with trend, plus the daily series for the main chart.

```json
{
  "range": "30d",
  "totals": {
    "signups":       { "value": 412, "delta": 12.4 },
    "applications":  { "value": 1290, "delta": 8.1 },
    "placements":    { "value": 74, "delta": -3.0 },
    "newListings":   { "value": 58, "delta": 22.0 }
  },
  "series": [
    { "date": "2026-11-03", "signups": 12, "applications": 41, "placements": 2 }
  ]
}
```

- `series` has one entry per day in the range, zero-filled.
- `signups` = users created with role `student`; `placements` = applications moved to
  `placement confirmed` that day.

### 2. `GET /api/admin/metrics/pipeline?range=30d`

One call for every status count (replaces the 15 calls above).

```json
{
  "applications": { "applied": 320, "reviewed": 140, "accepted": 88, "rejected": 61, "withdrawn": 9, "placement confirmed": 74 },
  "submissions":  { "pending": 6, "processing": 2, "reviewed": 11, "failed": 1, "approved": 140, "rejected": 23 },
  "listings":     { "published": 96, "closed": 31, "expired": 44 }
}
```

`range` applies to applications and submissions (created in range); listings are current.

### 3. `GET /api/admin/metrics/review-speed?range=30d`

How fast the team moves applications along.

```json
{
  "applicationToReviewHours": { "median": 18.5, "p90": 52.0 },
  "reviewToDecisionHours":    { "median": 30.0, "p90": 96.0 },
  "submissionToApprovalHours": { "median": 6.0, "p90": 20.0 },
  "awaitingReviewOver48h": 17
}
```

Computed from the audit trail / status timestamps. `awaitingReviewOver48h` = applications
still `applied` more than 48h after submission.

### 4. `GET /api/admin/metrics/top-companies?range=30d&limit=5`

```json
[
  { "companyId": "…", "name": "Acme Tech", "logo": "https://…", "openListings": 4, "applications": 96, "placements": 7 }
]
```

Ordered by `applications` desc.

### 5. `GET /api/admin/metrics/expiring-listings?days=7`

Listings whose `applicationDeadline` falls in the next `days` days.

```json
[
  { "listingId": "…", "title": "Frontend Intern", "companyName": "Acme Tech", "deadline": "2026-12-08", "applications": 14 }
]
```

### 6. `GET /api/admin/metrics/breakdown?by=location|category|institution&range=30d`

Where applications come from / go to.

```json
[{ "key": "Lagos", "applications": 512, "placements": 31 }]
```

Top 8 keys; everything else summed into `{ "key": "Other" }`.

---

## Student

### Live today (no work needed)

| Card | Source |
| ---- | ------ |
| Profile strength + ready-to-apply | `GET /api/student/dashboard` → `profile` |
| Active / total applications | `GET /api/student/dashboard` → `applications` |
| Suggested listings | `GET /api/student/dashboard` → `suggestedListings` |
| Unread notifications + latest 4 | `GET /api/notifications/unread-count`, `GET /api/notifications?limit=4` |
| Applications by status | `GET /api/student/applications?limit=50`, counted on the client |
| Closing soon (deadlines of suggested listings) | `suggestedListings[].applicationDeadline` |
| SIWES countdown | `GET /api/student/profile` → `internshipStartPeriod` |
| Leads submitted / approved | `GET /api/student/submissions?limit=50`, counted on the client |

### 7. `GET /api/student/metrics`

Everything the student overview can't compute itself.

```json
{
  "activity": [
    { "week": "2026-10-05", "applications": 2, "responses": 1 }
  ],
  "responseRate": 0.42,
  "medianResponseDays": 4.5,
  "matchingListings": 37,
  "profileChecklist": [
    { "key": "cv", "label": "Upload your CV", "done": true },
    { "key": "skills", "label": "Add at least 5 skills", "done": false }
  ],
  "deadlinesThisWeek": 3
}
```

- `activity`: last 8 weeks (Monday start), zero-filled. `responses` = applications that moved
  out of `applied` that week.
- `responseRate`: share of the student's applications that got any response (reviewed or
  later) — 0 to 1.
- `matchingListings`: published listings that match the student's skills / location / period
  (the same rule used for `suggestedListings`, without the limit).
- `profileChecklist`: what is missing for 100% profile strength, in the order to do them.

---

## Not proposed (need product decisions first)

- Profile views by companies — nothing records views today.
- Company-side dashboards — there are no company accounts yet.
- Revenue / plans — there is no billing.

# Private media (never published)

This folder is git-ignored apart from these notes, and nothing in it is served by the site.

- `originals/`: full-quality exports of your videos. Run `npm run media` to make
  web-ready copies in `public/media/`.
- `analytics-raw/`: unredacted analytics screenshots. Redact them (cover usernames,
  emails, order IDs, payout details, follower lists, anything personal), then save
  the redacted copy in `public/media/analytics/`.

Only files in `public/media/` can appear on the site, and only after their entry in
`src/content/site.config.ts` is marked `approved: true` (and `redacted: true` for analytics).

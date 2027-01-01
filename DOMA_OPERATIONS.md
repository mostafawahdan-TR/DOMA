# DOMA — Operations
Last updated: 2026-12-19
- Production: GitHub Pages https://mostafawahdan-tr.github.io/DOMA/ ; Android download page /download.html
- Daily autonomous cycle: cron doma-daily-evolution ~11:14 Asia/Kuwait, first run 2026-12-20.
- Each cycle: inspect repo+production, highest-priority safe task, test, deploy, verify live byte-match, document, report one outcome.
- Rollback: git history on main; redeploy previous commit files. Never force-push.
- Monitoring: daily cycle checks live pages, engines, Supabase anon-denied, secrets scan.

2027-01-01 Live Preview marker verified; owner-device verification pending.

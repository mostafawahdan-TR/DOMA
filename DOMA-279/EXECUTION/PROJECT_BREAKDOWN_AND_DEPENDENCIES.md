# Project Breakdown and Dependency Rules

Projects are delivery units; workstreams are domains; CAP folders are atomic capability records. Do not equate these three.

Each project must list: project ID/title; objective; included CAP IDs; excluded scope; dependencies; risk; owner approvals; implementation branch; files/modules; milestones; test plan; acceptance criteria; rollback; evidence; status.

Build dependency edges only from source/code/architecture evidence. Mark unknown dependencies as UNRESOLVED rather than guessing. Prioritize critical security defects and shared foundations before dependent features. Avoid parallel changes to the same shared module unless ownership and integration are explicit.

A project can be completed while some CAPs remain partial; update each CAP independently and the project roll-up transparently.

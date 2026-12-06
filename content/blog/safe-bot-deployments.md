---

title: Shipping Discord bots without breaking the server
slug: safe-bot-deployments
description: How my bots go from pull request to production, with tests on hosted runners, immutable releases, readiness checks and careful rollback.
published: 2026-12-06
tags: [ci-cd, github-actions, docker]
projectIds: [society-bots, homelab]
type: case-study
draft: false
---

My Discord bots run on my own hardware and are used by a live community. A bad deploy is very
visible. This is the pipeline I ended up with.

## Branches with clear roles

- `feature/*` and `fix/*` branches are short-lived.
- `test` is the live candidate. Everything merged there is deployed.
- `main` marks the last known stable revision.

## Untrusted code never runs on my machine

Pull requests run static checks and the full test suite on **GitHub-hosted runners**. The
self-hosted runner on my server only picks up commits after they are merged into `test`. That
runner can reach Docker, which is effectively full control of the host, so it must only ever run
reviewed code.

## Immutable releases

Each deployment builds a release directory from the exact commit with `git archive`. Containers no
longer mount a mutable Git checkout, so "what is running" is always one commit. Configuration, data
and logs live outside the release, and the SQLite database is backed up with SQLite's own backup API
before every deploy.

## Ready means ready

Each bot prints a readiness marker only once its setup has finished and it is connected to Discord.
The deploy waits for that marker rather than for the container to start.

## Rollback on strong signals only

Rollback happens on process exit, repeated restarts, readiness timeout, critical startup failures,
or several serious runtime errors within the observation window. A single error line does not
trigger it, because flapping between versions is its own outage.

Rollback restores code, never an old database. Restoring data automatically could silently throw
away what people did since the last deploy.

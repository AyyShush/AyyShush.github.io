---

title: Prometheus or SQLite? Picking the right store for monitoring data
slug: prometheus-vs-sqlite
description: Why Observatory keeps time series in Prometheus and only application state in SQLite, and what "missing is not zero" means in practice.
published: 2026-12-06
tags: [dotnet, prometheus, architecture]
projectIds: [observatory]
type: deep-dive
draft: false
---

Observatory, my monitoring API, already had a SQLite database through EF Core when I started adding
history endpoints. Storing metric samples there was tempting: one database, easy queries, all in C#.
I didn't, and here is why.

## Two different kinds of data

**Time series** are numbers sampled every 30 seconds, forever: CPU, memory, disk, bot latency.
Prometheus is built for exactly this. It compresses samples, applies retention, evaluates alert
rules, and answers range queries efficiently.

**Application state** is the small set of things Observatory itself owns, such as the list of nodes
it knows about. That is relational data with a handful of rows, which suits SQLite.

Copying raw samples into SQLite would mean a second retention policy, a second source of truth and
a write load that grows with every new metric, all to answer questions Prometheus already answers.

## Bounded history

History endpoints accept 1 to 168 hours and ask Prometheus for about 721 evaluation points per series.
The bound keeps responses small and stops one request from asking for months of data.

## Missing is not zero

The rule I care most about:

- A non-finite reading becomes `null`, not `0`.
- When a scrape fails, usage figures for that point are suppressed rather than guessed.
- Gaps stay gaps. The API never interpolates across an outage, so a chart shows the outage instead
  of a smooth line through it.

A monitoring tool that fills gaps with plausible numbers is worse than no monitoring at all. It
tells you everything was fine at exactly the moment it wasn't.

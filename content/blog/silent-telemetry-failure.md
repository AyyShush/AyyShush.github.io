---

title: Debugging a silent telemetry failure across three bots
slug: silent-telemetry-failure
description: Every bot looked healthy, every metrics endpoint answered, and half the numbers were missing. The cause was one attribute name.
published: 2026-12-06
tags: [python, prometheus, debugging]
projectIds: [society-bots, observatory]
type: deep-dive
draft: false
---

When I wired my Discord bots into Observatory, the dashboards came up fine. Process metrics were
there, the scrape targets were green, and the bots were answering people in Discord. But the
numbers I actually cared about, AI requests and community activity, were missing from all three
bots at once.

## Healthy is not the same as working

The first clue was that nothing looked broken. Prometheus reported every target as **up**. That only
means the HTTP endpoint answered. It says nothing about whether every collector behind it started.

Three bots failing in the same way pointed at shared code rather than anything bot-specific.

## The cause

The shared telemetry class created its metrics as instance attributes. One of them was a gauge
called `start`. The same class also had a method called `start()`, which registered the optional
collectors. Assigning the gauge replaced the method on the instance. Here is a simplified illustration:

```python
class Telemetry:
    def __init__(self):
        start_http_server(PORT)                       # endpoint answers from here on
        self.start = Gauge("bot_start_time", "...")   # hides the start() method below

    def start(self):
        register_optional_collectors()

telemetry = Telemetry()
telemetry.start()  # TypeError: 'Gauge' object is not callable
```

The metrics server had already started, so the endpoint kept answering. The call that should have
registered everything else failed, and because those collectors were optional, startup carried on
without them. The result was a process that looked alive and exported only half of what it should.

## The fix

- Renamed the gauge so it can never collide with a method.
- Added a regression test that boots the telemetry class and checks the method is still callable and
  the optional collectors are registered.
- After deploying, checked the AI and community metrics through Observatory rather than trusting a
  green scrape.

## What I took from it

- **Up only means reachable.** Readiness and completeness need their own signals.
- **Non-fatal errors still need a test.** If a failure is allowed to be quiet, something else has
  to notice it.
- **Verify the outcome, not the deploy.** The fix only counted once the missing numbers came back.

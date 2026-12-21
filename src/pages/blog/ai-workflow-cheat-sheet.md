---
layout: '@/templates/BasePost.astro'
title: Ship Your AI Workflow Like a Product
description: The gap between "experimenting with AI" and "using AI" is simpler than you think. A six-step cheat sheet.
pubDate: 2026-12-08T12:00:00.000Z
skill:
  name: workflow-mvp
  when: 'I want to automate or speed up a recurring task with AI, or I am about to build tooling, integrations or agents for a workflow I have not run yet.'
  brief: 'Coach me through the six steps in order: audit the last five days, map the current process, prompt with real inputs, extract a reusable recipe, use it three times unchanged, then add automation only for limits I have actually hit. Use the two prompts from the post as written. Push back if I try to add tools or polish before three real uses, and check the four graduation criteria before calling it a workflow.'
---

**TL;DR** — Stop tinkering. Here's the whole thing in 30 minutes:

1. **Audit** your last five days for recurring tedious work (5 min)
2. **Map** how you currently do the one task you picked (5 min)
3. **Prompt** Claude or ChatGPT with real inputs, not a demo (10 min)
4. **Extract** a reusable recipe from whatever it gives you (5 min)
5. **Use it** three times before changing a single thing
6. **Earn** integrations and automation by hitting actual limits first

A boring little workflow that makes your Tuesday easier is a very good outcome.

---

Marily Nika published something this week that cuts through the noise better than most AI productivity advice I read.

The piece is called ["Stop building AI workflows. Start using them."](https://marily.substack.com/p/stop-building-ai-workflows-start) The title is the whole argument. But the cheat sheet buried in it is worth pulling out.

## The Problem Is Not the Tools

You have probably done this. You pick something to automate, discover what else the tool can do, and spend an afternoon improving a workflow you have never actually run on a real task.

She calls it perfectionism and procrastination dressed up as experimentation. I would add that it also feels productive, which is what makes it dangerous.

Her fix: treat your workflow like an MVP.

Build the simplest version that helps. Get it into use. Improve only the parts that frustrate you after using it three times.

## The Six Steps

**1. Audit your last five days (5 minutes)**

Before opening any tool, ask: what did you do more than once? What was copy-paste busywork? What did you keep postponing because it was tedious?

Pick the one thing you will need to do again in the next seven days.

**2. Write down your current process (5 minutes)**

Nothing fancy. Just the steps. This tells you exactly what you are trying to improve and stops you from building a solution to a problem you have not fully understood.

**3. Start with a conversation (10 minutes)**

No tools. No agents. No integrations. Open Claude or ChatGPT and use this prompt:

> I regularly need to [task]. My current process is [steps]. The information I typically have is [inputs]. A good output looks like [describe it]. Help me design the simplest possible repeatable workflow. Keep me involved in decisions that require judgment. Avoid unnecessary tools and automation.

Use real inputs from actual work. Skip the hypothetical demo. You want to know if this helps you, not whether it looks impressive.

**4. Extract the recipe (5 minutes)**

Once you have output you are happy with, ask it:

> Based on what we just did, create a reusable set of instructions so I can repeat this next week without explaining everything again. Identify what inputs I need to provide and what I should review before using the output.

Save it somewhere you will actually look. A project, a doc, a note on your desktop. It does not need a dashboard or a GitHub repository.

**5. Use it. Do not rebuild it.**

The next time the task comes up, run the workflow. Do not improve it first. Track: how much time did it actually save, including review time? What still required you? Did you reach for it naturally?

Use it three times before changing anything.

**6. Earn your automation**

After using it, you will know what actually hurts. If you are uploading the same documents every time, now it is worth an integration. If you are giving the same instructions, now it is worth a saved skill or project. If you are coordinating multiple steps with independent decisions, now it is worth looking at agents.

The difference: you are adding things because you hit a real limit, not because someone on LinkedIn told you that you need them.

## When It Graduates

A workflow earns that name when four things are true:

- It solves a real problem you keep running into
- It is convenient enough that you actually reach for it
- You can use it without rebuilding it each time
- The time and effort it saves justify the time you spend maintaining it

Until all four are true, you are still in the experiment.

## The Meta Point

This is the same failure mode as shipping software too late. You are optimizing before you have signal. You are building against assumptions you could just test.

The boring little workflow that makes your Tuesday easier is a better outcome than the elegant system you are still designing.

Build it. Use it. Then improve the parts that frustrate you.

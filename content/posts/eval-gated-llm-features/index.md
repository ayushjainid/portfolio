---
title: 'Gating an LLM Feature on an Eval Suite'
description: Treat evals like tests, and ship an LLM feature only when it passes
date: 2026-12-17
draft: false
slug: /pensieve/eval-gated-llm-features
tags:
  - GenAI
  - Evals
---

LLM features fail differently from normal code. A prompt tweak, a model update or a change in retrieval can quietly make answers worse without anything crashing. In [ICG](/pensieve/icg-case-study), I shipped a slide preview and an in-slide chat assistant **gated on a 47-case eval suite**.

## What "gated" means

An eval suite is a fixed set of cases: realistic inputs, each with a check for what a good answer looks like. Gating means treating it like a test suite. A change to the feature ships only if the suite passes.

## What makes a good eval set

These are general principles, not a description of ICG's exact cases:

- **Cover real usage.** Base cases on the questions and slides people actually work with.
- **Include the failure modes you care about**, like questions the data can't answer, where the right response is to say so.
- **Make checks as objective as you can.** Structured outputs help: when the model must [cite fact IDs](/pensieve/traceable-ai-summaries), you can check citations automatically.
- **Keep it small enough to run on every change.** Tens of good cases run often beat thousands run rarely.

## Retrieval needs evals too

ICG's chat assistant answers using **hybrid RAG over ~450K deck sentences**. Hybrid retrieval combines keyword search, which is good at exact terms and metric names, with semantic search, which is good at paraphrases. When answers are wrong, retrieval is often the cause, so eval cases should catch both missing and wrong context.

## The payoff

With a gate in place, you can change prompts, models and retrieval with confidence, because a regression shows up as a failing case before it reaches users.

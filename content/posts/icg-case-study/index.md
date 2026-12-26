---
title: 'Case study: ICG, a self-serve GenAI insights product'
description: How we made ad-sales insights self-serve, from 0 to 500+ users in under a year
date: 2026-12-19
draft: false
slug: /pensieve/icg-case-study
tags:
  - GenAI
  - Case study
---

ICG (Insights Collateral Generator) is a GenAI product I lead engineering on at Walmart Global Tech. It turns ad-sales data into insight decks that sales and marketing teams can generate themselves. This post covers what we built and what made it work. I've kept it to the architecture and results, not internal details.

## Results

- **0 → 500+ total users** and **2,000+ decks** in under a year
- **40,000+ hours saved**
- **8x faster** deck generation

## The problem

Ad-sales teams need insight decks backed by real data. The goal for ICG was to make those insights **self-serve** for sales and marketing teams, with numbers they can trust.

## The team

I lead a ~10-person team of engineers, PMs and Sales/Marketing stakeholders. Together we shipped 3 new report types with 40+ metrics, and I onboarded 6 backend engineers.

**Stack:** FastAPI, React, GPT-4o, PostgreSQL, BigQuery, ClickHouse, Airflow.

## An event-driven deck pipeline

I built the backend and data layer of ICG's **event-driven deck pipeline**. Each deck scans **50+ TB** of data to compute **30+ metrics**.

To make that fast, I designed a **ClickHouse data processing layer** with load balancing and a **BigQuery fallback**, which cut deck generation time **8x**.

## Making AI summaries trustworthy

An insight deck is only useful if every number in it is right. The rule in ICG is simple: **code computes the facts, and the model only cites them.** Each computed fact gets an ID, and the model must reference those IDs through a JSON schema. Every number in an AI summary can then be traced back to its source. I wrote about the pattern in [Making every number in an AI summary traceable](/pensieve/traceable-ai-summaries).

## Shipping LLM features behind evals

I designed ICG's next, **agentic** architecture and shipped its slide preview and an in-slide chat assistant, **gated on a 47-case eval suite**, with **hybrid RAG over ~450K deck sentences**. More on that in [Gating an LLM feature on an eval suite](/pensieve/eval-gated-llm-features).

## Reliability and support

- **Catching stuck decks:** with ~1,200 decks a quarter, a stuck deck needs to be noticed quickly. I built Prometheus alerting on Grafana dashboards that catches them within 5 minutes.
- **Data migration:** I migrated 140+ metrics and 6 full-funnel pipelines (search impressions, visits and gross merchandise value) to Walmart's unified customer ID.
- **Support load:** I redesigned ticket intake and triage, which cut weekly open support tickets 90% (50&nbsp;→&nbsp;5). I also pushed test coverage above 85% using an org-wide AI skill that checks coverage, security and deploy rules before each pull request.

## Adoption

Building the product was half the job. With Marketing, I built an adoption dashboard that other teams now reuse, and active users grew **5x (50&nbsp;→&nbsp;250+)**, out of 500+ users in total.

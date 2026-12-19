---
date: '2025-10-01'
title: 'Senior Software Engineer'
company: 'Walmart Global Tech'
tab: 'Walmart Senior'
location: 'USA'
range: 'Oct 2025 - Present'
url: 'https://careers.walmart.com/technology'
---

- Lead Engineer on ICG (Insights Collateral Generator): FastAPI, React, GPT-4o, PostgreSQL, BigQuery, ClickHouse, Airflow
- Scaled ICG from 0 to 500+ users and 2,000+ decks in under a year (40,000+ hrs saved) by building the backend and data layer of its event-driven deck pipeline, which scans 50+ TB to compute 30+ metrics per deck
- Leading a ~10-person team of engineers, PMs and Sales/Marketing stakeholders to make ad-sales insights self-serve, shipping 3 new report types with 40+ metrics and onboarding 6 backend engineers
- Designed ICG's agentic next architecture and shipped its slide preview and in-slide chat assistant, gated on a 47-case eval suite, with hybrid RAG over ~450K deck sentences
- Made every number in AI summaries traceable to source: code computes facts and the model cites their IDs via JSON schema
- Cut deck generation time 8x with a ClickHouse data processing layer with load balancing and BigQuery fallback
- Caught stuck decks within 5 minutes across ~1,200 decks a quarter by building Prometheus alerting on Grafana dashboards
- Migrated 140+ metrics and 6 full-funnel pipelines (Search impressions, Visits, GMV) to the unified Walmart customer ID
- Grew active users 5x (50 → 250+) with an adoption dashboard built with Marketing that other teams now reuse
- Cut weekly open support tickets 90% (50 → 5) by redesigning ticket intake and triage, and pushed coverage above 85% using /oe-scan, an org-wide AI skill that improves coverage, security and deploy gate compliance before each PR

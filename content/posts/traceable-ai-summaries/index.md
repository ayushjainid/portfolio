---
title: 'Making every number in an AI summary traceable'
description: Let code compute the facts and make the model cite them by ID
date: 2026-12-18
draft: false
slug: /pensieve/traceable-ai-summaries
tags:
  - GenAI
  - LLM
---

When an LLM writes a summary of business data, the riskiest part is the numbers. A summary can read well and still say a metric went up 12% when it went up 2%. In [ICG](/pensieve/icg-case-study), the product I lead engineering on, we made every number in an AI summary traceable to its source with one rule:

> **Code computes the facts. The model cites them.**

## How it works

1. **Compute facts in code.** Every number the summary might use is calculated deterministically from the data, never by the model.
2. **Give each fact an ID.** The facts go into the prompt as a list, each with a stable ID.
3. **Make the model cite IDs through a JSON schema.** The response has to follow a structured-output schema in which each claim references the IDs of the facts behind it.
4. **Resolve the citations.** Numbers come from the cited facts, so each one in the final summary links back to where it came from.

## An illustrative example

This is a simplified sketch of the pattern, not ICG's code:

```python
facts = [
    {
        "id": "f1",
        "metric": "impressions",
        "value": 1_204_000,
        "change_pct": 8.4,
    },
    {
        "id": "f2",
        "metric": "clicks",
        "value": 31_500,
        "change_pct": -2.1,
    },
]

summary_schema = {
    "type": "object",
    "properties": {
        "claims": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "text": {"type": "string"},
                    "fact_ids": {
                        "type": "array",
                        "items": {"type": "string"},
                    },
                },
                "required": ["text", "fact_ids"],
            },
        }
    },
    "required": ["claims"],
}
```

The model writes the sentence and says which facts it relies on. Your code checks that each cited ID exists before anything reaches a reader.

## Why it's worth doing

- **Trust:** anyone reading a deck can check where a number came from.
- **Debuggability:** a bad sentence points either at a wrong fact (a code bug) or a wrong citation (a model bug), so you know where to look.
- **Testability:** citations are structured, so they're easy to check automatically, which fits well with [gating features on evals](/pensieve/eval-gated-llm-features).

# InfraGraph AI — Wiki Schema

## Frontmatter Fields

Every page MUST begin with a YAML frontmatter block:

```yaml
---
title: Human-readable page title
type: tool | concept | constraint | use-case
category: streaming | vector-db | orchestration | observability | storage | serving | framework | infra | search
tags: [tag1, tag2, tag3]
updated: YYYY-MM-DD
---
```

## Page Templates

### Tool page
```
## Description
1–2 paragraphs of accurate technical description.

## Best For
- bullet per use case

## Tradeoffs
- ✅ strength
- ❌ weakness

## Hard Constraints
- Specific limits: e.g. "max message size 1 MB by default"

## Related
[[page-name]] — one-line reason for the link

## Evidence
- DOC:ID — excerpt or paraphrase from official docs
- RFC:ID — internal RFC citation
- LOG:ID — ingestion log entry that surfaced this fact
```

### Concept page
Same structure but replace "Best For" with "Key Properties" and "Hard Constraints" with "Common Pitfalls".

### Constraint page
Sections: Overview, Techniques, Tools That Help, Anti-Patterns, Related, Evidence.

### Use-case page
Sections: Overview, Architecture, Component Choices, Failure Modes, Related, Evidence.

## Link Syntax

Internal links use double-bracket notation: `[[page-name]]` where `page-name` is the filename without `.md`.

Cross-type links are encouraged: a tool page should link to relevant concept and constraint pages.

## Evidence Format

| Prefix | Meaning |
|--------|---------|
| `DOC:ID` | Official documentation excerpt (ID = tool-slug + sequence, e.g. DOC:KAFKA-001) |
| `RFC:ID` | Internal InfraGraph RFC (e.g. RFC:IG-042) |
| `LOG:ID` | Wiki maintenance log entry (e.g. LOG:2026-04-28-001) |

Citations appear in an **Evidence** section at the bottom of each page. Quotes should be verbatim or clearly paraphrased with attribution.

## LLM Maintenance Rules

1. **Append-only log** — every ingest or lint operation adds an entry to `log.md`. Never delete log entries.
2. **Update `updated` field** — set to the current date whenever page content changes.
3. **Verify before linking** — only create `[[links]]` to pages that exist in `index.md`.
4. **Evidence required** — every factual claim should trace to at least one DOC/RFC/LOG citation.
5. **Index sync** — after creating or renaming a page, update `index.md` immediately.
6. **No orphans** — every page must be reachable via at least one link from another page or from `index.md`.
7. **Lint on ingest** — after adding new content, run a lint pass to check: broken links, missing frontmatter, pages missing Evidence section.


Updated content for schema page

Add description

Update the schema section

updated content

Update with new schema information

update metadata

update to reflect new information

Update schema content

Update schema to reflect latest changes

update content

add 'Schema' section

update existing content with new information
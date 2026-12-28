# Portfolio Builder Studio case study

## Problem and users

Early-career engineers often have useful project evidence scattered across résumé bullets. Comparing it against every target posting takes time. Keyword counts also conflate a skill mention with work that shows how it was used.

[LinkedIn Skills Match](https://www.linkedin.com/help/linkedin/answer/a793433/skills-match-insight-on-jobs?lang=en) compares profile and job skills. [Teal Job Matcher](https://www.youtube.com/watch?v=SGdJ9V17e7A) discusses weighting requirements and matching related terms. This studio prioritizes local processing, source quotes, and an explicit review step before export.

## System design

```mermaid
flowchart LR
  R[Resume text or TXT file] --> P[Local normalizer]
  J[Job description] --> P
  P --> M[Concept aliases and clause rules]
  M --> C[Coverage score and source quotes]
  P --> D[Extractive portfolio draft]
  D --> E[Human edits and theme preview]
  E --> A[Approval]
  A --> X[Standalone HTML download]
```

| Module | Contract |
| --- | --- |
| `analyze(resume, posting, strategy)` | Returns `rows`, `detected`, and a nullable integer `score`. Each row contains a job quote, weight, and optional evidence quote, line number and level. |
| `extract(resume)` | Suggests editable name, headline, skills, and up to six verbatim project lines. |
| `exportPage(profile, theme)` | Generates a self-contained HTML document using only edited profile fields. |
| `app.mjs` | Handles browser input, error messages, state, preview, and explicit approval. |

The studio uses an in-memory profile. It needs no database, schema migrations, cloud API, or authentication. The static host serves assets. The browser runs matching and export.

## Matching and evaluation

The engine maps aliases to a bounded technical vocabulary. It recognizes preferred sections and checks résumé clauses for action verbs and common learning or negation phrases. Each skill counts once. Required terms carry weight two. Preferred terms carry weight one. A work example gets full credit. An isolated mention gets half credit.

The coverage percentage is earned points divided by available points among detected concepts. The tool abstains when it finds no supported concepts. It does not predict a hiring decision. The engine is rule-based NLP. It has no language model, vector database, telemetry, or text generation service.

| Matcher | Exact outcomes | Synthetic scenarios |
| --- | ---: | ---: |
| Exact canonical label | 12/31 | 13 |
| Alias and clause matcher | 31/31 | 13 |

Manually labeled fixtures cover RAG, API design, front-end work, data pipelines, aliases, unsupported roles, and negation. A missing term counts as an error even when expected evidence is absent. The baseline uses the same evidence and weighting rules with canonical labels only. The fixture is intentionally rich in aliases. These numbers do not represent user or production outcomes.

The matcher excludes a skill directly following “without,” including “Built services without Docker using Python.” Inspect every quote: longer negation scopes and unfamiliar phrasing remain limitations. Evaluate broader vocabulary against held-out roles before relying on it.

## Data, security and privacy

The demo uses fictional text and a hand-authored vocabulary. It calls no external service. Private input stays in memory until you clear or close the tab. The only exported fields are in the editable profile. Exports escape text, accept HTTPS project links, and omit scripts. The browser policy restricts outgoing requests.

The 2024 server is an archive. It requires MongoDB and sends résumé text to a legacy model endpoint. The old design also has unbounded disk uploads, in-memory sessions, and dependency maintenance risk. The new demo never starts that server or serves its files.

This branch removes obsolete credential files and replaces a hardcoded session secret with a required environment variable. For historical credential remediation, revoke the Google Cloud service account key, rotate any OAuth client secrets, and review provider access logs. Invalidate any legacy app sessions after changing the session secret. Historical commits remain intact. [Google Cloud key rotation guidance](https://docs.cloud.google.com/iam/docs/key-rotation).

The original README references an MIT license file. The audited default branch has no root license file. Ask the original contributors before redistributing the legacy application.

## QA and hosting

The automated checks cover evidence matching, weight calculation, abstention, extractive drafting, escaping and URL restrictions. Manual Chrome checks exercised the fictional application at desktop and 390px, theme changes, download, and re-approval after edits.

For public demonstration, deploy the four `studio/` files to a GitHub Pages project site or place them in a portfolio demo directory. Publish only static demo assets. [GitHub Pages limits and eligibility](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Limitations and roadmap

The demo accepts pasted text or TXT files. Export is HTML. It has no PDF parsing, ATS integration, account sync, or publishing automation. Résumé formats vary, so draft fields always need human review. Add richer document import and a larger held-out benchmark before relying on the score across job families.

## Changelog

- **2026 modernization preview**. Added private evidence comparison, three themes, an approval gate, HTML export and reproducible matching checks.

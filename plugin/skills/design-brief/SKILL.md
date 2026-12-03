---
name: design-brief
description: >
  Runs the briefing phase of a design project: gathers subject, audience, primary job, content,
  constraints, and taste references, then produces a confirmed design brief. This skill should be used
  when the user says "start a design project", "let's do the briefing", "fazer o briefing",
  "começar um projeto de design", "/design-brief", or when the studio skill starts the Full or
  System only lane.
metadata:
  version: "0.1.0"
---

# Design brief

A brief is the contract every later choice is checked against. A design is only as specific as its
brief: "a landing page for a SaaS" produces a template; "a landing page that gets independent
accountants in São Paulo to book a demo of a tool that reconciles bank statements" produces a design.

## 1. Infer first, ask second

Before asking anything, fill as many fields as possible from:
- the user's message and any files, links, screenshots, or repos they shared;
- what is known about the user and their projects (memory, profile, earlier conversation);
- the existing product, if there is one (current site, app, brand assets, codebase).

Mark each field as **given**, **inferred**, or **missing**.

## 2. The brief fields

| Field | What it answers |
|---|---|
| **Subject** | What the product, brand, or page is, in one concrete sentence |
| **Audience** | Who uses it, their context, expertise, device, and language |
| **Primary job** | The one thing the page must get the visitor to understand or do |
| **Format** | Marketing page, product site, shop, app screens, dashboard, admin panel, docs, portfolio… (decides the opening screen) |
| **Content inventory** | Real sections, data, copy, and assets available; what must be invented |
| **Tone** | Three adjectives the design should feel like, and one it must never feel like |
| **Motion** | Calm (default), cinematic, or immersive with WebGL; see `../studio/references/motion.md` |
| **References** | Sites, brands, objects, or places the user likes; and anti-references |
| **Brand assets** | Existing logo, colors, fonts, design system, or none |
| **Constraints** | Stack, deadline, accessibility level, languages and locale, light/dark, performance budget |
| **Success** | How the user will judge it ("looks premium", "converts", "my client approves") |

## 3. Ask only what matters

Ask the missing fields in one AskUserQuestion call (up to 4 questions). Prioritize in this order:
primary job, audience, tone/references, brand assets. Ask about motion when the user mentions animation,
3D, "premium", or "immersive"; otherwise assume calm. Offer concrete options derived from the subject,
not generic ones. For tone, give three contrasting directions as options (for example, for a craft
brewery: "industrial and loud", "botanical and calm", "retro sign-painting"), so the answer already
points toward a direction.

When the user gives a one-line request and seems to want speed, propose the inferred brief and ask a
single confirmation question instead of a questionnaire.

## 4. Gate A: confirm

Present the brief as a compact block (max ~12 lines), then confirm in one question with options:
"Approve brief", "Adjust" (free text). If every field was given or confidently inferred, state the
brief and proceed without asking; the user can still interrupt.

Unattended runs: write the most reasonable brief, mark assumptions with "(assumed)", continue.

## 5. Output

- **Artifact mode**: keep the brief in the conversation; it becomes the intro of the system README.
- **Code mode**: write `design/BRIEF.md` using `references/brief-template.md`.

Then hand off to the design-system skill for directions.

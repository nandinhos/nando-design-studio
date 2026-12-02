# Interface copy

Words in an interface exist to make it easier to understand and use. Treat them as design material,
with the same restraint as color and space.

## Before writing
Ask what the screen needs to say, to whom, at what moment. Write the shortest text that does that one
job. Each element does exactly one job.

## Voice rules
- Write from the user's side. Name things by what users understand, not how the system is built:
  "Notifications", not "Webhook settings".
- Plain and specific beats clever. Describe what something is or does instead of selling it.
- Active voice, plain verbs, sentence case.
- Actions say exactly what happens: "Save changes", "Send invoice", not "Submit", "OK".
- One name per action through the whole flow: the "Publish" button leads to a "Published" toast.
- Headings lead with the benefit; the spec goes in the body.
- No filler adjectives, no hype words (see the copy table in `anti-patterns.md`).

## States
- **Errors** say what happened and how to fix it, in the interface's voice. No apologies, no vagueness,
  no blame. "Card declined. Try another card or contact your bank." not "Oops! Something went wrong."
- **Empty states** invite the next action: what this space is for, and one button to start.
- **Loading** text only when waits exceed ~1s; say what is happening.
- **Confirmations** for destructive actions name the object and the consequence: "Delete 3 invoices?
  This can't be undone." with the button "Delete invoices".

## Inventing content
When the brief has no real content, write believable, specific content for the actual subject: real-
sounding product names, plausible prices in the right currency, local addresses formats, names that
fit the audience. Never lorem ipsum, never "Feature one / Feature two".

## Preserve user text
Any text the user supplied is used verbatim, including its punctuation and capitalization.

# Assignment 03: project submission review dashboard

An instructor saves a rubric and a submission, asks for an AI draft review, then edits and approves it.

## Run it

```bash
cd server && npm install && cp .env.example .env   # add your Gemini key
npm run seed                                       # optional: sample rubric and submission
npm run dev                                        # http://localhost:8003
cd ../client && npm install && npm run dev         # http://localhost:5175
cd ../server && npm test                           # no key needed
```

## API

| Request | Body | Success |
| --- | --- | --- |
| `POST /api/rubrics` | `{ title, assignmentInstructions, criteria: [{ name, description }] }` | 201 rubric |
| `GET /api/rubrics` | | 200 list |
| `POST /api/submissions` | `{ rubricId, projectName, summary, codeExcerpt? }` | 201 submission, `pending` |
| `GET /api/submissions` | | 200 list |
| `POST /api/submissions/:id/reviews` | | 201 review, `draft` |
| `GET /api/submissions/:id/reviews` | | 200 list, newest first |
| `PATCH /api/reviews/:id/approve` | `{ finalFeedback }` | 200 review, `approved` |

Errors: **400** invalid input, **404** missing record, **409** already approved, **502** model failure or empty answer (no review is
created), **500** database error.

## Design notes

- `draftFeedback` is never changed. The instructor's text is stored separately in `finalFeedback`.
- Approval updates the review only if it is still a draft, in one database operation, so two clicks cannot both succeed.
- Bonus: a submission can have several drafts for comparison, but a unique index allows only one approved review.
- The rubric goes in the system prompt. The submission goes in the user message as JSON, and missing code is stated as missing.

**Model and code:** Gemini only suggests text. Approval changes the official state, so only an explicit instructor action can do it.
The model has no way to approve anything, whatever a submission tells it to do.

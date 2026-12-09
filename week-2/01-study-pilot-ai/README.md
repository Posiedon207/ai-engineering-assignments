# Assignment 01: personalized AI study plan

This extends the StudyPilot starter from class. The starter's goals, manual plans, dashboard and chat come from the
[course repository](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A). The preview and confirm workflow, date rules, tests and
error handling were added for this assignment. They replace the class `POST /api/plans/generate`, which generated and saved in one step.

## Run it

```bash
cd server && npm install && cp .env.example .env   # add your Gemini key
npm run dev                                        # http://localhost:8001
cd ../client && npm install && npm run dev         # http://localhost:5173
cd ../server && npm test                           # no key needed
```

Add a goal, open **Plans**, choose it under "Generate a plan with AI", then preview, edit and save.

## API

| Request | Body | Success |
| --- | --- | --- |
| `POST /api/plans/preview` | `{ goalId }` | 200 `{ goalId, days, availableHours, goalVersion, generatedPlan, previewId }`. Saves nothing. |
| `POST /api/plans/confirm` | `{ goalId, goalVersion, generatedPlan, previewId? }` | 201 with the saved plan, `source: "ai"` |

Errors: **400** bad input, past deadline or more than 30 days; **404** unknown goal; **409** goal edited since the preview, or preview
already saved; **502** model failure or empty answer; **500** database error. The starter's goal and plan routes are unchanged.

## Design notes

- Days are counted in UTC and include both today and the deadline (`server/lib/planDays.js`).
- Hours, deadline and topics always come from MongoDB. Extra values sent by the client are ignored.
- `goalVersion` is the goal's `updatedAt`. If it differs at confirmation, the plan was based on old details.
- Bonus: `previewId` has a unique index, so a double click cannot save a plan twice.

**Model and code:** Gemini writes the plan text. JavaScript decides whether a plan is allowed, how many hours exist and whether the
preview is stale. A prompt can ask for "at most 1.5 hours a day", but the model may still get it wrong, so the student checks the
draft and nothing is saved without confirmation. The saved text may have been edited, so it is not proof of what the model wrote.

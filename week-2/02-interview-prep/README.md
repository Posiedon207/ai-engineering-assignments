# Assignment 02: interview preparation workspace

Save an interview profile, generate questions for it, and get feedback on your answers.

## Run it

```bash
cd server && npm install && cp .env.example .env   # add your Gemini key
npm run seed                                       # optional: two sample profiles
npm run dev                                        # http://localhost:8002
cd ../client && npm install && npm run dev         # http://localhost:5174
cd ../server && npm test                           # no key needed
```

## API

| Request | Body | Success |
| --- | --- | --- |
| `POST /api/profiles` | `{ role, experienceLevel, topics }` | 201 profile |
| `GET /api/profiles` | | 200 list |
| `POST /api/practice/generate` | `{ profileId, questionCount }` (1 to 10) | 201 saved practice set |
| `POST /api/practice/review` | `{ profileId, question, answer, rubric? }` | 201 saved review |
| `GET /api/profiles/:id/reviews` | | 200 list, newest first |
| `GET /api/profiles/:id/practice-sets` | | 200 list, newest first |

Errors: **400** invalid input, **404** unknown profile, **502** model failure or empty answer (nothing is saved), **500** database error.

## Design notes

- `experienceLevel` is Beginner, Intermediate or Advanced. `rubric` is `conceptual` (default) or `coding` (bonus).
- The interviewer and the evaluator have separate system prompts in `server/prompts`.
- The profile and answer are sent as JSON data, separate from the evaluator's rules. This makes "ignore the rubric" attacks
  harder but is not a guarantee.

**Model and code:** Gemini writes questions and feedback. JavaScript checks input, loads the profile and saves only successful,
non-empty results.

**Saved reviews are not chatbot memory.** Each model call is independent and receives only the profile, question and answer. Old
reviews are stored for the student to read and are never sent back to the model.

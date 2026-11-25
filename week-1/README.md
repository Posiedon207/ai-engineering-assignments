# Week 1: AI backends

```bash
npm install
cp .env.example .env   # then add your keys
npm test               # no keys needed
npm run 01             # starts one assignment: 01 to 06
npm run evidence       # sends sample requests to the real model and records them in evidence/
```

| # | Assignment | Endpoint | Uses |
| --- | --- | --- | --- |
| 01 | Customer support | `POST localhost:8101/support/reply` | Gemini SDK |
| 02 | Interview evaluator | `POST localhost:8102/interview/evaluate` | LangChain `llm.invoke()` |
| 03 | Career research | `POST localhost:8103/career/analyze` | Agent + Tavily |
| 04 | University helpdesk | `POST localhost:8104/helpdesk/chat` | Agent + 1 custom tool |
| 05 | Expense assistant | `POST localhost:8105/expenses/chat` | Agent + 5 custom tools |
| 06 | Shopping advisor | `POST localhost:8106/shopping/chat` | Agent + store tools + Tavily |

## Request bodies

```jsonc
// 01: tone is professional, friendly or apologetic
{ "customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional" }
// 02: referenceAnswer is optional (bonus)
{ "topic": "JavaScript", "difficulty": "beginner", "question": "What is a closure?", "candidateAnswer": "...", "referenceAnswer": "..." }
// 03: currentSkills may be []; weeksAvailable is optional, 1 to 26, default 4 (bonus)
{ "targetRole": "Backend Developer", "currentSkills": ["Node.js"], "experienceLevel": "Fresher", "location": "India", "weeksAvailable": 4 }
// 04, 05 and 06
{ "prompt": "Can I enter the library at 9 PM?" }
```

Success is `200 { "response": "..." }`. Errors are `{ "error": "..." }`: **400** for invalid input, before any model call,
and **502** when the model or search fails or returns nothing.

## How it is organised

Each folder has `app.js` (endpoint), `server.js` (starts it with the real model) and `app.test.js`. `shared/` holds the
model clients, the endpoint wrapper, the agent runner and the link check.

## What the model does and what JavaScript enforces

| Model | JavaScript |
| --- | --- |
| Wording and tone | Input validation and allowed tones |
| Choosing tools and their arguments | Running the tools, and checking arguments with Zod |
| Explaining results and giving advice | Totals, budget arithmetic, price, RAM and stock filters |
| Summarising search results | Removing any link that Tavily did not return |
| | Refusing a career report when no search succeeded |

- User text and search results are passed as data, apart from the instructions. This makes prompt injection harder but
  cannot rule it out, so nothing important depends on the prompt alone.
- The helpdesk prompt lists topics but not policies. Otherwise the model could answer without using the tool.
- The server logs each tool that ran as `[tool] name input -> output`. Clients never see this.
- `get_budget_status` takes an optional `proposedAmount`, so "can I spend INR 8,000 more?" is worked out in JavaScript.
- Bonus in 05: `add_expense` only prepares an expense. The reply includes a `confirmationId`, and the expense is saved when
  the user sends `{ "confirmationId": "..." }` to `POST localhost:8105/expenses/confirm`. The model cannot call that endpoint, so
  it cannot save anything by itself. Expenses are kept in memory and reset when the server restarts.
- Interview scores are AI opinions and can vary between runs.

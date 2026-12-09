# AI Engineering assignments

Week 1 and Week 2 of the [L&D AI Engineering course](https://github.com/mrinal1224/L-D-AI-Engineering-2028-A).

| Week | Assignment | Folder |
| --- | --- | --- |
| 1 | Six Express backends using Gemini, LangChain, Tavily and custom tools | [week-1](week-1/README.md) |
| 2 | 01 Personalized study plan (StudyPilot extension) | [week-2/01-study-pilot-ai](week-2/01-study-pilot-ai/README.md) |
| 2 | 02 Interview preparation workspace | [week-2/02-interview-prep](week-2/02-interview-prep/README.md) |
| 2 | 03 Project submission review dashboard | [week-2/03-project-reviewer](week-2/03-project-reviewer/README.md) |

You need Node 20.19 or newer and a [Gemini API key](https://aistudio.google.com/apikey). Week 1 assignments 03 and 06 also need a
[Tavily key](https://app.tavily.com). Week 2 needs MongoDB: run `docker compose up -d`, or use an Atlas URI.

Each project has an `.env.example`. Copy it to `.env` and fill it in. `.env` files are ignored by Git.

Every project has tests (`npm test`) that use a stand-in for the model, so they need no keys and cost nothing. The Week 2
tests run against a real temporary MongoDB, which is downloaded on the first run.

The apps have no login. Run them locally with made-up data only.

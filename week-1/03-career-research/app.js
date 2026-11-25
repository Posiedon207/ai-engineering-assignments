import { createAgent } from "langchain";
import { runAgent } from "../shared/agent.js";
import { createEndpoint, isText, UpstreamError } from "../shared/http.js";
import { removeUnretrievedLinks, retrievedUrls } from "../shared/sources.js";
import { CAREER_SYSTEM_PROMPT } from "./prompt.js";

function validate({ targetRole, currentSkills, experienceLevel, location, weeksAvailable }) {
  if (!isText(targetRole)) return "targetRole is required";
  if (!Array.isArray(currentSkills) || !currentSkills.every(isText))
    return "currentSkills must be an array of strings (it may be empty)";
  if (!isText(experienceLevel)) return "experienceLevel is required";
  if (!isText(location)) return "location is required";
  if (weeksAvailable !== undefined && !(Number.isInteger(weeksAvailable) && weeksAvailable >= 1 && weeksAvailable <= 26))
    return "weeksAvailable must be a whole number from 1 to 26";
}

export function createApp({ llm, searchTool }) {
  const agent = createAgent({ model: llm, tools: [searchTool], systemPrompt: CAREER_SYSTEM_PROMPT });

  return createEndpoint({
    path: "/career/analyze",
    validate,
    respond: async ({ targetRole, currentSkills, experienceLevel, location, weeksAvailable = 4 }) => {
      const profile = { targetRole, currentSkills, experienceLevel, location, weeksAvailable };
      const { text, toolResults } = await runAgent(agent, JSON.stringify(profile));

      // The model may skip the search or carry on after it fails. Either way there is no evidence to report.
      const urls = retrievedUrls(toolResults);
      if (!urls.length) throw new UpstreamError("Web search returned no evidence, so no market analysis was produced");
      return removeUnretrievedLinks(text, urls);
    },
  });
}

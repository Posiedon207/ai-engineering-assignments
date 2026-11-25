import { createEndpoint, isText } from "../shared/http.js";
import { SUPPORT_SYSTEM_PROMPT, TONES, buildSupportPrompt } from "./prompt.js";

function validate({ customerName, complaint, tone }) {
  if (!isText(customerName)) return "customerName is required";
  if (!isText(complaint)) return "complaint is required";
  if (!TONES.includes(tone)) return `tone must be one of: ${TONES.join(", ")}`;
}

export const createApp = ({ generateText }) =>
  createEndpoint({
    path: "/support/reply",
    validate,
    respond: (body) => generateText({ system: SUPPORT_SYSTEM_PROMPT, user: buildSupportPrompt(body) }),
  });

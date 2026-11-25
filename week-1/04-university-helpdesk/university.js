import { tool } from "@langchain/core/tools";
import { z } from "zod";

// Fictional data supplied with the assignment.
const universityInformation = [
  { topic: "attendance", information: "Students must maintain a minimum attendance of 75%." },
  { topic: "examination", information: "End-term examinations begin on December 15." },
  { topic: "fees", information: "The semester fee payment deadline is December 5." },
  { topic: "library", information: "The library is open from 8 AM to 10 PM." },
  { topic: "assignments", information: "Late submissions carry a penalty of 10% per day." },
  { topic: "scholarship", information: "Students with a CGPA above 9 are eligible to apply for a merit scholarship." },
];

export const TOPICS = universityInformation.map((entry) => entry.topic);

export function findUniversityInformation(topic) {
  const wanted = topic.trim().toLowerCase();
  const entry = universityInformation.find((item) => item.topic === wanted);
  return entry ? { found: true, ...entry } : { found: false, topic, availableTopics: TOPICS };
}

export const universityTool = tool(async ({ topic }) => JSON.stringify(findUniversityInformation(topic)), {
  name: "get_university_information",
  description:
    "Look up one official university policy or date by topic. Call it once per topic. Returns found: false when the university has no information on that topic.",
  schema: z.object({ topic: z.string().describe(`The topic to look up. Known topics: ${TOPICS.join(", ")}`) }),
});

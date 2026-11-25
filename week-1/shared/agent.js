// Runs an agent once and separates the final answer from the tool activity.
export async function runAgent(agent, userText) {
  const { messages } = await agent.invoke(
    { messages: [{ role: "user", content: userText }] },
    { recursionLimit: 25 }, // stops a model that keeps calling tools forever
  );

  const requested = new Map(messages.flatMap((m) => m.tool_calls ?? []).map((call) => [call.id, call.args]));
  const toolResults = messages
    .filter((m) => m.type === "tool")
    .map((m) => ({ name: m.name, args: requested.get(m.tool_call_id), content: m.text }));

  // Server-side evidence of which tools really ran. Never sent to the client.
  for (const { name, args, content } of toolResults)
    console.log(`[tool] ${name} ${JSON.stringify(args)} -> ${content.slice(0, 200)}`);

  return { text: messages.at(-1).text, toolResults };
}

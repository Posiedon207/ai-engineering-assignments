// URLs that Tavily actually returned during this request.
export function retrievedUrls(toolResults) {
  return toolResults
    .filter((r) => r.name === "tavily_search")
    .flatMap((r) => {
      try {
        return (JSON.parse(r.content).results ?? []).map((item) => item.url);
      } catch {
        return []; // LangChain reports a crashed tool as plain text
      }
    })
    .filter(Boolean);
}

// A prompt can only ask the model not to invent links. This enforces it.
export function removeUnretrievedLinks(text, allowed) {
  const known = new Set(allowed.map(withoutTrailingSlash));
  return text.replace(/https?:\/\/[^\s<>"'\]]+/g, (match) => {
    // Peel off punctuation that may belong to the sentence rather than the URL.
    for (let url = match; ; url = url.slice(0, -1)) {
      if (known.has(withoutTrailingSlash(url))) return match;
      if (!/[).,;:!?*_`]$/.test(url)) return "[unverified link removed]" + match.slice(url.length);
    }
  });
}

const withoutTrailingSlash = (url) => url.replace(/\/$/, "");

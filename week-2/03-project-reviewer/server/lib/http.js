// An error whose message is safe to send to the client with the given status.
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function requireId(value, name) {
  if (typeof value !== "string" || !/^[0-9a-f]{24}$/i.test(value)) throw new HttpError(400, `A valid ${name} is required`);
  return value;
}

export function requireText(value, name, maxLength) {
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, `${name} is required`);
  if (value.length > maxLength) throw new HttpError(400, `${name} cannot be longer than ${maxLength} characters`);
  return value.trim();
}

export async function findOr404(Model, id, name) {
  const found = await Model.findById(requireId(id, `${name} ID`));
  if (!found) throw new HttpError(404, `${name} not found`);
  return found;
}

export function notFound(req, res) {
  res.status(404).json({ error: "Route not found" });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err.name === "ValidationError")
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(". ") });
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: "Invalid request body" });
  console.error(err);
  res.status(500).json({ error: "Server error" });
}

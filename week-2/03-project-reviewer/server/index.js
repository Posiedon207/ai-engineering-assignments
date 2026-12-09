import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";

try {
  await connectDB();
  const port = process.env.PORT || 8003;
  createApp().listen(port, () => console.log(`API listening on http://localhost:${port}`));
} catch (error) {
  console.error("Startup failed:", error.message);
  process.exit(1);
}

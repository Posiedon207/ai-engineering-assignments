import "dotenv/config";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";

try {
  await connectDB();
  createApp().listen(process.env.PORT || 5000, () =>
    console.log("API listening on", process.env.PORT || 5000),
  );
} catch (err) {
  console.error("Database startup failed:", err.name);
  process.exit(1);
}

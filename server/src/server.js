import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

const port = Number(process.env.PORT || 5000);
if (
  !process.env.MONGO_URI ||
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32
) {
  throw new Error(
    "MONGO_URI and a JWT_SECRET of at least 32 characters are required.",
  );
}
try {
  await mongoose.connect(process.env.MONGO_URI);
  const server = app.listen(port, () =>
    console.info(`Vande API listening on ${port}`),
  );
  const shutdown = async () => {
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
} catch (error) {
  console.error("Startup failed:", error.message);
  process.exit(1);
}

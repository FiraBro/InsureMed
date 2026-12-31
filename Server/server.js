import mongoose from "mongoose";
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();

mongoose.connection.on("error", (err) => {
  console.error("❌ MongoDB connection error:", err);
});

const PORT = process.env.PORT || 3001;

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured.");
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    bufferCommands: false,
  });
  console.log("✅ MongoDB connected");

  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
}

startServer().catch((err) => {
  console.error("❌ MongoDB connection error:", err);
  process.exit(1);
});

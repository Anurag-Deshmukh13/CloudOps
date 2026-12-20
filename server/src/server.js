import dns from "node:dns";
import validateEnvironment from "./config/env.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

import "dotenv/config";
import connectDB from "./config/db.js";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    validateEnvironment();

    await connectDB();

    app.listen(PORT, () => {
      console.log(`CloudOps server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
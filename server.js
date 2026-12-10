import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import dns from "node:dns";
import { fileURLToPath } from "node:url";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

const dnsServers = process.env.DNS_SERVERS
  ?.split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers?.length) {
  dns.setServers(dnsServers);
} else if (dns.getServers().every((server) => server === "127.0.0.1" || server === "::1")) {
  dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
mongoose.set("sanitizeFilter", true);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
  res.send("Hello from the server!");
});

async function startServer() {
  const missingEnvironmentVariables = ["MONGODB_URI", "JWT_SECRET"].filter(
    (name) => !process.env[name]
  );

  if (missingEnvironmentVariables.length) {
    console.error(
      `Missing required environment variable(s): ${missingEnvironmentVariables.join(", ")}`
    );
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB Atlas Connected");

    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);

    const servers = error.reason?.servers;
    if (servers instanceof Map) {
      for (const [address, server] of servers) {
        if (server.error?.message) {
          console.error(`MongoDB connection to ${address} failed: ${server.error.message}`);
        }
      }
    }

    console.error("Check that the Atlas cluster is active, your IP is allowed, and DNS/network access is available.");
    process.exitCode = 1;
  }
}

startServer();

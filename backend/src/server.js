
import "dotenv/config";
import express from "express";
import cors from "cors";
import compression from "compression";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { connectDB } from "./config/db.js";
import { seedDatabase } from "./data/seedDatabase.js";

import songsRouter from "./routes/songs.js";
import playlistsRouter from "./routes/playlists.js";
import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import uploadRouter from "./routes/upload.js";
import aiRouter from "./routes/ai.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5000;

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const allowList = clientUrl
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);

const isDatabaseConnected = await connectDB();

if (isDatabaseConnected) {
  await seedDatabase();
}

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);

// Compression
app.use(compression());

// General API rate limiting
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false
  })
);

const isDev = process.env.NODE_ENV !== "production";

// CORS configuration
app.use(
  cors({
    origin(origin, callback) {
      // Allow requests without an origin
      if (!origin) return callback(null, true);

      // Allow localhost ports during development
      if (
        isDev &&
        (origin.startsWith("http://localhost:") ||
          origin.startsWith("http://127.0.0.1:"))
      ) {
        return callback(null, true);
      }

      // Allow configured frontend origins
      if (allowList.includes(origin)) {
        return callback(null, true);
      }

      console.warn(`[CORS] Blocked origin: ${origin}`);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
  })
);

// Request body parser
app.use(express.json({ limit: "1mb" }));

// Static music and cover files
app.use(
  "/songs",
  express.static(path.join(__dirname, "..", "public", "songs"))
);

app.use(
  "/covers",
  express.static(path.join(__dirname, "..", "public", "covers"))
);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "spotify-clone-api",
    database: isDatabaseConnected ? "mongodb" : "demo-memory",
    uptime: process.uptime()
  });
});

// API routes
app.use("/api/songs", songsRouter);
app.use("/api/playlists", playlistsRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/upload", uploadRouter);

// Gemini AI Assistant route
app.use("/api/ai", aiRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// Error handler
app.use((error, _req, res, _next) => {
  console.error(error);

  res.status(error.status || 500).json({
    message: error.message || "Internal server error"
  });
});

// Start server
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});

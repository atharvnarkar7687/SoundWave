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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 5000;
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
const allowList = clientUrl.split(",").map((item) => item.trim()).filter(Boolean);

const isDatabaseConnected = await connectDB();
if (isDatabaseConnected) {
  await seedDatabase();
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);
app.use(compression());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false
  })
);
const isDev = process.env.NODE_ENV !== "production";

app.use(
  cors({
    origin(origin, callback) {
      // Allow requests with no origin (curl, mobile apps, Postman)
      if (!origin) return callback(null, true);
      // In dev, allow any localhost/127.0.0.1 port
      if (isDev && (origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:"))) {
        return callback(null, true);
      }
      // Check explicit allow-list from env
      if (allowList.includes(origin)) return callback(null, true);
      console.warn(`[CORS] Blocked origin: ${origin}`);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));
app.use("/songs", express.static(path.join(__dirname, "..", "public", "songs")));
app.use("/covers", express.static(path.join(__dirname, "..", "public", "covers")));

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "spotify-clone-api",
    database: isDatabaseConnected ? "mongodb" : "demo-memory",
    uptime: process.uptime()
  });
});
app.use("/api/songs", songsRouter);
app.use("/api/playlists", playlistsRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/upload", uploadRouter);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({
    message: error.message || "Internal server error"
  });
});

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});

import dotenv from "dotenv";
dotenv.config()
import express from 'express';
import cookieParser from 'cookie-parser';
import cors from "cors"

import userRouter from './routers/user.router.js';
import courseRouter from "./routers/course.router.js"
import paymentRouter from "./routers/payment.router.js"
import doubtRouter from "./routers/doubt.router.js"
import reviewRouter from "./routers/review.router.js"
import commentRouter from "./routers/comment.router.js"

const app = express();

app.set("trust proxy", 1);

const staticAllowedOrigins = [
  "http://localhost:5173",
  "https://learn-all.netlify.app",
  "https://698b28061cb09d00080265e8--learn-all.netlify.app",
];

const envAllowedOrigins = String(process.env.FRONTEND_URL || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(new Set([...staticAllowedOrigins, ...envAllowedOrigins]));

app.use(
  cors({
    origin: (origin, callback) => {
      // allow server-to-server tools (Postman/curl) with no Origin
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) return callback(null, true);

      return callback(new Error(`CORS blocked: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api/v1/user', userRouter);
app.use("/api/v1/courses", courseRouter)
app.use("/api/v1/payment",paymentRouter)
app.use("/api/v1/doubt",doubtRouter)
app.use("/api/v1/review",reviewRouter)
app.use("/api/v1/comment",commentRouter)


// 404 handler (must be after routes)
// Express 5 + path-to-regexp can throw on "*" patterns, so use a bare middleware.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ----------------- GLOBAL ERROR HANDLER -----------------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || err._message || "Problem in Server"
  });
});


export default app;
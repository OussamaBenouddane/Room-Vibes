import "dotenv/config";

import express from "express";
import { createServer } from "http";
import mongoose from "mongoose";
import session from "express-session";
import MongoStore from "connect-mongo";
import cors from "cors";
import passport from "passport";

import "./deleteGuestsCron.js";
import "./passport.js";

import userRoutes from "./routes/user/userRoutes.js";
import authRoutes from "./routes/oAuth/oAuthRoute.js";
import roomRoutes from "./routes/room/roomRoutes.js";
import playlistRoutes from "./routes/playlist/playlistRoutes.js";
import { initSocket } from "./socket/index.js";

const mongoDBURL = process.env.MONGODB_URL!;
const PORT = process.env.PORT || 5000;

const app = express();
const httpServer = createServer(app);

// Render runs behind a reverse proxy
app.set("trust proxy", 1);

app.use(express.json());

const allowedOrigins = [
  "http://localhost:5173",
  process.env.FRONTEND_URL,
].filter(Boolean) as string[];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(
  session({
    secret: process.env.SECRET_KEY!,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
      mongoUrl: mongoDBURL,
      collectionName: "sessions",
    }),

    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

app.use(passport.initialize());
app.use(passport.session());

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/room", roomRoutes);
app.use("/playlist", playlistRoutes);

mongoose
  .connect(mongoDBURL)
  .then(() => {
    console.log("✅ App connected to database");

    initSocket(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ DB connection failed:", err);
    process.exit(1);
  });
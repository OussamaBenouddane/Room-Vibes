import dotenv from "dotenv";
dotenv.config();
import express from "express";
import { createServer } from "http";
import "./deleteGuestsCron.js";
import mongoose from "mongoose";
import session from "express-session";
import MongoStore from "connect-mongo";
import userRoutes from "./routes/user/userRoutes.js";
import cors from "cors";
import authRoutes from "./routes/oAuth/oAuthRoute.js";
import "./passport.js";
import passport from "passport";
import roomRoutes from "./routes/room/roomRoutes.js";
import playlistRoutes from "./routes/playlist/playlistRoutes.js";
import { initSocket } from "./socket/index.js";

const mongoDBURL = process.env.MONGODB_URL;
const PORT = process.env.PORT;
const app = express();
const httpServer = createServer(app); // wrap express in http server

app.use(express.json());

const allowedOrigins = [
  "http://localhost:5173", // Local React development
  process.env.FRONTEND_URL || "", // Production frontend
];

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
      secure: false,
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

app.use(passport.initialize());

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/room", roomRoutes);
app.use("/playlist", playlistRoutes);

mongoose
  .connect(mongoDBURL!)
  .then(() => {
    console.log("✅ App connected to database");
    initSocket(httpServer); // init socket after db connects
    httpServer.listen(PORT, () => {
      // httpServer instead of app.listen
      console.log(`🚀 Server running on ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ DB connection failed:", err);
    process.exit(1);
  });

import dotenv from "dotenv";
dotenv.config();
import express from "express";
import "./deleteGuestsCron.js";
import { mongoDBURL, PORT } from "./config.js";
import mongoose from "mongoose";
import session from "express-session";
import MongoStore from "connect-mongo";
import userRoutes from "./routes/user/userRoutes.js";
import cors from "cors";
import authRoutes from "./routes/oAuth/oAuthRoute.js";
import "./passport.js"; // just importing it runs the registration code
import passport from "passport";
import roomRoutes from "./routes/room/roomRoutes.js";
import playlistRoutes from "./routes/playlist/playlistRoutes.js";

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

const SECRET_KEY = "super-secret-key";
// Session middleware
app.use(
  session({
    secret: SECRET_KEY,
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
// Define a simple route
app.get("/", (req, res) => {
  res.send("Hello, Express!");
});

app.use("/auth", authRoutes);
app.use("/user", userRoutes);
app.use("/room", roomRoutes);
app.use("/playlist", playlistRoutes);

mongoose
  .connect(mongoDBURL)
  .then(() => {
    console.log("✅ App connected to database");
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ DB connection failed:", err);
  });

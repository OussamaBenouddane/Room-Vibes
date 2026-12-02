import express from "express";
import passport from "passport";
import { IUserDocument } from "../../models/userModel.js";

const router = express.Router();

router.get(
  "/google",
  passport.authenticate("google", { scope: ["email", "profile"] }),
);

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false, failureRedirect: "/login?error=google_failed" }),
  (req, res) => {
    req.session.userId = (req.user as IUserDocument)._id;
    res.redirect(process.env.FRONTEND_URL + "/");
  },
);

export default router;
import { User } from "../../models/userModel.js";

const checkAuthStatus = async (req: any, res: any) => {
  if (!req.session.userId) {
    return res.json({ loggedIn: false });
  }

  const user = await User.findById(req.session.userId).select("-password");
  if (!user) {
    return res.json({ loggedIn: false });
  }

  res.json({ loggedIn: true, user });
};

function isLoggedIn(req: any, res: any, next: any) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: "Unauthorized" });
  } 
  next();
}

export { checkAuthStatus, isLoggedIn };
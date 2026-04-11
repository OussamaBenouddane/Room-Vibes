function checkAuthStatus(req: any, res: any) {
  console.log(req.session);
  if (!req.session || !req.session.userId) {
    return res.status(200).json({ loggedIn: false });
  }
  return res.status(200).json({
    loggedIn: true,
    userId: req.session.userId,
  });
}

function isLoggedIn(req: any, res: any, next: any) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ error: "Unauthorized" });
  } 
  next();
}

export { checkAuthStatus, isLoggedIn };
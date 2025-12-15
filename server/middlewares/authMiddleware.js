import UserModel from "../models/UserModel.js";

export default async function checkAuth(req, res, next) {
  const { uid } = req.signedCookies;
  // const db = req.db;
  if (!uid) {
    return res.status(401).json({ error: "Not logged!" });
  }

  const { id, expiry: expiryInSeconds } = JSON.parse(Buffer.from(uid, "base64Url").toString());

  const currentTimeInSeconds = Math.floor(Date.now() / 1000);

  if(expiryInSeconds <= currentTimeInSeconds){
    res.clearCookie("uid");
    return res.status(401).json({ error: "Session expired!" });
  }

  const user = await UserModel.findOne({ _id: id }).lean();
  if (!user) {
    return res.status(401).json({ error: "Not logged!" });
  }
  req.user = user;
  next();
}

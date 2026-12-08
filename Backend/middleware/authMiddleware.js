const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const Protect = async (req, res, next) => {
  let authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  let token = authHeader.split(" ")[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }

  if (!decoded?.id || !mongoose.Types.ObjectId.isValid(decoded.id)) {
    return res.status(401).json({ message: "Invalid token" });
  }

  try {
    const userExists = await User.exists({ _id: decoded.id });
    if (!userExists) {
      return res.status(401).json({ message: "Session expired. Please sign in again." });
    }

    req.user = { id: decoded.id };
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { Protect };

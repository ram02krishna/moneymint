// validate inputs to prevent hacks
const mongoose = require("mongoose");
const AppError = require("./AppError");

// check if id is valid mongo id
let validateObjectId = (id, paramName = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${paramName} format`, 400);
  }
  return new mongoose.Types.ObjectId(id);
};

// check if email is good
let validateEmail = (email) => {
  let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new AppError("Invalid email format", 400);
  }
  return email.trim().toLowerCase();
};

module.exports = {
  validateObjectId,
  validateEmail,
};

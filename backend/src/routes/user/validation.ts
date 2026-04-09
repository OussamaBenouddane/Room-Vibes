import { User } from "../../models/userModel.js";

type Info = {
  userName: string;
  email?: string | undefined;
  password: string;
}

export default async function validateUserInfo({ userName, email, password }: Info) {
  const errors = [];

  if (!userName) {
    errors.push("Username is required");
  }

  if (email === "") {
    errors.push("Email is required");
  }

  if (!password) {
    errors.push("Password is required");
  }

  if (errors.length > 0) {
    return errors;
  }

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }
  if (password.length > 30) {
    errors.push("Password must be at most 30 characters long");
  }

  if(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push("Invalid email format");
    }
  }

  if (errors.length > 0) {
    return errors;
  }

  return errors;
}

export async function validateNewUser({ userName, email, password }: Info) {
  const errors = [...await validateUserInfo({ userName, email, password })];
  const existingUser = await User.findOne({
    $or: [{ userName }, { email }],
  });

  if (existingUser) {
    if (existingUser.userName === userName) {
      errors.push("Username is already taken");
    }
    if (existingUser.email === email) {
      errors.push("Email is already registered");
    }
  }

  return errors;
}

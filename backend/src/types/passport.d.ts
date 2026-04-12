import { IUserDocument } from "../models/userModel.js"; // your actual user interface

declare global {
  namespace Express {
    interface User extends IUserDocument {}
  }
}
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
     username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
    //   unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    // Only the 2 main admins (Hiren Patel & Apoorva Patel) can manage this app
    role: { type: String, enum: ["main"], default: "main", required: true },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
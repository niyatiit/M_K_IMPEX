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
    // main = Hiren/Apurv (direct dashboard), sub = Office (approval jaruri)
    role: { type: String, enum: ["main", "sub"], required: true  },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
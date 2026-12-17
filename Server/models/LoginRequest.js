import mongoose from "mongoose";

const loginRequestSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "expired"],
      default: "pending",
    },
    actionKey: { type: String, required: true }, // Hiren/Apurv na email link mate
    pollKey: { type: String, required: true }, // khali office ni screen status check kare
    consumed: { type: Boolean, default: false }, // token ek j var male
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// request expire thaya pachi 1 kalak ma database ma thi automatic delete
loginRequestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 3600 });

export default mongoose.model("LoginRequest", loginRequestSchema);
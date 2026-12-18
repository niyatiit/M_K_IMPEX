import mongoose from "mongoose";

const buyerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    gstin: { type: String, trim: true, uppercase: true, default: "" },
    state: { type: String, trim: true, default: "GUJARAT" },
    mobile: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

buyerSchema.index({ name: 1 });

export default mongoose.model("Buyer", buyerSchema);
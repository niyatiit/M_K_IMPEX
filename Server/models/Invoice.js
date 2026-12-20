import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true }, // cable tie size
    note: { type: String, default: "", trim: true }, // admin no blank input box
    hsn: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    rate: { type: Number, required: true, min: 0 },
    per: { type: String, enum: ["PKT", "KG"], required: true },
    amount: { type: Number, required: true },
  },
  { _id: false },
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNo: { type: Number, required: true, unique: true }, // andar j, PDF ma nai
    date: { type: Date, required: true },
    paymentTerms: { type: String, default: "", trim: true },
    deliveryTerms: { type: String, default: "", trim: true },
    destination: { type: String, default: "", trim: true },

    buyerRef: { type: mongoose.Schema.Types.ObjectId, ref: "Buyer" },
    // Buyer nu snapshot: pachi buyer badlay to juni invoice na badlay
    buyer: {
      name: { type: String, required: true },
      address: { type: String, required: true },
      gstin: { type: String, default: "" },
      state: { type: String, default: "" },
      mobile: { type: String, default: "" },
    },

    poNo: { type: String, required: true },
    poDate: { type: Date },

    items: { type: [itemSchema], validate: (v) => v.length > 0 },
    totalQuantity: { type: Number, required: true },
    subTotal: { type: Number, required: true },
    gstRate: { type: Number, required: true },
    gstAmount: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "paid"],
      default: "unpaid",
    },
    paidAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

export default mongoose.model("Invoice", invoiceSchema);

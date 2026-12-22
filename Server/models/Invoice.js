import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true }, // cable tie size
    note: { type: String, default: "", trim: true }, // admin no blank input box
    hsn: { type: String, required: true },
    bagCtn: { type: Number, default: 0, min: 0 },
    bagCtnLabel: { type: String, default: "", trim: true },
    quantity: { type: Number, required: true, min: 0 },
    rate: { type: Number, required: true, min: 0 },
    per: { type: String, enum: ["PKT", "KG"], required: true },
    amount: { type: Number, required: true },
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNo: { type: Number, required: true, unique: true }, // andar j, PDF ma nai
    piNo: { type: String, default: "", trim: true }, // optional P I NO (up to 15 alphanumeric)
    date: { type: Date, required: true }, // P.I Date
    dispatchDate: { type: Date }, // Dispatch Date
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

    poNo: { type: String, default: "", trim: true },
    poDate: { type: Date },

    items: { type: [itemSchema], validate: (v) => v.length > 0 },
    totalQuantity: { type: Number, required: true },
    totalBagCtn: { type: Number, default: 0 },
    subTotal: { type: Number, required: true },
    gstRate: { type: Number, required: true },
    gstAmount: { type: Number, required: true },
    roundOff: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true }, // round off pachi ni final amount

    paymentStatus: { type: String, enum: ["unpaid", "paid"], default: "unpaid" },
    paidAt: { type: Date },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("Invoice", invoiceSchema);
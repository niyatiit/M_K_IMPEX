import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import buyerRoutes from "./routes/buyerRoutes.js";
import invoiceRoutes from "./routes/invoiceRoutes.js";
import metaRoutes from "./routes/metaRoutes.js";
import summaryRoutes from "./routes/summaryRoutes.js";

const app = express();

// Auth uses JWT Bearer headers (no cookies), so allow cross-origin API requests
// from any deployed frontend URL / mobile browser and expose Content-Disposition for PDF downloads.
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Content-Disposition"],
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MK Invoice API running" });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/buyers", buyerRoutes);
app.use("/api/summary", summaryRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/meta", metaRoutes);

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});

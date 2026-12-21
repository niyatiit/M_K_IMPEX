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

// app.use(cors({ origin: process.env.CLIENT_URL }));

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
    exposedHeaders: ["Content-Disposition"],
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MK Invoice API running" });
});

//Routes
app.use("/api/auth", authRoutes);
app.use("/api/buyers", buyerRoutes);
app.use("/api/summary", summaryRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/meta", metaRoutes);
app.use(cors({ origin: process.env.CLIENT_URL, exposedHeaders: ["Content-Disposition"] }));


const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
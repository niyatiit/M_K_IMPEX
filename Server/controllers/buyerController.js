import Buyer from "../models/Buyer.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/buyers/search?q=sf
export const searchBuyers = async (req, res) => {
  const q = (req.query.q || "").trim();
  if (q.length < 1) return res.json({ buyers: [] });

  const rx = new RegExp(escapeRegex(q), "i");
  const buyers = await Buyer.find({ $or: [{ name: rx }, { address: rx } ,  { gstin: rx }] })
    .sort({ name: 1 })
    .limit(8);

  res.json({ buyers });
};
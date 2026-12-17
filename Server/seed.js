import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";

const admins = [
  {
    name: "Hiren Patel",
    email: "hirenpatel2828@gmail.com",
    role: "main",
    password: process.env.HIREN_PASSWORD,
  },
  {
    name: "Apurv Patel",
    email: "apurvpatel2828@gmail.com",
    role: "main",
    password: process.env.APURV_PASSWORD,
  },
  {
    name: "Office",
    email: "mkimpex2828@gmail.com",
    role: "sub",
    password: process.env.OFFICE_PASSWORD,
  },
];

const seed = async () => {
  await connectDB();

  for (const admin of admins) {
    if (!admin.password) {
      console.error(`Password missing in .env for ${admin.name}`);
      process.exit(1);
    }
    const hashed = await bcrypt.hash(admin.password, 10);
    await User.findOneAndUpdate(
      { email: admin.email },
      { name: admin.name, email: admin.email, role: admin.role, password: hashed },
      { upsert: true, returnDocument: "after" }
    );
    console.log(`Saved: ${admin.name} (${admin.role})`);
  }

  await mongoose.connection.close();
  console.log("Seeding done");
};

seed();
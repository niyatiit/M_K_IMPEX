import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";

const admins = [
  {
    name: "Hiren Patel",
    username: "hiren",
    email: "mkimpex2324@gmail.com",
    role: "main",
    password: process.env.HIREN_PASSWORD,
  },
  {
    name: "Apoorva Patel",
    username: "apoorva",
    email: "mkimpex2324@gmail.com",
    role: "main",
    password: process.env.APOORVA_PASSWORD,
  },
  {
    name: "Office",
    username: "office",
    email: "mkimpex2828@gmail.com",
    role: "sub",
    password: process.env.OFFICE_PASSWORD,
  },
];

const seed = async () => {
  await connectDB();

  // await User.deleteMany({});
  // await User.syncIndexes();

  for (const admin of admins) {
    if (!admin.password) {
      console.error(`Password missing in .env for ${admin.name}`);
      process.exit(1);
    }
    const hashed = await bcrypt.hash(admin.password, 10);
    await User.findOneAndUpdate(
      { username: admin.username },
      {
        name: admin.name,
        username : admin.username,
        email: admin.email,
        role: admin.role,
        password: hashed,
      },
      { upsert: true, returnDocument: "after" },
    );
    console.log(`Saved: ${admin.name} (${admin.role})`);
  }

  await mongoose.connection.close();
  console.log("Seeding done");
};

seed();




// live metting :- transletion hindi to english.
// crtificate 
// optout bharvu padse :- offer later 
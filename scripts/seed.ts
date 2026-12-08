import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "../src/lib/mongodb";
import Product from "../src/models/Product";
import User from "../src/models/User";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function seed() {
  loadEnvLocal();
  await connectToDatabase();

  const dataPath = path.resolve(process.cwd(), "data", "product.json");
  const raw = fs.readFileSync(dataPath, "utf-8");
  const products = JSON.parse(raw) as Array<{
    name: string;
    slug: string;
    description: string;
    price: number;
    stock: number;
    category: string;
    subCategory: string;
    brand: string;
    images: string[];
    variants: string[];
    isFeatured: boolean;
    isActive: boolean;
  }>;

  for (const item of products) {
    await Product.findOneAndUpdate(
      { slug: item.slug },
      {
        $set: {
          ...item,
          category: item.category.toLowerCase(),
          subCategory: item.subCategory.toLowerCase(),
        },
      },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${products.length} products.`);

  const adminEmail = "admin@shopkart.com";
  const adminPasswordHash = await bcrypt.hash("Admin@123", 10);
  await User.findOneAndUpdate(
    { email: adminEmail },
    {
      $setOnInsert: {
        name: "ShopKart Admin",
        email: adminEmail,
        password: adminPasswordHash,
        role: "ADMIN",
      },
    },
    { upsert: true }
  );

  const userEmail = "user@shopkart.com";
  const userPasswordHash = await bcrypt.hash("User@123", 10);
  await User.findOneAndUpdate(
    { email: userEmail },
    {
      $setOnInsert: {
        name: "Demo Customer",
        email: userEmail,
        password: userPasswordHash,
        role: "USER",
      },
    },
    { upsert: true }
  );

  console.log("Seeded test accounts: admin@shopkart.com / Admin@123 and user@shopkart.com / User@123");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

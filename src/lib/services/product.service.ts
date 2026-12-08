import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import Order from "@/models/Order";
import { slugify } from "@/lib/validations/product";
import type { ProductDTO } from "@/types";

export function serializeProduct(doc: unknown): ProductDTO {
  const p = doc as Record<string, unknown>;
  return {
    _id: String(p._id),
    name: String(p.name),
    slug: String(p.slug),
    description: String(p.description),
    price: Number(p.price),
    stock: Number(p.stock),
    category: String(p.category),
    subCategory: String(p.subCategory),
    brand: String(p.brand),
    images: Array.isArray(p.images) ? p.images.map(String) : [],
    variants: Array.isArray(p.variants) && p.variants.length > 0 ? p.variants.map(String) : ["Standard"],
    rating: Number(p.rating ?? 0),
    numReviews: Number(p.numReviews ?? 0),
    isFeatured: Boolean(p.isFeatured),
    isActive: Boolean(p.isActive ?? true),
    createdAt: p.createdAt ? new Date(p.createdAt as string).toISOString() : undefined,
  };
}

export interface ProductQueryOptions {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
  featuredOnly?: boolean;
}

export async function listProducts(options: ProductQueryOptions = {}) {
  await connectToDatabase();

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(options.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (!options.includeInactive) {
    filter.isActive = true;
  }
  if (options.featuredOnly) {
    filter.isFeatured = true;
  }
  if (options.category) {
    filter.category = options.category.trim().toLowerCase();
  }
  if (options.subCategory) {
    filter.subCategory = options.subCategory.trim().toLowerCase();
  }
  if (options.brand) {
    filter.brand = new RegExp(`^${escapeRegex(options.brand.trim())}$`, "i");
  }
  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) {
      priceFilter.$gte = options.minPrice;
    }
    if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice)) {
      priceFilter.$lte = options.maxPrice;
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }
  if (options.search && options.search.trim()) {
    const rx = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [
      { name: rx },
      { description: rx },
      { brand: rx },
      { category: rx },
      { subCategory: rx },
    ];
  }

  let sortSpec: Record<string, 1 | -1> = { createdAt: -1 };
  switch (options.sort) {
    case "price_asc":
      sortSpec = { price: 1, _id: 1 };
      break;
    case "price_desc":
      sortSpec = { price: -1, _id: -1 };
      break;
    case "rating":
      sortSpec = { rating: -1, numReviews: -1 };
      break;
    case "newest":
    default:
      sortSpec = { createdAt: -1, _id: -1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortSpec).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d)),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductById(idOrSlug: string, includeInactive = false): Promise<ProductDTO | null> {
  await connectToDatabase();
  const baseFilter = includeInactive ? {} : { isActive: true };
  let doc = null;

  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    doc = await Product.findOne({ _id: idOrSlug, ...baseFilter }).lean();
  }
  if (!doc) {
    doc = await Product.findOne({ slug: idOrSlug.toLowerCase(), ...baseFilter }).lean();
  }
  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(product: ProductDTO, limit = 4): Promise<ProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d));
}

export async function getFilterMetadata() {
  await connectToDatabase();
  const [categoryAgg, brands] = await Promise.all([
    Product.aggregate<{ _id: { category: string; subCategory: string }; count: number }>([
      { $match: { isActive: true } },
      { $group: { _id: { category: "$category", subCategory: "$subCategory" }, count: { $sum: 1 } } },
      { $sort: { "_id.category": 1, "_id.subCategory": 1 } },
    ]),
    Product.distinct("brand", { isActive: true }),
  ]);

  const categoriesMap = new Map<string, { category: string; count: number; subCategories: { name: string; count: number }[] }>();
  for (const row of categoryAgg) {
    const cat = row._id.category;
    const sub = row._id.subCategory;
    if (!categoriesMap.has(cat)) {
      categoriesMap.set(cat, { category: cat, count: 0, subCategories: [] });
    }
    const entry = categoriesMap.get(cat)!;
    entry.count += row.count;
    entry.subCategories.push({ name: sub, count: row.count });
  }

  return {
    categories: Array.from(categoriesMap.values()),
    brands: (brands as string[]).sort((a, b) => a.localeCompare(b)),
  };
}

export interface ProductWritePayload {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants?: string[];
  isFeatured?: boolean;
  isActive?: boolean;
}

export async function createProduct(payload: ProductWritePayload): Promise<ProductDTO> {
  await connectToDatabase();
  const baseSlug = slugify(payload.name) || "product";
  const existing = await Product.exists({ slug: baseSlug });
  const slug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

  const doc = await Product.create({
    ...payload,
    slug,
    category: payload.category.toLowerCase(),
    subCategory: payload.subCategory.toLowerCase(),
    variants: payload.variants && payload.variants.length > 0 ? payload.variants : ["Standard"],
  });

  return serializeProduct(doc.toObject());
}

export async function updateProduct(id: string, payload: Partial<ProductWritePayload>): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const updateFields: Record<string, unknown> = { ...payload };
  if (payload.category) updateFields.category = payload.category.toLowerCase();
  if (payload.subCategory) updateFields.subCategory = payload.subCategory.toLowerCase();
  if (payload.variants && payload.variants.length === 0) updateFields.variants = ["Standard"];

  const doc = await Product.findByIdAndUpdate(id, { $set: updateFields }, { new: true, runValidators: true }).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function deleteProduct(id: string): Promise<{ found: boolean; softDeleted: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(id)) return { found: false, softDeleted: false };
  await connectToDatabase();

  const existing = await Product.findById(id);
  if (!existing) return { found: false, softDeleted: false };

  const hasOrders = await Order.exists({ "items.product": existing._id });
  if (hasOrders) {
    existing.isActive = false;
    await existing.save();
    return { found: true, softDeleted: true };
  }

  await Product.deleteOne({ _id: existing._id });
  return { found: true, softDeleted: false };
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

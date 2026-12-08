import Link from "next/link";

export default function Footer() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "ShopKart";
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <h2 className="text-xl font-bold text-white">{storeName}</h2>
            <p className="mt-2 text-sm text-slate-400">
              Curated electronics, fashion, and home essentials with reliable Cash on Delivery and easy 7-day returns.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">
              Storefront
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white">Home</Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-white">All Products</Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-white">Categories</Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white">Cart</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white">
              Help & Policies
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-white">About Us</Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">Contact Us</Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white">Terms & Conditions</Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white">Track Orders</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {storeName}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

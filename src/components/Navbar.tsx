import NavbarClient from "@/components/NavbarClient";

export default function Navbar() {
  const storeName = process.env.NEXT_PUBLIC_STORE_NAME || "ShopKart";
  return <NavbarClient storeName={storeName} />;
}

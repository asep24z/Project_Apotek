"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/types";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import Swal from "sweetalert2";

interface ProductCardProps {
  product: Product;
  onAddToCartSuccess?: (message: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCartSuccess,
}) => {
  const addItem = useCartStore((state) => state.addItem);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const [adding, setAdding] = useState(false);

  // Format IDR helper
  const formatRupiah = (amount: number) => {
    return `Rp ${amount.toLocaleString("id-ID")}`;
  };

  // Calculate discount percentage
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            105
        )
      : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // prevent navigation when clicking button inside the card Link
    
    if (!isLoggedIn) {
      Swal.fire({
        title: "Belum Masuk Akun",
        text: "Silakan masuk (login) terlebih dahulu untuk mulai berbelanja di Apotek Kurnia.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Masuk Sekarang",
        cancelButtonText: "Batal",
        confirmButtonColor: "#E91E63",
        cancelButtonColor: "#6B7280",
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = "/login";
        }
      });
      return;
    }

    setAdding(true);
    addItem(product, 1);
    
    if (onAddToCartSuccess) {
      onAddToCartSuccess(`"${product.name}" berhasil masuk keranjang belanja! 🛒`);
    }

    setTimeout(() => setAdding(false), 300);
  };

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group block bg-white border border-slate-100 rounded-3xl p-4 shadow-sm hover:shadow-lg hover:border-pink-100 transition-all duration-300 relative flex flex-col justify-between h-full"
    >
      {/* Product Image and Badges */}
      <div>
        <div className="bg-slate-50 border border-slate-100 rounded-2xl h-40 flex items-center justify-center text-6xl mb-4 relative overflow-hidden group-hover:scale-[0.98] transition-transform">
          <span className="filter drop-shadow-md select-none">{product.imageUrl}</span>

          {/* Top Left Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
            {product.requiresPrescription && (
              <span className="font-extrabold text-[8px] tracking-wider uppercase px-2 py-0.5 rounded bg-red-600 text-white border border-red-500 shadow-sm">
                Butuh Resep
              </span>
            )}
            
            {discountPercent && (
              <span className="font-extrabold text-[8px] tracking-wider uppercase px-2 py-0.5 rounded bg-[#E91E63] text-white shadow-sm">
                Hemat {discountPercent}%
              </span>
            )}
          </div>

          {/* Top Right Sale Badges */}
          {product.badge && !product.requiresPrescription && !discountPercent && (
            <span className="absolute top-3 right-3 font-extrabold text-[8px] tracking-wider uppercase px-2 py-0.5 rounded bg-amber-500 text-white shadow-sm">
              {product.badge}
            </span>
          )}

          {/* Quick Delivery Badges */}
          {product.deliveryOptions?.includes("24 Menit") && (
            <span className="absolute bottom-2.5 right-2.5 bg-pink-50 text-pink-700 font-extrabold text-[8px] px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm border border-pink-100">
              ⚡ 24 Menit
            </span>
          )}
        </div>

        {/* Brand */}
        <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
          {product.brand}
        </span>
        
        {/* Name */}
        <h3 className="font-bold text-slate-800 text-sm mt-0.5 line-clamp-2 leading-snug group-hover:text-[#E91E63] transition-colors min-h-[2.5rem]">
          {product.name}
        </h3>
      </div>

      {/* Pricing and Action Button */}
      <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="font-extrabold text-sm text-slate-900">
            {formatRupiah(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-[10px] text-slate-400 line-through font-bold">
              {formatRupiah(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={adding}
          className={`bg-[#E91E63] hover:bg-[#C2185B] text-white rounded-xl p-2.5 flex items-center justify-center transition-all shadow-sm ${
            adding ? "scale-90 bg-pink-750" : "hover:scale-105 active:scale-95"
          }`}
          title="Tambah ke Keranjang"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="2.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
        </button>
      </div>
    </Link>
  );
};
export default ProductCard;

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Product } from "@/types";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import Swal from "sweetalert2";
import { Zap, Plus, Loader2 } from "lucide-react";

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
            100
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
        confirmButtonColor: "#2A8F85",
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
      onAddToCartSuccess(`"${product.name}" berhasil masuk keranjang belanja!`);
    }

    setTimeout(() => setAdding(false), 350);
  };

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group block bg-white border border-slate-150 rounded-3xl p-4 shadow-sm hover:shadow-xl hover:border-primary-mid/50 transition-all duration-300 hover:-translate-y-1 relative flex flex-col justify-between h-full"
    >
      {/* Product Image and Badges */}
      <div>
        <div className="bg-slate-50 border border-slate-100 rounded-2xl h-44 mb-4 relative overflow-hidden group-hover:scale-[0.98] transition-transform duration-300 flex items-center justify-center">
          {product.imageUrl && (product.imageUrl.startsWith("http") || product.imageUrl.startsWith("/")) ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <img
              src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&auto=format&fit=crop&q=80"
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          )}

          {/* Top Left Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
            {product.requiresPrescription && (
              <span className="font-extrabold text-[8px] tracking-wider uppercase px-2 py-0.5 rounded bg-red-600 text-white border border-red-500 shadow-sm">
                Butuh Resep
              </span>
            )}
            
            {discountPercent && (
              <span className="font-extrabold text-[8px] tracking-wider uppercase px-2 py-0.5 rounded bg-primary text-white shadow-sm">
                Hemat {discountPercent}%
              </span>
            )}
          </div>

          {/* Top Right Sale Badges */}
          {product.badge && !product.requiresPrescription && !discountPercent && (
            <span className="absolute top-3 right-3 font-extrabold text-[8px] tracking-wider uppercase px-2 py-0.5 rounded bg-accent-dark text-slate-900 shadow-sm">
              {product.badge}
            </span>
          )}

          {/* Quick Delivery Badges */}
          {product.deliveryOptions?.includes("24 Menit") && (
            <span className="absolute bottom-2.5 right-2.5 bg-primary-light/60 text-primary-dark font-extrabold text-[9px] px-2 py-0.5 rounded-md flex items-center gap-1 shadow-sm border border-primary-mid/40 backdrop-blur-xs">
              <Zap className="w-2.5 h-2.5 fill-primary text-primary" />
              <span>24 Menit</span>
            </span>
          )}
        </div>

        {/* Brand */}
        <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
          {product.brand}
        </span>
        
        {/* Name */}
        <h3 className="font-bold text-slate-800 text-sm mt-0.5 line-clamp-2 leading-snug group-hover:text-primary transition-colors min-h-[2.5rem]">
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
          className={`bg-primary hover:bg-primary-dark text-white rounded-xl p-2.5 flex items-center justify-center transition-all shadow-sm ${
            adding ? "scale-90 bg-primary-dark" : "hover:scale-105 active:scale-95"
          }`}
          title="Tambah ke Keranjang"
        >
          {adding ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4 stroke-[2.5]" />
          )}
        </button>
      </div>
    </Link>
  );
};
export default ProductCard;

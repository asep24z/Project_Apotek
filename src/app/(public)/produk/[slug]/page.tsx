"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PRODUCTS } from "@/lib/constants";
import { ProductCard } from "@/components/features/ProductCard";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { Product } from "@/types";
import Swal from "sweetalert2";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function ProductDetailPage({ params }: PageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);

  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Find current product
  const product = PRODUCTS.find((p) => p.slug === slug);

  // Handle case where product is not found
  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <span className="text-6xl">⚠️</span>
        <h2 className="text-2xl font-black text-slate-900 mt-4">Obat Tidak Ditemukan</h2>
        <p className="text-slate-500 text-xs font-semibold mt-1">
          Maaf, obat yang Anda cari tidak tersedia di sistem kami atau telah dihapus.
        </p>
        <button
          onClick={() => router.push("/produk")}
          className="mt-6 bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow"
        >
          Kembali ke Katalog
        </button>
      </div>
    );
  }

  // Get related products (same category, excluding current product, max 3)
  const relatedProducts = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 3);

  const formatRupiah = (amount: number) => {
    return `Rp ${amount.toLocaleString("id-ID")}`;
  };

  const incrementQty = () => {
    if (quantity < product.stock) setQuantity(quantity + 1);
  };

  const decrementQty = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const triggerToast = (msg: string) => {
    Swal.fire({
      toast: true,
      position: "bottom-end",
      icon: "success",
      title: msg,
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
    });
  };

  const handleAddToCart = () => {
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
    addItem(product, quantity);
    triggerToast(`${quantity} barang "${product.name}" berhasil masuk keranjang! 🛒`);
    setTimeout(() => {
      setAdding(false);
    }, 300);
  };

  // WhatsApp confirmation dialog using SweetAlert2
  const handlePharmacistConsult = (e: React.MouseEvent) => {
    e.preventDefault();
    Swal.fire({
      title: "Hubungi Apoteker?",
      text: "Anda akan diarahkan ke WhatsApp untuk melakukan tebus resep obat dan berkonsultasi mengenai dosis obat secara resmi dengan apoteker Apotek Kurnia.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya, Hubungi",
      cancelButtonText: "Batal",
      confirmButtonColor: "#E91E63",
      cancelButtonColor: "#6B7280",
    }).then((result) => {
      if (result.isConfirmed) {
        window.open(
          `https://wa.me/6282115686365?text=Halo%20Apotek%20Kurnia,%20saya%20ingin%20bertanya%20tentang%20resep%20obat%20untuk%20${encodeURIComponent(product.name)}`,
          "_blank"
        );
      }
    });
  };

  // Discount percentage helper
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  return (
    <div className="bg-[#fcfcfa] text-slate-800 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mb-6 select-none">
          <Link href="/" className="hover:underline">Beranda</Link>
          <span>/</span>
          <Link href="/produk" className="hover:underline">Produk</Link>
          <span>/</span>
          <span className="text-slate-650 truncate max-w-[200px]">{product.name}</span>
        </div>

        {/* Product Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm mb-12">
          {/* Left: Product Image */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="bg-slate-50 border border-slate-100 rounded-2xl w-full aspect-square flex items-center justify-center text-[150px] relative shadow-inner overflow-hidden">
              <span className="filter drop-shadow-md select-none">{product.imageUrl}</span>
              
              {product.requiresPrescription && (
                <span className="absolute top-4 left-4 font-bold text-[10px] tracking-wider uppercase px-3 py-1 rounded-full shadow bg-red-600 text-white border border-red-500">
                  Butuh Resep
                </span>
              )}
            </div>
          </div>

          {/* Right: Product Info */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex flex-wrap gap-2 items-center mb-2">
                <span className="text-[11px] font-black text-[#E91E63] bg-pink-50 border border-pink-100 px-3 py-1 rounded-full uppercase tracking-wider">
                  {product.brand}
                </span>
                <span className="text-[11px] font-bold text-slate-450 bg-slate-100 px-3 py-1 rounded-full capitalize">
                  {product.category.replace("-", " ")}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug tracking-tight mb-3">
                {product.name}
              </h1>

              {/* Price Row */}
              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-2xl font-black text-slate-900">
                  {formatRupiah(product.price)}
                </span>
                {product.originalPrice && (
                  <>
                    <span className="text-sm text-slate-400 line-through font-bold">
                      {formatRupiah(product.originalPrice)}
                    </span>
                    <span className="bg-pink-50 text-[#E91E63] text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm">
                      Hemat {discountPercent}%
                    </span>
                  </>
                )}
              </div>

              <div className="h-px bg-slate-100 my-4"></div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider">Deskripsi Produk</h3>
                <p className="text-slate-600 text-xs font-semibold leading-relaxed">
                  {product.description}
                </p>
              </div>
            </div>

            {/* Shopping Box */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-4 shadow-inner">
              <div className="flex flex-wrap justify-between items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Stok Tersedia: <b className="text-slate-700">{product.stock} barang</b></span>
                
                {/* Quantity Controls */}
                <div className="flex items-center border border-slate-200 bg-white rounded-xl overflow-hidden shadow-sm">
                  <button
                    onClick={decrementQty}
                    className="px-3 py-2 text-slate-650 hover:bg-slate-50 transition-colors font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="px-4 text-xs font-bold text-slate-800 min-w-[2.5rem] text-center select-none">
                    {quantity}
                  </span>
                  <button
                    onClick={incrementQty}
                    className="px-3 py-2 text-slate-650 hover:bg-slate-50 transition-colors font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Delivery info */}
              <div className="flex flex-wrap gap-2 text-[10px] font-bold text-slate-500 border-t border-slate-200/60 pt-3.5">
                <span>Pilihan Pengiriman:</span>
                {product.deliveryOptions?.map((opt, i) => (
                  <span key={i} className="bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-700 shadow-sm">
                    {opt === "24 Menit" ? "⚡ 24 Menit" : opt === "1 Jam" ? "🚗 1 Jam" : "📦 Reguler"}
                  </span>
                ))}
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  onClick={handleAddToCart}
                  disabled={adding}
                  className="flex-1 bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-xs py-4 rounded-xl shadow transition-all flex items-center justify-center gap-2"
                >
                  <span>🛒</span> Tambah Ke Keranjang
                </button>
                
                {product.requiresPrescription && (
                  <button
                    onClick={handlePharmacistConsult}
                    className="bg-white border border-red-200 hover:bg-red-50 text-red-600 font-bold text-xs py-4 px-6 rounded-xl transition-all text-center flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    📋 Hubungi Apoteker (Tebus Resep)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <div className="space-y-6">
            <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span>💊</span> Produk Terkait Yang Mungkin Anda Butuhkan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onAddToCartSuccess={triggerToast}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

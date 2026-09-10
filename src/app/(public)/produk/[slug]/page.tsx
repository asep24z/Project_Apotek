"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PRODUCTS } from "@/lib/constants";
import { ProductCard } from "@/components/features/ProductCard";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import Swal from "sweetalert2";
import { 
  ChevronRight, 
  AlertTriangle, 
  ArrowLeft, 
  ShoppingCart, 
  FileText, 
  Zap, 
  Truck, 
  Clock, 
  Plus, 
  Minus, 
  Pill, 
  ShieldCheck,
  CheckCircle2,
  Tag
} from "lucide-react";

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
        <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-3" />
        <h2 className="text-2xl font-black text-slate-900 mt-2">Obat Tidak Ditemukan</h2>
        <p className="text-slate-500 text-xs font-semibold mt-1">
          Maaf, obat yang Anda cari tidak tersedia di sistem kami atau telah dihapus.
        </p>
        <button
          onClick={() => router.push("/produk")}
          className="mt-6 bg-primary hover:bg-primary-dark text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Katalog</span>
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
    addItem(product, quantity);
    triggerToast(`${quantity} barang "${product.name}" berhasil masuk keranjang!`);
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
      confirmButtonColor: "#2A8F85",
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
    <div className="bg-[#F3FFFD] text-slate-800 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <ScrollReveal variant="fade-down">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mb-6 select-none">
            <Link href="/" className="hover:underline">Beranda</Link>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <Link href="/produk" className="hover:underline">Produk</Link>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-slate-650 truncate max-w-[200px]">{product.name}</span>
          </div>
        </ScrollReveal>

        {/* Product Details Grid */}
        <ScrollReveal variant="fade-up">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm mb-12">
            {/* Left: Product Image */}
            <div className="md:col-span-5 flex flex-col items-center">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl w-full aspect-square flex items-center justify-center relative shadow-inner overflow-hidden">
                {product.imageUrl && (product.imageUrl.startsWith("http") || product.imageUrl.startsWith("/")) ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80"
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                )}
                
                {product.requiresPrescription && (
                  <span className="absolute top-4 left-4 font-bold text-[10px] tracking-wider uppercase px-3 py-1 rounded-full shadow bg-danger text-white border border-danger-dark flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    <span>Butuh Resep</span>
                  </span>
                )}
              </div>
            </div>

            {/* Right: Product Info */}
            <div className="md:col-span-7 flex flex-col justify-between space-y-6">
              <div>
                <div className="flex flex-wrap gap-2 items-center mb-2">
                  <span className="text-[11px] font-black text-primary bg-primary-light/40 border border-primary-mid/30 px-3 py-1 rounded-full uppercase tracking-wider">
                    {product.brand}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full capitalize">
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
                      <span className="bg-primary-light/50 text-primary text-[10px] font-black px-2 py-0.5 rounded-md shadow-sm">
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
                  <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                    <span>Stok Tersedia: <b className="text-slate-700">{product.stock} barang</b></span>
                  </span>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center border border-slate-200 bg-white rounded-xl overflow-hidden shadow-sm">
                    <button
                      onClick={decrementQty}
                      className="px-3 py-2 text-slate-650 hover:bg-slate-50 transition-colors font-bold text-sm"
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 text-xs font-bold text-slate-800 min-w-[2.5rem] text-center select-none">
                      {quantity}
                    </span>
                    <button
                      onClick={incrementQty}
                      className="px-3 py-2 text-slate-650 hover:bg-slate-50 transition-colors font-bold text-sm"
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Delivery info */}
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-500 border-t border-slate-200/60 pt-3.5">
                  <span>Pilihan Pengiriman:</span>
                  {product.deliveryOptions?.map((opt, i) => (
                    <span key={i} className="bg-white border border-slate-200 px-2.5 py-1 rounded-md text-slate-700 shadow-sm flex items-center gap-1">
                      {opt === "24 Menit" ? (
                        <>
                          <Zap className="w-3 h-3 text-primary fill-primary" />
                          <span>24 Menit Kilat</span>
                        </>
                      ) : opt === "1 Jam" ? (
                        <>
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>1 Jam</span>
                        </>
                      ) : (
                        <>
                          <Truck className="w-3 h-3 text-slate-500" />
                          <span>Reguler</span>
                        </>
                      )}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    onClick={handleAddToCart}
                    disabled={adding}
                    className="flex-1 bg-primary hover:bg-primary-dark text-white font-bold text-xs py-4 rounded-xl shadow transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Tambah Ke Keranjang</span>
                  </button>
                  
                  {product.requiresPrescription && (
                    <button
                      onClick={handlePharmacistConsult}
                      className="bg-white border border-red-200 hover:bg-red-50 text-red-600 font-bold text-xs py-4 px-6 rounded-xl transition-all text-center flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <FileText className="w-4 h-4" />
                      <span>Hubungi Apoteker (Tebus Resep)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Related Products Grid */}
        {relatedProducts.length > 0 && (
          <div className="space-y-6">
            <ScrollReveal variant="fade-up">
              <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Pill className="w-5 h-5 text-primary" />
                <span>Produk Terkait Yang Mungkin Anda Butuhkan</span>
              </h2>
            </ScrollReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {relatedProducts.map((p, idx) => (
                <ScrollReveal key={p.id} variant="fade-up" delay={idx * 70}>
                  <ProductCard
                    product={p}
                    onAddToCartSuccess={triggerToast}
                  />
                </ScrollReveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

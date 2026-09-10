"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { PRODUCTS } from "@/lib/constants";
import { ProductCard } from "@/components/features/ProductCard";
import { Product } from "@/types";
import Swal from "sweetalert2";
import { Search, SearchX, TrendingUp } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

const SearchSkeleton = () => (
  <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse">
    <div className="h-6 bg-slate-200 rounded w-1/4 mb-4"></div>
    <div className="h-10 bg-slate-200 rounded-xl w-full max-w-xl mb-8"></div>
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-64 bg-slate-200 rounded-3xl"></div>
      ))}
    </div>
  </div>
);

const SearchContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";

  const [inputVal, setInputVal] = useState(query);

  useEffect(() => {
    setInputVal(query);
  }, [query]);

  // Filter products based on search term matching name, brand, or description
  const results = PRODUCTS.filter((p) => {
    if (!query) return false;
    const term = query.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      p.brand.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputVal.trim()) {
      router.push(`/cari?q=${encodeURIComponent(inputVal.trim())}`);
    } else {
      Swal.fire({
        title: "Pencarian Kosong",
        text: "Silakan masukkan kata kunci obat atau gejala penyakit terlebih dahulu.",
        icon: "warning",
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#2A8F85",
      });
    }
  };

  const triggerToast = (message: string) => {
    Swal.fire({
      toast: true,
      position: "bottom-end",
      icon: "success",
      title: message,
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
    });
  };

  // Popular backup recommendations when search is empty or has zero results
  const recommendations = PRODUCTS.slice(0, 4);

  return (
    <div className="bg-[#F3FFFD] text-slate-800 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Header & Bar */}
        <ScrollReveal variant="fade-up" duration={500}>
          <div className="max-w-xl mb-10 space-y-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {query ? `Hasil Cari: "${query}"` : "Cari Obat & Suplemen"}
              </h1>
              <p className="text-xs text-slate-500 font-bold mt-0.5">
                {query ? `Ditemukan ${results.length} produk pencarian` : "Masukkan kata kunci obat atau gejala penyakit"}
              </p>
            </div>

            <form onSubmit={handleSearchSubmit} className="flex bg-white border-2 border-slate-200 rounded-2xl p-1.5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-light transition-all duration-300 shadow-sm">
              <input
                type="text"
                placeholder="Cari obat bebas, vitamin, tensimeter..."
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="flex-1 bg-transparent px-3 text-sm text-slate-800 placeholder-slate-400 outline-none font-bold"
              />
              <button
                type="submit"
                className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md shadow-primary/10 transition-colors flex items-center gap-1.5"
              >
                <Search className="w-3.5 h-3.5" />
                Cari
              </button>
            </form>
          </div>
        </ScrollReveal>

        {/* Results Area */}
        {results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {results.map((product, index) => (
              <ScrollReveal key={product.id} variant="fade-up" delay={index * 70} duration={500}>
                <ProductCard
                  product={product}
                  onAddToCartSuccess={triggerToast}
                />
              </ScrollReveal>
            ))}
          </div>
        ) : (
          /* Empty Search State */
          <div className="space-y-12">
            <ScrollReveal variant="scale-up" duration={500}>
              <div className="bg-white border border-slate-150 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                  <SearchX className="w-8 h-8 text-slate-400" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-slate-900 text-base">Tidak ada produk yang cocok</h3>
                  <p className="text-slate-500 text-xs font-semibold max-w-sm mx-auto leading-relaxed">
                    Kami tidak menemukan obat dengan kata kunci &quot;{query}&quot;. Pastikan ejaan benar atau cari kategori alternatif.
                  </p>
                </div>
                <button
                  onClick={() => router.push("/produk")}
                  className="bg-primary hover:bg-primary-dark text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow-md shadow-primary/15"
                >
                  Lihat Seluruh Katalog
                </button>
              </div>
            </ScrollReveal>

            {/* Recommendation list */}
            <ScrollReveal variant="fade-up" delay={100} duration={500}>
              <div className="space-y-6">
                <h3 className="font-black text-lg text-slate-900 tracking-tight flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" /> Produk Rekomendasi Terlaris
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {recommendations.map((product, index) => (
                    <ScrollReveal key={product.id} variant="fade-up" delay={index * 70} duration={500}>
                      <ProductCard
                        product={product}
                        onAddToCartSuccess={triggerToast}
                      />
                    </ScrollReveal>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        )}
      </div>
    </div>
  );
};

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchContent />
    </Suspense>
  );
}

"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { PRODUCTS } from "@/lib/constants";
import { ProductCard } from "@/components/features/ProductCard";
import { Product } from "@/types";
import Swal from "sweetalert2";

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
        confirmButtonColor: "#E91E63",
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
    <div className="bg-[#fcfcfa] text-slate-800 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search Header & Bar */}
        <div className="max-w-xl mb-10 space-y-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {query ? `Hasil Cari: "${query}"` : "Cari Obat & Suplemen"}
            </h1>
            <p className="text-xs text-slate-500 font-bold mt-0.5">
              {query ? `Ditemukan ${results.length} produk pencarian` : "Masukkan kata kunci obat atau gejala penyakit"}
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex bg-white border-2 border-slate-200 rounded-2xl p-1.5 focus-within:border-[#E91E63] focus-within:ring-2 focus-within:ring-pink-100 transition-all duration-300 shadow-sm">
            <input
              type="text"
              placeholder="Cari obat bebas, vitamin, tensimeter..."
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="flex-1 bg-transparent px-3 text-sm text-slate-800 placeholder-slate-400 outline-none font-bold"
            />
            <button
              type="submit"
              className="bg-[#E91E63] hover:bg-[#C2185B] text-white px-6 py-3 rounded-xl font-bold text-xs shadow-md shadow-pink-500/10 transition-colors"
            >
              Cari
            </button>
          </form>
        </div>

        {/* Results Area */}
        {results.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {results.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCartSuccess={triggerToast}
              />
            ))}
          </div>
        ) : (
          /* Empty Search State */
          <div className="space-y-12">
            <div className="bg-white border border-slate-150 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-4">
              <span className="text-5xl animate-bounce">🔍</span>
              <div className="space-y-1">
                <h3 className="font-extrabold text-slate-900 text-base">Tidak ada produk yang cocok</h3>
                <p className="text-slate-500 text-xs font-semibold max-w-sm mx-auto leading-relaxed">
                  Kami tidak menemukan obat dengan kata kunci "{query}". Pastikan ejaan benar atau cari kategori alternatif.
                </p>
              </div>
              <button
                onClick={() => router.push("/produk")}
                className="bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow-md shadow-pink-550/15"
              >
                Lihat Seluruh Katalog
              </button>
            </div>

            {/* Recommendation list */}
            <div className="space-y-6">
              <h3 className="font-black text-lg text-slate-900 tracking-tight flex items-center gap-2">
                <span>🔥</span> Produk Rekomendasi Terlaris
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {recommendations.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCartSuccess={triggerToast}
                  />
                ))}
              </div>
            </div>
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

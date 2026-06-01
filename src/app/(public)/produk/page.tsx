"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CATEGORIES, PRODUCTS } from "@/lib/constants";
import { ProductCard } from "@/components/features/ProductCard";
import { Product } from "@/types";
import Swal from "sweetalert2";

// Skeleton Loader component
const CatalogSkeleton = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse">
    <div className="h-8 bg-slate-200 rounded w-1/4 mb-6"></div>
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      <div className="hidden lg:block space-y-4">
        <div className="h-6 bg-slate-200 rounded w-1/2 mb-4"></div>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-10 bg-slate-200 rounded-xl"></div>
        ))}
      </div>
      <div className="lg:col-span-3 space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-6 bg-slate-200 rounded w-1/3"></div>
          <div className="h-10 bg-slate-200 rounded-xl w-1/4"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 bg-slate-200 rounded-3xl"></div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// Inner Content Component utilizing useSearchParams
const CatalogContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();

  const activeCategorySlug = searchParams.get("kategori") || "";
  const searchQuery = searchParams.get("q") || "";

  const [sortOption, setSortOption] = useState("default");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filter products based on category and search query
  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesCategory =
      activeCategorySlug === "" || product.category === activeCategorySlug;
    
    const matchesSearch =
      searchQuery === "" ||
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOption) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "name-asc":
        return a.name.localeCompare(b.name);
      case "name-desc":
        return b.name.localeCompare(a.name);
      default:
        return 0; // retain default ordering from dataset
    }
  });

  const handleCategorySelect = (slug: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set("kategori", slug);
    } else {
      params.delete("kategori");
    }
    router.push(`/produk?${params.toString()}`);
    setShowMobileFilters(false);
  };

  const handleClearFilters = () => {
    router.push("/produk");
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

  // Find active category details
  const activeCategory = CATEGORIES.find((cat) => cat.slug === activeCategorySlug);

  return (
    <div className="bg-[#fcfcfa] text-slate-800 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mb-1">
              <span className="hover:underline cursor-pointer" onClick={() => router.push("/")}>Beranda</span>
              <span>/</span>
              <span className="text-slate-650">Produk</span>
              {activeCategorySlug && (
                <>
                  <span>/</span>
                  <span className="text-[#E91E63] capitalize">{activeCategory?.name}</span>
                </>
              )}
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {searchQuery ? `Hasil Pencarian: "${searchQuery}"` : activeCategory?.name || "Katalog Obat Lengkap"}
            </h1>
            <p className="text-xs text-slate-500 font-bold mt-0.5">
              Menampilkan {sortedProducts.length} produk kesehatan berkualitas
            </p>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <span className="text-xs font-bold text-slate-455 hidden sm:inline">Urutkan:</span>
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-[#E91E63] transition-colors cursor-pointer shadow-sm"
            >
              <option value="default">Rekomendasi</option>
              <option value="price-asc">Harga Terendah</option>
              <option value="price-desc">Harga Tertinggi</option>
              <option value="name-asc">Nama A-Z</option>
              <option value="name-desc">Nama Z-A</option>
            </select>

            {/* Mobile Filter Toggle Button */}
            <button
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden bg-white border border-slate-200 p-2.5 rounded-xl text-slate-750 text-xs font-bold flex items-center gap-1.5 shadow-sm active:bg-slate-50"
            >
              <span>⚙️</span> Filter
            </button>
          </div>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block space-y-6">
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
              <h3 className="font-extrabold text-sm text-slate-800 mb-4 pb-2 border-b border-slate-100 flex justify-between items-center">
                <span>Kategori Medis</span>
                {(activeCategorySlug || searchQuery) && (
                  <button
                    onClick={handleClearFilters}
                    className="text-[10px] text-red-600 hover:underline font-bold"
                  >
                    Hapus Filter
                  </button>
                )}
              </h3>
              
              <ul className="space-y-1.5">
                <li>
                  <button
                    onClick={() => handleCategorySelect("")}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                      activeCategorySlug === ""
                        ? "bg-pink-50 text-[#E91E63] border border-pink-100"
                        : "hover:bg-slate-50 text-slate-650 border border-transparent"
                    }`}
                  >
                    <span>🌐 Semua Kategori</span>
                    <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-0.5 rounded-md font-bold">
                      {PRODUCTS.length}
                    </span>
                  </button>
                </li>
                {CATEGORIES.map((cat) => {
                  const count = PRODUCTS.filter((p) => p.category === cat.slug).length;
                  return (
                    <li key={cat.id}>
                      <button
                        onClick={() => handleCategorySelect(cat.slug)}
                        className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                          activeCategorySlug === cat.slug
                            ? "bg-pink-50 text-[#E91E63] border border-pink-100"
                            : "hover:bg-slate-50 text-slate-655 border border-transparent"
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <span>{cat.icon}</span> {cat.name}
                        </span>
                        <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-0.5 rounded-md font-bold">
                          {count}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Product Grid Area */}
          <div className="lg:col-span-3">
            {sortedProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {sortedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCartSuccess={triggerToast}
                  />
                ))}
              </div>
            ) : (
              /* Reusable Empty State */
              <div className="bg-white border border-slate-150 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-5">
                <span className="text-6xl animate-bounce">🔍</span>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-lg text-slate-900">Produk Tidak Ditemukan</h3>
                  <p className="text-slate-500 text-xs font-semibold max-w-sm leading-relaxed">
                    Maaf, kami tidak dapat menemukan obat atau kategori medis yang sesuai dengan pencarian Anda. Coba kata kunci lain atau hubungi apoteker kami.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 justify-center">
                  <button
                    onClick={handleClearFilters}
                    className="bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow shadow-pink-500/10"
                  >
                    Lihat Semua Produk
                  </button>
                  <a
                    href="https://wa.me/6282115686365"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-6 py-3 rounded-xl transition-all"
                  >
                    Tanya Apoteker (WA)
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Filter Overlay */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white w-full max-w-xs h-full p-6 relative shadow-2xl flex flex-col justify-between overflow-y-auto animate-slide-left">
            <div>
              <button
                onClick={() => setShowMobileFilters(false)}
                className="absolute top-4 right-4 w-9 h-9 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full flex items-center justify-center font-bold"
              >
                ✕
              </button>
              
              <h3 className="font-black text-lg text-slate-900 mb-6 flex items-center gap-2">
                <span>⚙️</span> Filter Kategori
              </h3>

              <ul className="space-y-2">
                <li>
                  <button
                    onClick={() => handleCategorySelect("")}
                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                      activeCategorySlug === ""
                        ? "bg-pink-50 text-[#E91E63] border border-pink-100"
                        : "bg-slate-50 text-slate-750"
                    }`}
                  >
                    🌐 Semua Kategori
                  </button>
                </li>
                {CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => handleCategorySelect(cat.slug)}
                      className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                        activeCategorySlug === cat.slug
                          ? "bg-pink-50 text-[#E91E63] border border-pink-100"
                          : "bg-slate-50 text-slate-750"
                      }`}
                    >
                      <span>{cat.icon}</span> {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => setShowMobileFilters(false)}
              className="w-full bg-[#E91E63] hover:bg-[#C2185B] text-white font-bold text-sm py-4.5 rounded-xl shadow-lg mt-8"
            >
              Terapkan Filter
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default function ProductCatalogPage() {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CatalogContent />
    </Suspense>
  );
}

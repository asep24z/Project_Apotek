"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProductCard } from "@/components/features/ProductCard";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Product } from "@/types";
import Swal from "sweetalert2";
import {
  SlidersHorizontal,
  Grid,
  SearchX,
  X,
  MessageCircle,
  ChevronRight,
  RotateCcw,
  Loader2,
} from "lucide-react";

interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  icon: string;
  colorClass: string;
  textColorClass: string;
}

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

  // Real data state
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // Map sort option to API sort param
  const sortApiMap: Record<string, string> = {
    default: "terbaru",
    "price-asc": "termurah",
    "price-desc": "termahal",
    "name-asc": "nama-asc",
    "name-desc": "terbaru",
    terlaris: "terlaris",
  };

  // Fetch products from real API
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      if (activeCategorySlug) params.set("category", activeCategorySlug);
      params.set("sort", sortApiMap[sortOption] || "terbaru");
      params.set("limit", "50");

      const res = await fetch(`/api/products?${params.toString()}`);
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const mapped: Product[] = json.data.map((p: any) => ({
          id: String(p.id),
          name: p.name,
          slug: p.slug,
          brand: p.brand,
          category: p.category ? p.category.slug : "",
          price: p.price,
          originalPrice: p.originalPrice ?? null,
          stock: p.stock,
          description: p.description,
          imageUrl: p.imageUrl,
          requiresPrescription: p.requiresPrescription,
          badge: p.badge ?? null,
          deliveryOptions:
            typeof p.deliveryOptions === "string"
              ? JSON.parse(p.deliveryOptions)
              : p.deliveryOptions ?? ["Reguler"],
          totalSold: p.totalSold ?? 0,
        }));
        setProducts(mapped);
        setTotalCount(json.count ?? mapped.length);
      } else {
        setProducts([]);
        setTotalCount(0);
      }
    } catch (err) {
      console.error("Gagal mengambil data katalog:", err);
      setProducts([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, activeCategorySlug, sortOption]);

  // Fetch categories from real API
  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setCategories(json.data);
      }
    } catch (err) {
      console.error("Gagal mengambil kategori:", err);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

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

  // Find active category details
  const activeCategory = categories.find((cat) => cat.slug === activeCategorySlug);

  return (
    <div className="bg-[#F3FFFD] text-slate-800 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb & Header */}
        <ScrollReveal variant="fade-down">
          <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mb-1">
                <span className="hover:underline cursor-pointer" onClick={() => router.push("/")}>Beranda</span>
                <ChevronRight className="w-3 h-3 text-slate-300" />
                <span className="text-slate-650">Produk</span>
                {activeCategorySlug && (
                  <>
                    <ChevronRight className="w-3 h-3 text-slate-300" />
                    <span className="text-primary capitalize">{activeCategory?.name || activeCategorySlug}</span>
                  </>
                )}
              </div>
              
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {searchQuery ? `Hasil Pencarian: "${searchQuery}"` : activeCategory?.name || "Katalog Obat Lengkap"}
              </h1>
              <p className="text-xs text-slate-500 font-bold mt-0.5">
                {loading ? "Memuat produk..." : `Menampilkan ${totalCount} produk kesehatan berkualitas`}
              </p>
            </div>

            {/* Sort Dropdown & Mobile Filter */}
            <div className="flex items-center gap-3 flex-shrink-0">
              <span className="text-xs font-bold text-slate-455 hidden sm:inline">Urutkan:</span>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-primary transition-colors cursor-pointer shadow-sm"
              >
                <option value="default">Terbaru</option>
                <option value="terlaris">Terlaris</option>
                <option value="price-asc">Harga Terendah</option>
                <option value="price-desc">Harga Tertinggi</option>
                <option value="name-asc">Nama A-Z</option>
              </select>

              {/* Mobile Filter Toggle Button */}
              <button
                onClick={() => setShowMobileFilters(true)}
                className="lg:hidden bg-white border border-slate-200 p-2.5 rounded-xl text-slate-750 text-xs font-bold flex items-center gap-1.5 shadow-sm active:bg-slate-50"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-primary" />
                <span>Filter</span>
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block space-y-6">
            <ScrollReveal variant="fade-up">
              <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm sticky top-28">
                <h3 className="font-extrabold text-sm text-slate-800 mb-4 pb-2 border-b border-slate-100 flex justify-between items-center">
                  <span>Kategori Medis</span>
                  {(activeCategorySlug || searchQuery) && (
                    <button
                      onClick={handleClearFilters}
                      className="text-[10px] text-red-600 hover:underline font-bold flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Hapus Filter</span>
                    </button>
                  )}
                </h3>
                
                <ul className="space-y-1.5">
                  <li>
                    <button
                      onClick={() => handleCategorySelect("")}
                      className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                        activeCategorySlug === ""
                          ? "bg-primary-light/40 text-primary border-primary-mid/30"
                          : "hover:bg-slate-50 text-slate-650 border border-transparent"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Grid className="w-3.5 h-3.5" />
                        <span>Semua Kategori</span>
                      </span>
                      <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-0.5 rounded-md font-bold">
                        {totalCount}
                      </span>
                    </button>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <button
                        onClick={() => handleCategorySelect(cat.slug)}
                        className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                          activeCategorySlug === cat.slug
                            ? "bg-primary-light/40 text-primary border-primary-mid/30"
                            : "hover:bg-slate-50 text-slate-655 border border-transparent"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-sm">{cat.icon}</span>
                          <span>{cat.name}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </aside>

          {/* Product Grid Area */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 gap-4">
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
                <p className="text-slate-500 font-bold text-sm">Memuat katalog produk...</p>
              </div>
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {products.map((product, idx) => (
                  <ScrollReveal key={product.id} variant="fade-up" delay={(idx % 6) * 50}>
                    <ProductCard
                      product={product}
                      onAddToCartSuccess={triggerToast}
                    />
                  </ScrollReveal>
                ))}
              </div>
            ) : (
              /* Empty State */
              <ScrollReveal variant="scale-up">
                <div className="bg-white border border-slate-150 rounded-3xl p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-5">
                  <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
                    <SearchX className="w-10 h-10" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-lg text-slate-900">Produk Tidak Ditemukan</h3>
                    <p className="text-slate-500 text-xs font-semibold max-w-sm leading-relaxed">
                      {searchQuery || activeCategorySlug
                        ? "Maaf, kami tidak dapat menemukan obat atau kategori medis yang sesuai. Coba kata kunci lain atau hubungi apoteker kami."
                        : "Belum ada produk tersedia saat ini. Silakan hubungi apoteker kami untuk informasi lebih lanjut."}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3 justify-center">
                    <button
                      onClick={handleClearFilters}
                      className="bg-primary hover:bg-primary-dark text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow shadow-primary/10"
                    >
                      Lihat Semua Produk
                    </button>
                    <a
                      href="https://wa.me/6282115686365"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-6 py-3 rounded-xl transition-all flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-primary" />
                      <span>Tanya Apoteker (WA)</span>
                    </a>
                  </div>
                </div>
              </ScrollReveal>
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
                aria-label="Tutup filter"
              >
                <X className="w-4 h-4" />
              </button>
              
              <h3 className="font-black text-lg text-slate-900 mb-6 flex items-center gap-2">
                <SlidersHorizontal className="w-5 h-5 text-primary" />
                <span>Filter Kategori</span>
              </h3>

              <ul className="space-y-2">
                <li>
                  <button
                    onClick={() => handleCategorySelect("")}
                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                      activeCategorySlug === ""
                        ? "bg-primary-light/40 text-primary border-primary-mid/30"
                        : "bg-slate-50 text-slate-750"
                    }`}
                  >
                    <Grid className="w-4 h-4" />
                    <span>Semua Kategori</span>
                  </button>
                </li>
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => handleCategorySelect(cat.slug)}
                      className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                        activeCategorySlug === cat.slug
                          ? "bg-primary-light/40 text-primary border-primary-mid/30"
                          : "bg-slate-50 text-slate-750"
                      }`}
                    >
                      <span className="text-sm">{cat.icon}</span>
                      <span>{cat.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => setShowMobileFilters(false)}
              className="w-full bg-primary hover:bg-primary-dark text-white font-bold text-sm py-4 rounded-xl shadow-lg mt-8"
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

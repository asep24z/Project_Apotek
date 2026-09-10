"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuthStore } from "@/store/authStore";
import Swal from "sweetalert2";
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Clock,
  Zap,
  FileText,
  RefreshCw,
  X,
  Layers,
  Sparkles,
  ShoppingBag,
  Upload,
  Image as ImageIcon,
  Check,
  Camera,
} from "lucide-react";

interface CategoryOption {
  id: number;
  name: string;
  slug: string;
}

interface ProductItem {
  id: number;
  name: string;
  slug: string;
  brand: string;
  categoryId: number;
  price: number;
  originalPrice: number | null;
  stock: number;
  description: string;
  imageUrl: string;
  requiresPrescription: boolean;
  badge: string | null;
  deliveryOptions: string;
  totalSold: number;
  createdAt: string;
  category: {
    id: number;
    name: string;
    slug: string;
    colorClass?: string;
    textColorClass?: string;
  };
}

interface StatsData {
  totalProducts: number;
  lowStockCount: number;
  outOfStockCount: number;
  prescriptionCount: number;
  categoriesCount: number;
}

// Curated real medicine product image presets (Unsplash pharmaceutical photography)
const REAL_IMAGE_PRESETS = [
  {
    name: "Tablet / Blister Strip",
    desc: "Obat tablet / puyer",
    url: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Kapsul Antibiotik",
    desc: "Kapsul & multivitamin",
    url: "https://images.unsplash.com/photo-1577401239170-897942555fb3?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Botol Sirup & Cairan",
    desc: "Sirup obat & suspensi",
    url: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Vitamin & Suplemen",
    desc: "Tablet effervescent",
    url: "https://images.unsplash.com/photo-1550572017-ed240ae0a300?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Termometer / Alkes",
    desc: "Alat kesehatan & tes",
    url: "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Minyak Herbal / Salep",
    desc: "Minyak kayu putih / herbal",
    url: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&auto=format&fit=crop&q=80",
  },
];

const BADGE_OPTIONS = ["", "Promo", "Terlaris", "Diskon", "Baru", "Unggulan"];

export default function AdminProductsPage() {
  const token = useAuthStore((state) => state.token);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [stats, setStats] = useState<StatsData>({
    totalProducts: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    prescriptionCount: 0,
    categoriesCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStockStatus, setSelectedStockStatus] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    name: "",
    brand: "",
    categoryId: "",
    price: "",
    originalPrice: "",
    stock: "",
    description: "",
    imageUrl: REAL_IMAGE_PRESETS[0].url,
    requiresPrescription: false,
    badge: "",
    delivery24Menit: true,
    delivery1Jam: false,
    deliveryReguler: true,
  });

  // Fetch Products
  const fetchProducts = async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);

    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      if (selectedCategory !== "all") params.set("categoryId", selectedCategory);
      if (selectedStockStatus !== "all") params.set("stockStatus", selectedStockStatus);
      if (sortBy) params.set("sort", sortBy);

      const res = await fetch(`/api/admin/products?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setProducts(data.data || []);
        if (data.stats) setStats(data.stats);
        if (data.categories) setCategories(data.categories);
      } else {
        Swal.fire("Error", data.message || "Gagal memuat produk", "error");
      }
    } catch (err) {
      console.error("Gagal mengambil data produk:", err);
      Swal.fire("Error", "Gagal menghubungi server.", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, selectedStockStatus, sortBy]);

  // Debounced search trigger
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchProducts(true);
    }, 350);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Reset Form
  const resetForm = () => {
    setFormData({
      name: "",
      brand: "",
      categoryId: categories.length > 0 ? String(categories[0].id) : "",
      price: "",
      originalPrice: "",
      stock: "50",
      description: "",
      imageUrl: REAL_IMAGE_PRESETS[0].url,
      requiresPrescription: false,
      badge: "",
      delivery24Menit: true,
      delivery1Jam: false,
      deliveryReguler: true,
    });
    setEditingId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    if (categories.length > 0) {
      setFormData((prev) => ({ ...prev, categoryId: String(categories[0].id) }));
    }
    setModalMode("add");
    setModalOpen(true);
  };

  const handleOpenEdit = (product: ProductItem) => {
    let deliveryOpts: string[] = [];
    try {
      deliveryOpts = JSON.parse(product.deliveryOptions);
    } catch {
      deliveryOpts = ["24 Menit", "Reguler"];
    }

    // Ensure image is a valid real image URL, otherwise fallback to preset
    let initialImg = product.imageUrl;
    if (!initialImg || (!initialImg.startsWith("http") && !initialImg.startsWith("/"))) {
      initialImg = REAL_IMAGE_PRESETS[0].url;
    }

    setFormData({
      name: product.name,
      brand: product.brand,
      categoryId: String(product.categoryId),
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : "",
      stock: String(product.stock),
      description: product.description,
      imageUrl: initialImg,
      requiresPrescription: product.requiresPrescription,
      badge: product.badge || "",
      delivery24Menit: deliveryOpts.includes("24 Menit"),
      delivery1Jam: deliveryOpts.includes("1 Jam"),
      deliveryReguler: deliveryOpts.includes("Reguler"),
    });
    setEditingId(product.id);
    setModalMode("edit");
    setModalOpen(true);
  };

  // Handle File Upload from Device
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      Swal.fire("File Terlalu Besar", "Ukuran gambar maksimal adalah 5MB.", "warning");
      return;
    }

    const uploadData = new FormData();
    uploadData.append("file", file);

    setUploadingImage(true);
    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: uploadData,
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setFormData((prev) => ({ ...prev, imageUrl: data.url }));
        Swal.fire({
          icon: "success",
          title: "Foto Berhasil Diunggah!",
          text: "Foto produk asli telah terpasang.",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        Swal.fire("Gagal Mengunggah", data.message || "Gagal mengunggah gambar.", "error");
      }
    } catch (err) {
      console.error("Upload error:", err);
      Swal.fire("Error", "Terjadi kesalahan saat mengunggah foto.", "error");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      Swal.fire("Peringatan", "Nama obat wajib diisi.", "warning");
      return;
    }
    if (!formData.brand.trim()) {
      Swal.fire("Peringatan", "Merek / pabrikan obat wajib diisi.", "warning");
      return;
    }
    if (!formData.categoryId) {
      Swal.fire("Peringatan", "Kategori obat wajib dipilih.", "warning");
      return;
    }
    if (!formData.price || parseInt(formData.price, 10) < 0) {
      Swal.fire("Peringatan", "Harga harus berupa angka valid.", "warning");
      return;
    }

    // Require real image URL or upload (reject emojis)
    const imgTrimmed = formData.imageUrl.trim();
    if (!imgTrimmed || (!imgTrimmed.startsWith("http") && !imgTrimmed.startsWith("/"))) {
      Swal.fire(
        "Foto Produk Wajib Gambar Asli",
        "Silakan unggah file foto obat asli atau pilih foto produk farmasi nyata. Emoji dan ikon tidak diizinkan.",
        "warning"
      );
      return;
    }

    const deliveryOptions: string[] = [];
    if (formData.delivery24Menit) deliveryOptions.push("24 Menit");
    if (formData.delivery1Jam) deliveryOptions.push("1 Jam");
    if (formData.deliveryReguler) deliveryOptions.push("Reguler");

    const payload = {
      name: formData.name.trim(),
      brand: formData.brand.trim(),
      categoryId: parseInt(formData.categoryId, 10),
      price: parseInt(formData.price, 10),
      originalPrice: formData.originalPrice ? parseInt(formData.originalPrice, 10) : null,
      stock: parseInt(formData.stock || "0", 10),
      description: formData.description.trim(),
      imageUrl: imgTrimmed,
      requiresPrescription: formData.requiresPrescription,
      badge: formData.badge ? formData.badge.trim() : null,
      deliveryOptions,
    };

    setSubmitting(true);
    try {
      const url =
        modalMode === "add"
          ? "/api/admin/products"
          : `/api/admin/products/${editingId}`;
      const method = modalMode === "add" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        Swal.fire({
          icon: "success",
          title: modalMode === "add" ? "Produk Ditambahkan!" : "Perubahan Tersimpan!",
          text: result.message || "Data produk berhasil diperbarui.",
          timer: 1800,
          showConfirmButton: false,
        });
        setModalOpen(false);
        fetchProducts(true);
      } else {
        Swal.fire("Gagal", result.message || "Gagal menyimpan data produk.", "error");
      }
    } catch (err) {
      console.error("Submit error:", err);
      Swal.fire("Error", "Terjadi kesalahan jaringan atau server.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (product: ProductItem) => {
    Swal.fire({
      title: "Hapus Produk Ini?",
      html: `Apakah Anda yakin ingin menghapus <b>${product.name}</b> dari katalog obat?<br><small class="text-rose-500">Tindakan ini tidak dapat dibatalkan.</small>`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#EF4444",
      cancelButtonColor: "#64748B",
      confirmButtonText: "Ya, Hapus Produk",
      cancelButtonText: "Batal",
      reverseButtons: true,
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await fetch(`/api/admin/products/${product.id}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const data = await res.json();

          if (res.ok && data.success) {
            Swal.fire({
              icon: "success",
              title: "Berhasil Dihapus",
              text: data.message,
              timer: 1500,
              showConfirmButton: false,
            });
            fetchProducts(true);
          } else {
            Swal.fire("Gagal Menghapus", data.message || "Produk gagal dihapus.", "error");
          }
        } catch (err) {
          console.error("Delete error:", err);
          Swal.fire("Error", "Gagal menghubungi server saat menghapus produk.", "error");
        }
      }
    });
  };

  const formatRupiah = (val: number) => {
    return "Rp " + val.toLocaleString("id-ID");
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
      {/* Top Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-wider mb-1">
            <Package className="w-4 h-4" />
            <span>Katalog & Inventaris</span>
          </div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            Manajemen Produk & Obat
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Unggah foto produk asli, tambah obat baru, perbarui stok, ubah harga, dan kelola katalog apotek.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => fetchProducts(true)}
            disabled={refreshing}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            title="Muat Ulang Data"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-primary" : ""}`} />
          </button>
          <button
            onClick={handleOpenAdd}
            className="bg-primary hover:bg-primary-dark text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-md shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Tambah Obat Baru</span>
          </button>
        </div>
      </div>

      {/* Metric Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Products */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-primary border border-emerald-100 flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Obat
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-800 leading-tight">
              {stats.totalProducts}
            </div>
          </div>
        </div>

        {/* Card 2: Low Stock */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-200 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-semibold text-amber-600 uppercase tracking-wider">
              Stok Menipis (≤10)
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-700 leading-tight">
              {stats.lowStockCount}
            </div>
          </div>
        </div>

        {/* Card 3: Out of Stock */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-rose-200 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-semibold text-rose-600 uppercase tracking-wider">
              Stok Habis (0)
            </div>
            <div className="text-xl sm:text-2xl font-black text-rose-700 leading-tight">
              {stats.outOfStockCount}
            </div>
          </div>
        </div>

        {/* Card 4: Prescription Required */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-cyan-200 shadow-sm flex items-center gap-3 sm:gap-4">
          <div className="w-11 h-11 rounded-xl bg-cyan-50 text-cyan-600 border border-cyan-100 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] sm:text-xs font-semibold text-cyan-600 uppercase tracking-wider">
              Wajib Resep
            </div>
            <div className="text-xl sm:text-2xl font-black text-cyan-700 leading-tight">
              {stats.prescriptionCount}
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama obat, merek, atau deskripsi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary-light outline-none transition-all"
          />
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-primary"
          >
            <option value="all">Semua Kategori ({categories.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Stock Filter */}
          <select
            value={selectedStockStatus}
            onChange={(e) => setSelectedStockStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-primary"
          >
            <option value="all">Semua Status Stok</option>
            <option value="normal">Stok Aman (&gt;10)</option>
            <option value="low">Stok Menipis (1-10)</option>
            <option value="out">Stok Habis (0)</option>
          </select>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 outline-none focus:border-primary"
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="name-asc">Nama A-Z</option>
            <option value="price-asc">Harga Termurah</option>
            <option value="price-desc">Harga Termahal</option>
            <option value="stock-desc">Stok Terbanyak</option>
            <option value="stock-asc">Stok Tersedikit</option>
          </select>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-xs font-semibold">Memuat daftar obat...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 px-4 text-center max-w-sm mx-auto">
            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-slate-800 text-base mb-1">Tidak Ada Produk</h3>
            <p className="text-xs text-slate-500 mb-4">
              Tidak ditemukan produk dengan kriteria pencarian ini. Silakan ubah filter atau tambah produk baru.
            </p>
            <button
              onClick={handleOpenAdd}
              className="bg-primary text-white text-xs font-bold px-4 py-2 rounded-xl"
            >
              Tambah Obat Pertama
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Foto Produk & Detail</th>
                  <th className="py-3.5 px-3">Kategori</th>
                  <th className="py-3.5 px-3">Harga Jual</th>
                  <th className="py-3.5 px-3">Stok Unit</th>
                  <th className="py-3.5 px-3">Resep Dokter</th>
                  <th className="py-3.5 px-3">Pengiriman</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {products.map((product) => {
                  let deliveryArr: string[] = [];
                  try {
                    deliveryArr = JSON.parse(product.deliveryOptions);
                  } catch {
                    deliveryArr = ["Reguler"];
                  }

                  const isLow = product.stock > 0 && product.stock <= 10;
                  const isOut = product.stock === 0;
                  const hasRealImage = product.imageUrl && (product.imageUrl.startsWith("http") || product.imageUrl.startsWith("/"));

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Product Real Image, Name & Brand */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                            {hasRealImage ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <img
                                src={REAL_IMAGE_PRESETS[0].url}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-bold text-slate-800 hover:text-primary transition-colors">
                                {product.name}
                              </span>
                              {product.badge && (
                                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 uppercase">
                                  {product.badge}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              Merek: <span className="font-semibold text-slate-500">{product.brand}</span>
                              {product.totalSold > 0 && (
                                <span className="ml-2 text-emerald-600 font-semibold">
                                  • Terjual: {product.totalSold}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-3">
                        <span className="inline-block px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200/80">
                          {product.category?.name || "Kategori"}
                        </span>
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-800">
                          {formatRupiah(product.price)}
                        </div>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <div className="text-[11px] text-slate-400 line-through">
                            {formatRupiah(product.originalPrice)}
                          </div>
                        )}
                      </td>

                      {/* Stock Status */}
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                            isOut
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : isLow
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isOut ? "bg-rose-500" : isLow ? "bg-amber-500" : "bg-emerald-500"
                            }`}
                          ></span>
                          <span>{product.stock} unit</span>
                          <span className="text-[10px] font-normal opacity-80">
                            {isOut ? "(Habis)" : isLow ? "(Menipis)" : "(Aman)"}
                          </span>
                        </span>
                      </td>

                      {/* Prescription Requirement */}
                      <td className="py-3.5 px-3">
                        {product.requiresPrescription ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                            <AlertCircle className="w-3 h-3" />
                            <span>Wajib Resep</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-md">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            <span>Bebas</span>
                          </span>
                        )}
                      </td>

                      {/* Delivery options */}
                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-1 flex-wrap">
                          {deliveryArr.map((opt, i) => (
                            <span
                              key={i}
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                                opt === "24 Menit"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {opt}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(product)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-primary hover:border-primary hover:bg-emerald-50/50 transition-colors"
                            title="Edit Data Produk"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(product)}
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50/50 transition-colors"
                            title="Hapus Produk"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Form Tambah / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-fade-in">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                  {modalMode === "add" ? <Plus className="w-5 h-5" /> : <Edit2 className="w-4 h-4" />}
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-800">
                    {modalMode === "add" ? "Tambah Obat Baru ke Katalog" : "Edit Data Obat"}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Lengkapi foto produk asli dan informasi obat untuk ditampilkan di katalog Apotek Kurnia.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Row 1: Foto Produk Asli (Upload & Preview) */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/90 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800">
                    Foto Produk Obat Asli <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Format: JPG, PNG, WEBP (Maks. 5MB)
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Image Preview Box */}
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-white border-2 border-dashed border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-inner group">
                    {formData.imageUrl && (formData.imageUrl.startsWith("http") || formData.imageUrl.startsWith("/")) ? (
                      <img
                        src={formData.imageUrl}
                        alt="Preview Foto Asli"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-2 text-slate-400">
                        <ImageIcon className="w-8 h-8 mx-auto mb-1 opacity-50" />
                        <span className="text-[10px] font-semibold">Belum Ada Foto</span>
                      </div>
                    )}

                    {uploadingImage && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs flex flex-col items-center justify-center text-white text-xs gap-1.5">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-[10px] font-bold">Mengunggah...</span>
                      </div>
                    )}
                  </div>

                  {/* Upload Actions & Controls */}
                  <div className="flex-1 space-y-2.5 w-full">
                    {/* Hidden Native File Input */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    {/* Upload Button */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingImage}
                      className="w-full py-3 px-4 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99]"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{formData.imageUrl ? "Ganti Foto dari Komputer / HP" : "Pilih Foto dari Komputer / HP"}</span>
                    </button>

                    {formData.imageUrl && (
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">Foto produk aktif telah dipilih</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Real Medicine Image Presets */}
                <div className="pt-2 border-t border-slate-200/60">
                  <div className="text-[11px] font-bold text-slate-600 mb-1.5 flex items-center justify-between">
                    <span>Atau pilih contoh foto obat nyata siap pakai:</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {REAL_IMAGE_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormData({ ...formData, imageUrl: preset.url })}
                        className={`flex items-center gap-2 p-1.5 rounded-xl border text-left transition-all ${
                          formData.imageUrl === preset.url
                            ? "border-primary bg-emerald-50/80 shadow-xs"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="w-8 h-8 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-slate-800 truncate leading-tight">
                            {preset.name}
                          </div>
                          <div className="text-[9px] text-slate-400 truncate">
                            {preset.desc}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: Nama & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Nama Obat <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Paracetamol 500mg"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary-light outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Merek / Pabrikan Farmasi <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Sanbe, Kimia Farma, Bayer"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary-light outline-none"
                  />
                </div>
              </div>

              {/* Row 3: Kategori & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Kategori Obat <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 focus:border-primary outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Badge Promosi (Opsional)
                  </label>
                  <select
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 focus:border-primary outline-none"
                  >
                    {BADGE_OPTIONS.map((b, idx) => (
                      <option key={idx} value={b}>
                        {b ? b : "Tanpa Badge"}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Harga, Harga Coret, Stok */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Harga Jual (Rp) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="Contoh: 15000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 focus:border-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Harga Coret (Rp) (Opsional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Contoh: 18000"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:border-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Jumlah Stok <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="50"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 focus:border-primary outline-none"
                  />
                </div>
              </div>

              {/* Row 5: Resep Dokter & Pengiriman */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                {/* Wajib Resep Toggle */}
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Obat Memerlukan Resep Dokter?</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Jika aktif, obat ini akan ditandai dengan peringatan resep resmi.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.requiresPrescription}
                    onChange={(e) =>
                      setFormData({ ...formData, requiresPrescription: e.target.checked })
                    }
                    className="w-5 h-5 accent-primary cursor-pointer rounded"
                  />
                </label>

                <div className="h-px bg-slate-200/60"></div>

                {/* Delivery Options */}
                <div>
                  <div className="text-xs font-bold text-slate-800 mb-1.5">
                    Opsi Pengiriman yang Didukung:
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.delivery24Menit}
                        onChange={(e) =>
                          setFormData({ ...formData, delivery24Menit: e.target.checked })
                        }
                        className="accent-primary rounded"
                      />
                      <span>Antar Cepat 24 Menit</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.delivery1Jam}
                        onChange={(e) =>
                          setFormData({ ...formData, delivery1Jam: e.target.checked })
                        }
                        className="accent-primary rounded"
                      />
                      <span>1 Jam Sampai</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.deliveryReguler}
                        onChange={(e) =>
                          setFormData({ ...formData, deliveryReguler: e.target.checked })
                        }
                        className="accent-primary rounded"
                      />
                      <span>Reguler (Kurir Ekspedisi)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Row 6: Deskripsi Obat */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Deskripsi & Petunjuk Penggunaan <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Jelaskan indikasi obat, dosis umum, efek samping ringan, atau aturan pakai..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium focus:border-primary focus:ring-2 focus:ring-primary-light outline-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingImage}
                  className="bg-primary hover:bg-primary-dark text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md shadow-primary/20 flex items-center gap-2 transition-all disabled:opacity-70"
                >
                  {submitting && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                  <span>{modalMode === "add" ? "Simpan Produk" : "Perbarui Produk"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

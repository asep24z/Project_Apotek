"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { Product } from "@/types";
import Swal from "sweetalert2";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { 
  Store, 
  Search, 
  Zap, 
  ShieldCheck, 
  Heart, 
  CreditCard, 
  Pill, 
  Sparkles, 
  Activity, 
  Baby, 
  Leaf, 
  Syringe, 
  HeartHandshake, 
  Shield, 
  Flame, 
  ArrowRight, 
  Plus,
  TrendingUp,
  Loader2,
  PackageSearch,
} from "lucide-react";

interface Category {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  colorClass: string;
  textClass: string;
  slug: string;
}

interface WhyUsItem {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

const categories: Category[] = [
  { icon: Pill, label: "Obat Bebas", colorClass: "bg-primary-light/40 border-primary-mid/30", textClass: "text-primary", slug: "obat-bebas" },
  { icon: Sparkles, label: "Vitamin & Suplemen", colorClass: "bg-amber-50 border-amber-100", textClass: "text-amber-700", slug: "vitamin-suplemen" },
  { icon: Activity, label: "Alat Kesehatan", colorClass: "bg-sky-50 border-sky-100", textClass: "text-sky-700", slug: "alat-kesehatan" },
  { icon: Baby, label: "Susu & Nutrisi", colorClass: "bg-orange-50 border-orange-100", textClass: "text-orange-700", slug: "susu-nutrisi" },
  { icon: Leaf, label: "Herbal & Jamu", colorClass: "bg-emerald-50 border-emerald-100", textClass: "text-emerald-700", slug: "herbal" },
  { icon: Syringe, label: "Vaksin & Injeksi", colorClass: "bg-secondary/50 border-secondary-dark/30", textClass: "text-primary-dark", slug: "vaksinasi" },
  { icon: HeartHandshake, label: "Ibu & Anak", colorClass: "bg-primary-xl/40 border-primary-light", textClass: "text-primary-dark", slug: "ibu-anak" },
  { icon: Shield, label: "Kontrasepsi", colorClass: "bg-slate-50 border-slate-100", textClass: "text-slate-700", slug: "kontrasepsi" },
];



const whyUs: WhyUsItem[] = [
  { icon: Zap, title: "24 Menit Sampai", desc: "Layanan kirim kurir instan prioritas, pesanan langsung diantar ke rumah kurang dari 24 menit" },
  { icon: ShieldCheck, title: "100% Produk Asli", desc: "Seluruh persediaan obat terjamin aman, tersegel rapat, dan bersertifikasi resmi BPOM & Kemenkes" },
  { icon: Heart, title: "Layanan Peduli & Ramah", desc: "Apotek Kurnia melayani Anda dengan sepenuh hati setiap hari untuk menjaga kesehatan Anda" },
  { icon: CreditCard, title: "Metode Bayar Lengkap", desc: "Mendukung QRIS, GoPay, OVO, ShopeePay, DANA, Transfer Bank, hingga Kartu Kredit" },
];

export default function LandingPage() {
  const addItem = useCartStore((state) => state.addItem);
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const [searchVal, setSearchVal] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    setLoadingProducts(true);
    fetch("/api/products/best-sellers?limit=6")
      .then((res) => res.json())
      .then((json) => {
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
            badge: p.badge || (p.totalSold > 100 ? "Terlaris" : null),
            deliveryOptions: typeof p.deliveryOptions === "string" ? JSON.parse(p.deliveryOptions) : ["24 Menit", "Reguler"],
            totalSold: p.totalSold,
          }));
          setProducts(mapped);
        }
      })
      .catch((err) => console.log("Failed to fetch best sellers:", err))
      .finally(() => setLoadingProducts(false));
  }, []);

  // SweetAlert2 Toast helper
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

  const handleAddToCart = (product: Product) => {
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
    addItem(product, 1);
    triggerToast(`"${product.name}" masuk keranjang belanja!`);
  };

  const handleSearchClick = (e: React.MouseEvent) => {
    if (!searchVal.trim()) {
      e.preventDefault();
      Swal.fire({
        title: "Pencarian Kosong",
        text: "Silakan masukkan nama obat atau gejala terlebih dahulu untuk melakukan pencarian.",
        icon: "warning",
        confirmButtonText: "Mengerti",
        confirmButtonColor: "#2A8F85",
      });
    }
  };

  return (
    <div suppressHydrationWarning className="bg-[#F3FFFD] text-slate-800 min-h-screen selection:bg-primary-light selection:text-primary-dark">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F3FFFD] via-white to-white py-16 lg:py-24 px-6 border-b border-primary-light/60">
        {/* Background shapes */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
          {/* Hero Content */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6">
            <ScrollReveal variant="fade-down" delay={0}>
              <div className="inline-flex items-center gap-2 bg-primary-light/50 border border-primary-mid/40 text-primary text-xs font-bold px-4 py-2 rounded-full shadow-sm">
                <span className="w-2 h-2 rounded-full bg-primary inline-block animate-ping"></span>
                <Store className="w-3.5 h-3.5" />
                <span>Apotek Online Cepat & Lengkap</span>
              </div>
            </ScrollReveal>
            
            <ScrollReveal variant="fade-up" delay={80}>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-tight tracking-tight">
                Apotek Online Cepat,<br />
                <span className="text-primary relative">
                  Antar 24 Menit
                  <span className="absolute bottom-1.5 left-0 w-full h-3 bg-primary-light/70 -z-10 rounded-full"></span>
                </span> Sampai Rumah
              </h1>
            </ScrollReveal>
            
            <ScrollReveal variant="fade-up" delay={140}>
              <p className="text-slate-650 text-base sm:text-lg leading-relaxed max-w-xl font-medium">
                Apotek Kurnia menyediakan obat 100% asli terlengkap dan terpercaya. Kami menjamin pesanan Anda sampai dalam 24 menit higienis dan tersegel.
              </p>
            </ScrollReveal>

            {/* Search Bar */}
            <ScrollReveal variant="fade-up" delay={200} className="w-full max-w-xl">
              <div className="bg-white border-2 border-slate-200 rounded-2xl p-2 flex items-center gap-3 shadow-lg shadow-primary-dark/5 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary-light transition-all duration-300">
                <Search className="w-5 h-5 ml-2 text-slate-400" />
                <input 
                  type="text" 
                  suppressHydrationWarning
                  className="flex-1 bg-transparent text-slate-800 placeholder-slate-400 font-bold text-sm outline-none"
                  placeholder="Ketik gejala penyakit atau nama obat..."
                  value={searchVal}
                  onChange={e => setSearchVal(e.target.value)}
                />
                <Link
                  href={searchVal ? `/cari?q=${encodeURIComponent(searchVal)}` : "#"}
                  onClick={handleSearchClick}
                  className="bg-primary hover:bg-primary-dark text-white font-bold text-sm px-6 py-3.5 rounded-xl transition-all duration-300 shadow-md shadow-primary/20 hover:shadow-lg flex items-center gap-1.5"
                >
                  <span>Cari Obat</span>
                </Link>
              </div>

              <div className="flex flex-wrap gap-2 items-center text-xs font-bold text-slate-500 mt-4">
                <span>Pencarian populer:</span>
                {["Paracetamol", "Vitamin C", "Amoxicillin"].map(item => (
                  <button 
                    key={item} 
                    suppressHydrationWarning
                    onClick={() => setSearchVal(item)}
                    className="bg-white hover:bg-primary-light/40 hover:text-primary hover:border-primary-mid/60 px-3.5 py-1.5 rounded-lg transition-colors border border-slate-200 shadow-sm"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </ScrollReveal>
          </div>

          {/* Hero Logo Circular Box */}
          <div className="lg:col-span-5 flex justify-center relative">
            <ScrollReveal variant="scale-up" delay={220}>
              <div className="relative w-80 h-80 rounded-full bg-accent border-8 border-primary flex flex-col items-center justify-center shadow-2xl transition-transform duration-500 hover:rotate-1 overflow-hidden bg-white p-2">
                <img 
                  src="/logo.svg" 
                  alt="Apotek Kurnia" 
                  className="w-full h-full object-contain"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* WHY US STRIP */}
      <section className="bg-slate-900 text-white shadow-xl">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-800">
          {whyUs.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={idx} variant="fade-up" delay={idx * 70}>
                <div className="p-6 text-center lg:text-left flex flex-col items-center lg:items-start gap-2 group hover:bg-slate-850 transition-colors duration-300">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/80 group-hover:bg-primary/20 flex items-center justify-center mb-1 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-5 h-5 text-accent" />
                  </div>
                  <h3 className="font-bold text-sm text-accent tracking-wide uppercase">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-semibold">{item.desc}</p>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="py-16 bg-gradient-to-br from-white to-[#F3FFFD]/40 border-y border-primary-light/60 px-6">
        <div className="max-w-7xl mx-auto">
          <ScrollReveal variant="fade-up">
            <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end mb-10 gap-4">
              <div className="text-center sm:text-left">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-800">Kategori Obat Populer</h2>
                <p className="text-slate-500 font-bold text-xs mt-1">Pencarian obat berdasarkan klasifikasi medis lengkap</p>
              </div>
              <Link href="/produk" className="text-sm font-bold text-primary hover:text-primary-dark transition-colors flex items-center gap-1.5 group">
                <span>Lihat Semua Kategori</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {categories.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <ScrollReveal key={idx} variant="scale-up" delay={idx * 40}>
                  <Link 
                    href={`/produk?kategori=${cat.slug}`}
                    className={`border rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2.5 cursor-pointer shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 bg-white ${cat.colorClass} group`}
                  >
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                      <Icon className="w-7 h-7" />
                    </div>
                    <span className={`font-bold text-xs leading-tight ${cat.textClass}`}>{cat.label}</span>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-16 lg:py-24 px-6 max-w-7xl mx-auto">
        <ScrollReveal variant="fade-up">
          <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end mb-12 gap-4">
            <div className="text-center sm:text-left">
              <span className="text-primary font-bold text-xs tracking-wider uppercase bg-primary-light/40 border border-primary-mid/40 px-4 py-1.5 rounded-full inline-block mb-3 shadow-sm">
                Rekomendasi Terbaik
              </span>
              <h2 className="text-3xl font-black text-slate-800 flex items-center gap-2">
                <span>Produk Obat Terlaris Minggu Ini</span>
                <Flame className="w-6 h-6 text-amber-500 fill-amber-500" />
              </h2>
            </div>
            <Link href="/produk" className="text-sm font-bold text-primary hover:text-primary-dark transition-colors flex items-center gap-1.5 group">
              <span>Lihat Semua Produk</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </ScrollReveal>

        {loadingProducts ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-slate-500 font-bold text-sm">Memuat produk terlaris...</p>
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p, idx) => (
              <ScrollReveal key={idx} variant="fade-up" delay={idx * 80}>
                <div 
                  className="bg-white border border-slate-150 rounded-3xl p-5 shadow-sm hover:shadow-xl hover:border-primary-mid/40 hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl h-44 mb-5 relative overflow-hidden group-hover:scale-[0.98] transition-transform duration-300 flex items-center justify-center">
                      {p.imageUrl && (p.imageUrl.startsWith("http") || p.imageUrl.startsWith("/")) ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <img
                          src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&auto=format&fit=crop&q=80"
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      )}
                      {p.requiresPrescription && (
                        <span className="absolute top-4 left-4 font-bold text-[9px] tracking-wider uppercase px-2.5 py-1 rounded-full shadow bg-danger text-white border border-danger-dark">
                          Butuh Resep
                        </span>
                      )}
                      {p.badge && !p.requiresPrescription && (
                        <span className="absolute top-4 left-4 font-bold text-[9px] tracking-wider uppercase px-2.5 py-1 rounded-full shadow bg-accent-dark text-slate-900">
                          {p.badge}
                        </span>
                      )}
                      
                      {/* Quick Delivery Tag */}
                      {p.deliveryOptions?.includes("24 Menit") && (
                        <span className="absolute bottom-3 right-3 bg-primary-light/60 text-primary-dark font-extrabold text-[9px] px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm border border-primary-mid/40 backdrop-blur-xs">
                          <Zap className="w-2.5 h-2.5 fill-primary text-primary" />
                          <span>24 Menit</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">{p.brand}</span>
                      {typeof p.totalSold === "number" && p.totalSold > 0 && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          <span>{p.totalSold} terjual</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-800 text-base mt-0.5 mb-4 group-hover:text-primary transition-colors min-h-[3rem]">{p.name}</h3>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="flex flex-col">
                      <span className="font-black text-lg text-slate-850">Rp {p.price.toLocaleString("id-ID")}</span>
                      {p.originalPrice && (
                        <span className="text-xs text-slate-400 line-through font-bold">
                          Rp {p.originalPrice.toLocaleString("id-ID")}
                        </span>
                      )}
                    </div>
                    <button 
                      suppressHydrationWarning
                      onClick={() => handleAddToCart(p)}
                      className="bg-primary hover:bg-primary-dark text-white font-bold text-xs px-4.5 py-3 rounded-xl transition-all duration-200 hover:shadow-md shadow-sm flex items-center gap-1.5 active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Keranjang</span>
                    </button>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 gap-4 bg-white rounded-3xl border border-slate-100 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-primary-light/30 flex items-center justify-center">
              <PackageSearch className="w-8 h-8 text-primary" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-extrabold text-slate-800 text-lg">Belum Ada Produk</h3>
              <p className="text-slate-500 text-sm font-medium max-w-xs">Admin sedang menambahkan produk terbaru. Segera hadir!</p>
            </div>
            <Link href="/produk" className="bg-primary hover:bg-primary-dark text-white font-bold text-sm px-6 py-3 rounded-xl transition-all shadow">
              Lihat Katalog Lengkap
            </Link>
          </div>
        )}
      </section>

      {/* CALL TO ACTION BANNER */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <ScrollReveal variant="scale-up">
          <div className="bg-gradient-to-br from-primary to-primary-dark rounded-3xl p-8 sm:p-12 lg:p-16 text-white flex flex-col lg:flex-row justify-between items-center gap-12 shadow-2xl relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col items-center lg:items-start text-center lg:text-left space-y-4">
              <h2 className="text-3xl sm:text-4xl font-black leading-tight max-w-md tracking-tight">
                Butuh Obat & Vitamin Berkualitas?
              </h2>
              <p className="text-white/90 font-bold text-sm max-w-md leading-relaxed">
                Temukan seluruh kebutuhan obat, vitamin, dan suplemen keluarga berizin resmi BPOM dengan pengiriman kilat 24 menit langsung sampai.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap gap-4 justify-center flex-shrink-0">
              <Link 
                href="/produk"
                className="bg-accent text-brand-dark font-bold text-sm px-8 py-4 rounded-2xl hover:bg-accent-dark hover:scale-105 active:scale-95 transition-all shadow-xl inline-flex items-center gap-2 group"
              >
                <span>Jelajahi Katalog Obat</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>

    </div>
  );
}
